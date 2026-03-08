from typing import Optional
from backend.services.gemini_service import gemini_service
from backend.core.logger import get_logger

logger = get_logger("PlannerAgent")

class TaskPlannerAgent:
    name = "TaskPlanner"

    async def run(self, command: str, intent: dict, screenshot_analysis: Optional[dict] = None) -> dict:
        logger.info(f"Planning task for: {command}")
        plan = await gemini_service.plan_task(command, intent, screenshot_analysis)
        logger.info(f"Plan created with {len(plan.get('steps', []))} steps")
        return plan

planner_agent = TaskPlannerAgent()
