from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from backend.agents.memory_agent import memory_agent
from backend.services.screenshot_service import screenshot_service
from backend.services.automation_service import automation_service
from backend.core.logger import get_logger

logger = get_logger("Routes")
router = APIRouter(prefix="/api/v1")

class ScreenshotUpload(BaseModel):
    screenshot: str  # base64

class CommandRequest(BaseModel):
    command: str

@router.post("/screenshot")
async def upload_screenshot(payload: ScreenshotUpload):
    path = screenshot_service.store_screenshot(payload.screenshot)
    return {"status": "stored", "path": path}

@router.get("/memory/history")
async def get_history():
    return {"history": memory_agent.get_history()}

@router.get("/memory/search")
async def search_memory(query: str):
    results = memory_agent.search(query)
    return {"results": results}

@router.post("/automation/start")
async def start_automation():
    await automation_service.start()
    return {"status": "browser_started"}

@router.post("/automation/stop")
async def stop_automation():
    await automation_service.stop()
    return {"status": "browser_stopped"}

@router.get("/health")
async def health():
    return {
        "status": "healthy",
        "browser_running": automation_service.is_running,
        "memory_count": len(memory_agent.memories)
    }
