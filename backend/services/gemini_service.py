from google import genai
from google.genai import types
import json
import base64
import re
import asyncio
import time
from typing import Optional
from backend.core.config import settings
from backend.core.logger import get_logger

logger = get_logger("GeminiService")

client = genai.Client(api_key=settings.GEMINI_API_KEY)
MODEL = "gemini-2.5-flash"
FAST_MODEL = "gemini-2.5-flash"

# Rate limiter — max 4 calls/min to stay under free tier limit of 5
_call_times = []

async def _rate_limit():
    global _call_times
    now = time.time()
    _call_times = [t for t in _call_times if now - t < 60]
    if len(_call_times) >= 4:
        wait = 60 - (now - _call_times[0]) + 1
        logger.info(f"Rate limit: waiting {wait:.1f}s")
        await asyncio.sleep(wait)
        _call_times = []
    _call_times.append(time.time())

class GeminiService:
    def __init__(self):
        self.client = client
        self.model = MODEL

    def _extract_json(self, text: str) -> dict:
        try:
            return json.loads(text)
        except Exception:
            match = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
            if match:
                return json.loads(match.group(1))
            match = re.search(r"\{.*\}", text, re.DOTALL)
            if match:
                return json.loads(match.group(0))
        return {}

    async def interpret_command(self, command: str, history: list = []) -> dict:
        await _rate_limit()
        history_ctx = "\n".join([f"- {h}" for h in history[-5:]]) if history else "None"
        prompt = f"""
You are VisionPilot's Command Interpreter Agent.
User command: "{command}"
Recent task history: {history_ctx}

Return ONLY valid JSON:
{{
  "intent": "primary intent",
  "goal": "clear goal description",
  "category": "web_navigation|file_operation|communication|search|booking|other",
  "entities": {{"key": "value"}},
  "requires_browser": true,
  "requires_screen_capture": true,
  "complexity": "simple|moderate|complex",
  "steps": ["step1", "step2"]
}}
"""
        response = self.client.models.generate_content(model=FAST_MODEL, contents=prompt)
        return self._extract_json(response.text)

    async def analyze_screenshot(self, screenshot_b64: str, goal: str, current_step: str) -> dict:
        await _rate_limit()
        prompt = f"""
You are VisionPilot's Vision Analyzer Agent.
Current goal: "{goal}"
Current step: "{current_step}"

Analyze this screenshot and return ONLY valid JSON:
{{
  "page_description": "what is on screen",
  "relevant_elements": [
    {{"element_type": "button|input|link|text", "description": "...", "suggested_selector": "css or text"}}
  ],
  "current_state": "description of current UI state",
  "next_recommended_action": "what to do next",
  "goal_progress": "not_started|in_progress|near_complete|complete",
  "obstacles": ["any problems detected"],
  "suggested_playwright_action": {{
    "action": "click|fill|navigate|scroll|wait",
    "target": "selector or URL",
    "value": "optional value"
  }}
}}
"""
        img_data = base64.b64decode(screenshot_b64)
        response = self.client.models.generate_content(
            model=self.model,
            contents=[
                types.Part.from_text(text=prompt),
                types.Part.from_bytes(data=img_data, mime_type="image/png")
            ]
        )
        return self._extract_json(response.text)

    async def plan_task(self, command: str, intent: dict, screenshot_analysis: Optional[dict] = None) -> dict:
        await _rate_limit()
        screen_ctx = json.dumps(screenshot_analysis, indent=2) if screenshot_analysis else "Not available"
        prompt = f"""
You are VisionPilot's Task Planner Agent.
User command: "{command}"
Intent analysis: {json.dumps(intent, indent=2)}
Screen context: {screen_ctx}

Generate a detailed execution plan. Return ONLY valid JSON:
{{
  "plan_id": "unique_id",
  "goal": "overall goal",
  "estimated_steps": 5,
  "steps": [
    {{
      "step_id": 1,
      "action": "navigate|click|fill|search|extract|wait|screenshot",
      "description": "human readable description",
      "target": "URL or selector",
      "value": "optional input value",
      "expected_result": "what should happen",
      "fallback": "alternative action if this fails",
      "timeout_ms": 5000
    }}
  ],
  "success_criteria": "how to know task is complete",
  "estimated_duration_seconds": 30
}}
"""
        response = self.client.models.generate_content(model=self.model, contents=prompt)
        return self._extract_json(response.text)

    async def supervise_execution(self, step: dict, result: dict, screenshot_b64: Optional[str] = None) -> dict:
        await _rate_limit()
        result_clean = {k: v for k, v in result.items() if k != "screenshot"}
        prompt = f"""
You are VisionPilot's Supervisor Agent.
Executed step: {json.dumps(step)}
Result: {json.dumps(result_clean)}

Evaluate and return ONLY valid JSON:
{{
  "success": true,
  "confidence": 0.9,
  "issue_detected": null,
  "correction_needed": false,
  "corrective_action": {{
    "action": "skip",
    "new_target": null,
    "new_value": null,
    "reason": "step completed successfully"
  }},
  "proceed_to_next": true
}}
"""
        response = self.client.models.generate_content(model=FAST_MODEL, contents=prompt)
        return self._extract_json(response.text)

    async def generate_suggestion(self, screen_context: str, history: list) -> str:
        await _rate_limit()
        prompt = f"""
You are VisionPilot's Suggestion Engine.
Current screen context: {screen_context}
Recent actions: {history[-3:] if history else []}

Generate ONE proactive suggestion (max 20 words). Be helpful and specific.
Return only the suggestion text, no JSON.
"""
        response = self.client.models.generate_content(model=FAST_MODEL, contents=prompt)
        return response.text.strip()

gemini_service = GeminiService()
