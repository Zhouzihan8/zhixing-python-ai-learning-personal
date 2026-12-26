# 知行讨论区 · S7-P01

用本机虚构账号练习。论坛服务只绑定 127.0.0.1，数据写在启动版本的 forum.db。不要使用真实密码。课堂版只支持单进程，会话在内存中，无公网部署所需的完整安全措施。

## 在 VS Code 开始

打开项目文件夹。个人学习目录里有动手版和参考版，先进入动手版。仓库 docs/forum 里是完整参考版。运行命令前确认当前目录里能看到 app.py、index.html、check.py。

~~~powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8017
~~~

打开 http://127.0.0.1:8017/，另开 http://127.0.0.1:8017/docs。结束用 Ctrl+C。修改 Python 后重新启动，修改 HTML 后刷新。两个版本不要同时使用同一个端口。

## 怎样一步步独立做出来

1. 第 2–6 课在自己的 index.html 里完成表单、筛选和预览，先用数组验证。
2. 第 7–8 课在 mini.py 里实现 GET 与 POST，改成服务器保存列表，从根路径提供页面。
3. 第 9–11 课用 SQLite 代替列表，再接入注册与会话。对照 app.py 的 database、register、who 和 publish，分别验证匿名读、登录写、本人删。
4. 第 12–13 课在动手版搜索 TODO。先实现标题包含，再按正文长度和编号降序，最后让下一页用新的页码发请求。完整要求在讲义 S7-E13。
5. 在另一个同目录终端运行 .\.venv\Scripts\python.exe check.py。它使用临时数据库，不写入当前论坛。动手版在未完成时应失败。测试通过后仍需用两个浏览器身份实际验证页面。
6. 独立扩展一个最小正文长度条件。先写出给定 2、5、8 三种长度时，设置下限 5 应返回哪两条，再改查询与页面。

## 可选深化

plan.py 用内存数据库比较索引前后的结果和耗时。benchmark.py 在手写帖子样本上比较两个分类方法。两者均只依赖 Python 标准库，与论坛服务分开运行，不会向论坛写入数据。
