"""
Optional transcription server for slow devices.

Runs Faster-Whisper and returns word timestamps in the same shape the browser
worker produces. Audio is processed in memory and never written to disk.

    pip install -r server/requirements.txt
    uvicorn server.asr_server:app --host 0.0.0.0 --port 8000

Then build the web app with VITE_ASR_SERVER_URL=http://<host>:8000
"""
import os

import numpy as np
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from faster_whisper import WhisperModel

MODEL = os.environ.get("ASR_MODEL", "small.en")
model = WhisperModel(MODEL, device="cpu", compute_type="int8")

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=os.environ.get("ALLOW_ORIGINS", "*").split(","), allow_methods=["POST"], allow_headers=["*"])


@app.post("/transcribe")
async def transcribe(request: Request):
    # Body: raw little-endian float32 samples, 16 kHz mono.
    audio = np.frombuffer(await request.body(), dtype=np.float32)
    segments, _ = model.transcribe(
        audio,
        language="en",
        word_timestamps=True,
        condition_on_previous_text=False,  # less "auto-correcting" of misread words
        vad_filter=False,
        beam_size=5,
    )
    words = [
        {"text": w.word.strip(), "start": float(w.start), "end": float(w.end)}
        for seg in segments
        for w in (seg.words or [])
    ]
    return {"words": words}
