import base64
import asyncio
from pathlib import Path
from datetime import datetime
from backend.core.config import settings
from backend.core.logger import get_logger

logger = get_logger("ScreenshotService")
Path(settings.SCREENSHOT_DIR).mkdir(parents=True, exist_ok=True)

class ScreenshotService:
    def __init__(self):
        self.latest_screenshot: str = ""  # base64
        self.screenshot_history: list = []

    def store_screenshot(self, b64_data: str) -> str:
        """Receive screenshot from frontend and store."""
        self.latest_screenshot = b64_data
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
        path = Path(settings.SCREENSHOT_DIR) / f"screen_{timestamp}.png"
        with open(path, "wb") as f:
            f.write(base64.b64decode(b64_data))
        self.screenshot_history.append(str(path))
        if len(self.screenshot_history) > 50:
            old = self.screenshot_history.pop(0)
            Path(old).unlink(missing_ok=True)
        return str(path)

    def get_latest(self) -> str:
        return self.latest_screenshot

screenshot_service = ScreenshotService()
