"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";

export default function ScreenPreview({ screenshot, watchMode, onScreenCapture }) {
        const [hasPermission, setHasPermission] = useState(false);
        const [stream, setStream] = useState(null);
        const videoRef = useRef(null);
        const canvasRef = useRef(null);
        const captureIntervalRef = useRef(null);

        const startCapture = useCallback(async () => {
                try {
                        const s = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
                        setStream(s);
                        setHasPermission(true);
                        if (videoRef.current) videoRef.current.srcObject = s;

                        s.getVideoTracks()[0].addEventListener("ended", () => {
                                setHasPermission(false);
                                setStream(null);
                        });
                } catch (e) {
                        console.error("Screen capture denied:", e);
                }
        }, []);

        useEffect(() => {
                if (stream && watchMode) {
                        captureIntervalRef.current = setInterval(() => {
                                captureFrame();
                        }, 5000);
                }
                return () => clearInterval(captureIntervalRef.current);
        }, [stream, watchMode]);

        const captureFrame = useCallback(() => {
                if (!videoRef.current || !canvasRef.current) return;
                const canvas = canvasRef.current;
                const video = videoRef.current;
                canvas.width = video.videoWidth || 1280;
                canvas.height = video.videoHeight || 800;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(video, 0, 0);
                const b64 = canvas.toDataURL("image/png").split(",")[1];
                onScreenCapture?.(b64);
        }, [onScreenCapture]);

        return (
                <div className="rounded-xl border border-cyan-500/20 bg-black/40 backdrop-blur-sm overflow-hidden h-64">
                        <div className="flex items-center justify-between px-4 py-2 border-b border-cyan-500/20">
                                <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${hasPermission ? "bg-green-400 animate-pulse" : "bg-gray-600"}`} />
                                        <span className="text-xs text-cyan-400 tracking-widest font-bold">SCREEN VISION</span>
                                </div>
                                <div className="flex gap-2">
                                        <button
                                                onClick={captureFrame}
                                                disabled={!hasPermission}
                                                className="text-xs px-2 py-1 border border-cyan-500/30 rounded text-cyan-400 hover:bg-cyan-500/10 disabled:opacity-30 transition-all"
                                        >
                                                📷 CAPTURE
                                        </button>
                                        {!hasPermission ? (
                                                <button
                                                        onClick={startCapture}
                                                        className="text-xs px-2 py-1 border border-green-500/30 rounded text-green-400 hover:bg-green-500/10 transition-all"
                                                >
                                                        START VISION
                                                </button>
                                        ) : (
                                                <button
                                                        onClick={() => { stream?.getTracks().forEach(t => t.stop()); setHasPermission(false); }}
                                                        className="text-xs px-2 py-1 border border-red-500/30 rounded text-red-400 hover:bg-red-500/10 transition-all"
                                                >
                                                        STOP
                                                </button>
                                        )}
                                </div>
                        </div>

                        <div className="relative h-[calc(100%-37px)] bg-gray-950 flex items-center justify-center">
                                {screenshot ? (
                                        <motion.img
                                                key={screenshot.slice(-20)}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                src={`data:image/png;base64,${screenshot}`}
                                                className="w-full h-full object-contain"
                                                alt="AI screen view"
                                        />
                                ) : hasPermission ? (
                                        <video ref={videoRef} autoPlay muted className="w-full h-full object-contain" />
                                ) : (
                                        <div className="text-center text-gray-600">
                                                <div className="text-4xl mb-2">🖥</div>
                                                <p className="text-xs">Click START VISION to enable screen capture</p>
                                        </div>
                                )}

                                {/* Scan line animation in watch mode */}
                                {watchMode && hasPermission && (
                                        <motion.div
                                                className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-70"
                                                animate={{ top: ["0%", "100%"] }}
                                                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                        />
                                )}
                                <canvas ref={canvasRef} className="hidden" />
                        </div>
                </div>
        );
}
