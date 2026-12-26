"""在从零版目录运行 python check_stage.py 8。只在临时目录运行本人编写的 app.py。"""
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory


def verify(stage):
    from fastapi.testclient import TestClient
    from app import app

    def expect(response, code, step):
        if response.status_code != code:
            raise AssertionError(f"{step} 应返回 {code}，实际 {response.status_code}。{response.text[:180]}")
        return response.json()

    client = TestClient(app)
    if stage >= 8:
        home = client.get("/")
        assert home.status_code == 200 and "text/html" in home.headers["content-type"], "检查 GET / 是否提供 index.html"
    if stage < 10:
        post = {"title": "第一帖"}
        if stage >= 8:
            post.update(board="AI", body="观察一次请求")
        expect(client.post("/api/posts", json={}), 422, "缺少标题")
        expect(client.post("/api/posts", json=post), 201, "创建帖子")
        rows = expect(client.get("/api/posts"), 200, "读取列表")["items"]
        assert any(all(row.get(k) == v for k, v in post.items()) for row in rows), "查回的记录缺少刚提交的字段"
        if stage == 9:
            import importlib
            import app as module
            new_client = TestClient(importlib.reload(module).app)
            saved = expect(new_client.get("/api/posts"), 200, "重新加载应用")["items"]
            assert rows == saved, "重新加载后记录不一致，检查数据库路径、提交与读取"
        return

    account = {"name": "lin", "password": "class-test-only"}
    expect(client.post("/api/users", json=account), 201, "注册")
    expect(client.post("/api/users", json=account), 409, "重名注册")
    expect(client.post("/api/session", json=dict(account, password="wrong-password")), 401, "错误密码")
    expect(client.post("/api/session", json=account), 200, "登录")
    me = expect(client.get("/api/session"), 200, "检查会话")
    assert me and me["name"] == "lin" and not any("password" in key for key in me), "当前用户不符或返回了密码字段"
    if stage >= 11:
        guest = TestClient(app)
        post = {"title": "联调", "body": "示例", "board": "AI"}
        expect(guest.post("/api/posts", json=post), 401, "未登录发帖")
        expect(client.post("/api/posts", json=dict(post, author_id=99)), 422, "拒绝额外的作者字段")
        pid = expect(client.post("/api/posts", json=post), 201, "登录后发帖")["id"]
        rows = expect(guest.get("/api/posts"), 200, "访客查看")["items"]
        assert any(r["id"] == pid and r["author"] == "lin" for r in rows), "检查用户与帖子表的 JOIN"
        expect(client.delete(f"/api/posts/{pid}"), 200, "本人删除")
    expect(client.delete("/api/session"), 200, "退出")
    assert client.get("/api/session").json() is None, "退出后仍能查到登录状态"


def extension():
    from fastapi.testclient import TestClient
    from app import app

    c = TestClient(app)
    user = {"name": "writer", "password": "class-test-only"}
    assert c.post("/api/users", json=user).status_code == 201
    assert c.post("/api/session", json=user).status_code == 200
    for n in [2, 5, 8]:
        data = {"title": "长度实验", "board": "AI", "body": "字" * n}
        assert c.post("/api/posts", json=data).status_code == 201
    url = "/api/posts"
    for minimum, lengths in [(0, [8, 5, 2]), (5, [8, 5]), (9, [])]:
        response = c.get(url, params={"author": "writer", "board": "AI", "sort": "length", "min_len": minimum})
        assert response.status_code == 200, "合法的 min_len 应当被接受"
        data = response.json()
        assert data["total"] == len(lengths), f"min_len={minimum} 时 total 应为 {len(lengths)}"
        assert [len(p["body"]) for p in data["items"]] == lengths, "检查等于下限时是否保留、排序是否正确"
    assert c.get("/api/posts?min_len=-1").status_code == 422, "负数下限应当被拒绝"


if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] not in {"7", "8", "9", "10", "11", "12", "13"}:
        sys.exit("在项目目录运行 python check_stage.py 课号，课号为 7 到 13")
    stage = int(sys.argv[1])
    root = Path(__file__).resolve().parent
    with TemporaryDirectory() as tmp:
        for name in ["app.py", "index.html", "check_stage.py", "check.py"]:
            if (root / name).exists():
                shutil.copy(root / name, tmp)
        if stage >= 12:
            code = "from check import verify; verify()"
            if stage == 13:
                code += "; from check_stage import extension; extension()"
        else:
            code = f"from check_stage import verify; verify({stage})"
        result = subprocess.run([sys.executable, "-c", code], cwd=tmp)
        if result.returncode:
            sys.exit("检查未通过。先看错误最后一行，再核对本课请求与响应。")
    print(f"第 {stage} 课接口检查通过。请继续在浏览器验证按钮和刷新行为。")
