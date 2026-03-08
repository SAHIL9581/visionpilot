from typing import Optional
from backend.services.gemini_service import gemini_service
from backend.core.logger import get_logger

logger = get_logger("VisionAgent")

class VisionAnalyzerAgent:
    name = "VisionAnalyzer"

    async def run(self, screenshot_b64: str, goal: str, current_step: str = "") -> dict:
        if not screenshot_b64:
            return {"page_description": "No screenshot available", "relevant_elements": []}
        logger.info(f"Analyzing screen for goal: {goal}")
        result = await gemini_service.analyze_screenshot(screenshot_b64, goal, current_step)
        return result

vision_agent = VisionAnalyzerAgent()
