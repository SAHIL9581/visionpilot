"use client";
import { motion, AnimatePresence } from "framer-motion";

export default function CommandHistory({ history }) {
        return (
                <div className="flex-1 rounded-xl border border-cyan-500/20 bg-black/40 backdrop-blur-sm overflow-hidden flex flex-col">
                        <div className="px-4 py-2 border-b border-cyan-500/20">
                                <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-blue-400" />
                                        <span className="text-xs text-cyan-400 tracking-widest font-bold">COMMAND HISTORY</span>
                                </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-3 space-y-2">
                                <AnimatePresence>
                                        {history.length === 0 ? (
                                                <p className="text-xs text-gray-600 text-center py-4">No commands yet</p>
                                        ) : (
                                                history.map((item, i) => (
                                                        <motion.div
                                                                key={item.ts}
                                                                initial={{ opacity: 0, y: -10 }}
                                                                animate={{ opacity: 1, y: 0 }}
                                                                className="p-2 rounded-lg bg-white/3 border border-gray-800 hover:border-cyan-500/30 transition-all cursor-default"
                                                        >
                                                                <p className="text-xs text-gray-300 truncate">{item.command}</p>
                                                                <div className="flex items-center gap-2 mt-1">
                                                                        <span className={`text-xs ${item.success ? "text-green-500" : "text-red-500"}`}>
                                                                                {item.success ? "✓ done" : "✗ failed"}
                                                                        </span>
                                                                        <span className="text-xs text-gray-600">{new Date(item.ts).toLocaleTimeString()}</span>
                                                                </div>
                                                        </motion.div>
                                                ))
                                        )}
                                </AnimatePresence>
                        </div>
                </div>
        );
}
