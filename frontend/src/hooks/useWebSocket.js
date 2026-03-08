import { useEffect, useRef, useState, useCallback } from "react";
import socket from "@/services/socket";

export function useWebSocket() {
        const [connected, setConnected] = useState(false);
        const [events, setEvents] = useState([]);

        useEffect(() => {
                socket.connect();

                const offConn = socket.on("connected", () => setConnected(true));
                const offDisc = socket.on("disconnected", () => setConnected(false));
                const offAll = socket.on("*", (event, data) => {
                        setEvents((prev) => [...prev.slice(-99), { event, data, ts: Date.now() }]);
                });

                return () => {
                        offConn();
                        offDisc();
                        offAll();
                };
        }, []);

        const send = useCallback((event, data) => socket.send(event, data), []);
        const on = useCallback((event, cb) => socket.on(event, cb), []);

        const sendCommand = useCallback(
                (command) => {
                        if (!connected) {
                                console.error("WebSocket not connected");
                                return false;
                        }
                        send("command", { command });
                        return true;
                },
                [connected, send]
        );

        const sendScreenshot = useCallback(
                (b64) => send("screenshot", { screenshot: b64 }),
                [send]
        );

        const sendWatchAnalyze = useCallback(
                (b64) => send("watch_mode_analyze", { screenshot: b64 }),
                [send]
        );

        return { connected, events, send, on, sendCommand, sendScreenshot, sendWatchAnalyze };
}
