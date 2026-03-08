import json
import os
import numpy as np
import faiss
from pathlib import Path
from datetime import datetime
from sentence_transformers import SentenceTransformer
from backend.core.config import settings
from backend.core.logger import get_logger

logger = get_logger("MemoryAgent")
Path(settings.FAISS_INDEX_PATH).mkdir(parents=True, exist_ok=True)

class MemoryAgent:
    name = "Memory"
    DIMENSION = 384

    def __init__(self):
        self.model = SentenceTransformer("all-MiniLM-L6-v2")
        self.index = faiss.IndexFlatL2(self.DIMENSION)
        self.memories: list = []
        self._load()

    def _load(self):
        idx_path = Path(settings.FAISS_INDEX_PATH) / "index.bin"
        mem_path = Path(settings.FAISS_INDEX_PATH) / "memories.json"
        if idx_path.exists() and mem_path.exists():
            self.index = faiss.read_index(str(idx_path))
            with open(mem_path) as f:
                self.memories = json.load(f)
            logger.info(f"Loaded {len(self.memories)} memories")

    def _save(self):
        faiss.write_index(self.index, str(Path(settings.FAISS_INDEX_PATH) / "index.bin"))
        with open(Path(settings.FAISS_INDEX_PATH) / "memories.json", "w") as f:
            json.dump(self.memories, f, indent=2)

    def store(self, command: str, plan: dict, result: str, success: bool):
        embedding = self.model.encode([command])[0].astype("float32")
        self.index.add(np.array([embedding]))
        self.memories.append({
            "command": command,
            "goal": plan.get("goal", ""),
            "steps_count": len(plan.get("steps", [])),
            "success": success,
            "result_summary": result[:300],
            "timestamp": datetime.now().isoformat()
        })
        self._save()
        logger.info(f"Memory stored: '{command}' | success={success}")

    def search(self, query: str, top_k: int = 3) -> list:
        if len(self.memories) == 0:
            return []
        embedding = self.model.encode([query])[0].astype("float32")
        distances, indices = self.index.search(np.array([embedding]), min(top_k, len(self.memories)))
        results = []
        for i, idx in enumerate(indices[0]):
            if idx < len(self.memories):
                mem = self.memories[idx].copy()
                mem["relevance_score"] = float(1 / (1 + distances[0][i]))
                results.append(mem)
        return results

    def get_history(self) -> list:
        return self.memories[-20:]

memory_agent = MemoryAgent()
