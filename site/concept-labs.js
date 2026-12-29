// The lesson owns one experiment at a time. Its state is discarded on navigation.
window.conceptLabs=(()=>{
 const experiments={};
 const block=(label,value)=>'<div class="viz-block"><small>'+label+'</small><strong>'+value+'</strong></div>';
 const tiles=(items,active)=>'<div class="viz-tiles">'+items.map((v,i)=>'<span class="'+(active(i)?'lit':'')+'">'+v+'</span>').join('')+'</div>';
 experiments["S1-U07"]={
  title:"相同的函数，换一个实参",
  question:"把 AI Python AI 交给 count_words。省略 ignore 和指定它，循环实际收到了什么？",
  controls:'<label>调用方式 <select><option>count_words(text)</option><option>count_words(text, ignore="ai")</option><option>count_words(text, "python")</option></select></label>',
  wire(root,out){
   const select=root.querySelector("select");
   select.onchange=()=>{
    const ignore=[null,"ai","python"][select.selectedIndex],counts={};
    const words=["ai","python","ai"];
    for(const w of words)if(w!==ignore)counts[w]=(counts[w]||0)+1;
    out.innerHTML=block("进入函数时，形参绑定为","ignore = "+(ignore?'"'+ignore+'"':"None"))+
     tiles(words.map(w=>w+(w===ignore?" 跳过":" +1")),i=>words[i]!==ignore)+
     block("return 交给调用者的字典",JSON.stringify(counts))+"<p>第二个参数可以按名字或位置传入。未提供时才使用默认值。把忽略词换成 python，观察两个 ai 是否还会累加。</p>";
   };select.onchange();
  }
 };
 experiments["S1-U09"]={
  title:"文件里保存的是文字，读回后呢？",
  question:"从空文件和空字典读回的结果一样吗？切换文件内容，观察在哪一步停止。",
  controls:'<label>counts.json 内容 <select><option>正常词频</option><option>空字典 {}</option><option>空文件</option><option>误用 Python 单引号</option></select></label>',
  wire(root,out){
   const select=root.querySelector("select");
   select.onchange=()=>{
    const raw=['{"ai": 2}','{}','',"{'ai': 2}"][select.selectedIndex];
    let value;
    try{value=JSON.parse(raw)}catch{}
    out.innerHTML=block("① read_text 得到 str",raw?"'"+raw+"'":"'' · 空字符串，长度 0")+
     (value?block("② json.loads 得到 dict",JSON.stringify(value))+block("③ 和原字典 {'ai': 2} 比较",value.ai===2?"True":"False · 文件合法，但少了数据"):
     block("② json.loads 无法解析",raw?"键需要双引号":"空文件没有 JSON 值"))+
     "<p>第一行的外层引号标出字符串边界，不属于文件内容。解析后才是能按键取值的字典。</p>";
   };select.onchange();
  }
 };
 experiments["S4-U05"]={
  title:"分支归零，主路还剩什么？",
  question:"只看一个词元的三个特征。对照归一化之前和之后，判断哪一步会丢失共同的平移量。",
  controls:'<label>分支 F(x) <select><option>[0.5, 0, −0.5]</option><option>[0, 0, 0]</option><option>[5, 5, 5]</option><option>[2, 1, 0]</option></select></label>',
  wire(root,out){
   const select=root.querySelector("select");
   select.onchange=()=>{
    const branch=[[.5,0,-.5],[0,0,0],[5,5,5],[2,1,0]][select.selectedIndex];
    const y=branch.map((v,i)=>i+1+v),mean=y.reduce((a,b)=>a+b)/3,variance=y.reduce((s,v)=>s+(v-mean)**2,0)/3;
    out.innerHTML=block("① [1, 2, 3] + F(x)",y.join("　"))+
     block("② 均值 "+mean+" · 方差 "+variance.toFixed(3),y.map(v=>((v-mean)/Math.sqrt(variance+1e-5)).toFixed(3)).join("　"))+
     "<p>第二行是每项减均值，再除以 √(方差 + 0.00001)，省略可学习的缩放和平移。"+(variance===0?"三项相同，分子全为 0。小常数让分母不为零。":"在全零和全 5 之间切换。每项和均值一起移动，相减后差值不变。")+"</p>";
   };select.onchange();
  }
 };
 const play='<div class="viz-actions"><button data-step="-1">上一步</button><button data-step="1">下一步</button><button data-step="0">重置</button></div>';
 function sequence(id,title,question,options,length,draw){
  experiments[id]={title,question,controls:options+play,wire(root,out){
   let index=0;
   const update=()=>{
    for(const b of root.querySelectorAll("[data-step]"))b.disabled=(b.dataset.step==="1"?index===length:index===0);
    out.innerHTML=draw(index,root);
   };
   for(const b of root.querySelectorAll("[data-step]"))b.onclick=()=>{index=b.dataset.step==="0"?0:index+Number(b.dataset.step);update()};
   root.onchange=update;update();
  }};
 }
 sequence("S1-U03","跟着字符走一遍循环","读到 b 时，变量还记得上一次的值吗？走完三步，再试一下把清零放进循环。",'<label><input type="checkbox"> 每轮先清零</label>',3,(n,root)=>{
  const reset=root.querySelector("input").checked;
  let count=0;
  const log=[..."aba"].slice(0,n).map((ch,i)=>{
   const old=count;if(reset)count=0;
   if(ch==="a")count++;
   return '<div>第 '+(i+1)+' 轮 · '+ch+'　'+old+(reset?' → 0':'')+(ch==="a"?' → 加 1':' → 跳过')+' → <b>'+count+'</b></div>';
  });
  return tiles(['a','b','a'],i=>i===n-1)+block('已读 '+n+' / 3','count = '+count)+'<div class="viz-log">'+(log.join("")||'开始时只初始化一次。')+'</div>';
 });
 experiments["S3-M03"]={
  title:"卡在阈值上的样本会走哪边？",question:"先把长度停在 100，只改变比较符号。再移动一格，观察两条规则何时重新一致。",
  controls:'<label>长度 <input type="range" min="97" max="103" value="100"></label><label>左分支 <select><option>≤</option><option>＜</option></select> 100</label>',
  wire(root,out){
   const update=()=>{
    const n=+root.querySelector("input").value,op=root.querySelector("select").value;
    const left=op==="≤"?n<=100:n<100;
    out.innerHTML='<div class="viz-tree"><b>'+n+' '+op+' 100 ？</b><svg viewBox="0 0 240 42" aria-hidden="true"><path class="'+(left?'lit':'')+'" d="M120 0L60 40"/><path class="'+(!left?'lit':'')+'" d="M120 0L180 40"/></svg>'+tiles(['是 · 左叶','否 · 右叶'],i=>i===Number(!left))+'</div>'+block("仅比较这三个输入",[99,100,101].map(x=>x+' → '+((op==="≤"?x<=100:x<100)?'左':'右')).join('　'));
   };root.oninput=update;update();
  }
 };
 experiments["S5-U06"]={
  title:"返回顺序乱了，究竟错了几条？",question:"让 c 比 b 先回来。分别按行和按编号核对，再试一次漏答。这里是三条模拟记录，不调用模型。",
  controls:'<label>返回情况 <select><option>正常</option><option selected>c 先返回</option><option>b 漏答</option><option>c 错判</option></select></label><label><input type="checkbox" checked> 按编号配对</label>',
  wire(root,out){
   const update=()=>{
    const k=root.querySelector("select").selectedIndex,byId=root.querySelector("input").checked;
    const gold=[["a","正面"],["b","负面"],["c","中性"]];
    const rows=[[...gold],[gold[0],gold[2],gold[1]],[gold[0],gold[2]],[gold[0],gold[1],["c","负面"]]][k];
    const errors=[];
    const links=gold.map(([id,label],i)=>{
     const j=byId?rows.findIndex(x=>x[0]===id):i;
     const match=rows[j],ok=match?.[0]===id&&match[1]===label;
     if(!ok)errors.push(id);
     const y=24+48*i,end=match?24+48*j:y;
     return '<text x="2" y="'+(y+5)+'">'+id+' · '+label+'</text><path d="M74 '+y+' C120 '+y+' 146 '+end+' '+(match?196:134)+' '+end+'" class="'+(ok?'lit':'miss')+'"/>'+(match?'':'<text x="140" y="'+(y+5)+'">缺失</text>');
    }).join('');
    out.innerHTML='<div class="viz-pair"><small>真值</small><small>返回顺序</small></div><svg class="pair-chart" viewBox="0 0 272 144" role="img" aria-label="实线为编号与标签均一致，虚线为错配或漏答">'+links+rows.map(([id,label],j)=>'<text x="202" y="'+(29+j*48)+'">'+id+' · '+label+'</text>').join('')+'</svg>'+
     block('编号和标签均正确 · '+(3-errors.length)+' / 3',errors.length?'待核对 '+errors.join('、'):'所有记录对齐')+
     '<p>'+(byId?'按真值编号查找，漏答仍占分母。':'虚线可能来自配错行。先核对编号，再归因给模型。')+'</p>';
   };root.onchange=update;update();
  }
 };
 experiments["S6-E01"]={
  title:"一条新记录，什么时候能留下来？",question:"假设文件库已有 2 行。先写入，分别尝试回滚、提交或直接关闭连接。再换成独立内存库。这里不连接本机数据库。",
  controls:'<label>数据库 <select><option>文件</option><option>内存</option></select></label><div class="viz-actions"><button>插入一行</button><button>提交</button><button>回滚</button><button>关闭并重连</button><button>重置</button></div>',
  wire(root,out){
   let saved=2,pending=0;
   const buttons=root.querySelectorAll("button");
   const update=msg=>{
    buttons[0].disabled=pending===1;
    buttons[1].disabled=buttons[2].disabled=!pending;
    out.innerHTML=block("当前连接可见",saved+pending+" 行")+tiles(Array.from({length:saved+pending},(_,i)=>i<saved?"已提交":"待提交"),i=>i>=saved)+'<p>'+msg+'</p>';
   };
   const reset=()=>{saved=2;pending=0;update("起始样本已经提交。")};
   buttons[0].onclick=()=>{pending=1;update("刚写入的一行在本连接可见。")};
   buttons[1].onclick=()=>{saved+=pending;pending=0;update("已提交。重连时还要看数据库本身能否保留。")};
   buttons[2].onclick=()=>{pending=0;update("只撤销未提交的操作。")};
   buttons[3].onclick=()=>{pending=0;const memory=root.querySelector("select").selectedIndex;if(memory)saved=0;update(memory?"原内存库随最后一个连接关闭。新库还需重新建表。":"重新打开同一文件，只有已提交的记录还在。")};
   buttons[4].onclick=reset;root.onchange=reset;reset();
  }
 };
 experiments["S7-E12"]={
  title:"从一次请求看到哪几条记录被取走",question:"选第二页，再切换分区。比较总数与本页条数。这里另取七条混合分区的帖子，在浏览器模拟请求。",
  controls:'<label>分区 <select><option>全部</option><option>AI</option><option>Python</option></select></label><label>每页 <select><option>2</option><option selected>3</option></select> 条</label><div class="viz-actions"><button>上一页</button><button>下一页</button></div>',
  wire(root,out){
   const [board,size]=root.querySelectorAll('select'),[prev,next]=root.querySelectorAll('button');
   const records=[1,2,3,4,5,6,7];let page=1;
   const update=()=>{
    const rows=records.filter(n=>!board.selectedIndex||board.value===(n%2?'AI':'Python'));
    const start=(page-1)*Number(size.value),items=rows.slice(start,start+Number(size.value));
    prev.disabled=page===1;next.disabled=start+items.length>=rows.length;
    const params=new URLSearchParams({page,size:size.value});if(board.selectedIndex)params.set('board',board.value);
    out.innerHTML='<code>GET /api/posts?'+params.toString().replaceAll('&','&amp;')+'</code>'+
      '<p>先筛选 · 奇数为 AI，偶数为 Python</p>'+tiles(records,i=>rows.includes(i+1))+
      '<p>再分页 · 第 '+page+' 页，跳过 '+start+' 条</p>'+tiles(rows,i=>i>=start&&i<start+items.length)+
      block('返回 · total = '+rows.length+'，当前 '+items.length+' 条','items 的编号 ['+items.join(', ')+']');
   };
   prev.onclick=()=>{page--;update()};next.onclick=()=>{page++;update()};root.onchange=()=>{page=1;update()};update();
  }
 };
 sequence("S7-E16","两格缓存，第三次访问为何关键？","先关闭命中更新，观察 ABAC 淘汰谁。再切到 ABCC，预测连续访问 C 会不会占两个位置。",'<label><input type="checkbox" checked> 命中时移到最近端</label><label>访问顺序 <select><option>ABAC</option><option>ABCC</option></select></label>',4,(n,root)=>{
  const pages=[...root.querySelector("select").value],arr=[],logs=[];
  for(const page of pages.slice(0,n)){
   const hit=arr.includes(page);
   if(hit&&root.querySelector("input").checked)arr.splice(arr.indexOf(page),1);
   if(!arr.includes(page))arr.push(page);
   const old=arr.length>2?arr.shift():null;
   logs.push(page+' · '+(hit?'命中':'缺失')+(old?'，淘汰 '+old:'')+' → ['+arr.join(', ')+']');
  }
  return tiles(pages,i=>i===n-1)+block(root.querySelector("input").checked?'最久未用 → 最近使用':'先进先出 · 按装入时间排列',(arr[0]||'空')+'　→　'+(arr[1]||'空'))+'<div class="viz-log">'+(logs.join('<br>')||'还没有访问记录。')+'</div>';
 });
 sequence("S7-E06","请求先发出，结果却晚回来","沿着时间轴看第三步和第四步。关掉版本检查，最后显示的是否还是用户想看的内容？",'<label><input type="checkbox" checked> 只接收最新请求</label>',4,(n,root)=>{
  const events=["0 ms · 发出 A","100 ms · 发出 B","180 ms · B 返回","500 ms · A 返回"];
  const safe=root.querySelector("input").checked;
  return '<div class="viz-log">'+events.map((e,i)=>'<div class="'+(i===n-1?'lit':'')+'">'+(i<n?'✓ ':'· ')+e+'</div>').join('')+'</div>'+block('页面结果',n<3?'等待中':n===4&&!safe?'A · 旧结果覆盖了 B':'B · 最新查询')+(n===4&&safe?'A 的版本更早，忽略这次回写。':'');
 });
 experiments["S1-U06"]={
  title:"相同次数，谁应该排在前面？",question:"先交换两个并列词的输入顺序，再开启第二排序条件。观察前两名是否还会变化。",
  controls:'<label><input type="checkbox"> 先读到 model</label><label><input type="checkbox"> 同分再按词升序</label>',
  wire(root,out){
   const [swap,tie]=root.querySelectorAll("input");
   const update=()=>{
    const rows=[["python",2],["ai",1],["model",2]];
    if(swap.checked)rows.reverse();
    const sorted=rows.slice().sort((a,b)=>b[1]-a[1]||(tie.checked?a[0].localeCompare(b[0]):0));
    out.innerHTML='<small>进入排序前</small>'+tiles(rows.map(r=>r[0]),()=>false)+'<p>↓ 比较键 · '+(tie.checked?'负次数，再比较词':'只比较负次数')+'</p>'+
     tiles(sorted.map(([word,n])=>word+'<br><small>'+(-n)+(tie.checked?', '+word:'')+'</small>'),i=>i<2)+block('取前两项',sorted.slice(0,2).map(r=>r[0]).join(' → '));
   };root.onchange=update;update();
  }
 };
 experiments["S2-U07"]={
  title:"读数没变，柱子为什么差这么多？",question:"比较 Python 的 12 和 AI 的 8。先看数值轴从零开始的长度，再把起点移到 6。",
  controls:'<label><input type="checkbox"> 从 6 开始画</label><label><input type="checkbox"> 按数值降序</label>',
  wire(root,out){
   const [zoom,sort]=root.querySelectorAll("input");
   const update=()=>{
    const rows=[["Python",12],["AI",8],["Math",10]],base=zoom.checked?6:0;
    if(sort.checked)rows.sort((a,b)=>b[1]-a[1]);
    out.innerHTML='<small>数值轴 · '+base+' 到 12，单位为词</small>'+rows.map(([label,n])=>'<div class="viz-bar"><span>'+label+'</span><div class="weight-track"><span style="width:'+100*(n-base)/(12-base)+'%"></span></div><b>'+n+'</b></div>').join('')+
     block("Python 与 AI 的柱长比",zoom.checked?"6 ÷ 2 = 3":"12 ÷ 8 = 1.5")+'<p>原始数量始终只相差 4 个词。'+(zoom.checked?'截断数值轴放大了视觉差异。':'从零开始能保留原来的倍数关系。')+'</p>';
   };root.onchange=update;update();
  }
 };
 experiments["S5-E01"]={
  title:"把一个大矩阵换成两个小矩阵的乘积",question:"固定输入和输出都是 1024 维。先把秩翻倍，再试试 512，看看什么时候不再节省可训练参数。图中比较的是增量参数，原权重仍保留。",
  controls:'<label>秩 r <select><option>4</option><option selected>8</option><option>16</option><option>128</option><option>512</option></select></label>',
  wire(root,out){
   const update=()=>{
    const r=Number(root.querySelector("select").value),ratio=2*r/1024;
    out.innerHTML='<div class="rank-pair"><div><span style="width:'+100*r/512+'%"></span></div> × <div><span style="height:'+100*r/512+'%"></span></div></div>'+
     '<p>矩阵 B 为 1024 × '+r+'，矩阵 A 为 '+r+' × 1024。两块色带表示中间维度的相对变化，细线设有最小显示宽度。</p>'+
     block('两个小矩阵总计', '2 × 1024 × '+r+' = '+2048*r)+'<div class="weight-track"><span style="width:'+100*ratio+'%"></span></div>'+
     '<p>占原矩阵 '+(100*ratio).toFixed(2)+'%。'+(ratio===1?'已和全量更新一样多。':'这里只计这一个矩阵，不代表整个模型的显存占比。')+'</p>';
   };root.onchange=update;update();
  }
 };
 experiments["S7-E17"]={
  title:"同样十条帖子，哪类被漏掉了？",question:"起点是全猜 Python。点任一方格切换它的预测类别。试着纠正一条 AI，再把一条 Python 改错，对比准确率与宏平均 F1。",
  controls:'<button type="button">重置为全猜 Python</button>',
  wire(root,out){
   const pred=Array(10).fill(false);
   const buttons=pred.map((_,i)=>{
    const b=document.createElement("button");b.type="button";
    b.onclick=()=>{pred[i]=!pred[i];update()};return b;
   });
   const grid=document.createElement("div");grid.className="post-grid";grid.append(...buttons);out.before(grid);
   const update=()=>{
    buttons.forEach((b,i)=>{
     const actual=i>=8?"AI":"Py";
     b.innerHTML='<small>'+(i+1)+' · '+actual+'</small>'+(pred[i]?"AI":"Py")+(pred[i]===(i>=8)?" ✓":" ×");
     b.setAttribute("aria-pressed",String(pred[i]));
    });
    const tp=pred.slice(8).filter(Boolean).length,fp=pred.slice(0,8).filter(Boolean).length,tn=8-fp,fn=2-tp;
    const ai=2*tp/(2*tp+fp+fn),py=2*tn/(2*tn+fp+fn);
    out.innerHTML='<small>上行是真实类别，下行是预测。Py 指 Python。</small>'+block('正确 '+(tp+tn)+' / 10 · AI 漏报 '+fn+' · AI 误报 '+fp,'宏平均 F1 = '+((ai+py)/2).toFixed(3))+
     '<p>AI 的 F1 为 '+(2*tp)+' / '+(2*tp+fp+fn)+' = '+ai.toFixed(3)+'。Python 的 F1 为 '+py.toFixed(3)+'。两个类别各占一半权重。</p>';
   };root.querySelector("button").onclick=()=>{pred.fill(false);update()};update();
  }
 };
 return {
  render(id){
   const ex=experiments[id];if(!ex)return "";
   return '<figure class="figure teaching-demo concept-lab"><h3>'+ex.title+'</h3><p>'+ex.question+'</p>'+ex.controls+'<div class="viz-output" aria-live="polite"></div></figure>';
  },
  wire(id){
   const root=document.querySelector(".concept-lab");
   if(root)experiments[id].wire(root,root.querySelector(".viz-output"));
  }
 };
})();

// Compare one changed condition while keeping the lesson's original overview.
const contrasts={
 "S4-U02":["从 h = 0 开始，依次读 1、2、3。每步算 h = 系数 × 旧 h + 当前数。倒过来读会怎样？","把系数从 0.5 调到 1",["正序 1 → 2.5 → 4.25","逆序 3 → 3.5 → 2.75","从 0 出发，越早进入的数被减半的次数越多。最后输入的数一次也没有减半。"],["正序 1 → 3 → 6","逆序 3 → 5 → 6","两条路径中途不同，最后却都是求和。这里只简化了网页里的线性递推，带非线性函数的网络未必如此。"]],
 "S1-U01":["哪一行真的运行了？","注释第二行",["print(2 + 3)","Hello, Python → 5","两次 print 分别产生一行。"],["# print(2 + 3)","Hello, Python","井号后面的内容被跳过。改回去再运行，第二行才会出现。"]],
 "S1-U02":["读到的 30 和 55 能直接相加吗？","分别用 int 转换",['"30" + "55"','"3055"','input 返回字符串，两个字符串相加会首尾相接。'],["30 + 55","85 → 1.42 小时","先分别转为整数，再相加并除以 60。只在显示时保留两位小数。"]],
 "S1-U10":["同一个文件，为什么输出不同？","直接运行 textstats.py",["import textstats","顶层定义 → 跳过入口","首次导入时 __name__ 是模块名。函数已定义，但入口保护下的示例不会执行。"],["python textstats.py","顶层定义 → 运行入口","此时 __name__ 是 '__main__'。把示例调用放进对应的 if 块，导入时才不会多打印。"]],
 "S2-U01":["改第二篇的标题，第一篇会变吗？","让 b 指向 a",["b = Document('乙', '')","a → 甲　b → 丙","执行 b.title = '丙' 时，两个对象各有自己的 title。"],["b = a","a、b → 丙","两个名字指向同一个实例。改动属性后，从 a 读取也能看见。"]],
 "S2-U06":["10、缺失、0，平均数是多少？","用真假值筛选",["words is not None","10、0 → 10 ÷ 2 = 5","0 表示数过了，没有词。缺失表示不知道有多少词。"],["if words","10 → 10 ÷ 1 = 10","0 和 None 都被过滤，分母变小。先检查留下了哪些行。"]],
 "S2-U08":["同类的第二篇文档计入了吗？","第二篇缺少词数",["AI → 10、0","2 篇 · 共 10 词","总词数没变，文档计数仍要加一。只检查总和发现不了漏算。"],["AI → 10、None","1 篇有效 · 共 10 词","按本课规则先清理再分组。换一批数据时先确认缺失值的含义。"]],
 "S3-U01":["全猜 0，准确率能有多高？","再添 6 个负例",["真值 0 0 0 1","3 / 4 = 75% · 找到 0 个正例","正例召回率是找到的正例数除以真实正例数。这里是 0 / 1。"],["9 个 0，1 个 1","9 / 10 = 90% · 找到 0 个正例","模型一行没改。类别比例改变就能抬高准确率，比较模型要沿用同一验证集。"]],
 "S3-U02":["两行两列，就一定能一起算吗？","将权重移到 GPU",["输入 CPU · 权重 CPU","[2, 2] × [2, 3] → [2, 3]","假设都是浮点张量。内侧两个 2 对齐，外侧给出结果形状。"],["输入 CPU · 权重 GPU","矩阵乘法前停止","设备不一致。实际运行时打印两个张量的 device 和 dtype，再把输入移到权重所在设备。这里只模拟设备选择。"]],
 "S5-U01":["给模型两个例子，下一次还记得吗？","用样本做一次训练更新",["示例 → 本次提示","参数保持原值","换成没有示例的新请求，且未带入历史时，模型看不到刚才的例子。"],["示例 → 损失 → 梯度 → 更新","可训练参数可能改变","要保留变化，需要保存再加载相应权重。是否学得更好要用未见样本验证。"]],
 "S6-U07":["明明写了语言偏好，模型能看见吗？","把偏好拼进请求",["memory 有 language","发出 → 请解释浅拷贝","存储与发送是两步。调试时先核对真正发出的内容。"],["读取 language → 构造上下文","发出 → 请用中文解释浅拷贝","只传本次需要的字段。看得到指令也不保证每次都遵守。"]],
 "S6-E02":["为什么地址对了还返回 405？","改用 POST 并附上合法 JSON",["GET /count","405 · 方法不匹配","地址栏通常发 GET。本例仅注册了 POST，所以还没执行词频函数。"],["POST /count → Python AI Python","200 · python × 2，ai × 1","在本机 /docs 重放。若字段不符合请求模型，先看 422 返回的字段位置。"]],
 "S7-E01":["问号后面的部分交给谁？","请求第 2 页",["/api/posts","路径 /api/posts · 查询为空","本例由后端给 page 设置默认值 1。"],["/api/posts?page=2","路径 /api/posts · page → 2","路径仍决定处理函数。查询参数告诉函数要哪一页，不需要再写一条路由。"]],
 "S7-E02":["输入框看得见，提交时就有吗？","给正文补 name=\"body\"",["标题有 name · 正文只有 id","FormData → title","id 能帮助定位元素，但不会代替提交时使用的字段名。"],["标题和正文都有 name","FormData → title、body","再给分区选择框命名。提交后核对实际字段，不要只看页面标签。"]],
 "S7-E04":["先筛选，还是先取标题？","先只保留标题",["帖子 → 按 board 筛选 → 取 title","Python → 切片","筛选时每个对象仍含分区字段。"],["帖子 → 标题字符串 → 查 board","结果为空","字符串没有原帖的 board 属性。打印中间数组，定位字段在哪一步丢失。"]],
 "S7-E05":["空格能发成一条帖子吗？","先去掉首尾空白",["输入三个空格 → 长度 3","列表多一条空白记录","非空字符串判断挡不住纯空格。"],["trim() → 长度 0","列表不变","在创建行之前返回。再输入正常标题，成功后才清空输入框。"]],
 "S7-E07":["两种无效输入由谁发现？","提交三个空格",["请求缺少必填 title","请求模型 → 422","按必填字符串声明，框架在进入处理函数前就能定位缺字段。"],["title 是三个空格","字符串校验通过 → 业务层拒绝","若只声明 str，空白也是合法字符串。先 strip 再判断，拒绝后不要写库。"]],
 "S7-E09":["两篇帖子都属于 Lin，为什么会出现 Li？","加上 p.uid = u.id",["两帖 × 两人","AI–Lin、AI–Li、JS–Lin、JS–Li","没有关联条件时每篇帖子都会和每个用户配对。"],["只留作者编号相等的组合","AI–Lin、JS–Lin","两篇帖子的 uid 都是 1。试把第二篇改为 2，行数不变，作者会变。"]],
 "S7-E10":["退出后重放旧会话会怎样？","从服务端删除 demo",["携带 demo → 查 sessions","找到 lin01","浏览器给的是索引，身份由服务端记录决定。"],["仍携带 demo → 查 sessions","找不到用户","仅清空页面昵称无法撤销会话。用同一个键重试才能检验退出是否有效。"]],
 "S7-E13":["两页各有三条，能说明没有重复吗？","使用下一组不重叠的编号",["7 6 5 ｜ 5 4 3","交集 {5} · 重复","两页都包含 5。检查起始偏移量，再核对排序是否稳定。"],["7 6 5 ｜ 4 3 2","交集为空","没有重复也可能漏项。再把拼接顺序与固定数据集的完整排序比较。"]],
 "S7-E14":["列表变短，计数为什么没变？","从筛选结果计算数量",["搜索「切片」→ 读取原列表长度","显示 2 条 · 实际 1 条","两份独立状态容易不一致。"],["搜索「切片」→ 读取匹配列表长度","显示 1 条 · 实际 1 条","让计数和渲染读取同一个计算结果。清空搜索时两者应一起恢复。"]],
 "S7-E15":["看到 502，先查哪一段？","上游恢复，但请求字段缺失",["浏览器 → 网关 → 无效上游响应","502 · 先查网关与上游日志","按请求编号对照上游地址、端口和服务日志。不能只凭状态码断定数据库故障。"],["浏览器 → 网关 → 参数校验","422 · 先查响应中的字段位置","本例请求已经抵达应用。重启网关不会补上缺失的 title。"]]
};

function contrastPanel(id){
 const pair=contrasts[id];
 if(pair)return '<div class="compare-lab"><strong>'+pair[0]+'</strong><label><input type="checkbox"> '+esc(pair[1])+'</label><div aria-live="polite"></div></div>';
 const controls={
  "S3-M05":["点 1 在哪一组？拖动第二个中心",1,10,10],
  "S6-U01":["模拟接口状态码",200,429,400],
  "S7-E03":["拖动容器宽度，观察按钮何时换行",170,270,230],
  "S7-E11":["尝试删除作者 1 的帖子","访客","用户 1","用户 2"]
 }[id];
 if(!controls)return "";
 const [label,a,b,c]=controls;
 const control=id==="S6-U01"||id==="S7-E11"?'<select>'+[a,b,c].map(v=>'<option>'+v+'</option>').join("")+'</select>':'<input type="range" min="'+a+'" max="'+b+'" value="'+c+'">';
 return '<div class="compare-lab"><label>'+label+control+'</label><div aria-live="polite"></div></div>';
}
function wireContrast(id){
 const box=document.querySelector("#lesson-notes .compare-lab");
 if(!box)return;
 const field=box.querySelector("input,select"),out=box.querySelector("div");
 const update=()=>{
  const n=Number(field.value);
  if(id==="S3-M05"){
   out.innerHTML='<b>中心 0 与 '+n+'</b><div class="cluster-ruler">'+Array.from({length:11},(_,x)=>'<span class="'+(x===0||x===n?"center":"")+'">'+x+'</span>').join("")+'</div>'+
   '点 1 到两中心的距离是 1 和 '+Math.abs(1-n)+'。'+(n===2?'等距，min 先遇到编号 0。':n===1?'更靠近编号 1。':'更靠近编号 0。')+
   '<p>四个点 0、1、9、10 分到 ['+[0,1,9,10].map(x=>x<=Math.abs(x-n)?0:1).join(", ")+']。这里只分配一次，尚未按组重新计算中心。</p>';return;
  }
  if(id==="S7-E03"){
   out.innerHTML='<b>'+n+' px</b><div class="wrap-example" style="width:'+n+'px"><span>输入框 150</span><span>搜索</span></div>150 + 间距 10 + 按钮 60 = 220 px。'+(n<220?'放不下，允许换行时按钮移到下一行。':'恰好能放下一整行或还有余量。');return;
  }
  const [input,value,why]=id==="S6-U01"?({
   200:["200 → 读响应体","显示 answer","模拟成功响应中含有 answer 字段。"],
   429:["429 → 限流","稍后再试","先看服务给的等待时间，连续立即重试会加重限流。"],
   400:["400 → 请求不合法","检查请求","先核对字段和类型，原样重试通常无效。"]
  })[n]:id==="S7-E11"?[
   ["没有身份","401","先确认是否登录。"],
   ["1 = 1","200","本人有权操作，再执行删除。"],
   ["2 ≠ 1","403","已经登录也不能删除别人的帖子。服务端必须自己检查作者。"]
  ][field.selectedIndex]:contrasts[id][field.checked?3:2];
  out.innerHTML='<div class="compare-path"><span>'+esc(input)+'</span><b>'+esc(value)+'</b></div><p>'+esc(why)+'</p>';
 };
 field.oninput=update;update();
}
