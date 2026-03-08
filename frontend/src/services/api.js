const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

async function request(path, options = {}) {
        const res = await fetch(`${BASE_URL}${path}`, {
                headers: { "Content-Type": "application/json", ...options.headers },
                ...options,
        });
        if (!res.ok) throw new Error(`API error ${res.status}`);
        return res.json();
}

export const api = {
        health: () => request("/health"),
        getHistory: () => request("/memory/history"),
        searchMemory: (q) => request(`/memory/search?query=${encodeURIComponent(q)}`),
        uploadScreenshot: (b64) => request("/screenshot", { method: "POST", body: JSON.stringify({ screenshot: b64 }) }),
        startAutomation: () => request("/automation/start", { method: "POST" }),
        stopAutomation: () => request("/automation/stop", { method: "POST" }),
};

export default api;
