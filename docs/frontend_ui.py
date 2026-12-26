"""在 S6-E02 目录运行 python -m uvicorn frontend_ui:app --port 8001。"""
from pathlib import Path

from fastapi.responses import HTMLResponse

from api import app  # 复用已有的 POST /count


@app.get("/", response_class=HTMLResponse)
def home():
    page = Path(__file__).with_name("count.html").read_text(encoding="utf-8")
    # 仅由本机服务开启真实请求，线上讲义默认模拟。
    return page.replace('data-mode="demo"', 'data-mode="live"', 1)
