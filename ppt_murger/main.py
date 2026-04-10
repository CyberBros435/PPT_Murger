#!/usr/bin/env python3
"""
PPT Merger Backend — Fixed
Bug fixed: merged temp file was deleted by finally block before StreamingResponse
could read it. Now we read the entire file into memory first, then clean up,
then return a plain Response with the bytes already in hand.
"""

import os
import copy
import tempfile
import logging
from pathlib import Path
from typing import List

from fastapi import FastAPI, File, HTTPException, Request, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from pptx import Presentation

# ── Logging ───────────────────────────────────────────────────────────────────
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger("ppt_merger")

# ── Constants ─────────────────────────────────────────────────────────────────
MAX_FILE_SIZE_MB    = 50
MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024
MAX_FILES           = 20
ALLOWED_EXTENSIONS  = {".ppt", ".pptx"}

# ── Base directory ────────────────────────────────────────────────────────────
BASE_DIR = Path(__file__).parent

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(title="PPT Merger API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)

# ── Mount static folders ──────────────────────────────────────────────────────
for _folder in ("css", "js"):
    _path = BASE_DIR / _folder
    if _path.exists():
        app.mount(f"/{_folder}", StaticFiles(directory=str(_path)), name=_folder)
        log.info(f"Serving /{_folder}/ -> {_path}")


# ── Root: serve UI ────────────────────────────────────────────────────────────
@app.get("/")
async def root():
    for candidate in [BASE_DIR / "html" / "ppt_murger.html", BASE_DIR / "ppt_murger.html"]:
        if candidate.exists():
            log.info(f"Serving UI: {candidate}")
            return FileResponse(str(candidate), media_type="text/html")
    return JSONResponse(status_code=404, content={"error": "UI not found. Put ppt_murger.html in html/ folder."})


# ── Serve html/ subfolder ─────────────────────────────────────────────────────
@app.get("/html/{filename}")
async def serve_html(filename: str):
    fp = BASE_DIR / "html" / filename
    if fp.exists() and fp.suffix == ".html":
        return FileResponse(str(fp), media_type="text/html")
    raise HTTPException(status_code=404, detail=f"'{filename}' not found in html/")


# ── Global exception handler ──────────────────────────────────────────────────
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    log.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(status_code=500, content={"error": "Unexpected server error."})


# ── Health check ──────────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok", "service": "PPT Merger"}


# ── File validation ───────────────────────────────────────────────────────────
def validate_file(file: UploadFile, content: bytes) -> None:
    filename = file.filename or ""
    ext = Path(filename).suffix.lower()

    if not filename:
        raise HTTPException(status_code=400, detail="One or more files have no filename.")
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=415, detail=f"'{filename}' — only .ppt/.pptx allowed.")
    if len(content) == 0:
        raise HTTPException(status_code=400, detail=f"'{filename}' is empty (0 bytes).")
    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(status_code=413, detail=f"'{filename}' exceeds the {MAX_FILE_SIZE_MB} MB limit.")
    # Magic-bytes: valid .pptx is a ZIP archive (starts with PK\x03\x04)
    if ext == ".pptx" and content[:4] != b"PK\x03\x04":
        raise HTTPException(status_code=400, detail=f"'{filename}' is corrupted or not a valid .pptx file.")


# ── Merge logic ───────────────────────────────────────────────────────────────
def merge_presentations(pptx_paths: List[str]) -> bytes:
    """
    Merge a list of .pptx paths into one presentation.
    Returns the merged file as raw bytes (no temp file left on disk).
    """
    base_prs = Presentation(pptx_paths[0])

    for path in pptx_paths[1:]:
        src = Presentation(path)
        for slide in src.slides:
            new_slide = base_prs.slides.add_slide(base_prs.slide_layouts[0])
            # Deep-copy every shape from the source slide
            for shape in slide.shapes:
                new_slide.shapes._spTree.insert(2, copy.deepcopy(shape.element))
            # Copy speaker notes if any
            if slide.has_notes_slide:
                notes = slide.notes_slide.notes_text_frame.text
                if notes.strip():
                    new_slide.notes_slide.notes_text_frame.text = notes

    # Write to a temp file, read back into memory, then delete immediately
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".pptx")
    try:
        base_prs.save(tmp.name)
        tmp.close()
        with open(tmp.name, "rb") as f:
            data = f.read()
    finally:
        # Always delete the temp file — we have the bytes in memory now
        try:
            os.remove(tmp.name)
            log.info(f"Deleted merged temp: {tmp.name}")
        except Exception as e:
            log.warning(f"Could not delete merged temp {tmp.name}: {e}")

    return data


# ── Merge endpoint ────────────────────────────────────────────────────────────
@app.post("/merge-ppts/")
async def merge_ppts(files: List[UploadFile] = File(...)):
    """
    Accept 1–20 .pptx files, merge them in order, return merged.pptx.
    The merged bytes are loaded into memory before any temp file is deleted,
    so there is no race condition between cleanup and streaming.
    """
    if not files:
        raise HTTPException(status_code=400, detail="No files received.")
    if len(files) > MAX_FILES:
        raise HTTPException(status_code=400, detail=f"Maximum {MAX_FILES} files allowed per request.")

    temp_files: List[str] = []

    try:
        # ── Validate & save each upload to a temp file ────────────────────────
        for idx, upload in enumerate(files, 1):
            content = await upload.read()
            log.info(f"[{idx}] '{upload.filename}' ({len(content):,} bytes)")
            validate_file(upload, content)

            tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".pptx")
            tmp.write(content)
            tmp.flush()
            tmp.close()
            temp_files.append(tmp.name)
            log.info(f"[{idx}] Saved temp: {tmp.name}")

        # ── Merge ─────────────────────────────────────────────────────────────
        log.info(f"Merging {len(temp_files)} presentation(s)…")
        merged_bytes: bytes = merge_presentations(temp_files)
        log.info(f"Merge complete — {len(merged_bytes):,} bytes in memory, returning to client.")

        # ── Return — bytes already in memory, no temp file involved ──────────
        # Using plain Response (not StreamingResponse) so there is NO generator
        # that could try to open a file after cleanup.
        return Response(
            content=merged_bytes,
            media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
            headers={"Content-Disposition": "attachment; filename=merged.pptx"},
        )

    except HTTPException:
        raise

    except Exception as e:
        log.error(f"Merge error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Merge failed: {str(e)}")

    finally:
        # Clean up all input temp files
        for tf in temp_files:
            if os.path.exists(tf):
                try:
                    os.remove(tf)
                    log.info(f"Deleted input temp: {tf}")
                except Exception as e:
                    log.warning(f"Could not delete {tf}: {e}")


# ── Entry point ───────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    log.info("Starting PPT Merger -> http://127.0.0.1:8600")
    uvicorn.run(app, host="127.0.0.1", port=8600, log_level="info")