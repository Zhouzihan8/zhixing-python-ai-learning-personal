const stages={S1:"Python 基础",S2:"工程与科学计算",S3:"机器学习与深度学习",S4:"序列与 Transformer",S5:"大模型基础与实践",S6:"RAG 与 Agent",S7:"前后端开发 · 选修"};
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const localRoot="D:/学习/个人学习";
const practiceFolders={S1:"01_Python基础",S2:"02_Python工程与科学计算",S3:"03_PyTorch与深度学习基础",S4:"04_序列与Transformer",S5:"05_大模型基础与实践",S6:"06_RAG与Agent入门",S7:"08_前后端开发选修"};
function localPracticePath(l,project=false){const folder=practiceFolders[l.stage];
 if(l.stage==="S7")return localRoot+"/"+folder+(project?"/03_项目/知行讨论区":"/02_练习/"+l.id+"/我的练习."+(l.web?"html":"py"));
 return project?localRoot+"/"+folder+"/03_项目/"+l.stage+"-P01_"+l.project.title+"/动手版/我的项目.py":localRoot+"/"+folder+"/02_练习/"+l.id+"/我的练习.py";}
function localLessonUrl(l){return "http://127.0.0.1:19867/#"+l.id;}
function setPracticeTarget(l){const path=localPracticePath(l);$("vscode-path").textContent=path.replaceAll("/", "\\");$("vscode-link").href="vscode://file/"+encodeURI(path);$("local-site-link").href=localLessonUrl(l);}
let course=[],current,samples=[],busy=false,pythonWorker=null,pythonReady=null,pythonSeq=0,pythonRequest=null,pythonTimer=null,loadTimer=null;
const storage={get(k){try{return localStorage.getItem("zhixing:"+k)}catch{return null}},set(k,v){try{localStorage.setItem("zhixing:"+k,v)}catch{}}};
const progressUrl="http://127.0.0.1:19868";
function readProgress(){try{const p=JSON.parse(storage.get("progress")||"{}");return {records:p.records||{},events:p.events||[],updatedAt:p.updatedAt||null}}catch{return {records:{},events:[],updatedAt:null}}}
let progressData=readProgress(),progressConnected=false;
const progressLabels={learning:"学习中",practice:"需补练",independent:"初步掌握",reuse:"稳定掌握"};
function inline(t){return esc(t).replace(/\x60([^\x60]+)\x60/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,'<a href="$2" target="_blank" rel="noreferrer">$1</a>');}
function isSubtopic(title){return /^(?:小例子|小练习|示例\s*\d|衔接到实际代码|在 VS Code|在本机实践|本地实践|运行位置说明|怎样接到后面|本机实践与后续衔接)/.test(title);}
function markdown(text,idPrefix="md"){
 let sampleInput;
 let html="",paragraph=[],inCode=false,code=[],lang="",listType="",headingIndex=0,previousParagraph="",currentHeading="",pythonExample=0;
 const flush=()=>{if(paragraph.length){previousParagraph=paragraph.join(" ");html+="<p>"+inline(previousParagraph)+"</p>";paragraph=[]}};
 const close=()=>{if(listType){html+="</"+listType+">";listType=""}};
 for(const line of text.split("\n")){
  const fence=line.match(/^(?:~~~|\x60{3})(.*)$/);
  if(fence){
   flush();close();
   if(!inCode){
    inCode=true;lang=fence[1].trim();code=[];
   }else{
    const raw=code.join("\n");
    const python=/^(python|py)(?:$|\s)/i.test(lang);
    const sql=lang.toLowerCase()==="sql";
    const localExample=python&&(/\s+local$/i.test(lang)||/^\s*(?:from|import)\s+(?:torch|transformers|numpy|pandas|matplotlib|fastapi|pydantic)\b/m.test(raw));
    let purpose=(previousParagraph||currentHeading).replace(/\s+/g," ").replace(/\[([^\]]+)\]\([^)]+\)/g,"$1").trim().split(/[。！？]/)[0];
    if(purpose.length>48||purpose.includes("**"))purpose=currentHeading;
    const title=lang==="stdin"?"示例输入 · 随下一段代码载入":python?"示例 "+(++pythonExample)+(purpose?" · "+purpose:"")
      :lang==="powershell"?"本机命令 · 在 PowerShell 运行"
      :lang==="html"?"网页片段 · 在 HTML 文件中使用"
      :lang==="javascript"?"JavaScript · 在网页的 script 标签内使用"
      :sql?"SQL 示例 · "+(purpose||"在数据库客户端运行"):"代码片段";
    const runtime=localExample?" · 按正文在本机环境运行":python?" · 网页练习区":"";
    if(lang==="stdin")sampleInput=raw;
    const inputAttr=sampleInput===undefined?"":' data-stdin="'+esc(sampleInput)+'"';
    const runButton=python&&!localExample?'<button data-sample="'+(samples.push(raw)-1)+'"'+inputAttr+'>'+(inputAttr?"载入代码和示例输入":"在练习区修改并运行 ↗")+'</button>':"";
    if(python)sampleInput=undefined;
    let walkthrough="";
    if((python||sql)&&window.CodeNotes){
     const defined=new Set([...raw.matchAll(/^\s*def\s+([A-Za-z_]\w*)\s*\(/gm)].map(m=>m[1]));
     const classes=new Set([...raw.matchAll(/^\s*class\s+([A-Za-z_]\w*)/gm)].map(m=>m[1]));
     const steps=code.filter(row=>row.trim()).map(row=>{
      const note=sql?window.CodeNotes.explainSqlLine(row):window.CodeNotes.explainLine(row,defined,classes);
      return '<li><code>'+esc(row.trim())+'</code><p>'+inline(note)+'</p></li>';
     });
     walkthrough='<details class="code-walkthrough"><summary>需要逐行看时，展开代码说明</summary><ol>'+steps.join("")+"</ol></details>";
    }
    html+='<div class="code-sample"><small class="code-context">'+esc(title+runtime)+'</small><pre>'+esc(raw)+'</pre>'+runButton+walkthrough+"</div>";
    previousParagraph="";inCode=false;
   }
   continue;
  }
  if(inCode){code.push(line);continue;}
  const heading=line.match(/^(#{2,4})\s+(.*)$/);
  if(heading){flush();close();currentHeading=heading[2];previousParagraph="";const nested=heading[1].length===4||isSubtopic(heading[2]),tag=nested?"h3":"h2",id=idPrefix==="lesson-topic"&&heading[1].length===3?' id="lesson-topic-'+(++headingIndex)+'"':"",numbered=/^\d+[.)]\s/.test(heading[2])?' data-numbered="true"':"";html+="<"+tag+id+numbered+">"+inline(heading[2])+"</"+tag+">";continue;}
  const ordered=line.match(/^\s*\d+[.)]\s+(.*)$/),unordered=line.match(/^\s*[-*]\s+(.*)$/);
  if(ordered||unordered){flush();const nextType=ordered?"ol":"ul";if(listType!==nextType){close();html+="<"+nextType+(ordered?' start="'+parseInt(line,10)+'"':"")+">";listType=nextType}html+="<li>"+inline((ordered||unordered)[1])+"</li>";continue;}
  if(!line.trim()){flush();close();continue;}close();paragraph.push(line);
 }
 flush();close();if(inCode)html+='<pre>'+esc(code.join("\n"))+'</pre>';return html;
}
function lessonHeadings(text){
 let inCode=false;const headings=[];
 for(const line of text.split("\n")){
  if(/^(?:~~~|\x60{3})/.test(line)){inCode=!inCode;continue;}
  const heading=!inCode&&line.match(/^###\s+(.+)$/);if(heading)headings.push(heading[1]);
 }
 return headings;
}
function flow(labels,caption){
 return '<figure class="figure lesson-flow"><ol>'+labels.map(label=>'<li>'+esc(label)+'</li>').join("")+'</ol><figcaption>'+esc(caption)+'</figcaption></figure>';
}
function diagram(l){
 const lab=window.conceptLabs.render(l.id);if(lab)return lab;
 if(l.flow)return flow(l.flow,l.goal);
 const custom=window.StudyDemos?.render(l);if(custom)return custom;
 if(l.id==="S1-U04")return '<figure class="figure"><div class="slider-row"><label>起点 <input id="slice-start" type="number" min="-5" max="5" value="1"></label><label>终点 <input id="slice-stop" type="number" min="-5" max="6" value="4"></label></div><div id="slice-view"></div><figcaption>改变边界，看 numbers[start:stop] 选中哪些位置；步长固定为 1，终点不包含。</figcaption></figure>';
 if(l.id==="S1-U08")return '<figure class="figure"><svg viewBox="0 0 650 160" role="img" aria-label="赋值与浅拷贝引用关系"><text x="15" y="30">a</text><text x="15" y="75">b = a</text><path d="M85 26L220 50M85 70L220 50" stroke="#567363"/><rect x="220" y="28" width="150" height="48" rx="5" fill="#dcebdc"/><text x="295" y="58" text-anchor="middle">外层列表 A</text><text x="15" y="135">c = a.copy()</text><path d="M130 130h90" stroke="#567363"/><rect x="220" y="106" width="150" height="42" rx="5" fill="#eef2eb"/><text x="295" y="132" text-anchor="middle">外层列表 B</text><path d="M370 50L490 80M370 125L490 80" stroke="#567363"/><rect x="490" y="58" width="150" height="45" rx="5" fill="#e8eee1"/><text x="565" y="86" text-anchor="middle">共享的内层对象</text></svg><figcaption>赋值共享外层；浅拷贝换了外层，却仍可能共享内层。修改哪一层，决定谁会看见变化。</figcaption></figure>';
 if(l.id==="S4-U03")return '<figure class="figure"><div class="slider-row"><label>第一个相关性分数 <input id="score" type="range" min="-3" max="5" step=".25" value="1"></label><span id="score-value">1</span></div><div id="attention-view"></div><figcaption>交互示意：softmax([分数, 1, 0]) 转为和为 1 的权重；本图只解释权重，不代表完整多头注意力。</figcaption></figure>';
 const byId={
 "S2-U02":[["函数与参数","对象方法","迭代协议","还原简写"],"先看输入输出与调用关系，再读注解、生成器和装饰器。"],
 "S2-U03":[["选择解释器","核对 pip","运行脚本","断点观察"],"环境决定能导入哪些包；调试器帮助检查实际变量。"],
 "S3-M01":[["划分数据","仅训练集 fit","分别 transform","Pipeline 预测"],"验证集、测试集不能参与均值、标准差或编码规则的拟合。"],
 "S3-M03":[["一个特征","选择分割阈值","形成左右分支","叶节点预测"],"深树可以记住训练细节；深度选择要看验证结果。"],
 "S3-M05":[["缩放特征","选择簇数 / 维数","拟合训练数据","检查结果"],"聚类发现相似结构，PCA 保留方差方向；两者都不自动产生业务标签。"],
 "S6-E03":[["Python 客户端","连接 MySQL","参数化 SQL","提交 / 回滚"],"MySQL 作为独立服务保存数据；连接、事务与关系查询各有职责。"],
 "S6-E01":[["实验记录","参数化 SQL","事务提交","条件查询"],"将文件中的记录保存为表；查询条件与写入操作要区分。"],
 "S6-E02":[["HTTP 请求","验证 JSON","调用函数","JSON 响应"],"路由决定哪个函数处理请求，验证先于业务处理。"],
 "S1-U01":[["源代码 .py","Python 解释器","实际输出"],"编辑器写代码，解释器执行，终端展示输出。"],
 "S1-U02":[["input 字符串","类型转换","数字运算","格式化输出"],"先确认类型，再判断数值计算与文本操作。"],
 "S1-U03":[["读取一个值","检查条件","执行分支","继续下一项"],"循环提供数据，条件决定这一轮做什么。"],
 "S1-U05":[["文本","lower / split","遍历单词","字典累加"],"旧知识串成第一个可用的词频处理过程。"],
 "S1-U06":[["词频字典","items 键值对","key 排序","编号显示"],"保留计数逻辑，改善结果组织。"],
 "S1-U07":[["实参 text","形参绑定","函数处理","return 结果"],"print 面向阅读者，return 把对象交回后续程序。"],
 "S1-U09":[["UTF-8 文件","字符串","统计函数","JSON 文件"],"输入来源改变时，统计函数继续复用。"],
 "S1-U10":[["main.py 入口","导入 textstats","调用函数","保存结果"],"文件围绕职责划分，区分导入和直接运行。"],
 "S2-U01":[["类的定义","创建实例","self 关联实例","调用方法"],"类组织数据与操作；不同实例可以有自己的状态。"],
 "S2-U04":[["列表数据","数组与 dtype","shape / 索引","复制或视图"],"先明确形状，再判断修改共享了哪一层数据。"],
 "S2-U05":[["检查 shape","对齐尾部维度","广播规则","逐元素结果"],"逐元素运算与矩阵乘法使用不同的形状规则。"],
 "S2-U06":[["读 CSV","核对列与类型","处理缺失或重复","汇总后抽查"],"对照清理前后行数，再核对一行原数据怎样进入汇总。"],
 "S2-U07":[["先算统计量","为比较选图","标单位与刻度","核对原始值"],"改变纵轴范围会改变观感。先检查图上的量和原表一致。"],
 "S2-U08":[["读取与检查","清理成表","按组汇总","保存图与结果"],"用同一输入复跑，再换一份 CSV 看每一步是否仍成立。"],
 "S3-U01":[["定义预测目标","划分数据","跑基线","比较同一指标"],"先规定测试集的用途和指标，再决定模型。"],
 "S3-U02":[["数据与标签","查看 shape","核对 dtype / device","送入计算"],"把张量送入模型前先判断每一维的含义和数据类型。"],
 "S3-U03":[["输入 x","前向计算 y","损失 L","链式法则 dL/dx"],"梯度说明局部变化率；更新参数是后续单独的一步。"],
 "S3-U08":[["模型与配置","保存状态","重新构建模型","加载后预测"],"权重文件不自动说明所有运行条件，配置与数据处理同样需要保留。"],
 "S3-U07":[["训练曲线","验证曲线","判断拟合状态","只改一个条件"],"训练损失继续下降、验证损失反而升高时，检查过拟合和评价口径。"],
 "S4-U02":[["源序列","编码器表示","解码器读表示","逐步输出"],"在编码器–解码器结构中，交叉注意力让解码器读取源序列表示。"],
 "S4-U05":[["残差主路 x","分支 F(x)","同形状相加","按结构归一化"],"找到两个相加的张量。归一化在分支前还是相加后，取决于具体块的写法。"],
 "S5-U01":[["预训练学预测","微调适配任务","推理生成结果"],"训练步骤用损失更新权重，普通推理只用已有权重计算。"],
 "S5-U06":[["固定样例与配置","逐条执行","保存原始输出","汇总失败编号"],"把提示和生成参数随实验记录保存，后续才能复查差异。"],
 "S5-E01":[["冻结基础权重","训练低秩更新","验证任务效果","保存适配器"],"用同一验证集对比基线和微调结果，并记录模型与适配器的对应关系。"],
 "S6-U01":[["构建请求","检查状态码","解析 JSON","校验必需字段"],"请求成功、JSON 可解析和业务字段有效是三次不同的检查。"],
 "S6-U07":[["本轮问题","选相关记忆","加入工具观察","组装请求"],"记录里有一条偏好，只有组装进本轮上下文后才会被模型看到。"],
 "S5-U04":[["明确任务","给出示例","约束输出","固定样例比较"],"提示的变化需要用相同标准比较，不能只挑成功结果。"],
 "S6-U05":[["模型请求工具","检查参数","执行 Python 函数","结果回传"],"提出调用的是模型，实际运行函数的是程序。"],
 "S6-U06":[["读取状态","选择动作","执行工具","观察结果","结束或继续"],"每一轮检查停止条件，不能把无限循环当成自主能力。"]};
 const defaults={
 S4:[["词元与表示","注意力模块","前馈与残差","输出"],"先标出输入形状，再把各个模块连接起来。"],
 S1:[["已有数据","处理规则","结果"],"用清楚的步骤完成当前问题。"],
 S2:[["原始数据","检查清理","数组 / 表格","统计图形"],"文件、函数与模块继续组织新的数据操作。"],
 S3:[["数据批次","模型预测","损失","梯度","参数更新"],"训练循环：参数更新针对训练数据，评价使用留出数据。"],
 S5:[["文本模板","tokenizer","模型推理","解码","固定评价"],"推理不等于训练；沿用前面的基准与数据划分。"],
 S6:[["问题","检索资料","组织上下文","模型回答","检查依据"],"普通 RAG 需要资料与回答相互对应，工具调用在此基础上增加。"]};
 const f=byId[l.id]||defaults[l.stage];return flow(f[0],f[1]);
}
function wireDiagram(){
 window.conceptLabs.wire(current.id);
 wireContrast(current.id);
 window.StudyDemos?.wire();
 if($("slice-start")){const update=()=>{let a=+$("slice-start").value,b=+$("slice-stop").value,norm=n=>Math.min(5,Math.max(0,n<0?5+n:n)),s=norm(a),e=norm(b);$("slice-view").innerHTML='<svg viewBox="0 0 650 100" role="img" aria-label="切片选中位置">'+[10,20,30,40,50].map((n,i)=>'<rect x="'+(i*128+2)+'" y="15" width="115" height="48" rx="4" fill="'+(i>=s&&i<e?"#bad5b8":"#eef2eb")+'"/><text x="'+(i*128+59)+'" y="45" text-anchor="middle">'+n+'</text><text x="'+(i*128+59)+'" y="88" text-anchor="middle" fill="#7b8e80" font-size="12">索引 '+i+'</text>').join("")+"</svg><div class='slice-output'>numbers["+a+":"+b+"] → ["+[10,20,30,40,50].slice(a,b).join(", ")+"]"+(s>=e?" · 正步长时起点不小于终点，结果为空":"")+"</div>"};$("slice-start").oninput=update;$("slice-stop").oninput=update;update();}
 if($("score")){const update=()=>{let v=+$("score").value,m=Math.max(v,1),raw=[v,1,0].map(n=>Math.exp(n-m)),sum=raw.reduce((a,b)=>a+b);$("score-value").textContent=v;$("attention-view").innerHTML='<svg viewBox="0 0 650 130" role="img" aria-label="注意力权重">'+raw.map((n,i)=>{let p=n/sum;return '<text x="0" y="'+(25+i*42)+'" font-size="13">位置 '+i+'</text><rect x="65" y="'+(8+i*42)+'" width="'+(p*475)+'" height="26" rx="3" fill="#82b098"/><text x="'+(75+p*475)+'" y="'+(25+i*42)+'" font-size="12">'+p.toFixed(3)+'</text>'}).join("")+"</svg>"};$("score").oninput=update;update();}
}
function lessonExtras(lesson){
 const entries=window.LessonExtras?.[lesson.id]||[];
 if(!entries.length)return "";
 return '<section class="lesson-extras" aria-label="本课补充资料">'+entries.map(([label,title,body])=>{
  const summary='<span class="extra-label">'+esc(label)+'</span> '+esc(title);
  const content='<div class="extra-content">'+markdown(body)+'</div>';
  return label.startsWith("进阶")
   ? '<details><summary>'+summary+'</summary>'+content+'</details>'
   : '<section><h3>'+summary+'</h3>'+content+'</section>';
 }).join("")+'</section>';
}
function lessonNavLabel(id){
 const status=progressData.records[id]?.status;
 return id+(id.includes("-E")?" · 选修":"")+(status?" · "+status:"");
}
function nav(query=""){
 query=query.trim().toLowerCase();
 const filtered=course.filter(l=>{
  const study=window.LessonStudy?.[l.id];
  return [l.id,l.title,l.lead,l.body,study?.title,...(study?.explanation||[]),
   ...(window.LessonExtras?.[l.id]||[]).flat()].join(" ").toLowerCase().includes(query);
 });
 if(query&&!filtered.length){
  $("course-nav").innerHTML='<p role="status">没有找到匹配的课程。可以换个关键词试试。</p>';
  return;
 }
 $("course-nav").innerHTML=Object.keys(stages).map(s=>{
  let items=filtered.filter(l=>l.stage===s);
  if(!items.length)return "";
  let expanded=Boolean(query)||current?.stage===s,panel="stage-list-"+s;
  return '<section class="stage"><button class="stage-toggle" data-stage="'+s+'" aria-expanded="'+expanded+'" aria-controls="'+panel+'">'+s+' / '+stages[s]+' ('+items.length+')</button><div id="'+panel+'" '+(!expanded?'hidden':"")+'>'+items.map(l=>'<button class="lesson-link '+(l.id===current?.id?"active":"")+'" data-id="'+l.id+'"><span>'+esc(lessonNavLabel(l.id))+'</span>'+esc(l.title)+'</button>').join("")+'</div></section>';
 }).join("");
}
function setCourseOpen(open){document.body.classList.toggle("course-open",open);$("menu-toggle").setAttribute("aria-expanded",String(open));}
function setLabOpen(open){document.body.classList.toggle("lab-open",open);$("toggle-lab").setAttribute("aria-expanded",String(open));$("toggle-lab").textContent=open?"返回讲义":"打开练习区";}
function files(items){$("file-list").innerHTML=Object.entries(items).map(([n,b])=>'<p><strong>'+esc(n)+'</strong></p><pre class="file-content">'+esc(b)+'</pre>').join("")||"<p>本课没有预置文件，可在代码中创建小文件。</p>";}
const demoHeadings={
 "S1-U08":"浅拷贝只复制外层",
 "S2-U03":"当前目录与脚本所在目录",
 "S2-U02":"迭代器与生成器",
 "S2-U05":"广播从末尾对齐",
 "S3-M01":"跟着一份小表走完处理过程",
 "S3-U05":"交叉熵惩罚什么",
 "S3-U06":"小例子 1：标准库解释样本加权",
 "S3-U08":"保存权重与恢复训练是两种交付",
 "S4-U03":"两种掩码解决不同问题",
 "S4-U04":"手动检查轴顺序",
 "S4-U05":"LayerNorm 在哪里做统计",
 "S5-U02":"数据流必须能指出来",
 "S5-U04":"输出结构要与下游程序连接",
 "S6-U03":"4. 网页实验为何使用规则回答",
 "S6-U04":"5. 用错误类别指导修改",
 "S6-U05":"4. 执行器负责真正调用",
 "S6-U06":"4. 停止是系统行为的一部分"
};
function topicHeading(html,index){
 if(index<1)return null;
 return html.match(new RegExp('<(h[23]) id="lesson-topic-'+index+'"[^>]*>.*?</\\1>'));
}
function readingBody(lesson){
 const study=window.LessonStudy?.[lesson.id];
 let html=markdown(lesson.body,"lesson-topic");
 const headings=lessonHeadings(lesson.body);
 const endOfTopic=(markup,heading)=>{
  const start=heading.index+heading[0].length;
  const next=markup.slice(start).search(/<(?:h[23]|details) id="lesson-topic-\d+"/);
  return next<0?markup.length:start+next;
 };
 for(const [title,label] of study?.foldSections||[]){
  const titleIndex=headings.indexOf(title)+1;
  const target=topicHeading(html,titleIndex);
  if(!target)continue;
  const sectionStart=target.index+target[0].length;
  const end=endOfTopic(html,target);
  html=html.slice(0,target.index)+'<details id="lesson-topic-'+titleIndex+'" class="lesson-walkthrough"><summary>'+esc(label)+
   "</summary>"+html.slice(sectionStart,end)+"</details>"+html.slice(end);
 }
 if(lesson.id==="S4-U02"){
  const boundary=endOfTopic(html,topicHeading(html,1));
  html=html.slice(0,boundary)+contrastPanel(lesson.id)+html.slice(boundary);
 }
 const heading=lesson.visualAfter||study?.after||demoHeadings[lesson.id];
 const anchor=topicHeading(html,headings.indexOf(heading)+1);
 const next=anchor?endOfTopic(html,anchor):html.length;
 const explanation=study?.explanation
  ? '<details class="lesson-walkthrough" id="lesson-walkthrough"><summary>详解 · '+esc(study.title)+'</summary><ol>'+
    study.explanation.map(step=>'<li>'+inline(step)+'</li>').join("")+
    '</ol><button type="button" data-lesson-jump="lab">回到练习区</button></details>'
  : "";
 const frontend=lesson.id==="S7-E08"
  ? '<iframe loading="lazy" title="交互实验：词频请求与响应" src="./count.html" style="width:100%;height:500px;border:0;border-radius:10px"></iframe>'
  : "";
 const visual='<div id="lesson-visual" tabindex="-1">'+diagram(lesson)+(lesson.id==="S4-U02"?"":contrastPanel(lesson.id))+frontend+explanation+
  (window.transferTasks[lesson.id]?'<button type="button" data-lesson-jump="lab">去练习区，用新数据验证</button>':'')+'</div>';
 const content=html.slice(0,next)+visual+html.slice(next);
 const review=practiceChecks[lesson.id]?.reviewHeading;
 const reviewAnchor=topicHeading(content,headings.indexOf(review)+1);
 return reviewAnchor?content.replace(reviewAnchor[0],'<div id="lesson-review" tabindex="-1">'+reviewAnchor[0]+'</div>'):content;
}
function lessonRoadmap(lesson){
 const headings=lessonHeadings(lesson.body).map((title,index)=>({title,id:index+1,nested:isSubtopic(title)}));
 const terms=lesson.terms||window.LessonStructure?.[lesson.id]||[];
 const optional=new Set((window.LessonStudy?.[lesson.id]?.foldSections||[]).map(([title])=>title));
 let route="",subOpen=false,mainOpen=false;
 for(const item of headings){
  const link='<a href="#'+lesson.id+'/topic-'+item.id+'">'+esc(item.title)+'</a>'+
   (optional.has(item.title)?' <small>按需</small>':"");
  if(item.nested&&mainOpen){if(!subOpen){route+='<ol class="topic-subroute">';subOpen=true;}route+='<li>'+link+'</li>';}
  else{if(subOpen){route+="</ol>";subOpen=false;}if(mainOpen)route+="</li>";route+='<li>'+link;mainOpen=true;}
 }
 if(subOpen)route+="</ol>";
 if(mainOpen)route+="</li>";
 return '<section class="lesson-roadmap" aria-label="本课学习导航">'+
  '<div class="roadmap-outcome"><span class="roadmap-label">学完后，你应该能</span><p>'+esc(lesson.goal)+'</p></div>'+
  '<p class="roadmap-prior"><strong>开始前会用到：</strong>'+esc(lesson.prior)+'</p>'+
  (lesson.build?webMilestone(lesson):"")+
  '<details class="roadmap-sequence"><summary>本课目录 · '+headings.length+' 节</summary><ol class="topic-route">'+route+'</ol></details>'+
  (terms.length?'<details class="lesson-glossary"><summary>关键词释义 · '+terms.length+' 个</summary><dl>'+terms.map(([term,definition])=>'<dt>'+esc(term)+'</dt><dd>'+esc(definition)+'</dd>').join("")+'</dl></details>':"")+
  '</section>';
}
function progressHintLabel(value){return ({none:"未用提示",partial:"使用了部分提示",full:"看过完整示例/答案"})[value]||"未记录提示情况";}
function progressTime(value){const date=new Date(value);return Number.isNaN(date.valueOf())?value:date.toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});}
function progressPanel(l){const record=progressData.records[l.id],status=record?.status||"尚未记录",statusClass={"学习中":"progress-learning","需补练":"progress-practice","初步掌握":"progress-initial","稳定掌握":"progress-stable"}[status]||"",canReuse=status==="初步掌握"||status==="稳定掌握",practiceCount=(progressData.events||[]).filter(event=>event.lessonId===l.id&&event.action==="practice").length,last=record?'<aside class="progress-last"><strong>上次记录 · '+esc(progressTime(record.updatedAt||""))+'</strong><p>'+esc(record.note||"没有填写依据或卡点。")+'</p><small>'+progressHintLabel(record.hintLevel)+(practiceCount?' · 本课已记录 '+practiceCount+' 次补练':'')+'</small></aside>':'';return '<section class="progress-card"><div class="progress-heading"><h2>本课学习记录</h2><span class="progress-badge '+statusClass+'">'+esc(status)+'</span></div><p>此记录会影响下一步推荐。网站读取状态、提示级别和补练次数；文字卡点留作下次继续分析，不以阅读或运行示例自动判定掌握。</p>'+last+'<label for="progress-note">本次依据或卡点 <span>补练写遇到的具体问题；独立完成写你自己做成了什么</span></label><textarea id="progress-note" rows="2" maxlength="1000" placeholder="例如：循环结束后列表长度不对，我还没定位是哪次更新出错"></textarea><label for="progress-hint">本次提示使用情况 <span>如标记独立完成或稳定复用，必须选择“未用提示”</span></label><select id="progress-hint"><option value="">选择本次提示使用情况</option><option value="none">未用提示</option><option value="partial">使用了部分提示</option><option value="full">看过完整示例/答案</option></select><div class="progress-actions"><button data-progress-action="learning">继续学习</button><button data-progress-action="practice">需要补练</button><button data-progress-action="independent">本次独立完成</button><button data-progress-action="reuse" '+(!canReuse?'disabled title="先记录一次未使用提示的独立完成，再在后续任务中独立复用。"':'')+'>后续任务复用成功</button></div><p class="progress-rule">“本次独立完成”和“后续任务复用成功”要求至少 8 个字的真实证据；使用了提示就记录为“需要补练”。</p><p id="progress-message" class="progress-message" aria-live="polite">'+(progressConnected?'已连接本机记录助手，数据只写入本机。':'先启动本机助手，再点右上角“同步本机记录”。')+'</p></section>';}
function refreshProgressViews(){
 for(const link of $("course-nav").querySelectorAll(".lesson-link")){
  link.firstElementChild.textContent=lessonNavLabel(link.dataset.id);
 }
 const reading=$("reading"),template=document.createElement("template");
 if(current){
  const panel=reading.querySelector(".progress-card");
  if(!panel)return;
  template.innerHTML=progressPanel(current);
  const next=template.content.firstElementChild;
  panel.querySelector(".progress-badge").replaceWith(next.querySelector(".progress-badge"));
  panel.querySelector(".progress-last")?.remove();
  const last=next.querySelector(".progress-last");
  if(last)$("progress-note").labels[0].before(last);
  const reuse=panel.querySelector('[data-progress-action="reuse"]');
  const nextReuse=next.querySelector('[data-progress-action="reuse"]');
  reuse.disabled=nextReuse.disabled;
  reuse.title=nextReuse.title;
  $("progress-message").textContent=next.querySelector("#progress-message").textContent;
  return;
 }
 const overview=reading.querySelector(".progress-overview");
 if(!overview)return;
 template.innerHTML=window.LearningMap.render(course,stages,esc,storage.get("last"),progressData);
 overview.replaceWith(template.content.querySelector(".progress-overview"));
 reading.querySelector(".web-resume")?.replaceWith(template.content.querySelector(".web-resume"));
 const links=reading.querySelectorAll(".tree-lesson");
 const updatedLinks=template.content.querySelectorAll(".tree-lesson");
 links.forEach((link,index)=>link.firstElementChild.replaceWith(updatedLinks[index].firstElementChild));
}
let progressSyncRequest=null;
let progressSavePending=false;
function connectProgress(){
 if(!progressSyncRequest){
  progressSyncRequest=readProgressFromHelper().finally(()=>{progressSyncRequest=null;});
 }
 return progressSyncRequest;
}
async function readProgressFromHelper(){const status=$("sync-status"),message=$("progress-message");status.textContent="正在连接…";if(message)message.textContent="正在读取本机学习记录…";try{const response=await fetch(progressUrl+"/api/progress",{method:"GET",cache:"no-store",credentials:"omit"});const data=await response.json();if(!response.ok||data.version!==1)throw new Error(data.error||"助手版本不匹配");progressData={records:data.records||{},events:data.events||[],updatedAt:data.updatedAt||null};progressConnected=true;storage.set("progress",JSON.stringify(progressData));status.textContent="已连接本机";status.className="sync-connected";status.title="本机助手已连接；学习记录只保存在本机。";$("connect-progress").textContent="刷新本机记录";refreshProgressViews();const hint=$("progress-message");if(hint)hint.textContent="已从本机读取学习记录；记录仍保存在电脑中。";return true;}catch(error){progressConnected=false;status.textContent="未连接";status.className="sync-disconnected";status.title="本机助手未连接。请运行个人学习/00_学习管理/进度同步助手/启动学习进度助手.bat 并允许浏览器访问本机网络；再点此按钮重试。课程仍可使用。";if(message)message.textContent=(error.message&&error.message!=="Failed to fetch"?error.message+"。":"连接失败。")+"请确认本机“学习进度同步助手”正在运行，并允许网站访问本机网络。课程阅读和练习仍可继续。";return false;}}
function progressDraftKey(id){return id+":progress-draft";}
function restoreProgressDraft(){
 try{
  const draft=JSON.parse(storage.get(progressDraftKey(current.id))||"null");
  if(draft){$("progress-note").value=draft.note||"";$("progress-hint").value=draft.hintLevel||"";}
 }catch{ /* ignore an unreadable browser draft */ }
}
$("reading").addEventListener("input",event=>{
 if(current&&["progress-note","progress-hint"].includes(event.target.id)){
  storage.set(progressDraftKey(current.id),JSON.stringify({note:$("progress-note").value,hintLevel:$("progress-hint").value}));
 }
});
async function saveProgress(action){
 if(!current||progressSavePending)return;
 const lessonId=current.id,view=lessonView;
 const rawNote=$("progress-note")?.value||"";
 const note=rawNote.trim(),hintLevel=$("progress-hint")?.value||"";
 const requiresEvidence=["practice","independent","reuse"].includes(action);
 const report=text=>{
  if(lessonView!==view)return;
  const message=$("progress-message");
  if(message)message.textContent=text;
 };
 if(requiresEvidence&&note.length<8){
  report("请至少写 8 个字，记录具体卡点或本次独立完成的证据。");
  $("progress-note").focus();
  return;
 }
 if(requiresEvidence&&!hintLevel){
  report("请选择本次提示使用情况，方便后续判断这项知识是否能独立使用。");
  $("progress-hint").focus();
  return;
 }
 if(["independent","reuse"].includes(action)&&hintLevel!=="none"){
  report("使用提示后完成不能记作独立掌握；请改记为“需要补练”，并保留提示级别。");
  $("progress-hint").focus();
  return;
 }
 progressSavePending=true;
 try{
  if((progressSyncRequest||!progressConnected)&&!await connectProgress())return;
  report("正在保存本次学习记录…");
  const response=await fetch(progressUrl+"/api/progress",{
   method:"POST",cache:"no-store",credentials:"omit",
   headers:{"Content-Type":"application/json"},
   body:JSON.stringify({lessonId,action,note,hintLevel})
  });
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||"保存失败");
  progressData=data.progress;
  storage.set("progress",JSON.stringify(progressData));
  const draftKey=progressDraftKey(lessonId);
  if(storage.get(draftKey)===JSON.stringify({note:rawNote,hintLevel}))storage.set(draftKey,"");
  if(lessonView===view&&$("progress-note").value===rawNote&&$("progress-hint").value===hintLevel){
   $("progress-note").value="";
   $("progress-hint").value="";
  }
  refreshProgressViews();
  report("已保存到本机 · "+(progressLabels[action]||"学习记录")+
   (data.warning?"；Markdown 摘要未能更新，请检查文件占用。":""));
 }catch(error){
  if(error instanceof TypeError){
   progressConnected=false;
   $("sync-status").textContent="未连接";
   $("sync-status").className="sync-disconnected";
   $("connect-progress").textContent="同步本机记录";
  }
  report(error.message||"保存失败。请确认本机助手仍在运行后重试。");
 }finally{progressSavePending=false;}
}
function resetPythonWorker(error){clearTimeout(pythonTimer);clearTimeout(loadTimer);pythonWorker?.terminate();pythonWorker=null;pythonReady=null;const request=pythonRequest;pythonRequest=null;if(request)request.reject(error||new Error("浏览器 Python 已重置。"));}
let stopPython;
function ensurePythonWorker(report){
 if(pythonReady)return pythonReady;
 pythonReady=new Promise((resolve,reject)=>{
  function start(backup){
   const status=message=>{if(report)report.textContent=message;else if(runVisible)$("run-status").textContent=message;};
   status(backup?"正在从备用源加载 Python，最多等待 60 秒。":"正在加载 Python，代码尚未执行。首次加载最多等 45 秒后切换备用源。");
   const worker=pythonWorker=new Worker("./pyodide-worker.js?v=runtime-1"+(backup?"&backup":""),{type:"module"});
   function fail(error){
    if(worker!==pythonWorker)return;
    clearTimeout(loadTimer);
    if(!backup&&stopPython){
     worker.terminate();
     start(true);
    }else{
     stopPython=null;
     reject(error);
     resetPythonWorker(error);
    }
   }
   stopPython=error=>{stopPython=null;fail(error);};
   worker.onmessage=event=>{
    if(worker!==pythonWorker)return;
    const data=event.data||{};
    if(data.type==="ready"){clearTimeout(loadTimer);stopPython=null;resolve();return;}
    if(data.type==="fatal"){fail(new Error(data.error||"Python 环境加载失败。"));return;}
    if(pythonRequest&&data.id===pythonRequest.id){clearTimeout(pythonTimer);const request=pythonRequest;pythonRequest=null;data.error?request.reject(new Error(data.error)):request.resolve(data.result);}
   };
   worker.onerror=event=>fail(new Error(event.message||"浏览器 Python 加载失败。"));
   loadTimer=setTimeout(()=>fail(new Error("加载超时，请检查网络后重试。")),backup?60000:45000);
  }
  start(false);
 });
 return pythonReady;
}
async function executeInPythonWorker(payload,report){
 await ensurePythonWorker(report);
 if(report)report.textContent="正在检查…";
 else if(runVisible)$("run-status").textContent="Python 正在执行…";
 return new Promise((resolve,reject)=>{
  const id=++pythonSeq;pythonRequest={id,resolve,reject};
  pythonTimer=setTimeout(()=>{const error=new Error("执行超过 15 秒，已停止。");error.timeout=true;resetPythonWorker(error);},15000);
  pythonWorker.postMessage({...payload,id});
 });
}
function lessonWorkbench(lesson){
 return '<section class="carry" aria-labelledby="lesson-workbench">'+
  '<h2 id="lesson-workbench">本课怎么学</h2>'+
  '<p><strong>先试一个改动</strong> '+esc(lesson.task)+'</p>'+
  '<p>先预测结果，再运行。卡住时回讲义找对应例子，收起提示后换一个输入再做。'+
  '如果代码依赖本机框架，直接进入 VS Code 实践。</p>'+
  '<div class="actions"><button data-lesson-jump="lab">打开网页练习</button>'+
  '<button data-lesson-jump="lesson-notes">阅读讲义</button>'+
  '<button data-lesson-jump="lesson-visual">看本课图示</button>'+
  (lesson.practicePlan&&lesson.project?'<button data-lesson-jump="lesson-practice">查看 VS Code 任务</button>':'')+
  '<button data-lesson-jump="lesson-self-check">自查与记录</button></div></section>';
}
function practiceGuide(l){
 if(l.stage==="S7")return webPractice(l);
 const p=l.practicePlan,j=l.project;if(!p||!j)return "";
 const scripts=(l.practiceFileNames||[]).filter(name=>name.endsWith(".py"));
 const steps=window.LessonStudy?.[l.id]?.practice;
 const task=steps
  ? '<ol class="practice-steps">'+steps.map(step=>'<li>'+inline(step)+'</li>').join("")+'</ol>'
  : '<p><strong>自己修改：</strong>'+esc(p.change)+'</p>';
 const optionalProject={
  "S2-U08":["S2","S2-P01_小型数据分析/接手陌生仓库","打开接手陌生仓库练习"],
  "S3-U08":["S3","图像分类扩展","打开 MNIST 图像分类实验"],
  "S6-E02":["S6","实验记录服务","打开实验记录服务"],
  "S6-E03":["S6","实验记录服务","打开实验记录服务"]
 }[l.id];
 const frontendLinks=l.id==="S6-E02"
  ? '<p>前后端联调 · '+["count.html","frontend_ui.py","api.py"].map(name=>'<a href="vscode://file/'+encodeURI(localPracticePath(l).replace("我的练习.py",name))+'">'+name+'</a>').join(" · ")+'</p>'
  : "";
 const repoPractice=optionalProject
  ? '<p><a href="vscode://file/'+encodeURI(localRoot+"/"+practiceFolders[optionalProject[0]]+
    "/03_项目/"+optionalProject[1])+'">'+optionalProject[2]+'</a></p>'
  : "";
 return '<section id="lesson-practice" class="practice-guide" tabindex="-1"><h2>在 VS Code 完成这一步</h2><p>先理解讲义和示例，再按需打开本机实践文件。下方入口按站点所有者电脑的目录配置。</p>'+task+'<p><strong>文件怎么用：</strong>在本机目录先读“开始实践.md”，继续编辑已有的“我的练习.py”。需要从头重做时，把“起始示例.py”另存为一个新文件。'+(scripts.length?'本课另有 '+scripts.map(n=>'<code>'+esc(n)+'</code>').join('、')+'，按目录中的 README 准备环境，再复制一份改写。':'')+'</p><button data-open="lesson">在 VS Code 打开本课实践</button><p><strong>后面接着用：</strong>'+esc(p.transfer)+'</p><details><summary>阶段项目：'+esc(j.title)+' · '+esc(j.after)+' 后整合</summary><p>'+esc(j.carry)+'</p><p>阶段项目文件已在本机，直接打开动手版即可。</p><button data-open="project">在 VS Code 打开阶段项目</button></details>'+frontendLinks+repoPractice+'</section>';
}
function showMap(){
 current=null;samples=[];document.body.classList.add("is-map");setLabOpen(false);setCourseOpen(false);
 $("breadcrumb").textContent="学习全景 / 50 必修 · "+course.filter(l=>l.id.includes("-E")).length+" 选修";
  $("reading").innerHTML=window.LearningMap.render(course,stages,esc,storage.get("last"),progressData);
 $("open-local-study").disabled=true;$("toggle-lab").hidden=true;nav($("search").value);window.scrollTo(0,0);
}
let lessonView=0;
let runVisible=false;
const practiceChecks={
 ...window.exerciseFeedback,
 "S1-U02":{
  hideInputPrompts:true,
  reviewHeading:"输入先得到字符串",
  note:"网页会分别输入 35 和 50、0 和 15。检查时会自动忽略 input() 的提示文字。按两行输出合计分钟数和保留两位小数的小时数，例如 85 和 1.42。",
  cases:[
   {label:"35 分钟 + 50 分钟",stdin:"35\n50",expected:["85","1.42"]},
   {label:"0 分钟 + 15 分钟",stdin:"0\n15",expected:["15","0.25"]}
  ],
  check(result,example){
   const lines=result.stdout.trim().split(/\r?\n/).map(line=>line.trim());
   return lines.length===2&&lines.every((line,i)=>line===example.expected[i])
    ?"":"应依次输出 "+example.expected.join(" 和 ")+"。检查是否读了两行，以及第二行是否用了 .2f。";
  }
 },
 "S1-U09":{
  reviewHeading:"先认识序列化",
  note:"网页会换两份 sample.txt。写出 counts.json，再读回并打印读回对象与原词频对象的比较结果 True。空文件也要通过。",
  cases:[
   {label:"大小写混合且有重复词",text:"Python ai PYTHON\n",expected:{python:2,ai:1}},
   {label:"空文件",text:"",expected:{}}
  ],
  check(result,example){
   const content=result.files?.["counts.json"];
   if(content===undefined)return "没有生成 counts.json。检查文件名和写入路径。";
   let actual;
   try{actual=JSON.parse(content);}catch{return "counts.json 无法解析。检查是否用 json.dumps 或 json.dump 保存。";}
   const entries=Object.entries(example.expected);
   if(!actual||typeof actual!=="object"||Array.isArray(actual)||
    Object.keys(actual).length!==entries.length||!entries.every(([key,value])=>actual[key]===value)){
    return "词频内容不符。预期是 "+JSON.stringify(example.expected)+"。检查计数规则和写入的对象。";
   }
   return result.stdout.trim().split(/\r?\n/).at(-1)==="True"
    ?"":"词频文件正确。请再用 json.loads 或 json.load 读回，最后打印它与原词频对象比较的结果 True。";
  }
 },
 "S1-U07":{
  reviewHeading:"参数的几种常用传法",
  note:"网页会调用你的 count_words，检查默认值，再分别忽略 ai 和 red。",
  cases:[
   {label:"改变文本与忽略词",suffix:'assert count_words("red Blue green BLUE", ignore="red")=={"blue":2,"green":1}, "换掉文本和忽略词后，不能只过滤 ai。"'},
   {label:"省略 ignore",suffix:'assert count_words("AI Python AI") == {"ai": 2, "python": 1}, "省略 ignore 时仍要统计所有词"'},
   {label:"显式传入 ignore",suffix:'assert count_words("AI Python AI", ignore="ai") == {"python": 1}, "传入 ignore 时要跳过指定词"'}
  ],
  check(){return "";}
 },
 "S3-U06":{
  review:"lesson-visual",
  note:"加入第三批 (2, 4) 后，把总体准确率作为第一行小数输出。",
  cases:[{label:"三个批次合计 5 个正确样本、9 个样本"}],
  check(result){
   const first=result.stdout.trim().split(/\r?\n/)[0];
   return first&&Math.abs(Number(first)-5/9)<0.001
    ?"":"总体准确率应接近 0.556。先加总正确数和样本数，再相除。";
  }
 },
 "S4-U03":{
  reviewHeading:"两种掩码解决不同问题",
  note:"沿用两键示例。先打印两个键的权重列表，再打印输出向量。保持示例中 V 为 [[10, 0], [0, 20]]。",
  cases:[{label:"屏蔽第二个键，保留第一个键"}],
  check(result){
   const lines=result.stdout.trim().split(/\r?\n/);
   const vector=line=>{
    try{
     const values=JSON.parse(line);
     return Array.isArray(values)&&values.length===2&&values.every(Number.isFinite)?values:null;
    }catch{return null;}
   };
   const weights=vector(lines[0]),output=vector(lines[1]);
   const near=(value,expected)=>Math.abs(value-expected)<=0.0001;
   if(lines.length!==2||!weights||!output)return "请打印两行长度为 2 的数值列表：第一行权重，第二行输出向量。";
   if(!near(weights[1],0))return "第二个键的权重应为 0。先屏蔽它对应的分数，再计算 softmax。";
   if(!near(weights[0],1))return "剩余权重必须重新归一化。这里只有第一个键可读，它的权重应为 1。";
   return near(output[0],10)&&near(output[1],0)
    ?"":"权重正确。检查 w 和 V 的位置是否一一配对；输出应等于第一个值向量 [10, 0]。";
  }
 },
 "S5-U05":{
  reviewHeading:"正确率与格式有效率分开",
  note:"给 gold 增加一条没有预测的负面样例 e。先打印错误编号列表，再单独打印任务正确率小数。",
  cases:[{label:"漏掉预测的样例仍计入分母"}],
  check(result){
   const [ids,score]=result.stdout.trim().split(/\r?\n/);
   const listed=ids.match(/^\[\s*(.*?)\s*\]$/)?.[1].split(",").map(id=>id.trim().replace(/^['"]|['"]$/g,""));
   if(!listed||listed.length!==3||!["b","d","e"].every(id=>listed.includes(id)))return "错误编号应包含 b、d、e。遍历 gold 的全部编号，包含没有预测的条目。";
   return score?.trim()&&Math.abs(Number(score)-0.4)<0.001
    ?"":"正确率应是 2 / 5 = 0.4。分母使用 gold 的样例总数。";
  }
 }
};
window.transferTasks["S2-U05"]={
  reviewHeading:"广播从末尾对齐",
  reference:"def add_bias(rows, bias):\n    return [[value + offset for value, offset in zip(row, bias)]\n            for row in rows]",
  note:"可选的广播加练。做加练时，在代码框定义 add_bias(rows, bias)，给每行加同一个偏置向量并返回二维列表。每行是一条样本，bias 的每项对应一列特征。可以用列表循环，也可以用 NumPy 并以 .tolist() 返回。检查会调用函数三次，无需读取输入。",
  cases:[
   {label:"3 行、2 列",rows:[[1,2],[3,4],[5,6]],bias:[10,20],expected:[[11,22],[13,24],[15,26]]},
   {label:"2 行、3 列",rows:[[1,2,3],[4,5,6]],bias:[10,20,30],expected:[[11,22,33],[14,25,36]]},
   {label:"行数与列数相同",rows:[[1,2],[3,4]],bias:[10,-5],expected:[[11,-3],[13,-1]]}
  ].map(({label,rows,bias,expected})=>({
   label,
   suffix:[
    "assert callable(globals().get('add_bias')), '请先定义 add_bias(rows, bias)'",
    "checked_rows = add_bias("+JSON.stringify(rows)+", "+JSON.stringify(bias)+")",
    "assert isinstance(checked_rows, list), '请返回二维列表。NumPy 数组可用 .tolist() 转成列表'",
    "assert len(checked_rows) == "+rows.length+", '输出行数应和输入相同。检查是否把样本与 bias 按行配对，或被 zip 截断'",
    "for checked_index, (checked_row, expected_row) in enumerate(zip(checked_rows, "+JSON.stringify(expected)+")):",
    "    assert isinstance(checked_row, list) and len(checked_row) == len(expected_row), '检查特征轴：每行输出的列数应与原矩阵相同'",
    "    assert checked_row == expected_row, f'第 {checked_index + 1} 行结果为 {checked_row}，应为 {expected_row}。检查是否按行加了同一个数；每列应加对应的 bias 项'"
   ].join("\n")
  })),
  check(){return "";}
 };
function setRunBusy(running){
 busy=running;
 $("run").disabled=running;
 $("stop-python").hidden=!running||!!current?.web;
 $("check-practice").disabled=running;
 $("check-transfer").disabled=running;
}
function clearPracticeResult(){
 $("practice-results").textContent="";
 $("practice-review").hidden=true;
}
function labDraftChanged(){
 if(busy&&!current?.web)cancelPython();
 if(current?.web){clearPracticeResult();$("preview").hidden=true;$("run-status").textContent="已修改，点击预览更新页面。";return;}
 clearPracticeResult();
 if(!runVisible)return;
 runVisible=false;
 $("run-status").textContent="代码或输入已修改，请重新运行。";
 $("output").textContent="运行新草稿后，结果会显示在这里。";
 files(current?.files||{});
}
async function checkPractice(transfer=false){
 const lesson=current,spec=transfer?window.transferTasks[lesson.id]:practiceChecks[lesson?.id];
 if(busy||!spec)return;
 const view=lessonView,code=$("code").value,stdin=$("stdin").value;
 const sameDraft=()=>lessonView===view&&$("code").value===code&&$("stdin").value===stdin;
 const report=$("practice-results");
 setRunBusy(true);
 $("practice-review").hidden=true;
 report.textContent="正在检查…";
 try{
  const messages=[];
  let passed=0;
  for(const example of spec.cases){
   const inputs={...lesson.files};
   if(example.text!==undefined)inputs["sample.txt"]=example.text;
   const submitted=example.suffix?code+"\n\n"+example.suffix:code;
   const result=spec.probe?await testPreview(code,spec.probe):await executeInPythonWorker({id:lesson.id,code:submitted,stdin:example.stdin??stdin,files:inputs,hideInputPrompts:spec.hideInputPrompts},report);
   if(!sameDraft())return;
   const issue=result.exitCode===0?spec.check(result,example):
    (result.error||result.stderr||"程序运行失败").trim().split(/\r?\n/).at(-1);
   if(!issue)passed++;
   messages.push(example.label+" · "+(issue||"通过"));
   if(issue&&result.stdout)messages.push("实际输出："+result.stdout.trim());
  }
  if(!transfer&&passed===spec.cases.length&&dataProbes[lesson.id]){
   let tested=0;
   for(const probe of dataProbes[lesson.id]){
    const [key,,value,want,hint]=probe;
    const result=await executeInPythonWorker({id:lesson.id,code:withProbe(code,probe),stdin,files:{}});
    if(!sameDraft())return;
    const seen=result.stdout.trim();
    if(seen==="__NO_FIXTURE__"){
     messages.push("没有识别到原示例的数据定义，复测已跳过。请手动试 "+dataProbes[lesson.id].map(p=>JSON.stringify(p[2])+" → "+p[3]).join("、")+"。");
     break;
    }
    const normalized=want.startsWith("[")?seen.replace(/\s/g,"").replaceAll("'",'"'):
     key==="text"?seen.split(/\s+/).at(-1):seen.replace(/\s+/g," ");
    const match=normalized===want;
    if(result.exitCode||!match){
     report.textContent="原样例通过，换数据后还需调整。\n"+(key==="for"?"遍历数据":key)+" → "+JSON.stringify(value)+"\n"+hint+"\n实际结果："+(result.exitCode?(result.error||result.stderr).trim().split(/\r?\n/).at(-1):seen||"无输出");
     $("practice-review").hidden=false;return;
    }
    tested++;
   }
   if(tested)messages.push("换数据复测 · "+tested+" 组通过");
  }
  report.textContent=(transfer?"换数据":"原题")+" · "+passed+" / "+spec.cases.length+" 组通过\n"+messages.join("\n");
  if(passed===spec.cases.length)report.textContent+=transfer?"\n再自己构造一组容易出错的输入，解释预期。":"\n本次只核对指定样例。"+(window.transferTasks[lesson.id]?"展开下方「换数据」继续验证。":"试着解释上一步为什么有效。");
  $("practice-review").hidden=passed===spec.cases.length;
 }catch(error){
  if(sameDraft())report.textContent=error.stopped?"已停止，可重新运行。":error.timeout?"检查超时。先用「运行 Python」定位卡住的位置。":"检查无法完成："+error.message+"。若浏览器无法加载 Python，可把当前代码复制到本机运行，再按本课检查说明核对输出。";
 }finally{setRunBusy(false);}
}
$("task").insertAdjacentHTML("afterend",
 '<div id="practice-check" hidden><p id="practice-check-note"></p>'+
 '<button type="button" id="check-practice">检查我的改动</button>'+
 '<p id="practice-results" role="status" style="white-space:pre-wrap"></p>'+
 '<button type="button" id="practice-review" hidden>回看相关讲解</button>'+
 '<details id="transfer-task" hidden><summary>换数据 · 独立验证</summary><p id="transfer-note"></p><button id="check-transfer" type="button">检查新数据</button></details>'+
 '<details id="practice-reference" hidden><summary>查看广播加练参考</summary><pre></pre></details></div>');
$("check-practice").onclick=()=>checkPractice();
$("check-transfer").onclick=()=>checkPractice(true);
$("practice-review").onclick=()=>{
 const spec=practiceChecks[current?.id],study=window.LessonStudy?.[current?.id];
 const lessonHeading=current?.visualAfter||study?.after||demoHeadings[current?.id];
 const walkthrough=spec?.review==="lesson-visual"||spec?.reviewHeading===lessonHeading
  ? $("lesson-walkthrough"):null;
 if(walkthrough)walkthrough.open=true;
 const section=(current.id==="S4-U02"&&document.querySelector("#lesson-notes .compare-lab"))||walkthrough?.querySelector("summary")||$(spec?.review||"lesson-review")||$("lesson-visual")||$("lesson-notes");
 if(!section)return;
 setLabOpen(false);
 section.scrollIntoView({block:"start"});
 section.focus({preventScroll:true});
};
function replaceLabDraft(code, stdin=$("stdin").value){
 const previous={code:$("code").value,stdin:$("stdin").value};
 if(previous.code===code&&previous.stdin===stdin)return;
 storage.set(current.id+":draft-undo",JSON.stringify(previous));
 if($("undo-draft"))$("undo-draft").hidden=false;
 $("code").value=code;
 $("stdin").value=stdin;
 labDraftChanged();
 storage.set(current.id,code);
 storage.set(current.id+":stdin",stdin);
}
function scrollToLessonTopic(number,behavior="auto"){
 const target=$("lesson-topic-"+number);
 if(!target)return false;
 target.closest("details")?.setAttribute("open","");
 const focusTarget=target.matches("details")?target.querySelector("summary"):target;
 if(focusTarget){
  if(focusTarget===target&&!focusTarget.hasAttribute("tabindex"))focusTarget.tabIndex=-1;
  focusTarget.focus({preventScroll:true});
 }
 target.scrollIntoView({behavior,block:"start"});
 return true;
}
function show(id){
 const redirect={"8":"08","9":"02","10":"03","11":"05","12":"08","13":"08","14":"12"}[id.split("/topic-")[1]];
 if(id.startsWith("S6-E02/topic-")&&redirect){
  id="S7-E"+redirect;
  history.replaceState(history.state,"","#"+id);
 }
 if(busy&&!current?.web)cancelPython();
 lessonView++;
 runVisible=false;
 const topic=id.match(/\/topic-(\d+)$/);
 if(topic)id=id.slice(0,topic.index);
 const practice=id.endsWith("/practice");
 if(practice)id=id.slice(0,-"/practice".length);
 if(id==="map"||!id){showMap();return;}
 const found=course.find(l=>l.id===id);
 if(!found){
  if(course.length){history.replaceState(history.state,"","#map");showMap();}
  return;
 }
 document.body.classList.remove("is-map");setLabOpen(false);setCourseOpen(false);$("open-local-study").disabled=false;$("toggle-lab").hidden=false;
 current=found;samples=[];document.body.dataset.stage=current.stage;
 const practiceCheck=practiceChecks[current.id];
 $("practice-check").hidden=!practiceCheck;
 const transfer=window.transferTasks[current.id];
 $("transfer-task").hidden=!transfer;
 $("transfer-note").textContent=transfer?.note||"";
 const [prior,question]=window.lessonClues[current.id];
 $("first-hint").textContent=question;
 const back=course.find(l=>l.id===prior);
 $("prior-link").hidden=!back;
 if(back){
  $("prior-link").href="#"+back.id;
  $("prior-link").textContent="回看 "+back.id+" · "+back.title;
 }
 $("practice-check-note").textContent=(practiceCheck?.note||"")+(dataProbes[current.id]?" 检查时会在临时副本中替换示例输入，保留你的草稿。":"");
 $("check-practice").textContent=practiceCheck?.buttonLabel||"检查我的改动";
 $("practice-reference").hidden=!transfer?.reference;
 $("practice-reference").querySelector("pre").textContent=transfer?.reference||"";
 clearPracticeResult();
 $("lab").querySelectorAll("details[open]").forEach(details=>{details.open=false;});
 $("breadcrumb").textContent=stages[current.stage]+" / "+current.id+" · "+course.length+" 课（含选修）";
  $("reading").innerHTML='<div class="eyebrow">'+current.id+' / '+stages[current.stage]+'</div><h1>'+esc(current.title)+'</h1><p class="lead">'+esc(current.lead)+'</p>'+lessonRoadmap(current)+'<div id="lesson-notes" class="prose" tabindex="-1">'+readingBody(current)+lessonExtras(current)+'</div>'+lessonWorkbench(current)+practiceGuide(current)+'<div id="lesson-self-check" class="check" tabindex="-1"><strong>合上讲义，试着解释</strong><p>'+esc(current.check)+'</p><details><summary>对照推理过程</summary><p>'+esc(current.checkReason)+'</p></details></div>'+progressPanel(current)+'<details class="sources"><summary>本课来源与使用边界</summary><p>框架和数据库项目请按本课说明在 VS Code 中运行。</p>'+current.sources.map(s=>'<a href="'+esc(s)+'" target="_blank" rel="noreferrer">'+esc(s)+'</a><br>').join("")+'</details><div class="paging"><button id="previous">← 上一课</button><button id="next">下一课 →</button></div>';
  $("reading").querySelectorAll(".topic-route a").forEach(link=>link.addEventListener("click",event=>{if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();scrollToLessonTopic(link.hash.split("/topic-")[1], "smooth");}));
 restoreProgressDraft();
 const firstLesson=current.id==="S1-U01";
 $("local-options").open=!firstLesson;
 $("local-options").querySelector("summary").hidden=!firstLesson;
 $("lab").classList.toggle("first-run",firstLesson);
 document.querySelector('label[for="stdin"] span').textContent=firstLesson?"本例没有 input()，留空即可":"每行对应一次 input()";
 $("code").value=storage.get(current.id)??current.starter;$("stdin").value=storage.get(current.id+":stdin")??current.stdin??"";if($("undo-draft"))$("undo-draft").hidden=!storage.get(current.id+":draft-undo");$("expected").textContent=current.expected;$("task").textContent=current.task;$("hint").textContent=current.hint;$("solution-code").textContent=current.solution;$("solution-code").hidden=true;$("solution").setAttribute("aria-expanded","false");$("output").textContent="先预测，再运行代码。";$("run-status").textContent="草稿保存在此浏览器。首次运行需要联网加载 Python，无需开启本机同步。每次运行使用新的临时目录。";files(current.files||{});
 const elective=current.id.includes("-E");
 const sequence=current.stage==="S7"?course.filter(l=>l.stage==="S7"):elective?course.filter(l=>l.stage!=="S7"):course.filter(l=>!l.id.includes("-E"));
 const i=sequence.indexOf(current),previous=sequence[i-1],next=sequence[i+1];
 $("previous").disabled=!previous;$("next").disabled=!next;$("next").textContent=next?"下一课 →":elective?"已到最后一课":"已到主线末课";
 $("previous").onclick=()=>{if(previous)location.hash=previous.id};$("next").onclick=()=>{if(next)location.hash=next.id};
 
 setPracticeTarget(current);
 configureWebLab(current);
 $("vscode-status").textContent="路径指向本机已有文件。若浏览器询问，请允许打开 Visual Studio Code。";
 const refs=current.visualRefs||[];
 if(refs.length)$("reading").querySelector(".sources").insertAdjacentHTML("beforebegin",'<details class="sources"><summary>延伸可视化：看另一个具体演示</summary>'+refs.map(r=>'<p><a href="'+esc(r.url)+'" target="_blank" rel="noreferrer">'+esc(r.title)+'</a><br>'+esc(r.reason)+'</p>').join("")+'</details>');
nav($("search").value);wireDiagram();storage.set("last",id);
 if(topic&&scrollToLessonTopic(topic[1]))return;
 if(practice)$("lesson-practice")?.scrollIntoView();else window.scrollTo(0,0);
}
$("course-nav").onclick=e=>{
 const lesson=e.target.closest("[data-id]");
 if(lesson){
  const hash="#"+lesson.dataset.id;
  if(location.hash!==hash){location.hash=hash;return;}
  setCourseOpen(false);
  const title=$("reading").querySelector("h1");
  title.tabIndex=-1;
  title.focus();
  return;
 }
 const stage=e.target.closest("[data-stage]");
 if(stage){
  const panel=stage.nextElementSibling;
  panel.hidden=!panel.hidden;
  stage.setAttribute("aria-expanded",String(!panel.hidden));
 }
};
$("reading").onclick=e=>{let tracked=e.target.closest("[data-progress-action]");if(tracked){saveProgress(tracked.dataset.progressAction);return;}let jump=e.target.closest("[data-map-scroll]");
 if(jump){$("tree-"+jump.dataset.mapScroll).scrollIntoView({block:"start"});return;}
 let projectOpen=e.target.closest("[data-map-open]");
 if(projectOpen){openWorkspace(true,course.find(l=>l.stage===projectOpen.dataset.mapOpen));return;}
 let project=e.target.closest("[data-project-stage]");
 if(project){
  const l=course.find(l=>l.stage===project.dataset.projectStage),j=l.project,box=$("map-project");
  box.hidden=false;box.innerHTML='<h2>'+esc(j.title)+'</h2><p>'+esc(j.carry)+'</p><p>学到 '+esc(j.after)+' 后完成整合。项目文件已在本机目录，可直接打开动手版。</p><button data-map-open="'+l.stage+'">在 VS Code 打开阶段项目</button>';
  box.scrollIntoView({block:"center"});return;
 }
 const lessonJump=e.target.closest("[data-lesson-jump]");
 if(lessonJump){
  if(lessonJump.dataset.lessonJump==="lab"){
   if(matchMedia("(max-width: 1180px)").matches)setLabOpen(true);
   $("code").focus();
  }else{
   const section=$(lessonJump.dataset.lessonJump);
   section?.scrollIntoView({block:"start"});
   section?.focus({preventScroll:true});
  }
  return;
 }
 let open=e.target.closest("[data-open]");if(open){openWorkspace(open.dataset.open==="project");return;}let b=e.target.closest("[data-sample]");if(b){replaceLabDraft(samples[+b.dataset.sample],b.dataset.stdin);$("run-status").textContent=b.hasAttribute("data-stdin")?"已载入代码和示例输入。撤销可恢复原草稿和输入。":"已载入讲义片段。点击「运行 Python」查看结果。";if(matchMedia("(max-width: 1180px)").matches)setLabOpen(true);$("code").focus();}};
$("code").oninput=()=>{
 labDraftChanged();
 if(current)storage.set(current.id,$("code").value);
};
$("code").onkeydown=e=>{
 if(e.key==="Tab"&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  e.preventDefault();
  const editor=e.target;
  editor.setRangeText("    ",editor.selectionStart,editor.selectionEnd,"end");
  $("code").oninput();
 }
 if(e.key==="Escape"&&!document.body.classList.contains("lab-open"))$(current?.web?"run":"stdin").focus();
 if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();run()}
};
async function run(){
 if(busy||!current)return;
 if(current.web){previewWeb();return;}
 setRunBusy(true);
 runVisible=true;
 $("output").textContent="";
 const view=lessonView,lesson=current,code=$("code").value,stdin=$("stdin").value;
 files(lesson.files||{});
 try{
  const data=await executeInPythonWorker({id:lesson.id,code,stdin,files:lesson.files||{}});
  if(lessonView!==view||!runVisible)return;
  $("output").textContent=[data.stdout,data.stderr,data.error].filter(Boolean).join("\n")
   ||"程序没有打印内容。表达式需要 print 才会显示。";
  const normalize=text=>String(text??"").replace(/\r\n/g,"\n").trimEnd();
  const starterRun=normalize(code)===normalize(lesson.starter)
   && stdin.replace(/\r\n/g,"\n")===(lesson.stdin??"").replace(/\r\n/g,"\n")
   && typeof lesson.expected==="string";
  let status="执行完成。把结果与你运行前的预测对照，再解释差异。";
  if(data.exitCode!==0){
   status="出现 Python 错误：先读最后一行，再找对应代码位置。PyTorch 等本机依赖请转到本机学习站或 VS Code。";
  }else if(starterRun){
   status=normalize(data.stdout)===normalize(lesson.expected)
    ?"初始实验的标准输出与参考一致。试着换一个条件，先写下预测，再运行。"
    :"初始实验的标准输出与参考不同。展开参考输出，找出第一处差异。";
  }
  $("run-status").textContent=status;
  files(data.files||{});
 }
 catch(error){if(lessonView!==view||!runVisible)return;$("run-status").textContent=error.stopped?"已停止，可重新运行。":error.timeout?"执行超过 15 秒，已停止。长任务请在本机学习站或 VS Code 中运行。":"浏览器 Python 未能完成运行。可重试或复制代码到 VS Code 运行。";$("output").textContent=error.message||"浏览器 Python 运行器暂时不可用。"}finally{setRunBusy(false);}
}
function cancelPython(){
 const error=new Error("已停止。");
 error.stopped=true;
 (stopPython||resetPythonWorker)(error);
}
$("stop-python").onclick=cancelPython;
$("run").onclick=run;$("reset").onclick=()=>{
 replaceLabDraft(current.starter,current.stdin||"");
 $("run-status").textContent=current.web?"已还原网页示例，点击预览。":"已还原初始实验。";
};
if($("undo-draft"))$("undo-draft").onclick=()=>{
 const key=current.id+":draft-undo",saved=storage.get(key);
 if(!saved)return;
 const {code,stdin}=JSON.parse(saved);
 $("code").value=code;
 $("stdin").value=stdin;
 labDraftChanged();
 storage.set(current.id,code);
 storage.set(current.id+":stdin",stdin);
 storage.set(key,"");
 $("undo-draft").hidden=true;
 $("run-status").textContent="已恢复替换前的代码和输入。";
};
$("solution").onclick=()=>{const open=$("solution-code").hidden;$("solution-code").hidden=!open;$("solution").setAttribute("aria-expanded",String(open));};$("print").onclick=()=>window.print();$("connect-progress").onclick=()=>{if(!progressSavePending){storage.set("local-progress-enabled","1");connectProgress();}};
function closeLab(){setLabOpen(false);$("toggle-lab").focus();}
$("toggle-lab").onclick=()=>{
 if(document.body.classList.contains("lab-open"))closeLab();
 else{setLabOpen(true);$("code").focus();}
};
$("close-lab").onclick=closeLab;
$("open-local-study").onclick=()=>{if(current?.stage==="S7")openWorkspace(true);else if(current)window.open(localLessonUrl(current),"_blank","noopener,noreferrer");};

$("search").oninput=()=>nav($("search").value);window.onhashchange=()=>show(location.hash.slice(1));
fetch($("course-data-preload").href,{mode:"cors",credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{course=data.lessons;$("runtime").textContent="Python · Pyodide";show(location.hash.slice(1)||"map");if(storage.get("local-progress-enabled")==="1"||progressData.updatedAt)connectProgress()}).catch(()=>{$("reading").innerHTML='<div class="notice"><h1>课程暂时无法读取</h1><p>请确认网页资源加载完成后刷新。浏览器运行 Python 首次需要联网加载 Pyodide。</p></div>';});

$("stdin").oninput=()=>{
 labDraftChanged();
 if(current)storage.set(current.id+":stdin",$("stdin").value);
};
async function openWorkspace(project=false,lesson=current){
 if(!lesson)return;
 if(!project)$("vscode-status").textContent="正在打开本机已有文件；如浏览器询问，请选择打开 Visual Studio Code。";
 window.location.href="vscode://file/"+encodeURI(localPracticePath(lesson,project));
}
$("open-vscode").onclick=()=>openWorkspace();


$("menu-toggle").onclick=()=>setCourseOpen(!document.body.classList.contains("course-open"));

$("home").onclick=()=>{if(location.hash==="#map")showMap();else location.hash="map"};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.body.classList.contains("lab-open"))closeLab();});
