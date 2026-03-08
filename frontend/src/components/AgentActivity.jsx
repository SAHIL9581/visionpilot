"use client";
import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const AGENT_COLORS = {
        CommandInterpreter: "cyan",
        VisionAnalyzer: "green",
        TaskPlanner: "yellow",
        ActionExecutor: "orange",
        Supervisor: "purple",
        Memory: "pink",
};

const STATUS_ICONS = {
        thinking: "🧠",
        done: "✅",
        executing: "⚡",
        correcting: "🔄",
        error: "❌",
};

export default function AgentActivity({ logs, isExecuting, taskStatus }) {
        const scrollRef = useRef(null);

        useEffect(() => {
                if (scrollRef.current) {
                        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
                }
        }, [logs]);

        return (
                <div className="flex-1 rounded-xl border border-cyan-500/20 bg-black/40 backdrop-blur-sm overflow-hidden flex flex-col">
                        <div className="flex items-center justify-between px-4 py-2 border-b border-cyan-500/20">
                                <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                                        <span className="text-xs text-cyan-400 tracking-widest font-bold">AGENT REASONING</span>
                                </div>
                                {isExecuting && (
                                        <motion.span
                                                animate={{ opacity: [1, 0.3, 1] }}
                                                transition={{ duration: 0.8, repeat: Infinity }}
                                                className="text-xs text-yellow-400"
                                        >
                                                ● ACTIVE
                                        </motion.span>
                                )}
                                {taskStatus && (
                                        <span className={`text-xs ${taskStatus.success ? "text-green-400" : "text-red-400"}`}>
                                                {taskStatus.success ? "✅ COMPLETE" : "❌ FAILED"}
                                        </span>
                                )}
                        </div>

                        <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-cyan-900">
                                <AnimatePresence mode="popLayout">
                                        {logs.map((log, i) => {
                                                const color = AGENT_COLORS[log.agent] || "gray";
                                                return (
                                                        <motion.div
                                                                key={`${log.ts}-${i}`}
                                                                initial={{ opacity: 0, x: -20 }}
                                                                animate={{ opacity: 1, x: 0 }}
                                                                exit={{ opacity: 0 }}
                                                                className={`flex gap-2 p-2 rounded-lg bg-${color}-500/5 border border-${color}-500/20`}
                                                        >
                                                                <span className="text-base">{STATUS_ICONS[log.status] || "🔹"}</span>
                                                                <div className="flex-1 min-w-0">
                                                                        <div className="flex items-center gap-2">
                                                                                <span className={`text-xs font-bold text-${color}-400`}>{log.agent}</span>
                                                                                <span className="text-xs text-gray-600">{new Date(log.ts).toLocaleTimeString()}</span>
                                                                        </div>
                                                                        <p className="text-xs text-gray-300 truncate">{log.message}</p>
                                                                </div>
                                                        </motion.div>
                                                );
                                        })}
                                </AnimatePresence>

                                {isExecuting && (
                                        <motion.div
                                                animate={{ opacity: [0.5, 1, 0.5] }}
                                                transition={{ duration: 1.5, repeat: Infinity }}
                                                className="flex items-center gap-2 p-2"
                                        >
                                                <div className="flex gap-1">
                                                        {[0, 1, 2].map(i => (
                                                                <motion.div
                                                                        key={i}
                                                                        className="w-1 h-4 bg-cyan-400 rounded-full"
                                                                        animate={{ scaleY: [0.4, 1, 0.4] }}
                                                                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                                                                />
                                                        ))}
                                                </div>
                                                <span className="text-xs text-cyan-400">AI thinking...</span>
                                        </motion.div>
                                )}
                        </div>
                </div>
        );
}
