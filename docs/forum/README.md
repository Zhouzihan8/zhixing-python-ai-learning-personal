# 知行讨论区 · S7-P01

用本机虚构账号练习。论坛服务只绑定 127.0.0.1，数据写在启动版本的 forum.db。不要使用真实密码。课堂版只支持单进程，会话在内存中，无公网部署所需的完整安全措施。

在 VS Code 打开「从零版」这个文件夹。index.html 和 app.py 故意留空。每课只改这里的文件，分课对照用来查漏。练习只用虚构账号，在本机运行。

## 1–6 课 · 只改 index.html

写好标题后，在「终端 → 新建终端」运行下行，访问 http://127.0.0.1:8010/ 。保存后刷新。第 6 课结束按 Ctrl+C 停止。

~~~powershell
py -3 -m http.server 8010 --bind 127.0.0.1
~~~

## 7–13 课 · 接入 app.py

用 Python 3.10 或更新版本。第 7 课第一次运行前先创建环境、安装依赖。

~~~powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
~~~

写好第 7 课的 app.py 后运行下行。修改 Python 后先 Ctrl+C 再启动。

~~~powershell
.\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8011
~~~

先打开 http://127.0.0.1:8011/docs 。第 8 课起访问 http://127.0.0.1:8011/ 。另开终端，在从零版执行下行，把末尾数字换成当前课号。检查按该课的接口约定运行，后面的课会替换早期接口，不要拿最终版去跑第 7 课检查。

~~~powershell
.\.venv\Scripts\python.exe check_stage.py 7
~~~

每次检查在临时目录运行副本。数据库路径应相对 app.py，不要指向已有数据库。测试通过后，仍要自己按页面按钮，观察请求与结果。第 12 课是基础论坛，第 13 课在此基础上独立实现 min_len，参考版只到第 12 课。

如果只持有仓库，可新建空文件夹和两个空文件，从 docs/forum 复制 requirements.txt、check_stage.py、check.py 到该目录。

## 对照实现与局部练习

动手版适合单独练习筛选、排序和翻页。参考版与仓库 docs/forum 展示基础论坛。在对应目录建立环境并安装依赖后，使用另一个端口运行对照版本。

~~~powershell
.\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8017
~~~

打开 http://127.0.0.1:8017/ 。同一浏览器不同端口可能共用同名 Cookie，比较两个版本时请用不同的浏览器配置文件。

## 可选深化

plan.py 用内存数据库比较索引前后的结果和耗时。benchmark.py 在手写帖子样本上比较两个分类方法。两者均只依赖 Python 标准库，与论坛服务分开运行，不会向论坛写入数据。
