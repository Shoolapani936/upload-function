from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
import shutil
import hashlib
from datetime import datetime

app = FastAPI()

# Allow React (Vite) frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Serve uploaded firmware files
app.mount("/files", StaticFiles(directory=UPLOAD_DIR), name="files")


def analyze_firmware(path, filename):
    size_kb = round(os.path.getsize(path) / 1024, 2)

    sha256 = hashlib.sha256()
    with open(path, "rb") as f:
        sha256.update(f.read())

    ext = filename.split(".")[-1].lower()

    if ext == "bin":
        summary = "Raw binary firmware containing compiled machine code."
    elif ext == "hex":
        summary = "Intel HEX firmware with memory address records."
    elif ext == "elf":
        summary = "ELF executable firmware containing code and data sections."
    elif ext in ["txt", "cfg"]:
        summary = "Readable configuration-based firmware file."
    else:
        summary = "Unknown firmware format treated as raw binary."

    return {
        "filename": filename,
        "firmware_type": ext.upper(),
        "size_kb": size_kb,
        "checksum_sha256": sha256.hexdigest(),
        "summary": summary,
        "uploaded_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    }


@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    path = os.path.join(UPLOAD_DIR, file.filename)

    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return analyze_firmware(path, file.filename)


@app.get("/files-list")
def list_files():
    files = []
    for f in os.listdir(UPLOAD_DIR):
        path = os.path.join(UPLOAD_DIR, f)
        files.append(analyze_firmware(path, f))
    return files
