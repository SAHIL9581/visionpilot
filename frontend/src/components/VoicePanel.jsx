"use client";
import { motion, AnimatePresence } from "framer-motion";

export default function VoicePanel({ listening, transcript, onToggle, error }) {
        return (
                <div className="flex flex-col items-center gap-2 p-3">
                        {/* Mic Button */}
                        <motion.button
                                onClick={onToggle}
                                whileTap={{ scale: 0.9 }}
                                className={`w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all ${listening
                                        ? "bg-red-500 shadow-lg shadow-red-500/50 animate-pulse"
                                        : "bg-gray-700 hover:bg-gray-600"
                                        }`}
                        >
                                🎤
                        </motion.button>

                        {/* Status Text */}
                        <AnimatePresence mode="wait">
                                <motion.p
                                        key={listening ? "listening" : "idle"}
                                        initial={{ opacity: 0, y: 4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -4 }}
                                        className="text-xs text-center font-mono"
                                >
                                        {error ? (
                                                <span className="text-red-400">{error}</span>
                                        ) : listening ? (
                                                <span className="text-green-400">
                                                        {transcript || "Listening..."}
                                                </span>
                                        ) : (
                                                <span className="text-gray-400">Click 🎤 to speak</span>
                                        )}
                                </motion.p>
                        </AnimatePresence>

                        {/* Live waveform dots */}
                        {listening && (
                                <div className="flex gap-1 items-center h-4">
                                        {[0, 1, 2, 3, 4].map((i) => (
                                                <motion.div
                                                        key={i}
                                                        className="w-1 bg-green-400 rounded-full"
                                                        animate={{ height: ["4px", "12px", "4px"] }}
                                                        transition={{
                                                                duration: 0.6,
                                                                repeat: Infinity,
                                                                delay: i * 0.1,
                                                        }}
                                                />
                                        ))}
                                </div>
                        )}
                </div>
        );
}
