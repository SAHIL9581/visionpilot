# 🚀 VisionPilot — Autonomous Multimodal AI Computer Control Agent

> An AI agent that sees your screen, hears your voice, and controls your computer autonomously.

![VisionPilot Banner](https://img.shields.io/badge/VisionPilot-AI%20Agent-cyan?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.11+-blue?style=for-the-badge&logo=python)
![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![Gemini](https://img.shields.io/badge/Gemini-2.5%20Flash-orange?style=for-the-badge&logo=google)

---

## 🧠 What is VisionPilot?

VisionPilot is a production-grade multimodal AI agent that lets you control your computer using **natural language voice commands**. It sees your screen, understands UI elements, plans tasks, and executes them autonomously — like Jarvis for your PC.

### Example Commands
- *"Find the cheapest iPhone 15 on Amazon"*
- *"Book a hotel in Mumbai under ₹4000"*
- *"Send an email to my professor about the assignment"*
- *"Summarize this PDF and send it to Rahul"*

---

## ✨ Features

- 🎤 **Voice Control** — Speak commands naturally
- 👁 **Screen Vision** — AI analyzes your live screen via Gemini multimodal
- 🤖 **Multi-Agent Pipeline** — 6 specialized agents working in coordination
- 🌐 **Autonomous Web Navigation** — Playwright-powered browser control
- 🧠 **Vector Memory** — FAISS-powered persistent task memory
- 🔄 **Self-Correction** — Supervisor agent retries failed steps automatically
- 👁 **Watch Mode** — Ambient AI that monitors and proactively suggests
- ⚡ **Real-Time UI** — WebSocket-powered live agent reasoning display

---

## 🏗 Architecture

Voice Input → Speech-to-Text → Command Interpreter Agent
↓
Task Planner Agent
↓
Vision Analyzer Agent
↓
Action Executor Agent (Playwright)
↓
Supervisor Agent (Self-Correction)
↓
Memory Agent (FAISS)
↓
Frontend Real-Time Update

text

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, Tailwind CSS, Framer Motion |
| Backend | Python FastAPI, Uvicorn |
| AI | Google Gemini 2.5 Flash (multimodal) |
| Automation | Playwright (Chromium) |
| Memory | FAISS + Sentence Transformers |
| Communication | WebSockets |
| Voice | Web Speech API |
| Screen Capture | MediaDevices API |

---

## 📁 Project Structure

visionpilot/
├── backend/
│ ├── agents/ # 6 specialized AI agents
│ ├── api/ # FastAPI routes + WebSocket handler
│ ├── core/ # Config + Logger
│ ├── services/ # Gemini, Playwright, Screenshot
│ ├── data/ # FAISS index + screenshots
│ └── app.py # Entry point
├── frontend/
│ └── src/
│ ├── components/ # Dashboard, VoicePanel, AgentActivity...
│ ├── hooks/ # useVoice, useWebSocket
│ └── services/ # API + Socket clients
└── README.md

text

---

## ⚡ Quick Start

### Prerequisites
- Python 3.11+
- Node.js 20+
- Gemini API Key → [Get it free](https://aistudio.google.com/apikey)

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/visionpilot.git
cd visionpilot
2. Backend Setup
bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
playwright install chromium
Create backend/.env:

text
GEMINI_API_KEY=your_api_key_here
APP_NAME=VisionPilot
HOST=0.0.0.0
PORT=8000
FAISS_INDEX_PATH=data/faiss_index
SCREENSHOT_DIR=data/screenshots
MAX_RETRIES=3
3. Frontend Setup
bash
cd ../frontend
npm install
Create frontend/.env.local:

text
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_WS_URL=ws://localhost:8000/ws
4. Run
Terminal 1 — Backend:

bash
cd C:\Users\YourName\visionpilot
backend\venv\Scripts\activate
python -m backend.app
Terminal 2 — Frontend:

bash
cd frontend
npm run dev
Open http://localhost:3000 🎉

🎯 Demo Walkthrough
Open http://localhost:3000

Click START VISION to enable screen capture

Enable WATCH MODE toggle

Click 🎤 and say: "Find the cheapest iPhone 15 on Amazon"

Watch VisionPilot:

Parse your intent

Analyze your screen

Generate a step-by-step plan

Open browser and execute automatically

Self-correct any failures

Suggest next actions

backend\venv\Scripts\activate
python -m backend.app