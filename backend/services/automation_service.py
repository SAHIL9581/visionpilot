import asyncio
import base64
from playwright.async_api import async_playwright, Browser, BrowserContext, Page
from typing import Optional
from backend.core.logger import get_logger

logger = get_logger("AutomationService")

class AutomationService:
    def __init__(self):
        self.playwright = None
        self.browser: Optional[Browser] = None
        self.context: Optional[BrowserContext] = None
        self.page: Optional[Page] = None
        self.is_running = False

    async def start(self):
        # Always restart fresh
        if self.browser:
            try:
                await self.browser.close()
            except Exception:
                pass
        if self.playwright:
            try:
                await self.playwright.stop()
            except Exception:
                pass

        self.playwright = await async_playwright().start()
        self.browser = await self.playwright.chromium.launch(
            headless=False,
            args=["--no-sandbox", "--disable-dev-shm-usage", "--start-maximized"]
        )
        self.context = await self.browser.new_context(
            viewport={"width": 1280, "height": 800},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        )
        self.page = await self.context.new_page()
        self.is_running = True
        logger.info("Automation browser started")

    async def _ensure_browser(self):
        """Auto-restart browser if it was closed."""
        need_restart = False
        if not self.browser or not self.page:
            need_restart = True
        else:
            try:
                # Check if page is still alive
                await self.page.title()
            except Exception:
                need_restart = True

        if need_restart:
            logger.info("Browser was closed — restarting...")
            await self.start()

    async def stop(self):
        if self.browser:
            try:
                await self.browser.close()
            except Exception:
                pass
        if self.playwright:
            try:
                await self.playwright.stop()
            except Exception:
                pass
        self.playwright = None
        self.browser = None
        self.page = None
        self.is_running = False

    async def take_screenshot(self) -> str:
        try:
            await self._ensure_browser()
            data = await self.page.screenshot(type="png", full_page=False)
            return base64.b64encode(data).decode()
        except Exception as e:
            logger.error(f"Screenshot failed: {e}")
            return ""

    async def execute_step(self, step: dict) -> dict:
        await self._ensure_browser()

        action = step.get("action", "")
        target = step.get("target", "")
        value = step.get("value", "")
        timeout = step.get("timeout_ms", 10000)

        try:
            if action == "navigate":
                url = target if target.startswith("http") else f"https://{target}"
                await self.page.goto(url, wait_until="domcontentloaded", timeout=timeout)
                await self.page.wait_for_timeout(1500)
                return {"success": True, "action": action, "target": target, "message": f"Navigated to {url}"}

            elif action == "click":
                if target.startswith("text=") or target.startswith("//"):
                    locator = self.page.locator(target)
                else:
                    locator = self.page.locator(f"text={target}").or_(self.page.locator(target))
                await locator.first.click(timeout=timeout)
                await self.page.wait_for_timeout(800)
                return {"success": True, "action": action, "target": target, "message": f"Clicked {target}"}

            elif action == "fill":
                locator = self.page.locator(target)
                await locator.first.fill(value, timeout=timeout)
                await self.page.wait_for_timeout(400)
                return {"success": True, "action": action, "target": target, "value": value}

            elif action == "search":
                search_selectors = ['input[type="search"]', 'input[name="q"]', 'input[placeholder*="search" i]', '#search', '.search-input']
                filled = False
                for sel in search_selectors:
                    try:
                        await self.page.locator(sel).first.fill(value, timeout=3000)
                        await self.page.keyboard.press("Enter")
                        filled = True
                        break
                    except Exception:
                        continue
                if not filled:
                    return {"success": False, "message": "Could not find search input"}
                await self.page.wait_for_timeout(2000)
                return {"success": True, "action": "search", "value": value, "message": f"Searched for {value}"}

            elif action == "extract":
                text = await self.page.inner_text("body")
                return {"success": True, "action": "extract", "content": text[:3000]}

            elif action == "scroll":
                direction = value if value in ["up", "down"] else "down"
                delta = -500 if direction == "up" else 500
                await self.page.mouse.wheel(0, delta)
                await self.page.wait_for_timeout(500)
                return {"success": True, "action": "scroll", "direction": direction}

            elif action == "wait":
                ms = int(value) if value else 2000
                await self.page.wait_for_timeout(ms)
                return {"success": True, "action": "wait", "duration_ms": ms}

            elif action == "screenshot":
                b64 = await self.take_screenshot()
                return {"success": True, "action": "screenshot", "screenshot": b64}

            elif action == "type":
                await self.page.keyboard.type(value, delay=50)
                return {"success": True, "action": "type", "value": value}

            elif action == "press":
                await self.page.keyboard.press(value or "Enter")
                return {"success": True, "action": "press", "key": value}

            else:
                return {"success": False, "message": f"Unknown action: {action}"}

        except Exception as e:
            logger.error(f"Action failed: {action} | {e}")
            return {"success": False, "action": action, "error": str(e)}

automation_service = AutomationService()
