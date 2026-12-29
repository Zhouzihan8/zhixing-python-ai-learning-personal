function webTree(course,link){
 const web=course.filter(l=>l.stage==="S7");
 const completed=web.filter(l=>["初步掌握","稳定掌握"].includes(progressData.records[l.id]?.status)).length;
 const resume=web.find(l=>progressData.records[l.id]?.status==="需补练")||web.filter(l=>progressData.records[l.id]?.status==="学习中").sort((a,b)=>progressData.records[b.id].updatedAt.localeCompare(progressData.records[a.id].updatedAt))[0]||web.find(l=>!["初步掌握","稳定掌握"].includes(progressData.records[l.id]?.status));
 const parts=[["从空页面到交互",0,6],["连通 Python 和数据库",6,12],["完成论坛项目",12,13],["按需深入 · 框架、工程、数据库与 AI",13,17]];
 return '<section class="map-options" data-stage="S7" id="tree-S7"><h2>S7 · 前后端开发选修</h2>'+
  '<p>会用 Python 函数、字典和文件即可开始。前 13 课完成知行讨论区，最后 4 课按项目需要选读。进度独立记录。</p>'+
  '<p class="web-resume">已有掌握记录 '+completed+' / '+web.length+(resume?' · <a href="#'+resume.id+'">接着学 '+resume.id+'</a>':'')+'</p>'+
  parts.map(([title,a,b])=>'<h3>'+title+'</h3><div class="tree-leaves">'+web.slice(a,b).map(l=>link(l.id)).join("")+'</div>').join("")+
  '<button data-project-stage="S7">在 VS Code 打开知行讨论区</button></section>';
}

function webMilestone(l){
 const n=Number(l.id.slice(-2)),root=localPracticePath(l,true),step=l.build;
 const link=(folder,title)=>'<a href="vscode://file/'+encodeURI(root+"/"+folder)+'">'+title+'</a>';
 return '<section class="build-step"><h2>'+(n<=13?'知行讨论区 · 第 '+n+' / 13 步':'选修深化')+'</h2>'+
  '<p>'+esc(step.task)+'</p><p><strong>完成标志</strong>　'+esc(step.success)+'</p>'+
  (n<=13?'<p>'+link("从零版","在 VS Code 继续写从零版")+' · 每课接着上次的文件写，网页实验单独保存。</p>':'')+
  '<details><summary>卡住时再看'+(n<=13?' · 本课对照':'')+'</summary><p>'+esc(step.tip)+'</p>'+
  (n<=13?link("分课对照/"+l.id.slice(3),"打开第 "+n+" 课完成示例")+'，只比较有疑问的部分，保留自己的文件。':'')+'</details></section>';
}

function webPractice(l){
 const [prompt,a,b,answer,reason]=l.quiz;
 const folder=localPracticePath(l).split("/").slice(0,-1).join("/");
 const links={
  "S7-E08":[["词频联调文件",localRoot+"/"+practiceFolders.S6+"/02_练习/S6-E02"]],
  "S7-E12":[["实验记录服务",localRoot+"/"+practiceFolders.S6+"/03_项目/实验记录服务"]],
  "S7-E15":[["实验记录服务",localRoot+"/"+practiceFolders.S6+"/03_项目/实验记录服务"]],
  "S7-E16":[["查询计划实验",folder+"/plan.py"]],
  "S7-E17":[["分类基线实验",folder+"/benchmark.py"]]
 }[l.id]||[];
 return '<section id="lesson-practice" class="practice-guide" tabindex="-1"><h2>先判断，再动手</h2><p>'+esc(prompt)+'</p>'+
  '<div class="web-quiz">'+[a,b].map((choice,i)=>'<button data-verdict="'+(i+1===answer)+'">'+esc(choice)+'</button>').join("")+
  '<p role="status" data-reason="'+esc(reason)+'"></p></div><p>'+esc(l.task)+'</p>'+
  '<div class="actions"><button data-open="lesson">打开我的练习</button><button data-open="project">打开论坛项目</button></div>'+
  '<p><a href="vscode://file/'+encodeURI(folder)+'">本课目录与参考实现</a> '+links.map(([title,path])=>'<a href="vscode://file/'+encodeURI(path)+'">'+title+'</a>').join(" ")+'</p></section>';
}

function configureWebLab(l){
 const html=!!l.web,web=l.stage==="S7";
 const lab=$("lab");
 lab.setAttribute("aria-label",html?"网页实验区":"Python 实践区");
 $("open-local-study").textContent=web?"论坛项目 / VS Code":"本机 Python / VS Code";
 $("local-site-link").hidden=web;
 $("runtime").textContent=html?"HTML · CSS · JS":"Python · Pyodide";
 lab.querySelector(".lab-intro").textContent=html?"在下方修改 HTML、CSS 或 JS，点击预览。联网和后端调用请在本机项目完成。":"先预测，再运行并改一个条件。框架和完整服务使用本机项目。";
 lab.querySelector(".lab-note").hidden=web;
 lab.querySelector('label[for="code"]').firstChild.textContent=html?"网页代码 ":"Python 代码 ";
 $("code").setAttribute("aria-label",html?"可编辑网页代码":"可编辑 Python 代码");
 $("run").firstChild.textContent=html?"预览网页 ":"运行 Python ";
 for(const el of [$("stdin"),lab.querySelector('label[for="stdin"]'),$("output"),$("files"),$("expected").closest("details")])el.hidden=html;
 $("preview").hidden=true;
 $("preview").removeAttribute("srcdoc");
 if(html)$("run-status").textContent="草稿保存在当前浏览器。点击预览后可以直接操作。";
 const quiz=$("reading").querySelector(".web-quiz");
 if(quiz)quiz.onclick=e=>{
  const verdict=e.target.dataset.verdict;
  if(!verdict)return;
  const status=quiz.querySelector("p");
  status.textContent=(verdict==="true"?"正确。":"再想一步。")+status.dataset.reason;
 };
}

function previewDocument(code){
 return '<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">'+
  '<style>body{font:16px/1.6 system-ui;color:#173e36;overflow-wrap:anywhere}input,button{max-width:100%;font:inherit}output{display:block}</style>'+
  '<script>document.addEventListener("submit",e=>e.preventDefault());window.onerror=(msg)=>{const p=document.createElement("p");p.textContent=msg;document.body.append(p)}<\/script>'+code;
}
function previewWeb(){
 const frame=$("preview");
 frame.srcdoc=previewDocument($("code").value);
 frame.hidden=false;
 $("run-status").textContent="预览已更新。修改后再点一次预览。";
}
