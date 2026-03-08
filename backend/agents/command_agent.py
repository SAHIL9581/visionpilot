from backend.services.gemini_service import gemini_service
from backend.core.logger import get_logger

logger = get_logger("CommandAgent")

class CommandInterpreterAgent:
    name = "CommandInterpreter"

    async def run(self, command: str, history: list = []) -> dict:
        logger.info(f"Interpreting command: {command}")
        result = await gemini_service.interpret_command(command, history)
        logger.info(f"Intent detected: {result.get('intent', 'unknown')}")
        return result

command_agent = CommandInterpreterAgent()
