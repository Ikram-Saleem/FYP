"""
main.py  –  FastAPI Application Entry Point
---------------------------------------------
Bridge Rust Detection & Monitoring System – Backend API

Endpoints:
  POST /detect-rust   → Image-based rust detection (HSV thresholding)
  POST /predict-rust  → Environmental corrosion rate prediction (ML models)
  GET  /health        → Simple health check

Run with:
  source venv/bin/activate
  uvicorn main:app --reload --host 0.0.0.0 --port 8000
"""

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers.detection import router as detection_router
from routers.prediction import router as prediction_router

# ── Application Instance ───────────────────────────────────────────────────────
app = FastAPI(
    title="Bridge Rust Detection API",
    description=(
        "AI-powered backend for bridge rust detection via computer vision "
        "and environmental corrosion prediction via machine learning. "
        "Developed as part of a Final Year Project at GIKI – Civil Engineering Dept."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS Middleware ────────────────────────────────────────────────────────────
# Allows the React frontend (running on a different port during development)
# to communicate with this FastAPI backend.
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://localhost:3000",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Register Routers ───────────────────────────────────────────────────────────
app.include_router(detection_router)
app.include_router(prediction_router)


# ── Health Check ───────────────────────────────────────────────────────────────
@app.get("/health", tags=["Health"])
def health_check():
    """Returns OK if the server is running."""
    return {"status": "ok", "message": "Bridge Rust Detection API is running."}


# ── Root ───────────────────────────────────────────────────────────────────────
@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Bridge Rust Detection & Monitoring API",
        "docs": "/docs",
        "version": "1.0.0",
    }
