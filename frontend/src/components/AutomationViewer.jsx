"use client";
import { motion, AnimatePresence } from "framer-motion";

const ACTION_ICONS = {
        navigate: "🌐",
        click: "👆",
        fill: "✏️",
        search: "🔍",
        extract: "📋",
        scroll: "⬇️",
        wait: "⏳",
        screenshot: "📷",
        type: "⌨️",
};

export default function AutomationViewer({ plan, currentStep, completedSteps, isExecuting }) {
        const steps = plan?.steps || [];
        const completedIds = completedSteps.map(s => s.step_id);

        return (
                <div className="flex-1 rounded-xl border border-purple-500/20 bg-black/40 backdrop-blur-sm overflow-hidden flex flex-col">
                        <div className="px-4 py-2 border-b border-purple-500/20 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                                        <span className="text-xs text-purple-400 tracking-widest font-bold">TASK EXECUTOR</span>
                                </div>
                                {plan && (
                                        <span className="text-xs text-gray-500">
                                                {completedIds.length}/{steps.length} steps
                                        </span>
                                )}
                        </div>

                        <div className="flex-1 overflow-y-auto p-3 space-y-2">
                                {plan && (
                                        <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20 mb-3">
                                                <p className="text-xs text-purple-300 font-bold">{plan.goal}</p>
                                                <p className="text-xs text-gray-500 mt-1">~{plan.estimated_duration_seconds}s estimated</p>
                                        </div>
                                )}

                                <AnimatePresence>
                                        {steps.map((step, i) => {
                                                const isDone = completedIds.includes(step.step_id);
                                                const isCurrent = currentStep?.step_id === step.step_id;

                                                return (
                                                        <motion.div
                                                                key={step.step_id}
                                                                initial={{ opacity: 0, x: 20 }}
                                                                animate={{ opacity: 1, x: 0 }}
                                                                transition={{ delay: i * 0.05 }}
                                                                className={`flex gap-2 p-2 rounded-lg border transition-all ${isCurrent ? "border-yellow-500/50 bg-yellow-500/10" :
                                                                                isDone ? "border-green-500/30 bg-green-500/5 opacity-60" :
                                                                                        "border-gray-700/30 bg-white/2"
                                                                        }`}
                                                        >
                                                                <span className="text-sm">{ACTION_ICONS[step.action] || "🔹"}</span>
                                                                <div className="flex-1 min-w-0">
                                                                        <p className="text-xs text-gray-300 truncate">{step.description}</p>
                                                                        <p className="text-xs text-gray-600 truncate">{step.target}</p>
                                                                </div>
                                                                <div className="flex-shrink-0">
                                                                        {isDone && <span className="text-green-400 text-xs">✓</span>}
                                                                        {isCurrent && (
                                                                                <motion.span
                                                                                        animate={{ opacity: [1, 0, 1] }}
                                                                                        transition={{ duration: 0.8, repeat: Infinity }}
                                                                                        className="text-yellow-400 text-xs"
                                                                                >
                                                                                        ●
                                                                                </motion.span>
                                                                        )}
                                                                </div>
                                                        </motion.div>
                                                );
                                        })}
                                </AnimatePresence>

                                {!plan && !isExecuting && (
                                        <div className="text-center text-gray-600 py-8">
                                                <div className="text-3xl mb-2">🤖</div>
                                                <p className="text-xs">Awaiting command...</p>
                                        </div>
                                )}
                        </div>
                </div>
        );
}
