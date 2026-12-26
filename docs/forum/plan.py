"""只比较相同查询在当前 SQLite 内存库里的表现。"""
import sqlite3
from statistics import median
from time import perf_counter_ns

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE posts(id INTEGER PRIMARY KEY,board TEXT,body TEXT)")
db.executemany("INSERT INTO posts VALUES (?,?,?)",
               ((i, "AI" if i % 500 == 0 else "Python", "x" * (i % 20)) for i in range(30000)))
sql = "SELECT id FROM posts WHERE board=? ORDER BY id DESC LIMIT 3"


def measure(board):
    args = (board,)
    print(board, db.execute("EXPLAIN QUERY PLAN " + sql, args).fetchall())
    rows = db.execute(sql, args).fetchall()
    elapsed = []
    for _ in range(31):
        start = perf_counter_ns()
        db.execute(sql, args).fetchall()
        elapsed.append(perf_counter_ns() - start)
    print(rows, "中位耗时（微秒）", median(elapsed) / 1000)
    return rows


before = [measure(b) for b in ["AI", "Python"]]
db.execute("CREATE INDEX by_board ON posts(board,id)")
after = [measure(b) for b in ["AI", "Python"]]
assert before == after
db.close()
