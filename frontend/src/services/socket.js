import { io } from "socket.io-client";

class VisionPilotSocket {
        constructor() {
                this.ws = null;
                this.listeners = {};
                this.reconnectAttempts = 0;
                this.maxReconnect = 5;
        }

        connect(url = "ws://localhost:8000/ws") {
                this.ws = new WebSocket(url);

                this.ws.onopen = () => {
                        console.log("🟢 VisionPilot connected");
                        this.reconnectAttempts = 0;
                        this._emit("connected", {});
                        this._startPing();
                };

                this.ws.onmessage = (e) => {
                        try {
                                const msg = JSON.parse(e.data);
                                this._emit(msg.event, msg.data);
                        } catch (err) {
                                console.error("WS parse error", err);
                        }
                };

                this.ws.onclose = () => {
                        console.log("🔴 WS disconnected");
                        this._emit("disconnected", {});
                        this._attemptReconnect(url);
                };

                this.ws.onerror = (e) => {
                        console.error("WS error", e);
                };
        }

        _startPing() {
                this.pingInterval = setInterval(() => {
                        if (this.ws?.readyState === WebSocket.OPEN) {
                                this.send("ping", { ts: Date.now() });
                        }
                }, 30000);
        }

        _attemptReconnect(url) {
                if (this.reconnectAttempts < this.maxReconnect) {
                        this.reconnectAttempts++;
                        const delay = this.reconnectAttempts * 1500;
                        console.log(`Reconnecting in ${delay}ms... (${this.reconnectAttempts}/${this.maxReconnect})`);
                        setTimeout(() => this.connect(url), delay);
                }
        }

        send(event, data) {
                if (this.ws?.readyState === WebSocket.OPEN) {
                        this.ws.send(JSON.stringify({ event, data }));
                }
        }

        on(event, callback) {
                if (!this.listeners[event]) this.listeners[event] = [];
                this.listeners[event].push(callback);
                return () => this.off(event, callback);
        }

        off(event, callback) {
                if (this.listeners[event]) {
                        this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
                }
        }

        _emit(event, data) {
                (this.listeners[event] || []).forEach(cb => cb(data));
                (this.listeners["*"] || []).forEach(cb => cb(event, data));
        }

        disconnect() {
                clearInterval(this.pingInterval);
                this.ws?.close();
        }
}

export const socket = new VisionPilotSocket();
export default socket;
