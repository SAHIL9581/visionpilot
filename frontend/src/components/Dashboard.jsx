"use client";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import VoicePanel from "./VoicePanel";
import AgentActivity from "./AgentActivity";
import ScreenPreview from "./ScreenPreview";
import CommandHistory from "./CommandHistory";
import AutomationViewer from "./AutomationViewer";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useVoice } from "@/hooks/useVoice";

export default function Dashboard() {
        const { connected, send, on } = useWebSocket();
        const [command, setCommand] = useState("");
        const [agentLogs, setAgentLogs] = useState([]);
        const [taskPlan, setTaskPlan] = useState(null);
        const [currentStep, setCurrentStep] = useState(null);
        const [completedSteps, setCompletedSteps] = useState([]);
        const [screenshot, setScreenshot] = useState(null);
        const [suggestion, setSuggestion] = useState(null);
        const [isExecuting, setIsExecuting] = useState(false);
        const [history, setHistory] = useState([]);
        const [taskStatus, setTaskStatus] = useState(null);
        const [voiceError, setVoiceError] = useState(null);

        // WebSocket listeners
        useEffect(() => {
                const subs = [
                        on("agent_update", (data) =>
                                setAgentLogs((prev) => [...prev.slice(-49), { ...data, ts: Date.now() }])
                        ),
                        on("plan_ready", (data) => {
                                setTaskPlan(data.plan);
                                setCompletedSteps([]);
                        }),
                        on("step_start", (data) => setCurrentStep(data.step)),
                        on("step_complete", (data) =>
                                setCompletedSteps((prev) => [...prev, data.step])
                        ),
                        on("screenshot_update", (data) => setScreenshot(data.screenshot)),
                        on("suggestion", (data) => setSuggestion(data.text)),
                        on("task_complete", (data) => {
                                setIsExecuting(false);
                                setCurrentStep(null);
                                setTaskStatus(data);
                                setHistory((prev) => [
                                        { command: data.command, success: data.success, ts: Date.now() },
                                        ...prev.slice(0, 49),
                                ]);
                        }),
                        on("task_error", (data) => {
                                setIsExecuting(false);
                                setTaskStatus({ success: false, ...data });
                        }),
                ];
                return () => subs.forEach((unsub) => unsub?.());
        }, [on]);

        const handleCommand = useCallback(
                (cmd) => {
                        const trimmed = cmd.trim();
                        if (!trimmed || isExecuting) return;
                        setIsExecuting(true);
                        setTaskPlan(null);
                        setAgentLogs([]);
                        setCompletedSteps([]);
                        setTaskStatus(null);
                        setSuggestion(null);
                        setVoiceError(null);
                        send("command", { command: trimmed });
                        setCommand("");
                },
                [isExecuting, send]
        );

        const { listening, transcript, startListening, stopListening } = useVoice({
                onResult: (text) => {
                        setCommand(text);
                        handleCommand(text);
                },
                onError: (err) => {
                        setVoiceError(err);
                        setTimeout(() => setVoiceError(null), 4000);
                },
        });

        return (
                <div className="min-h-screen bg-[#050a14] text-white font-mono overflow-hidden">
                        {/* Background grid */}
                        <div className="fixed inset-0 bg-[url('/grid.svg')] opacity-5 pointer-events-none" />

                        {/* Top Navigation */}
                        <nav className="relative z-10 flex items-center justify-between px-6 py-3 border-b border-cyan-500/20 bg-black/40 backdrop-blur-md">
                                <div className="flex items-center gap-3">
                                        <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                                                className="w-8 h-8 border-2 border-cyan-400 rounded-full border-t-transparent"
                                        />
                                        <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent tracking-widest">
                                                VISIONPILOT
                                        </span>
                                        <span className="text-xs text-gray-500 tracking-widest">
                                                v1.0 · AUTONOMOUS AI
                                        </span>
                                </div>
                                <div className="flex items-center gap-4">
                                        <motion.div
                                                animate={{ opacity: connected ? [1, 0.3, 1] : 1 }}
                                                transition={{ duration: 2, repeat: Infinity }}
                                                className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs ${connected
                                                                ? "border-green-500/50 text-green-400 bg-green-500/10"
                                                                : "border-red-500/50 text-red-400 bg-red-500/10"
                                                        }`}
                                        >
                                                <div
                                                        className={`w-2 h-2 rounded-full ${connected ? "bg-green-400" : "bg-red-400"
                                                                }`}
                                                />
                                                {connected ? "ONLINE" : "OFFLINE"}
                                        </motion.div>
                                </div>
                        </nav>

                        {/* Main Grid */}
                        <div className="relative z-10 grid grid-cols-12 gap-3 p-4 h-[calc(100vh-57px-64px)]">
                                {/* Left Panel */}
                                <div className="col-span-3 flex flex-col gap-3 overflow-hidden">
                                        <CommandHistory history={history} />
                                        <VoicePanel
                                                listening={listening}
                                                transcript={transcript}
                                                onToggle={listening ? stopListening : startListening}
                                                error={voiceError}
                                        />
                                </div>

                                {/* Center Panel */}
                                <div className="col-span-6 flex flex-col gap-3 overflow-hidden">
                                        <ScreenPreview
                                                screenshot={screenshot}
                                                watchMode={false}
                                                onScreenCapture={(b64) => send("screenshot", { screenshot: b64 })}
                                        />
                                        <AgentActivity
                                                logs={agentLogs}
                                                isExecuting={isExecuting}
                                                taskStatus={taskStatus}
                                        />
                                </div>

                                {/* Right Panel */}
                                <div className="col-span-3 flex flex-col gap-3 overflow-hidden">
                                        <AutomationViewer
                                                plan={taskPlan}
                                                currentStep={currentStep}
                                                completedSteps={completedSteps}
                                                isExecuting={isExecuting}
                                        />
                                        <AnimatePresence>
                                                {suggestion && (
                                                        <motion.div
                                                                initial={{ opacity: 0, y: 20 }}
                                                                animate={{ opacity: 1, y: 0 }}
                                                                exit={{ opacity: 0, y: -20 }}
                                                                className="p-3 rounded-xl border border-purple-500/30 bg-purple-500/10 backdrop-blur-sm"
                                                        >
                                                                <div className="text-xs text-purple-400 mb-1 tracking-wider">
                                                                        💡 AI SUGGESTION
                                                                </div>
                                                                <p className="text-sm text-purple-200">{suggestion}</p>
                                                                <button
                                                                        onClick={() => setSuggestion(null)}
                                                                        className="mt-2 text-xs text-gray-500 hover:text-gray-300"
                                                                >
                                                                        dismiss
                                                                </button>
                                                        </motion.div>
                                                )}
                                        </AnimatePresence>
                                </div>
                        </div>

                        {/* Bottom Bar */}
                        <div className="fixed bottom-0 left-0 right-0 z-20 p-4 bg-black/60 backdrop-blur-md border-t border-cyan-500/20">
                                <div className="flex items-center gap-3 max-w-6xl mx-auto">
                                        {/* Mic Button */}
                                        <motion.button
                                                whileTap={{ scale: 0.95 }}
                                                onClick={listening ? stopListening : startListening}
                                                className={`relative w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${listening
                                                                ? "border-red-500 bg-red-500/20 text-red-400"
                                                                : "border-cyan-500/50 bg-cyan-500/10 text-cyan-400 hover:border-cyan-400"
                                                        }`}
                                        >
                                                {listening && (
                                                        <motion.div
                                                                className="absolute inset-0 rounded-full border-2 border-red-400"
                                                                animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }}
                                                                transition={{ duration: 1.5, repeat: Infinity }}
                                                        />
                                                )}
                                                🎤
                                        </motion.button>

                                        {/* Input */}
                                        <div className="flex-1 relative">
                                                <input
                                                        value={listening ? transcript : command}
                                                        onChange={(e) => !listening && setCommand(e.target.value)}
                                                        onKeyDown={(e) => e.key === "Enter" && handleCommand(command)}
                                                        placeholder={
                                                                listening
                                                                        ? "🎤 Listening..."
                                                                        : "Type a command or speak... (e.g. 'Find cheapest iPhone 15 on Amazon')"
                                                        }
                                                        className="w-full bg-white/5 border border-cyan-500/30 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:bg-white/10 transition-all"
                                                />
                                                {isExecuting && (
                                                        <motion.div
                                                                className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1"
                                                                animate={{ opacity: [1, 0.3, 1] }}
                                                                transition={{ duration: 1, repeat: Infinity }}
                                                        >
                                                                {[0, 1, 2].map((i) => (
                                                                        <motion.div
                                                                                key={i}
                                                                                className="w-1.5 h-1.5 bg-cyan-400 rounded-full"
                                                                                animate={{ scaleY: [1, 2, 1] }}
                                                                                transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                                                                        />
                                                                ))}
                                                        </motion.div>
                                                )}
                                        </div>

                                        {/* Execute Button */}
                                        <motion.button
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => handleCommand(command)}
                                                disabled={isExecuting || !command.trim()}
                                                className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-sm font-bold tracking-wider transition-all"
                                        >
                                                {isExecuting ? "EXECUTING..." : "EXECUTE ▶"}
                                        </motion.button>
                                </div>

                                {/* Voice error toast */}
                                <AnimatePresence>
                                        {voiceError && (
                                                <motion.p
                                                        initial={{ opacity: 0, y: 10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0 }}
                                                        className="text-center text-xs text-red-400 mt-2"
                                                >
                                                        ⚠️ {voiceError}
                                                </motion.p>
                                        )}
                                </AnimatePresence>
                        </div>
                </div>
        );
}
