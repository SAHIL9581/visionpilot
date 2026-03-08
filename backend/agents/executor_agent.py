from backend.services.automation_service import automation_service
from backend.core.logger import get_logger

logger = get_logger("ExecutorAgent")

class ActionExecutorAgent:
    name = "ActionExecutor"

    async def run(self, step: dict) -> dict:
        logger.info(f"Executing step: {step.get('action')} -> {step.get('target', '')}")
        result = await automation_service.execute_step(step)
        screenshot = await automation_service.take_screenshot()
        result["screenshot"] = screenshot
        return result

executor_agent = ActionExecutorAgent()
