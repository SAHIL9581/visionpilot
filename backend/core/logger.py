import logging
import sys
from datetime import datetime
from pathlib import Path

Path("logs").mkdir(exist_ok=True)

def get_logger(name: str) -> logging.Logger:
    logger = logging.getLogger(name)
    logger.setLevel(logging.DEBUG)

    fmt = logging.Formatter(
        "%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S"
    )

    # Fix: force UTF-8 on Windows terminal
    ch = logging.StreamHandler(stream=open(sys.stdout.fileno(), mode='w', encoding='utf-8', buffering=1))
    ch.setFormatter(fmt)

    fh = logging.FileHandler(
        f"logs/visionpilot_{datetime.now().strftime('%Y%m%d')}.log",
        encoding='utf-8'
    )
    fh.setFormatter(fmt)

    if not logger.handlers:
        logger.addHandler(ch)
        logger.addHandler(fh)

    return logger
