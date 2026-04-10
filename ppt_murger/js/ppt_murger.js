/**
 * PPT Merger — Frontend Logic (Fixed & Enhanced)
 *
 * Fixes:
 *  1. Multi-select via Ctrl/Shift now works (input already has `multiple`,
 *     but the label click was re-triggering and swallowing selections).
 *  2. Drag-and-drop adds files WITHOUT requiring a prior file-picker selection.
 *  3. Clicking the drop zone opens picker; cancelling picker does NOT clear
 *     already-dragged files.
 *  4. File list shows immediately after drag — no extra click needed.
 *  5. Drop zone stays active (can keep adding more files any time).
 *  6. UX: clear-all button, file count live-update, better empty state.
 */

$(function () {

  /* ── Constants ────────────────────────────────────────────────────────────── */
  const API_URL        = "http://127.0.0.1:8600/merge-ppts/";
  const MAX_FILES      = 20;
  const MAX_SIZE_MB    = 50;
  const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
  const ALLOWED_EXT   = [".ppt", ".pptx"];

  /* ── State ────────────────────────────────────────────────────────────────── */
  let selectedFiles = [];   // ordered array of File objects
  let isMerging     = false;

  /* ── DOM ──────────────────────────────────────────────────────────────────── */
  const $fileInput    = $("#fileInput");
  const $dropZone     = $("#dropZone");
  const $fileList     = $("#fileList");
  const $fileBadge    = $("#fileBadge");
  const $clearAllBtn  = $("#clearAllBtn");
  const $mergeBtn     = $("#mergeBtn");
  const $alertBox     = $("#alertBox");
  const $status       = $("#status");
  const $statusText   = $("#statusText");
  const $progressWrap = $("#progressWrap");
  const $progressBar  = $("#progressBar");
  const $progressLabel= $("#progressLabel");

  /* ════════════════════════════════════════════════════════════════════════════
     HELPERS
  ════════════════════════════════════════════════════════════════════════════ */

  function fmtSize(b) {
    if (b < 1024)    return b + " B";
    if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
    return (b / 1048576).toFixed(1) + " MB";
  }

  function getExt(name) {
    const p = name.toLowerCase().split(".");
    return p.length > 1 ? "." + p.pop() : "";
  }

  function escapeHtml(str) {
    return $("<div>").text(str).html();
  }

  function showAlert(msg, type = "error") {
    $alertBox.removeClass("error success").addClass(type).html(msg).stop(true).fadeIn(200);
  }

  function hideAlert() {
    $alertBox.stop(true).fadeOut(150);
  }

  /* ── Render file list + badge ─────────────────────────────────────────────── */
  function renderFileList() {
    $fileList.empty();

    if (selectedFiles.length === 0) {
      $fileBadge.hide();
      $clearAllBtn.hide();
      $mergeBtn.prop("disabled", true);

      // Show empty-state hint inside the list
      $fileList.append(
        `<li class="empty-state">No files added yet. Click the drop zone or drag files here.</li>`
      );
      return;
    }

    selectedFiles.forEach((file, idx) => {
      const ext = getExt(file.name).replace(".", "").toUpperCase() || "PPT";
      $fileList.append(`
        <li>
          <span class="file-icon">${ext}</span>
          <span class="file-name" title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</span>
          <span class="file-size">${fmtSize(file.size)}</span>
          <button class="remove-btn" data-idx="${idx}" title="Remove this file" aria-label="Remove ${escapeHtml(file.name)}">✕</button>
        </li>
      `);
    });

    const n = selectedFiles.length;
    $fileBadge.text(`${n} file${n > 1 ? "s" : ""} ready`).show();
    $clearAllBtn.show();
    $mergeBtn.prop("disabled", isMerging);
  }

  /* ════════════════════════════════════════════════════════════════════════════
     FILE VALIDATION
  ════════════════════════════════════════════════════════════════════════════ */

  function validateFile(file) {
    const ext = getExt(file.name);
    if (!ALLOWED_EXT.includes(ext))
      return `"${file.name}" — only .ppt and .pptx files are allowed.`;
    if (file.size === 0)
      return `"${file.name}" is empty (0 bytes).`;
    if (file.size > MAX_SIZE_BYTES)
      return `"${file.name}" is ${fmtSize(file.size)}, exceeds the ${MAX_SIZE_MB} MB limit.`;
    return null;
  }

  /**
   * Add new File objects to selectedFiles.
   * Skips duplicates and invalid files.
   * Returns { added, errors[] }
   */
  function addFiles(newFiles) {
    const errors = [];
    let added = 0;

    for (const file of newFiles) {
      if (selectedFiles.length >= MAX_FILES) {
        errors.push(`Max ${MAX_FILES} files reached — remaining files were skipped.`);
        break;
      }

      const err = validateFile(file);
      if (err) { errors.push(err); continue; }

      const dup = selectedFiles.some(f => f.name === file.name && f.size === file.size);
      if (dup) { errors.push(`"${file.name}" is already in the list.`); continue; }

      selectedFiles.push(file);
      added++;
    }

    return { added, errors };
  }

  /* ════════════════════════════════════════════════════════════════════════════
     DROP ZONE — click to browse (Ctrl+click for multi-select supported natively)
  ════════════════════════════════════════════════════════════════════════════ */

  // Click anywhere on the drop zone → open file picker
  // The <input multiple> already allows Ctrl/Shift multi-select natively.
  $dropZone.on("click", function (e) {
    // Don't re-open picker if user clicked a child button (e.g. remove-btn)
    if ($(e.target).is("button, .remove-btn")) return;
    $fileInput.trigger("click");
  });

  // Keyboard accessibility: Enter/Space on drop zone = click
  $dropZone.on("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      $fileInput.trigger("click");
    }
  });

  /* ── File picker change ───────────────────────────────────────────────────── */
  $fileInput.on("change", function () {
    const picked = Array.from(this.files || []);
    // Reset input value FIRST so the same file can be picked again later
    this.value = "";

    if (!picked.length) return;  // user cancelled — do NOT clear existing files

    const { errors } = addFiles(picked);
    renderFileList();
    hideAlert();

    if (errors.length) {
      showAlert(
        "⚠️ <strong>Some files were skipped:</strong><br>" +
        errors.map(e => `• ${e}`).join("<br>"),
        "error"
      );
    }
  });

  /* ── Drag & Drop ──────────────────────────────────────────────────────────── */

  // Prevent browser from opening dropped files
  $(document).on("dragover drop", function (e) {
    e.preventDefault();
  });

  $dropZone
    .on("dragenter dragover", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (!isMerging) $(this).addClass("drag-over");
    })
    .on("dragleave", function (e) {
      e.preventDefault();
      e.stopPropagation();
      // Only remove class if leaving the drop zone entirely (not a child element)
      if (!$(this).is($(e.relatedTarget).closest("#dropZone"))) {
        $(this).removeClass("drag-over");
      }
    })
    .on("drop", function (e) {
      e.preventDefault();
      e.stopPropagation();
      $(this).removeClass("drag-over");

      if (isMerging) return;

      const dt = e.originalEvent.dataTransfer;
      const dropped = Array.from(dt.files || []);

      if (!dropped.length) return;

      const { added, errors } = addFiles(dropped);
      renderFileList();
      hideAlert();

      if (added > 0 && errors.length === 0) {
        // Brief green flash on drop zone to confirm receipt
        $dropZone.addClass("drop-success");
        setTimeout(() => $dropZone.removeClass("drop-success"), 600);
      }

      if (errors.length) {
        showAlert(
          "⚠️ <strong>Some dropped files were skipped:</strong><br>" +
          errors.map(e => `• ${e}`).join("<br>"),
          "error"
        );
      }
    });

  /* ── Remove single file ───────────────────────────────────────────────────── */
  $fileList.on("click", ".remove-btn", function (e) {
    e.stopPropagation(); // don't bubble to drop zone click
    const idx = parseInt($(this).data("idx"), 10);
    if (isNaN(idx) || idx < 0 || idx >= selectedFiles.length) return;
    const removed = selectedFiles[idx].name;
    selectedFiles.splice(idx, 1);
    renderFileList();
    hideAlert();
    if (selectedFiles.length === 0) {
      showAlert(`ℹ️ Removed "${escapeHtml(removed)}". Add files to continue.`, "error");
    }
  });

  /* ── Clear all ────────────────────────────────────────────────────────────── */
  $clearAllBtn.on("click", function (e) {
    e.stopPropagation();
    selectedFiles = [];
    renderFileList();
    hideAlert();
  });

  /* ════════════════════════════════════════════════════════════════════════════
     MERGE SUBMIT
  ════════════════════════════════════════════════════════════════════════════ */

  $("#pdfForm").on("submit", async function (e) {
    e.preventDefault();
    if (isMerging) return;
    hideAlert();

    if (selectedFiles.length < 1) {
      showAlert("⚠️ Add at least one .pptx file before merging.");
      return;
    }

    // Re-validate everything before sending
    const errors = [];
    for (const file of selectedFiles) {
      const err = validateFile(file);
      if (err) errors.push(err);
    }
    if (errors.length) {
      showAlert("⚠️ <strong>Validation errors:</strong><br>" + errors.map(e => `• ${e}`).join("<br>"));
      return;
    }

    // Build form data
    const formData = new FormData();
    selectedFiles.forEach(f => formData.append("files", f));

    // Lock UI
    isMerging = true;
    $mergeBtn.prop("disabled", true).text("⏳ Merging…");
    $dropZone.addClass("merging");
    $status.show();
    $progressWrap.show();
    $progressLabel.show().text("Uploading…");
    $statusText.text(`Uploading ${selectedFiles.length} file${selectedFiles.length > 1 ? "s" : ""}…`);
    animateProgress(0, 40, 700);

    try {
      const response = await fetchWithTimeout(API_URL, { method: "POST", body: formData }, 120_000);

      animateProgress(40, 85, 900);
      $statusText.text("Merging slides…");
      $progressLabel.text("Merging…");

      if (!response.ok) {
        let detail = `Server error ${response.status}`;
        try { const j = await response.json(); detail = j.detail || j.error || detail; } catch (_) {}
        throw new Error(detail);
      }

      const blob = await response.blob();
      if (blob.size === 0) throw new Error("Server returned an empty file. Merge may have failed.");

      animateProgress(85, 100, 300);
      $statusText.text("Downloading…");
      $progressLabel.text("Done!");

      // Trigger download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "merged.pptx";
      document.body.appendChild(a); a.click(); a.remove();
      window.URL.revokeObjectURL(url);

      $statusText.text("✔ Merge complete!");
      showAlert(
        `✅ <strong>${selectedFiles.length} file${selectedFiles.length > 1 ? "s" : ""}</strong> merged into <strong>merged.pptx</strong> — download started!`,
        "success"
      );

      setTimeout(() => {
        resetUI();
        selectedFiles = [];
        renderFileList();
      }, 3500);

    } catch (err) {
      console.error("PPT Merge error:", err);

      let msg = err.message || "An unknown error occurred.";
      if (err.name === "AbortError") {
        msg = "Request timed out (2 min). Try with fewer or smaller files.";
      } else if (!navigator.onLine) {
        msg = "You are offline. Check your internet connection and try again.";
      } else if (msg.includes("Failed to fetch") || msg.includes("NetworkError") || msg.includes("ERR_")) {
        msg = "Cannot reach the backend at <code>127.0.0.1:8600</code>. Make sure <code>python main.py</code> is running.";
      }

      showAlert("❌ <strong>Error:</strong> " + msg, "error");
      $statusText.text("❌ Merge failed.");
      setTimeout(() => resetUI(), 2500);
    }
  });

  /* ════════════════════════════════════════════════════════════════════════════
     UTILITIES
  ════════════════════════════════════════════════════════════════════════════ */

  function resetUI() {
    isMerging = false;
    $mergeBtn.prop("disabled", selectedFiles.length === 0).text("⚡ Merge Presentations");
    $dropZone.removeClass("merging");
    $status.fadeOut(300);
    $progressWrap.hide();
    $progressLabel.hide();
    $progressBar.css("width", "0%");
  }

  function animateProgress(from, to, duration) {
    const start = performance.now();
    function step(now) {
      const pct = Math.min(from + ((to - from) * (now - start)) / duration, to);
      $progressBar.css("width", pct + "%").attr("aria-valuenow", Math.round(pct));
      if (pct < to) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function fetchWithTimeout(url, options, ms) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    return fetch(url, { ...options, signal: ctrl.signal }).finally(() => clearTimeout(timer));
  }

  /* ── Init ─────────────────────────────────────────────────────────────────── */
  renderFileList();

});