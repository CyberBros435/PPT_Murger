<div align="center">

# 📊 PPT Merger

**Merge multiple PowerPoint (.pptx) files into one — instantly.**

[![Python](https://img.shields.io/badge/Python-3.8+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20Linux%20%7C%20macOS-blue?style=for-the-badge)](#installation)

**Made by [Cyber Bro's](https://github.com/CyberBros435)**

[Features](#features) · [Quick Start](#-quick-start) · [Installation](#installation) · [API Docs](#api-usage) · [Contributing](#contributing)

</div>

---

## 🎯 What is PPT Merger?

PPT Merger is a lightweight web application that lets you **upload multiple `.pptx` files** and **merge them into a single presentation** — all through a clean, simple web interface or a REST API.

> ✅ Upload 1–20 `.pptx` files at once  
> ✅ Preserves shapes, text, images, and speaker notes  
> ✅ Clean web UI — no installation needed for end users  
> ✅ Works on **Windows / Linux / macOS**  
> ✅ Single-command server launch  

---

## Features

| Feature | Description |
|---------|-------------|
| 🔀 **Multi-file merge** | Upload up to **20** `.pptx` files and merge them in order |
| 🖼️ **Content preservation** | Deep-copies all shapes, text boxes, images, charts, and tables |
| 📝 **Speaker notes** | Retains speaker notes from every source slide |
| ✅ **File validation** | Checks file extension, size (max 50 MB each), and magic bytes |
| 🌐 **Web UI** | Simple drag-and-drop interface served directly by the backend |
| ⚡ **REST API** | Programmatic access via `POST /merge-ppts/` endpoint |
| 🛡️ **Error handling** | Global exception handler + structured JSON error responses |
| ❤️ **Health check** | `GET /health` endpoint for monitoring and uptime checks |
| 🧹 **Auto cleanup** | Temporary files are deleted automatically after every request |
| 📋 **Logging** | Timestamped server logs for every upload, merge, and cleanup |

---

## 🚀 Quick Start

```bash
git clone https://github.com/CyberBros435/PPT_Murger.git
cd PPT_Murger/ppt_murger
pip install -r requirements.txt
python main.py
```

Then open **http://127.0.0.1:8500/** in your browser.

---

## Installation

### Prerequisites

- **Python 3.8+**
- **pip** (Python package manager)
- **Git**

---

### 🐧 Linux (Ubuntu / Debian / Kali)

<details>
<summary><b>Step-by-Step</b></summary>

```bash
# 1. Install prerequisites
sudo apt update
sudo apt install -y python3 python3-venv python3-pip git

# 2. Clone the repository
git clone https://github.com/CyberBros435/PPT_Murger.git
cd PPT_Murger/ppt_murger

# 3. Create & activate virtual environment
python3 -m venv venv
source venv/bin/activate

# 4. Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# 5. Run the server
python3 main.py
```

</details>

<details>
<summary><b>One-Command Install</b></summary>

```bash
sudo apt update && sudo apt install -y python3 python3-venv python3-pip git && git clone https://github.com/CyberBros435/PPT_Murger.git && cd PPT_Murger/ppt_murger && python3 -m venv venv && source venv/bin/activate && pip install --upgrade pip && pip install -r requirements.txt && python3 main.py
```

</details>

---

### 🪟 Windows (PowerShell)

<details>
<summary><b>Step-by-Step</b></summary>

```powershell
# 1. Clone the repository
git clone https://github.com/CyberBros435/PPT_Murger.git
cd PPT_Murger\ppt_murger

# 2. Create & activate virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# 3. Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# 4. Run the server
python main.py
```

</details>

<details>
<summary><b>One-Command Install</b></summary>

```powershell
git clone https://github.com/CyberBros435/PPT_Murger.git; cd PPT_Murger\ppt_murger; python -m venv venv; .\venv\Scripts\Activate.ps1; pip install --upgrade pip; pip install -r requirements.txt; python main.py
```

</details>

---

### 🪟 Windows (CMD)

<details>
<summary><b>Step-by-Step</b></summary>

```cmd
git clone https://github.com/CyberBros435/PPT_Murger.git
cd PPT_Murger\ppt_murger
python -m venv venv
venv\Scripts\activate.bat
pip install --upgrade pip
pip install -r requirements.txt
python main.py
```

</details>

<details>
<summary><b>One-Command Install</b></summary>

```cmd
git clone https://github.com/CyberBros435/PPT_Murger.git && cd PPT_Murger\ppt_murger && python -m venv venv && venv\Scripts\activate.bat && pip install --upgrade pip && pip install -r requirements.txt && python main.py
```

</details>

---

### 🍎 macOS

<details>
<summary><b>Step-by-Step</b></summary>

```bash
# 1. Install Python (if not installed)
brew install python3 git

# 2. Clone the repository
git clone https://github.com/CyberBros435/PPT_Murger.git
cd PPT_Murger/ppt_murger

# 3. Create & activate virtual environment
python3 -m venv venv
source venv/bin/activate

# 4. Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# 5. Run the server
python3 main.py
```

</details>

<details>
<summary><b>One-Command Install</b></summary>

```bash
brew install python3 git; git clone https://github.com/CyberBros435/PPT_Murger.git && cd PPT_Murger/ppt_murger && python3 -m venv venv && source venv/bin/activate && pip install --upgrade pip && pip install -r requirements.txt && python3 main.py
```

</details>

---

### 🐳 Docker (Any System)

<details>
<summary><b>Step-by-Step</b></summary>

```bash
# 1. Clone the repository
git clone https://github.com/CyberBros435/PPT_Murger.git
cd PPT_Murger/ppt_murger

# 2. Build the image
docker build -t ppt-merger .

# 3. Run the container
docker run -p 8500:8500 ppt-merger
```

</details>

<details>
<summary><b>One-Command</b></summary>

```bash
git clone https://github.com/CyberBros435/PPT_Murger.git && cd PPT_Murger/ppt_murger && docker build -t ppt-merger . && docker run -p 8500:8500 ppt-merger
```

> ⚠️ Requires a `Dockerfile` in the project. See [Contributing](#contributing) to add one.

</details>

---

## How to Use

### Web UI

1. Run `python main.py`
2. Open **http://127.0.0.1:8500/** in your browser
3. Upload your `.pptx` files (up to 20)
4. Click **Merge**
5. The merged `merged.pptx` downloads automatically

### API Usage

#### Endpoint

```
POST /merge-ppts/
```

#### cURL Example

```bash
curl -X POST "http://127.0.0.1:8500/merge-ppts/" \
  -F "files=@presentation1.pptx" \
  -F "files=@presentation2.pptx" \
  -F "files=@presentation3.pptx" \
  --output merged.pptx
```

#### Python Example

```python
import requests

files = [
    ("files", open("slide1.pptx", "rb")),
    ("files", open("slide2.pptx", "rb")),
]

response = requests.post("http://127.0.0.1:8500/merge-ppts/", files=files)

with open("merged.pptx", "wb") as f:
    f.write(response.content)
```

#### Health Check

```bash
curl http://127.0.0.1:8500/health
# → {"status": "ok", "service": "PPT Merger"}
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Python, FastAPI, Uvicorn |
| **PPT Engine** | python-pptx |
| **Frontend** | HTML, CSS, JavaScript |
| **File Handling** | python-multipart |

---

## Project Structure

```
PPT_Murger/
├── README.md
└── ppt_murger/
    ├── main.py              # FastAPI application & merge logic
    ├── requirements.txt     # Python dependencies
    ├── html/
    │   └── ppt_murger.html  # Web UI
    ├── css/
    │   └── ppt_murger.css   # Styles
    └── js/
        └── ppt_murger.js    # Frontend logic
```

---

## Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `MAX_FILE_SIZE_MB` | `50` | Maximum size per uploaded file |
| `MAX_FILES` | `20` | Maximum number of files per merge request |
| `ALLOWED_EXTENSIONS` | `.ppt, .pptx` | Accepted file types |
| Server port | `8500` | Uvicorn server port |

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `404` on opening `/` | Make sure `ppt_murger.html` exists in the `html/` folder |
| CSS / JS not loading | Ensure `css/` and `js/` folders are in the same directory as `main.py` |
| `pip install` fails | Try `pip install --upgrade pip` first, or use `pip3` |
| Port 8500 in use | Kill the process using the port or change it in `main.py` |
| `.ppt` files rejected | Legacy `.ppt` format has limited support; convert to `.pptx` first |
| Browser cache issues | Hard refresh with **Ctrl + Shift + R** |

---

## Security Notes

> ⚠️ This application is designed for **local / internal use**. For production deployment:

- Restrict CORS origins (currently set to `*`)
- Add authentication / API key protection
- Enable HTTPS via a reverse proxy (Nginx, Caddy)
- Validate file content beyond magic bytes
- Set rate limiting to prevent abuse

---

## `requirements.txt`

```
fastapi>=0.110.0
uvicorn[standard]>=0.27.0
python-pptx>=0.6.21
python-multipart>=0.0.9
```

---

## Contributing

Contributions are welcome! Here's how:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/my-feature`
3. **Commit** your changes: `git commit -m "Add my feature"`
4. **Push** to the branch: `git push origin feature/my-feature`
5. **Open** a Pull Request

### Ideas for Contributions

- [ ] Add drag-and-drop file reordering in the UI
- [ ] Support `.ppt` (legacy) format conversion
- [ ] Add Dockerfile for containerized deployment
- [ ] Add slide preview before merging
- [ ] Add option to select specific slides from each file
- [ ] Dark mode for the web UI

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## Credits

**Made with ❤️ by [Cyber Bro's](https://github.com/CyberBros435)**

---

<div align="center">

⭐ **If you found this useful, give it a star!** ⭐

[Report Bug](https://github.com/CyberBros435/PPT_Murger/issues) · [Request Feature](https://github.com/CyberBros435/PPT_Murger/issues)

</div>
