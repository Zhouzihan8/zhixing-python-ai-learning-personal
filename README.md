# 知行 · 我的 Python 与 AI 学习书桌

**在线学习站：** <https://zhouzihan8.github.io/zhixing-python-ai-learning-personal/>

这是个人学习版，独立于 [公开课程版](https://github.com/Zhouzihan8/zhixing-python-ai-learning) 和本地学习站。课程正文、知识树、浏览器交互演示均可直接打开；本仓库不附带练习下载包。

## 使用

1. 打开在线站点，从知识树进入第一课，或搜索知识点。
2. 先读讲解并预测演示结果，再运行示例、修改输入或条件。
3. 需要保存代码时，点击课程中的 VS Code 入口，在自己的电脑上打开已有实践文件。

## 本机学习进度同步（站点所有者使用）

个人站点可在你明确点击记录后，把各课状态同步到本机。首次使用时，双击 `D:\学习\个人学习\00_学习管理\进度同步助手\启动学习进度助手.bat` 并保持窗口运行，再点击网页右上角“同步本机记录”；浏览器询问本机网络权限时允许即可。点击后会在当前浏览器记住设置，下次打开会自动尝试连接。第一次访问的浏览器可以直接阅读课程。之后在课程页记录“学习中”“需补练”或“本次独立完成”；只有已有独立完成记录，且补充后续任务中的实际复用依据后，才可标记“稳定掌握”。

助手仅监听本机回环地址 `127.0.0.1:19868`，更新 `00_学习管理/网站学习记录.json` 和 `学习进度.md` 中专用区块。站点据此优先提示补练项、继续最近的学习中课程，再按主线提示下一项。记录不上传 GitHub；网页阅读、停留时长和代码运行成功不会被当作掌握证据。助手未运行或浏览器未授权时，网页仍可阅读和练习，但不能同步本机文件。

课程中的 VS Code 与“本机 Python / VS Code”入口按站点所有者的本机目录配置，只适用于作者电脑。其他访问者可以浏览课程、运行浏览器中的小型 Python 演示；不能通过网页访问作者本机文件或本机服务。在线 Python 演示通过 Pyodide CDN 加载运行时，首次运行需要能访问该 CDN；PyTorch、GPU、完整模型推理和 MySQL 服务等练习需在本机环境中完成。

## S7 独立选修 · 前后端开发

[从第一课开始](https://zhouzihan8.github.io/zhixing-python-ai-learning-personal/#S7-E01)。原六阶段保留。第 1–6 课用网页做交互，第 7–12 课连接 FastAPI 与 SQLite，第 13 课完成[知行讨论区](docs/forum/README.md)。第 14–17 课按需学习 Vue、工程交付、数据库执行计划和 AI 离线评测。个人学习目录在 08_前后端开发选修，07 仍是原有托管源。

## S7-E08 词频联调与 S7-E12 实验记录迁移

[从表单开始](https://zhouzihan8.github.io/zhixing-python-ai-learning-personal/#S7-E08)。个人站中嵌入的页面在浏览器模拟响应，不连接本机数据库。以下文件是个人站本机实践的配套增量，保留原有两个项目各自的 api.py。

| 项目 | 同目录文件 | 在该目录的 FastAPI 环境运行 |
| --- | --- | --- |
| S6-E02 词频统计 | [count.html](site/count.html)、[frontend_ui.py](docs/frontend_ui.py) | `python -m uvicorn frontend_ui:app --host 127.0.0.1 --port 8001` |
| 实验记录服务 | [runs.html](docs/runs.html)、[runs_ui.py](docs/runs_ui.py) | 按项目 requirements.txt 安装依赖，再运行 `python -m uvicorn runs_ui:app --host 127.0.0.1 --port 8002` |

打开对应端口的根路径。两个项目的 api.py 提供不同接口，请分别保留。实验记录服务会实际写入配置的数据库，练习用样例数据。原有按课学习记录仍归 S6-E02。

## 发布与更新

GitHub Pages 通过 `.github/workflows/pages.yml` 发布本仓库 `main` 分支的 `site/`。维护时先执行 `git pull --ff-only origin main`，在最新版本上编辑，提交并推送后检查 Pages 发布结果。D 盘对应的 Git 副本也用快进方式更新。旧托管目录中的 `dist/` 是历史产物，不能作为覆盖仓库 `site/` 的来源。实践脚本原稿保存在 `docs/practice-files.json`。

GitHub Pages 与 ChatGPT Sites 使用不同域名，能作为相互独立的访问入口；网络运营商、地区策略或代理规则仍可能影响任何单一服务，无法承诺在所有网络环境下都可达。

## 许可证

本仓库采用 MIT License。课程中引用的外部资料以各课标注为准。
