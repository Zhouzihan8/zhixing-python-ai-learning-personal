"""与实验记录服务的 api.py 放在一起，复用其中的数据库和路由。"""
from pathlib import Path

from fastapi.responses import FileResponse

from api import app


@app.get("/")
def home():
    return FileResponse(Path(__file__).with_name("runs.html"))
