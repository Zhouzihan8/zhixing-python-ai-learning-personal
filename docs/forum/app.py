"""知行讨论区。课堂单进程服务，仅供本机练习。"""
import secrets
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException, Query, Request, Response
from fastapi.responses import FileResponse
from pydantic import BaseModel, ConfigDict, Field
from pwdlib import PasswordHash

ROOT = Path(__file__).resolve().parent
app = FastAPI()
passwords = PasswordHash.recommended()
sessions = {}  # 课堂版只开一个进程，重启后需重新登录


@contextmanager
def database():
    db = sqlite3.connect(ROOT / "forum.db")
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    try:
        with db:  # 正常退出提交，异常退出回滚
            yield db
    finally:
        db.close()


with database() as db:
    db.executescript("""
    CREATE TABLE IF NOT EXISTS users(
        id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS posts(
        id INTEGER PRIMARY KEY AUTOINCREMENT, author_id INTEGER NOT NULL REFERENCES users(id),
        board TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS by_board ON posts(board, id);
    """)


@app.get("/")
def home():
    return FileResponse(ROOT / "index.html")


class Account(BaseModel):
    name: str = Field(pattern=r"^[a-zA-Z0-9_]{2,24}$")
    password: str = Field(min_length=8, max_length=100)


@app.post("/api/users", status_code=201)
def register(account: Account):
    digest = passwords.hash(account.password)
    try:
        with database() as db:
            db.execute("INSERT INTO users(name,password_hash) VALUES (?,?)", (account.name, digest))
    except sqlite3.IntegrityError:
        raise HTTPException(409, "用户名已存在")
    return {"name": account.name}


@app.post("/api/session")
def login(account: Account, request: Request, response: Response):
    with database() as db:
        user = db.execute("SELECT * FROM users WHERE name=?", (account.name,)).fetchone()
    if not user or not passwords.verify(account.password, user["password_hash"]):
        raise HTTPException(401, "用户名或密码错误")
    sessions.pop(request.cookies.get("forum_sid"), None)
    sid = secrets.token_urlsafe(32)
    sessions[sid] = {"id": user["id"], "name": user["name"]}
    response.set_cookie("forum_sid", sid, httponly=True, samesite="strict", path="/api")
    return sessions[sid]


@app.get("/api/session")
def who(request: Request):
    return sessions.get(request.cookies.get("forum_sid"))


@app.delete("/api/session")
def logout(request: Request, response: Response):
    sessions.pop(request.cookies.get("forum_sid"), None)
    response.delete_cookie("forum_sid", path="/api")
    return {"ok": True}


Board = Literal["Python", "AI", "项目"]


class Post(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    board: Board
    title: str = Field(min_length=1, max_length=80)
    body: str = Field(min_length=1, max_length=2000)


@app.post("/api/posts", status_code=201)
def publish(post: Post, request: Request):
    user = who(request)
    if not user:
        raise HTTPException(401, "请先登录")
    with database() as db:
        row = db.execute("INSERT INTO posts(author_id,board,title,body) VALUES (?,?,?,?)",
                         (user["id"], post.board, post.title, post.body))
        return {"id": row.lastrowid}


@app.delete("/api/posts/{post_id}")
def remove(post_id: int, request: Request):
    user = who(request)
    if not user:
        raise HTTPException(401, "请先登录")
    with database() as db:
        owner = db.execute("SELECT author_id FROM posts WHERE id=?", (post_id,)).fetchone()
        if not owner:
            raise HTTPException(404, "帖子不存在")
        if owner[0] != user["id"]:
            raise HTTPException(403, "只能删除自己的帖子")
        db.execute("DELETE FROM posts WHERE id=? AND author_id=?", (post_id, user["id"]))
    return {"ok": True}


@app.get("/api/posts")
def search(board: Board | None = None, author: str = "", q: str = Query("", max_length=80),
           sort: Literal["new", "length"] = "new", page: int = Query(1, ge=1, le=10000),
           size: int = Query(3, ge=1, le=30)):
    filters, args = [], []
    for condition, value in [("p.board=?", board), ("u.name=?", author), ("instr(p.title,?)>0", q)]:
        if value:
            filters.append(condition)
            args.append(value)
    source = " FROM posts p JOIN users u ON p.author_id=u.id"
    if filters:
        source += " WHERE " + " AND ".join(filters)
    # 排序规则从两个固定表达式中选，输入值全部作为参数传入。
    order = "length(p.body) DESC, p.id DESC" if sort == "length" else "p.id DESC"
    with database() as db:
        db.execute("BEGIN")
        total = db.execute("SELECT count(*)" + source, args).fetchone()[0]
        rows = db.execute("SELECT p.id,p.board,p.title,p.body,u.name AS author" + source +
                          " ORDER BY " + order + " LIMIT ? OFFSET ?",
                          [*args, size, (page-1)*size])
        return {"items": [dict(row) for row in rows], "page": page, "size": size, "total": total}
