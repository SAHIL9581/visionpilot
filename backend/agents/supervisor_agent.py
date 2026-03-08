from backend.services.gemini_service import gemini_service
from backend.core.logger import get_logger

logger = get_logger("SupervisorAgent")

class SupervisorAgent:
    name = "Supervisor"

    async def evaluate(self, step: dict, result: dict, screenshot_b64=None) -> dict:
        logger.info(f"Supervising step: {step.get('action')}")
        # Don't send screenshot to supervisor — saves tokens
        evaluation = await gemini_service.supervise_execution(step, result, None)
        if not evaluation.get("success"):
            logger.warning(f"Issue: {evaluation.get('issue_detected')}")
        return evaluation

supervisor_agent = SupervisorAgent()
