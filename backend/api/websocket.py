import json
import asyncio
from fastapi import WebSocket, WebSocketDisconnect
from backend.agents.command_agent import command_agent
from backend.agents.vision_agent import vision_agent
from backend.agents.planner_agent import planner_agent
from backend.agents.executor_agent import executor_agent
from backend.agents.supervisor_agent import supervisor_agent
from backend.agents.memory_agent import memory_agent
from backend.services.screenshot_service import screenshot_service
from backend.services.automation_service import automation_service
from backend.services.gemini_service import gemini_service
from backend.core.config import settings
from backend.core.logger import get_logger

logger = get_logger("WebSocket")

class ConnectionManager:
    def __init__(self):
        self.active: list[WebSocket] = []

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active.append(ws)

    def disconnect(self, ws: WebSocket):
        if ws in self.active:
            self.active.remove(ws)

    async def send(self, ws: WebSocket, data: dict):
        try:
            await ws.send_text(json.dumps(data))
        except Exception:
            pass

manager = ConnectionManager()

async def emit(ws: WebSocket, event: str, data: dict):
    await manager.send(ws, {"event": event, "data": data})

async def handle_command(ws: WebSocket, command: str):
    history = [m["command"] for m in memory_agent.get_history()]

    try:
        # Step 1: Interpret
        await emit(ws, "agent_update", {"agent": "CommandInterpreter", "status": "thinking", "message": f"Understanding: '{command}'"})
        intent = await command_agent.run(command, history)
        await emit(ws, "agent_update", {"agent": "CommandInterpreter", "status": "done", "result": intent})

        # Step 2: Screen context (optional)
        screenshot_b64 = screenshot_service.get_latest()
        screen_analysis = {}
        if screenshot_b64:
            await emit(ws, "agent_update", {"agent": "VisionAnalyzer", "status": "thinking", "message": "Analyzing screen..."})
            screen_analysis = await vision_agent.run(screenshot_b64, intent.get("goal", command))
            await emit(ws, "agent_update", {"agent": "VisionAnalyzer", "status": "done", "result": screen_analysis})

        # Step 3: Plan
        await emit(ws, "agent_update", {"agent": "TaskPlanner", "status": "thinking", "message": "Generating execution plan..."})
        plan = await planner_agent.run(command, intent, screen_analysis)
        await emit(ws, "agent_update", {"agent": "TaskPlanner", "status": "done", "result": plan})
        await emit(ws, "plan_ready", {"plan": plan})

        # Step 4: Start browser
        if intent.get("requires_browser", False):
            await automation_service.start()

        # Step 5: Execute steps
        steps = plan.get("steps", [])
        overall_success = True
        retries = 0
        step_index = 0

        while step_index < len(steps):
            step = steps[step_index]
            await emit(ws, "step_start", {"step": step, "index": step_index, "total": len(steps)})
            await emit(ws, "agent_update", {"agent": "ActionExecutor", "status": "executing", "message": step.get("description", "")})

            result = await executor_agent.run(step)

            await emit(ws, "agent_update", {"agent": "Supervisor", "status": "thinking", "message": "Evaluating result..."})
            evaluation = await supervisor_agent.evaluate(step, result, None)
            await emit(ws, "agent_update", {"agent": "Supervisor", "status": "done", "result": evaluation})

            if result.get("screenshot"):
                await emit(ws, "screenshot_update", {"screenshot": result["screenshot"]})

            if evaluation.get("success") or evaluation.get("proceed_to_next"):
                await emit(ws, "step_complete", {"step": step, "index": step_index, "result": result})
                step_index += 1
                retries = 0
            else:
                correction = evaluation.get("corrective_action", {})
                if correction.get("action") == "retry" and retries < settings.MAX_RETRIES:
                    retries += 1
                    await emit(ws, "agent_update", {"agent": "Supervisor", "status": "correcting", "message": f"Retrying ({retries}/{settings.MAX_RETRIES}): {correction.get('reason', '')}"})
                    if correction.get("new_target"):
                        step["target"] = correction["new_target"]
                    if correction.get("new_value"):
                        step["value"] = correction["new_value"]
                    await asyncio.sleep(2)
                elif correction.get("action") == "abort":
                    overall_success = False
                    await emit(ws, "task_error", {"message": f"Task aborted at step {step_index + 1}", "reason": correction.get("reason")})
                    break
                else:
                    step_index += 1
                    retries = 0

        # Step 6: Memory
        memory_agent.store(command, plan, "completed" if overall_success else "failed", overall_success)

        # Step 7: Suggestion (only if success, skip if quota might be low)
        if overall_success:
            try:
                suggestion = await gemini_service.generate_suggestion(
                    screen_analysis.get("page_description", "task completed"),
                    history
                )
                await emit(ws, "suggestion", {"text": suggestion})
            except Exception:
                await emit(ws, "suggestion", {"text": "Task completed! Try another command."})

        await emit(ws, "task_complete", {
            "success": overall_success,
            "command": command,
            "steps_executed": step_index,
            "goal": plan.get("goal", "")
        })

    except Exception as e:
        logger.error(f"Command failed: {e}")
        await emit(ws, "task_error", {"message": str(e)})

async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    logger.info("WebSocket client connected")
    try:
        while True:
            raw = await websocket.receive_text()
            data = json.loads(raw)
            event = data.get("event")

            if event == "command":
                command = data.get("data", {}).get("command", "")
                if command:
                    asyncio.create_task(handle_command(websocket, command))

            elif event == "screenshot":
                b64 = data.get("data", {}).get("screenshot", "")
                if b64:
                    screenshot_service.store_screenshot(b64)

            elif event == "watch_mode_analyze":
                b64 = data.get("data", {}).get("screenshot", "")
                if b64:
                    screenshot_service.store_screenshot(b64)
                    try:
                        analysis = await vision_agent.run(b64, "passive monitoring")
                        suggestion = await gemini_service.generate_suggestion(
                            analysis.get("page_description", ""),
                            []
                        )
                        await emit(websocket, "watch_suggestion", {"analysis": analysis, "suggestion": suggestion})
                    except Exception as e:
                        logger.error(f"Watch mode error: {e}")

            elif event == "ping":
                await emit(websocket, "pong", {"ts": data.get("data", {}).get("ts")})

    except WebSocketDisconnect:
        manager.disconnect(websocket)
        logger.info("Client disconnected")
    except Exception as e:
        logger.error(f"WS error: {e}")
        manager.disconnect(websocket)
