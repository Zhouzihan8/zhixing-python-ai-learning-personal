"""运行 python check.py。仅在临时副本中新建数据库。"""
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from fastapi.testclient import TestClient


def verify():
    from app import app
    a, b = TestClient(app), TestClient(app)
    base = {"board": "AI", "title": "搜索", "body": "例子"}
    assert a.post("/api/posts", json=base).status_code == 401
    for client, name in [(a, "lin"), (b, "li")]:
        account = {"name": name, "password": "only-for-test"}
        assert client.post("/api/users", json=account).status_code == 201
        assert client.post("/api/users", json=account).status_code == 409
        assert client.post("/api/session", json=dict(account, password="wrong-test")).status_code == 401
        assert client.post("/api/session", json=account).status_code == 200
    assert a.post("/api/posts", json=dict(base, title="   ")).status_code == 422
    assert a.post("/api/posts", json=dict(base, author_id=2)).status_code == 422
    for i in [2, 4, 3, 1]:
        assert a.post("/api/posts", json=dict(base, body="字"*i)).status_code == 201
    b.post("/api/posts", json=base)
    a.post("/api/posts", json=dict(base, board="Python"))
    a.post("/api/posts", json=dict(base, title="其他"))
    path = "/api/posts?author=lin&board=AI&q=搜索&sort=length"
    first = a.get(path).json()
    second = a.get(path+"&page=2").json()
    assert first["total"] == second["total"] == 4, "检查标题、作者和分区是否同时生效"
    assert [len(row["body"]) for row in first["items"]] == [4, 3, 2], "检查正文长度降序"
    assert [row["id"] for row in second["items"]] == [4]
    assert b.delete("/api/posts/1").status_code == 403
    assert a.delete("/api/posts/1").status_code == 200
    assert a.delete("/api/posts/1").status_code == 404
    assert a.get("/api/posts?page=0").status_code == 422
    assert a.get("/api/posts?q=不存在").json()["total"] == 0
    a.delete("/api/session")
    assert a.get("/api/session").json() is None
    print("通过：注册、登录、发布、筛选、排序、分页、权限、退出。还需在页面亲测翻页。")


if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        shutil.copy(Path(__file__).with_name("app.py"), folder)
        shutil.copy(__file__, folder)
        result = subprocess.run([sys.executable, "-c", "from check import verify; verify()"], cwd=folder)
        sys.exit(result.returncode)
