"""Unimente IDE Backend - FastAPI + WebSocket server for the LangGraph agent."""

import os
import sys
import socket
import subprocess
import json
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

# Add parent to path so imports work
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.server.websocket_handler import handle_websocket


def find_free_port():
    """Find a free port on localhost."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


@asynccontextmanager
async def lifespan(app: FastAPI):
    print(f"PORT={app.state.port}", flush=True)
    yield


app = FastAPI(title="Unimente Backend", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await handle_websocket(websocket)


class RunCommand(BaseModel):
    command: str
    cwd: str = "."


@app.post("/run")
async def run_command(cmd: RunCommand):
    """Execute a shell command (used by the terminal panel)."""
    try:
        result = subprocess.run(
            cmd.command,
            shell=True,
            capture_output=True,
            text=True,
            cwd=cmd.cwd,
            timeout=30,
        )
        return JSONResponse({
            "stdout": result.stdout,
            "stderr": result.stderr,
            "exit_code": result.returncode,
        })
    except subprocess.TimeoutExpired:
        return JSONResponse({"stdout": "", "stderr": "Command timed out", "exit_code": -1})
    except Exception as e:
        return JSONResponse({"stdout": "", "stderr": str(e), "exit_code": -1})


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/models")
async def list_models():
    from backend.gateway.model_router import get_available_models
    return {"models": get_available_models()}


if __name__ == "__main__":
    import uvicorn

    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    app.state.port = port

    print(f"PORT={port}", flush=True)
    uvicorn.run(app, host="127.0.0.1", port=port, log_level="warning")
