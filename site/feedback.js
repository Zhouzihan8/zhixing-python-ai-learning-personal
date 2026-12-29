// The first pass checks the stated exercise. Transfer cases call a learner-defined function.
window.exerciseFeedback=(()=>{
 const tokens=r=>r.stdout.trim().split(/\s+/);
 const numbers=r=>tokens(r).map(Number);
 const compact=r=>r.stdout.trim().replace(/"[^"]*"|'[^']*'|\s+/g,s=>s.trim()).replaceAll("'",'"');
 const task=(note,check,suffix)=>({note,cases:[{label:"本课样例",suffix}],check});
 const result=(note,accept,why,suffix)=>task(note,r=>accept(r)?"":why,suffix);
 const checks={
  "S1-U01":result("第一行输出学习目标，第二行只输出总分钟数。",r=>/^[^\n]+\n\s*210\s*$/.test(r.stdout.trim()),"先检查有没有分两行。第二行应由天数乘每天分钟数，注意引号里的算式不会计算。"),
  "S1-U03":result("保留 text = \"AI AI\"，最后一行只打印计数。",r=>tokens(r).at(-1)==="2","每个 A 都应命中，I 和空格都不应命中。查一下你判断的是不是所有非空格字符。"),
  "S1-U04":result("保留 words。依次打印逆序的最后两个词和未改变的原列表。",r=>compact(r)==='["Python","AI"]["Python","AI","Python"]',"先在纸上圈出末尾两项，再反向读。原列表仍需单独打印。",'assert words == ["Python","AI","Python"], "原列表变了。检查是否在原对象上做了删除或排序。"'),
  "S1-U05":result("保留原输入，打印过滤后的词频字典。",r=>compact(r)==='{"python":2}',"先小写化，检查 ai 是否在累加之前就被跳过。python 有重复，不能先去重。"),
  "S1-U08":result("保留 a 和 b，对 b 的第一行追加 9。先打印 a，再打印 b。",r=>compact(r)==="[[1],[2]][[1,9],[2]]","核对打印顺序和 9 所在的位置。",'assert a == [[1],[2]], "修改 b 影响了 a。外层虽可能独立，里面的列表仍可能共享。"\nassert b == [[1,9],[2]] and all(x is not y for x,y in zip(a,b)), "检查第二行是否仍然共享。"'),
  "S2-U01":task("检查器会创建两个 Document，改名后核对标题、正文和词数。",()=>"",`_one=Document("甲","one two")
_two=Document("乙","three")
assert hasattr(_one,"rename"), "请把 rename 定义在类内，和 words 同级。"
_one.rename("新标题")
assert _one.title=="新标题" and _two.title=="乙", "检查赋值对象是不是当前实例。"
assert _one.text=="one two" and _one.words()==2 and _two.words()==1, "改名不能连带修改正文或词数。"`),
  "S2-U04":task("保留二维列表 rows。按行数、列数、元素总数的顺序打印三个整数，用空白分隔。",r=>{
   const [a,b,c]=numbers(r);
   if(a===3&&b===4)return "样本轴和特征轴反了。先数外层有几个列表。";
   return a===4&&b===3&&c===12&&tokens(r).length===3?"":"先检查两个轴，再算元素总数。len(rows) 只数外层，不能直接当总数。";
  },'assert len(rows)==4, "先把数据改为四行，不能只改打印结果。"\nassert all(len(row)==3 for row in rows), "逐行检查长度，有一行不是三个特征。"'),
  "S2-U06":result("依次打印有效记录数和平均词数，用空白分隔。",r=>numbers(r).length===2&&numbers(r)[0]===3&&numbers(r)[1]===5,"检查新行是否加入，及零词文档是否被误删。只有 None 代表缺失。"),
  "S3-U01":result("只输出正确正例数、真实正例数和召回率，用空白分隔。",r=>numbers(r).join(",")==="0,1,0","正例由真实标签决定。先找出唯一的正例，再看预测是否找到它。"),
  "S3-M02":result("依次输出概率（至少三位小数）和两个布尔值。",r=>Math.abs(numbers(r)[0]-.731059)<.00051&&tokens(r).slice(1).join()==="True,False","先核对指数的负号。再比较同一概率和两个阈值，不能把 z 直接当概率。"),
  "S3-M04":result("依次打印精确率和召回率，保留至少三位小数。",r=>numbers(r).join(",")==="0.75,0.375","漏报进入召回率的分母，检查是否误改了精确率的分母。"),
  "S3-U03":result("只打印梯度或损失与梯度，再输出更新后的权重。保留 x=2、初值 1、学习率 0.05。",r=>["-8,1.4","4,-8,1.4"].includes(numbers(r).join()),"先把目标换为 4。梯度要乘输入 x，更新时减去学习率乘梯度。负梯度会让权重增大。"),
  "S3-U05":result("先打印类别 0 的损失，再打印类别 2 的损失，至少保留三位小数。",r=>numbers(r).length===2&&numbers(r).every((v,i)=>Math.abs(v-(.407606+2*i))<.00051),"分数不变时概率不变。新标签对应概率较小，负对数应更大。"),
  "S4-U01":result("沿用 input 和 target 两个输出标签，分别打印两个列表。",r=>compact(r).replace(/(input|target)[:：]/g,"$1")==="input[5,2,3,4]target[2,3,4,6]","输入从第一个词元开始，目标从第二个开始。检查两边长度是否相等。"),
  "S4-U02":task("保留 fold(values)，另用负数和零测试状态递推。",()=>"", 'assert fold([1,2,3])==fold([3,2,1])==6, "系数变为 1 后，早期输入不应衰减。"\nassert fold([0,-2,3])==1 and fold([])==0 and fold([1,0,2,-4])==-1, "换一组数后失败。每次调用都应从初始状态开始。"'),
  "S4-U04":task("保留 tokens、heads、merged，检查每个头和合回后的内容。",()=>"", 'assert len(tokens)==3 and all(len(t)==6 for t in tokens), "检查词元数与每个词的宽度。"\nassert len(heads)==3 and all(heads[h]==[row[2*h:2*h+2] for row in tokens] for h in range(3)), "每个头要保留三个词元，按列切分特征。"\nassert merged==tokens, "合回时按同一词元依次取三个头的分量。"'),
  "S5-U04":result("每行只输出判定，按题目顺序使用合法标签、标签无效、JSON无效。",r=>tokens(r).join()==="合法标签,标签无效,JSON无效,标签无效,标签无效,标签无效","先区分语法错误和字段错误。数组可以是合法 JSON，却没有对象的 label 字段。"),
  "S5-U06":task("保留 samples 和 rows。增加一条新编号的负面样本，错误编号列表写入 wrong.json，最后一行打印这个列表。",r=>{
   if(!r.files?.["wrong.json"])return "没有找到 wrong.json。确认先写文件，再检查保存位置。";
   let saved;try{saved=JSON.parse(r.files["wrong.json"])}catch{return "文件必须是 JSON 数组，不能直接写 Python 列表的字符串表示。"}
   if(!Array.isArray(saved)||saved.length!==1)return "应只记录新增样本的编号。检查是否把正确项也写进文件。";
   const last=r.stdout.trim().split(/\r?\n/).at(-1).trim();
   const single=last.match(/^\[\s*'([^']*)'\s*\]$/);
   if(single&&single[1]===saved[0])return "";
   try{if(JSON.stringify(JSON.parse(last))===JSON.stringify(saved))return ""}catch{}
   return "文件已写入，最后一行还需要打印同一个错误编号列表。";
  },`import json as _json
from pathlib import Path as _Path
assert len(samples)==3 and len(rows)==3, "样本和结果各应有三条，别跳过未收录的文本。"
_gold={s["id"]:s for s in samples}
_pred={r["id"]:r for r in rows}
assert len(_gold)==3 and _gold.keys()==_pred.keys() and {"a","b"}<=_gold.keys(), "新旧编号不能重复，也不要漏掉原样本。"
_new=next(i for i in _gold if i not in {"a","b"})
assert _gold[_new]["label"]=="负面" and _gold[_new]["text"] not in ("很好用","无法启动"), "换一条模拟器没见过的负面文本。"
assert _pred[_new]["prediction"]=="中性", "沿用原模拟器的默认预测，不能直接抄真实标签。"
assert all(_pred[i]["correct"]==(_pred[i]["prediction"]==_gold[i]["label"]) for i in _gold), "按相同编号对齐后再判断对错。"
if _Path("wrong.json").exists():
    assert _json.loads(_Path("wrong.json").read_text(encoding="utf-8"))==[_new], "保存的错误编号和新样本不一致。"`),
  "S6-E01":result("沿用两条记录，按分数降序各输出名称和分数。",r=>{const v=tokens(r);return v.length===4&&v[0]==="python"&&Number(v[1])===.8&&v[2]==="attention"&&Number(v[3])===.6},"核对筛选下限与 ORDER BY 的方向。两个分数都超过 0.5。"),
  "S6-E03":result("每行只打印实验名称和最高分。",r=>tokens(r).length===2&&tokens(r)[0]==="baseline"&&numbers(r)[1]===.8,"结果仍是平均值吗？核对 SELECT 中的聚合函数。"),
  "S6-E02":result("打印包含 counts 和 total 的字典。只检查网页计算，不代表本机接口已连通。",r=>{try{const x=JSON.parse(r.stdout.trim().replaceAll("'",'"'));return x.total===3&&x.counts.python===2&&x.counts.ai===1&&Object.keys(x.counts).length===2}catch{return false}},"词种数和词总数不同。保留 counts，核对 total 是否包含重复出现的词。"),
  "S7-E09":result("输出两列元组列表，先标题后作者，行序不限。",r=>['[("AI","Lin"),("JS","Lin")]','[("JS","Lin"),("AI","Lin")]'].includes(compact(r)),"两帖属于同一作者。四行意味着两表仍在任意配对；核对外键等于哪个主键。"),
  "S7-E12":result("保留七条数据，每页三项。打印第二页，或依次打印第 2、3、4 页的列表。",r=>["[4,5,6]","[4,5,6][7][]"].includes(compact(r)),"第二页只跳过一整页。若只看到 7，试着写出你实际跳过的记录数。"),
  "S7-E13":result("保留两页测试数据，输出一个布尔值，True 表示无重叠。",r=>r.stdout.trim()==="False","两页长度相同也会重复。逐个核对两页中是否都出现了 5。"),
  "S7-E16":result("沿用 ABAC，输出从最久未用到最近使用的缓存列表。",r=>compact(r)==='["A","C"]',"第三次访问 A 时虽然命中，也要更新最近使用顺序。写出此时谁最旧。"),
  "S7-E17":result("保留原始编号和顺序，只打印正确条数。",r=>r.stdout.trim()==="2","两份数据的行序不同。对同一个编号查出两个标签后再比较。")
 };
 checks["S6-U04"]=task("在原题之外，可直接展开下方换数据测试。原题请按 q3、q4 顺序打印排查编号、命中 True、证据召回 1/2 或 0.5。",r=>{
  const s=r.stdout;
  if(!/\bq3\b/.test(s))return "别漏掉有证据但答错的 q3。";
  if(!/\bq4\b[^\n]*\bTrue\b/.test(s))return "q4 找到一段就算命中。请先输出 q4 和布尔值。";
  return /\bq4\b[\s\S]*?(?:^|[\s:：=])(?:1\s*\/\s*2|0\.50*)\s*$/.test(s)?"":"召回分母用需要的证据数，别用命中的题目数。";
 });
 checks["S2-U05"]=result("保留 x、w、b 和 dot。最后一行打印加入偏置后的输出。",r=>Number(tokens(r).at(-1))===34,"先让每对特征和权重相乘并求和，再把偏置加一次。",'assert b==2 and dot==32 and list(x)==[1,2,3] and list(w)==[4,5,6], "dot 只保留点积，偏置另加。"');
 const lines=r=>r.stdout.trim().split(/\r?\n/).map(s=>s.trim());
 const close=(x,y)=>Math.abs(Number(x)-y)<.0006;
 const last=r=>lines(r).at(-1);
 Object.assign(checks,{
  "S1-U06":result("沿用每行「名次 词 次数」的格式。",r=>tokens(r).join(" ")==="1 model 2 2 python 2","先排完整个列表，再截取前两项。两个词同频时比较词本身。"),
  "S1-U10":{
   note:"从 sample.txt 读取，每行输出词和次数。同频按词升序，检查时会换一份文件。",
   cases:[{label:"原文件",want:"python 2 ai 1"},{label:"大小写与并列",text:"Zoo ai AI zoo cat",want:"ai 2 zoo 2 cat 1"}],
   check:(r,c)=>tokens(r).join(" ")===c.want?"":"核对读取的文件、大小写和并列顺序。避免打印整个字典。"
  },
  "S2-U02":result("把生成器函数命名为 words，每行输出一个词和长度，最后三行与生成顺序一致。",r=>{
   const words=JSON.parse(r.files["_words.json"]);
   return lines(r).length>=3&&lines(r).slice(-3).every((s,i)=>s.split(/\s+/).join(" ")===words[i].join(" "))
  },"每轮把词和它的长度打印在同一行。",`import inspect
assert inspect.isgeneratorfunction(globals().get("words")), "定义 words()，用 yield 逐个交出词。"
_words=list(words())
assert len(_words)==3 and all(isinstance(w,str) and w for w in _words), "检查是否恰好产生三个非空词。"
import json as _json
from pathlib import Path as _Path
_Path("_words.json").write_text(_json.dumps([[w,len(w)] for w in _words]))`),
  "S2-U03":result("保存 results/summary.json，words 为非负整数，最后打印读回的词数。",r=>{
   try{const v=JSON.parse(r.files["results/summary.json"]).words;return Number.isInteger(v)&&v>=0&&last(r)===String(v)}catch{return false}
  },"先确认 results 子目录、文件名和 JSON 语法，再核对 words 与打印的数字。"),
  "S2-U07":result("每行输出标签和小数占比，至少保留三位小数。按标签核对，行序不限。",r=>{
   const a=lines(r).map(s=>s.split(/\s+/));return a.length===3&&Object.entries({Python:12,Math:10,AI:8}).every(([k,n])=>a.some(v=>v.length===2&&v[0]===k&&close(v[1],n/30)))
  },"分母是所有类别的总词数。排序时把标签与词数绑在一起。"),
  "S2-U08":task("保留 rows，至少有一篇 0 词文档。可换类别和词数，打印嵌套字典，每类用 count 和 words。",r=>{
   let actual;
   try{actual=JSON.parse(last(r).replaceAll("'",'"'))}catch{return "最后一行只打印分类字典。"}
   const expected=JSON.parse(r.files["_summary.json"]);
   for(const [name,values] of Object.entries(expected)){
    if(actual?.[name]?.count!==values.count)return name+" 的篇数不对。0 词也算一篇，缺失或负数要排除。";
    if(actual[name].words!==values.words)return name+" 的总词数不对。注意同类要累加。";
   }
   return Object.keys(actual).length===Object.keys(expected).length?"":"排查是否保留了只有无效记录的类别。";
  },`import json as _json
from pathlib import Path as _Path
_pairs=[(r["category"],r["words"]) if isinstance(r,dict) else tuple(r) for r in rows]
assert any(n==0 for _,n in _pairs), "至少保留一篇零词文档。"
_summary={}
for _key,_n in _pairs:
    if _n is not None and _n>=0:
        _group=_summary.setdefault(_key,{"count":0,"words":0})
        _group["count"]+=1
        _group["words"]+=_n
_Path("_summary.json").write_text(_json.dumps(_summary))`),
  "S3-M01":result("保留 train 和 mean，最后打印中心化后的验证值。",r=>Number(last(r))===20,"用新验证值减去训练均值。不要把验证值放进训练集。",'assert train==[10,20,30] and mean==20, "只用原训练集求均值。"'),
  "S3-M03":result("每行仍输出长度和类别。",r=>tokens(r).join(" ")==="20 短文本 80 短文本 160 长文本","只有落在旧、新阈值之间的样本会改判。"),
  "S3-M05":result("保留 points、centers。输出四个中心编号，等距时选靠前的中心。",r=>compact(r)==="[0,0,1,1]","逐点比较距离，注意点 1 到两中心等距。",'assert list(centers)==[0,2] and list(points)==[0,1,9,10], "分组相同也可能没改中心，核对第二个中心。"'),
  "S3-U02":result("保留 batch、outputs，最后打印输出形状。",r=>/\b4\D+3\b/.test(last(r)),"两个维度分别来自行数和每行输出的长度。",`assert len(batch)==len(outputs)==4, "核对输入和输出的行数。"
assert all(list(o)==[a,b,2*a+3*b] for (a,b),o in zip(batch,outputs)), "每个样本都要用原来的三列权重计算。"`),
  "S3-U04":result("保留 xs、ys、w，最后依次输出权重和 x=4 的预测，保留三位小数。",r=>{const v=r.stdout.replace(/x\s*=\s*4/g,"").match(/[-+]?\d*\.?\d+(?:e[-+]?\d+)?/gi)||[];return close(v.at(-2),3)&&close(v.at(-1),12)},"先看权重能否收敛到目标斜率，再用新输入乘权重。",'assert len(xs)==len(ys)==3 and all(y==3*x for x,y in zip(xs,ys)) and abs(w-3)<0.001, "检查训练目标和更新后的权重。"'),
  "S3-U07":task("保留 train、valid。最后一行按顺序打印轮次、训练损失、验证损失，用空格分隔。",r=>{
   const a=last(r).split(/\s+/);return a.length===3&&JSON.parse(r.files["_epoch.json"]).every((x,i)=>close(a[i],x))?"":"用验证损失最小的位置读取两条曲线。下标从 0 开始，轮次从 1 开始。"
  },`assert len(train)==len(valid)>0 and list(valid)!=[1.0,0.7,0.5,0.8], "换一组等长数据，改变验证曲线。"
_i=list(valid).index(min(valid))
import json as _json
from pathlib import Path as _Path
_Path("_epoch.json").write_text(_json.dumps([_i+1,train[_i],valid[_i]]))`),
  "S3-U08":result("沿用 model_state.json 或 state.json，新增非空 note，最后两行打印预测和说明。",r=>{
   try{const s=JSON.parse(r.files["model_state.json"]||r.files["state.json"]);return s.weight===2&&s.bias===1&&typeof s.note==="string"&&s.note.trim()&&Number(lines(r).at(-2))===7&&last(r)===s.note.trim()}catch{return false}
  },"检查保存的文件里是否真的有 note。说明字段不参与乘法或加法。"),
  "S4-U05":result("打印残差结果，再打印归一化后的三个数。",r=>{const v=r.stdout.match(/-?\d+\.?\d*/g)||[];return v.length===6&&[1,2,3,-1.22474,0,1.22474].every((x,i)=>close(v[i],x))},"归零的是分支。相加后保留原输入，归一化再改变尺度。"),
  "S4-U06":result("最后两行输出无遮罩时 a、b 的前两项列表，保留四位小数。",r=>{
   try{const [a,b]=lines(r).slice(-2).map(JSON.parse);return a.length===2&&b.length===2&&close(a[0],2.5752)&&close(a[1],2.8509)&&b.every(x=>close(x,99))}catch{return false}
  },"在无遮罩分支中让两个位置都能看到第三项。只改变第三项，再比较前两项。"),
  "S5-U01":result("沿用阶段名与更新状态，每行一个阶段，新增 few-shot prompting。",r=>["pretrain 更新参数","SFT 更新参数","inference 使用固定参数","few-shot prompting 使用固定参数"].every(v=>lines(r).includes(v)),"把示例放进请求和用梯度更新权重是两个动作。保留原有阶段。"),
  "S5-U02":result("沿用词表，右侧填 3。分两行打印二维 ID 和掩码列表。",r=>{
   try{const [a,b]=lines(r).slice(-2).map(JSON.parse);return a.length===2&&b.length===2&&a[0].length===a[1].length&&a.every((row,i)=>Array.isArray(row)&&row.length===b[i].length&&row[0]!==3&&row.every((x,j)=>[0,1,2,3].includes(x)&&b[i][j]===(x===3?0:1)&&(x===3||j===0||row[j-1]!==3)))&&b[0].join()!==b[1].join()}catch{return false}
  },"两行要等宽、有效长度不同。ID 0 是有效词，只有填充位置对应掩码 0。"),
  "S5-U03":result("保留 softmax(scores,t)，打印两个温度的概率列表，保留四位小数。",r=>{
   try{return lines(r).length===2&&lines(r).every(s=>{const a=JSON.parse(s);return a.length===3&&a.every(x=>close(x,1/3))})}catch{return false}
  },"同一正温度缩放三个相同分数，归一化后每项都应相同。",'assert all(len(p)==3 and all(abs(x-y)<0.0006 for x,y in zip(p,want)) for p,want in [(softmax([1,2,3],0.5),[.015876,.11731,.866813]),(softmax([1,2,3],2),[.186324,.307196,.50648])]), "换成不同分数时，先除以温度再归一化。检查概率之和与最大项。"'),
  "S5-E01":result("每行先打印秩，再打印参数量，可附占比。",r=>lines(r).length===3&&[4,8,16].every(k=>lines(r).some(s=>{const [a,b]=(s.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);return a===k&&b===2048*k})),"两块矩阵的参数量要相加。固定输入输出宽度时，秩翻倍，总数也翻倍。"),

  "S6-U01":result("用 status = 429 检查限流分支。另手动试 200 与 400。",r=>last(r)==="稍后再试","先判断 200，再单独识别限流，不要让通用错误分支提前返回。",'assert status==429, "先切到限流样例。"'),
  "S6-U02":result("按相似度降序，每行打印标题和分数，至少两位小数。",r=>{const a=tokens(r);return a.length===4&&a[0]==="列表复制"&&Number(a[1])===1&&a[2]==="浅拷贝"&&Math.abs(Number(a[3])-0.97014)<.005},"先按归一化后的相似度排序，再截取两条。只算点积会低估第二项。"),
  "S6-U03":result("先自行试资料不足。检查时保留 docs、question，输出命中原文、编号与来源。",r=>JSON.parse(r.files["_hits.json"]).some(d=>[d.text,d.id,d.source].every(v=>v&&r.stdout.includes(v))),"逐项对照原文、编号和文件名。检查只确认字段出现，原文能否证明结论仍需自己核读。",`assert question=="生成器", "切换到新问题。"
_hits=[d for d in docs if question in d["text"]]
assert _hits, "还没有证据，先加入一条有真实来源的资料。"
assert len({d["id"] for d in docs})==len(docs), "资料编号必须唯一。"
import json as _json
from pathlib import Path as _Path
_Path("_hits.json").write_text(_json.dumps(_hits))`),
  "S6-U05":result("一次运行依次展示零计数失败和未知工具两种提示。",r=>/count|计数|分母|大于/.test(r.stdout)&&/未知工具|工具不存在|未注册/.test(r.stdout)&&!r.stdout.includes("工具结果:"),"区分参数不合法与工具未注册。捕获第一种错误后继续检查下一项。"),
  "S6-U06":result("保留 observations 和 max_steps，输出中明确写出尚无最终答案。",r=>/尚无最终答案|尚未产生最终答案|未得到最终答案/.test(r.stdout)&&!r.stdout.includes("已根据工具结果完成"),"用循环耗尽时的分支报告未完成，不能把中间结果说成最终答案。",'assert max_steps==1 and observations==[12], "只允许一次调用，保留该次的观察值。"'),
  "S6-U07":result("保留 memory、context 和原问题，打印完整上下文。",r=>["中文","先例子后原理","请解释浅拷贝","浅拷贝内部对象仍可能共享"].every(s=>r.stdout.includes(s)),"核对输出中是否同时出现风格、语言、问题和工具结果。",'assert memory.get("language")=="中文" and "中文" in str(context), "既要存入偏好，也要接入本次请求。"'),
  "S7-E01":result("沿用示例，打印路径和 parse_qs 的结果。",r=>compact(r)==='/api/posts{"page":["2"]}',"问号前后分别交给 path 与 query。parse_qs 会把同名参数的值放入列表。"),
  "S7-E07":result("保留 data，使用纯空格标题，输出「拒绝」。",r=>last(r)==="拒绝","先去掉首尾空白再判断；本机仍需核对拒绝后没有新记录。",'assert data.get("title") and not data["title"].strip(), "使用非空的纯空白字符串测试。"'),
  "S7-E08":result("保留 JSON 字符串 body，打印解码得到的标题。请求联调在正文实验中另试。",r=>last(r)==="AI","核对序列化前的键和解码后读取的键。",'import json as _json\nassert _json.loads(body).get("title")=="AI", "请求体缺少 title 字段。"'),
  "S7-E10":result("保留 sessions，按顺序打印原用户和退出后查询的结果。",r=>tokens(r).join()==="lin01,None","用同一个键查询两次。退出后用 get 观察缺失值。",'assert "demo" not in sessions, "服务端会话仍然存在。"'),
  "S7-E11":result("保留 check(user, owner)，打印访客、本人、他人三次结果，并换作者复测。",r=>tokens(r).join()==="401,200,403","区分未登录和已登录但不是作者。",'assert check(None,7)==401 and check(7,7)==200 and check(1,7)==403, "更换作者后仍要按身份比较，不能写死用户 1。"'),
  "S7-E15":result("保留给定日志，输出一个 5xx 数量。另用 499、500、599、600 验证边界。",r=>last(r)==="2","先按百位区分请求错误和服务错误。不要把 404、422 算进来。",'assert list(codes)==[200,201,404,422,502,503], "检查时使用原始日志。"')
 });
 return checks;
})();
// Each call is made in a fresh worker run. No example rewrites the learner's source.
function transfer(note,tests){
 return {note,review:"lesson-visual",cases:tests.map(([label,call,why])=>({
  label,suffix:"assert callable(globals().get('"+call.split("(")[0]+"')), '先按换数据说明定义函数。'\nassert "+call+", '"+why+"'"
 })),check(){return "";}}
}
window.transferTasks={
 "S2-U04":transfer("学过 S1-U07 后再试。在原草稿末尾定义 shape_of(rows)，输入非空规则二维列表，返回 (行数, 列数, 总数) 元组。不能只打印。",[
  ["一行三列","shape_of([[1,2,3]])==(1,3,3)","一行不代表一列。区分外层和内层长度。"],
  ["三行一列","shape_of([[1],[2],[3]])==(3,1,3)","数据个数相同，形状可以不同。"],
  ["两行空列","shape_of([[],[]])==(2,0,0)","保留两行，空行没有元素。"]]),
 "S3-U07":transfer("在草稿末尾定义 best_epoch(valid)，传入非空验证损失列表，返回最小损失首次出现的轮次，从 1 开始。",[
  ["最优在开头","best_epoch([0.1,0.2])==1","下标从 0 开始，轮次从 1 开始。"],
  ["并列","best_epoch([0.6,0.4,0.4])==2","相等时保留首次出现的位置。"],
  ["最后一轮","best_epoch([2,1,0])==3","别漏掉最后一轮，零也是有效损失。"]]),
 "S5-U06":transfer("在草稿末尾定义 wrong_ids(gold, pred)。两个字典都按样本编号映射到标签。按 gold 的先后返回错判或漏答的编号列表。额外预测不计入。",[
  ["换序","wrong_ids({'a':'正','b':'负'},{'b':'负','a':'正'})==[]","按编号配对，不能逐行配对。"],
  ["少答与多答","wrong_ids({'b':'负','a':'正'},{'a':'负','x':'正'})==['b','a']","遍历真值，先保留漏答，再核对错判。"],
  ["空评测集","wrong_ids({}, {'a':'正'})==[]","没有待评样本时返回空列表。"]]),
 "S6-U04":transfer("另写 evidence(gold, retrieved)，两个参数分别是标准编号集合和检索列表，返回 (是否命中, 证据召回率)。没有标准证据时约定返回 (False, None)。",[
  ["部分且重复","evidence({'a','b'},['b','b','z'])==(True,0.5)","重复编号只能算一次，分母来自标准集合。"],
  ["完全未命中","evidence({'a'},[])==(False,0)","有标准证据但一条也没找到，召回为零。"],
  ["没有标准证据","evidence(set(),['z'])==(False,None)","分母为零，不能和未命中混为一谈。"]]),
 "S7-E12":transfer("在原草稿末尾定义 page_of(rows, page, size)，返回列表。页码从 1 开始，每页大小为正，越过末页返回空列表。",[
  ["首页","page_of([9,8,7],1,2)==[9,8]","首页跳过零条，保留原排序。"],
  ["不足一页","page_of([9,8,7,6,5],3,2)==[5]","第三页从下标 4 开始。"],
  ["越界","page_of([9,8,7],4,2)==[]","超过末页不应退回第一页。"]])
};
window.lessonClues={
 "S1-U01": [
  "-",
  "想想 C 中输出一串字符和输出表达式的值有什么区别。哪一段需要引号？"
 ],
 "S1-U02": [
  "S1-U01",
  "把两次读取和一次计算分开。在纸上给每个值标注它是文本还是数字。"
 ],
 "S1-U03": [
  "S1-U02",
  "先不写循环，只挑出空格、a、A、其他字母各一个。哪些字符会改变计数？"
 ],
 "S1-U04": [
  "S1-U03",
  "给三个词标上位置。先圈出想保留的范围，再画出读取方向。"
 ],
 "S1-U05": [
  "S1-U03",
  "计数之前，哪些词根本不该进入字典？想想大小写统一应在何时发生。"
 ],
 "S1-U06": [
  "S1-U05",
  "两个词的次数相等时，还要比较什么？先手排三项再截取。"
 ],
 "S1-U07": [
  "S1-U05",
  "哪个值是每次调用都可能改变的？把它与函数内部的累计结果分开。"
 ],
 "S1-U08": [
  "S1-U04",
  "分别画出外层列表与内部列表。被修改的是箭头，还是箭头指向的对象？"
 ],
 "S1-U09": [
  "S1-U05",
  "先把读入、计算、写出、重新读入画成四步。最后比较的两项是同一类型吗？"
 ],
 "S1-U10": [
  "S1-U09",
  "哪段函数不关心输入来自哪个文件？把它放在可导入的模块里。"
 ],
 "S2-U01": [
  "S1-U07",
  "一个对象中，哪些属性允许变化，哪些必须保持？再用第二个对象做对照。"
 ],
 "S2-U02": [
  "S1-U03",
  "用手指沿循环走一遍。每次暂停时要交给外面一个词还是所有词？"
 ],
 "S2-U03": [
  "S1-U09",
  "先列出准备写入的完整路径。路径的最后一段是目录还是文件？"
 ],
 "S2-U04": [
  "S1-U04",
  "想象一张成绩单。每行表示谁？横着走一格换掉的又是什么？"
 ],
 "S2-U05": [
  "S2-U04",
  "先画两行输入。偏置跟着每一列走，还是跟着每一行走？"
 ],
 "S2-U06": [
  "S1-U05",
  "分别给 0 和空值写一个例子。它们是否都要占平均值分母的一项？"
 ],
 "S2-U07": [
  "S2-U06",
  "如果两项交换名次，跟着一起移动的是什么？分母需要重新排序吗？"
 ],
 "S2-U08": [
  "S2-U06",
  "一篇零词文档会改变哪一个统计量？给每个分组准备两个独立的计数位置。"
 ],
 "S3-U01": [
  "S2-U06",
  "先把真实标签为正的行圈出来，再看其中有几行预测正确。"
 ],
 "S3-M01": [
  "S3-U01",
  "替换验证数据后，训练阶段得到的哪个统计量应保持不动？"
 ],
 "S3-M02": [
  "S3-M01",
  "分开写打分、概率和决策三个值。只改变分类阈值时哪个量会变？"
 ],
 "S3-M03": [
  "S1-U03",
  "在旧阈值和新阈值之间挑一个数，再试恰好等于新阈值的数。"
 ],
 "S3-M04": [
  "S3-U01",
  "把误报和漏报放进混淆矩阵。哪个指标只关心真正为正的那一行？"
 ],
 "S3-M05": [
  "S2-U04",
  "把点和中心放到一根数轴上。先看看哪一个点离两个中心一样远。"
 ],
 "S3-U02": [
  "S2-U05",
  "在线性层输入旁写下样本数和特征数。新增一份样本应该改变哪一轴？"
 ],
 "S3-U03": [
  "S2-U05",
  "目标比预测大时，增加一点权重能否减小损失？先判断更新方向。"
 ],
 "S3-U04": [
  "S3-U03",
  "把每个输入乘三作为新目标。你要看权重接近什么数，还要用哪个新输入复核？"
 ],
 "S3-U05": [
  "S3-M02",
  "只改真实标签时，模型打分是否发生了变化？找到新标签对应的概率。"
 ],
 "S3-U06": [
  "S3-U01",
  "把两个大小不同的班合并。怎样才能让每个学生在最终比例中占一样的份量？"
 ],
 "S3-U07": [
  "S3-U06",
  "先遮住训练曲线，只看验证数据选轮次。再回到同一轮读训练结果。"
 ],
 "S3-U08": [
  "S1-U09",
  "哪些字段用于计算预测，哪些字段只帮助别人理解实验？分开核对。"
 ],
 "S4-U01": [
  "S1-U04",
  "同一个词可以是上一步的目标和下一步的输入。哪一端没有下一个词？"
 ],
 "S4-U02": [
  "S1-U03",
  "手算前两步。第一个数在第二步被乘了多少，换顺序还会改变和吗？"
 ],
 "S4-U03": [
  "S3-U05",
  "只允许读取一个位置时，这一行总权重应为多少？先不算指数。"
 ],
 "S4-U04": [
  "S2-U04",
  "把每个词的六个数画在同一行。按列分组后，哪一轴还必须保留所有词？"
 ],
 "S4-U05": [
  "S4-U03",
  "先把分支当作一个全零向量，单看相加那一步，再看归一化。"
 ],
 "S4-U06": [
  "S4-U03",
  "只改未来位置的值。分别列出掩码开启和关闭时允许看到哪些位置。"
 ],
 "S5-U01": [
  "S3-U06",
  "给模型看几个例子后，下一次全新请求仍然拥有这些例子吗？"
 ],
 "S5-U02": [
  "S4-U01",
  "先给短句补齐方格，再标出哪些方格本来就有词。不要只靠数值猜。"
 ],
 "S5-U03": [
  "S3-U05",
  "三项分数本来相同。温度同时作用于它们，会打破并列吗？"
 ],
 "S5-U04": [
  "S1-U09",
  "语法有效、容器类型正确和标签有效是三道不同的检查。哪一步最先失败？"
 ],
 "S5-U05": [
  "S3-M04",
  "先数原本要评价的题目。某题没有答案时，它还算不算一道题？"
 ],
 "S5-U06": [
  "S5-U05",
  "给每条输入一个编号。先查陌生文本会返回什么，再与真实标签逐条对齐。"
 ],
 "S5-E01": [
  "S2-U05",
  "画两块矩形。中间维度翻倍，哪些边不变？比较两块面积之和。"
 ],
 "S6-U01": [
  "S1-U09",
  "请求失败时还能假定响应里有答案字段吗？先按状态分类。"
 ],
 "S6-U02": [
  "S2-U05",
  "用两个几乎同向的向量和一条垂直向量比较。加入新文档后谁被挤出前两名？"
 ],
 "S6-U03": [
  "S6-U02",
  "保持问题不变，先只更改证据。没有依据时应该在哪一步停止？"
 ],
 "S6-U04": [
  "S5-U05",
  "需要两段原文却只找到一段。找到过和找齐了能用同一个数描述吗？"
 ],
 "S6-U05": [
  "S1-U07",
  "顺序写出工具名、参数、实际调用。未知工具和无效分母分别在哪一步被拒绝？"
 ],
 "S6-U06": [
  "S6-U05",
  "双倍工具已经返回数值时，最后一句话是否也发出了？把动作逐步编号。"
 ],
 "S6-U07": [
  "S6-U03",
  "先标记偏好存放在哪里，再查实际送出的请求中有没有这项信息。"
 ],
 "S6-E01": [
  "S1-U09",
  "在纸上把分数排序，给每条记录标记它能否通过新阈值。"
 ],
 "S6-E03": [
  "S6-E01",
  "一场实验有两条分数。先算最高分与平均分，再看 SQL 到底要返回哪一个。"
 ],
 "S6-E02": [
  "S1-U05",
  "两个不同的词一共出现三次。哪一个数是字典键数，哪一个才是总次数？"
 ],
 "S7-E01": [
  "S6-U01",
  "找出网址中的问号。服务器匹配路由用哪部分？页码在哪部分？"
 ],
 "S7-E02": [
  "S7-E01",
  "画出希望服务端收到的三组键值。把每个键与一个可提交的控件配对。"
 ],
 "S7-E03": [
  "S7-E02",
  "先把输入框、按钮与间距相加。超过可用宽度时，希望哪一项换行？"
 ],
 "S7-E04": [
  "S1-U06",
  "筛选环节需要用到分区。什么时候把对象换成标题才不会丢掉分区？"
 ],
 "S7-E05": [
  "S7-E04",
  "准备一次纯空格提交和一次有效提交。哪一次应该改变数组？哪一次应该清空输入？"
 ],
 "S7-E06": [
  "S7-E05",
  "在两条时间线上分别标出发出顺序和返回顺序。用户最后要的是哪一个？"
 ],
 "S7-E07": [
  "S1-U03",
  "空字符串和只含空格的字符串长度不同。怎样先让它们处在相同的判断条件下？"
 ],
 "S7-E08": [
  "S6-U01",
  "把发送的键名和服务端读取的键名写在一起，先检查拼写再查网络。"
 ],
 "S7-E09": [
  "S6-E03",
  "两张表各两行。四个组合里哪两个有同一个作者编号？"
 ],
 "S7-E10": [
  "S1-U05",
  "退出应使哪一个映射失效？不要把退出和删除账号混为一谈。"
 ],
 "S7-E11": [
  "S7-E10",
  "先问有没有登录，再问当前用户和帖子作者是否同一个人。"
 ],
 "S7-E12": [
  "S1-U04",
  "页码从 1 开始，列表下标从 0 开始。第 1 页需要跳过几条？"
 ],
 "S7-E13": [
  "S7-E12",
  "若两页一样长却共享一个编号，原来的行数测试能发现吗？"
 ],
 "S7-E14": [
  "S7-E04",
  "候选总数、匹配数、当前页条数，哪一个数应该跟着输入框一起变化？"
 ],
 "S7-E15": [
  "S6-U01",
  "把 499、500、599、600 放到一条数轴上，画出要计数的区间。"
 ],
 "S7-E16": [
  "S7-E09",
  "在纸上只留两个格子。再次访问 A 时，位置变化，页数是否应该变化？"
 ],
 "S7-E17": [
  "S5-U05",
  "先把两份结果的第一行编号写在一起。你比较的是同一个样本吗？"
 ]
};

// Run the learner's page with the same opaque origin as the preview.
// The check observes the rendered page, not a particular implementation.
const browserExercises={
 "S7-E02":["沿用 form 和 output，提交后显示 JSON。",()=>{
  const form=document.querySelector("form");
  if(!form)return "保留表单，让提交事件有明确的目标。";
  const data={title:"练习帖",body:"正文样本",board:"AI"};
  for(const [name,value] of Object.entries(data)){
   const el=form.elements.namedItem(name);
   if(!el)return "表单缺少 name 为 "+name+" 的控件。";
   if(el.tagName==="SELECT")data[name]=el.options[0].value;
   el.value=data[name];el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));
  }
  form.requestSubmit();
  const actual=JSON.parse(document.querySelector("output").textContent);
  for(const k of Object.keys(data))if(!actual[k]||actual[k]!==data[k])return "检查提交结果中的 "+k+" 与实际输入是否一致。";
 }],
 "S7-E03":["保留 .bar、输入框和按钮，实际量取宽度与换行位置。",()=>{
  const bar=document.querySelector(".bar");
  if(Math.abs(parseFloat(getComputedStyle(bar).width)-190)>.5)return "检查容器宽度，应为 190 px。";
  if(bar.querySelector("button").getBoundingClientRect().top<bar.querySelector("input").getBoundingClientRect().bottom)return "按钮仍在第一行。核对 flex-wrap 与控件宽度。";
 }],
 "S7-E04":["用 output 显示 Python 分区的标题。",()=>{
  if(document.querySelector("output").textContent.trim()!=="切片")return "检查过滤条件。先保留 Python 对象，再提取标题。";
 }],
 "S7-E05":["保留 #title、按钮和 #list。依次试空格和有效标题。",()=>{
  const box=document.querySelector("#title"),list=document.querySelector("#list"),button=document.querySelector("button");
  const before=list.innerHTML;
  box.value="   ";box.dispatchEvent(new Event("input",{bubbles:true}));button.click();
  if(list.innerHTML!==before)return "空格提交后列表发生了变化。先排除空白，再新增行。";
  box.value="测试帖子";box.dispatchEvent(new Event("input",{bubbles:true}));button.click();
  if(!list.textContent.includes("测试帖子"))return "正常输入没有发布。核对提前返回的条件。";
  if(box.value)return "发布成功后输入框仍有内容。";
  box.value="第二帖";box.dispatchEvent(new Event("input",{bubbles:true}));button.click();
  if(!list.textContent.includes("第二帖")||!list.textContent.includes("测试帖子"))return "连续发两次，新增记录时需要保留第一帖。";
 }],
 "S7-E06":["保留原按钮与两个延时，比较两次返回后的显示。",async()=>{
  const out=document.querySelector("output"),wait=ms=>new Promise(done=>setTimeout(done,ms));
  document.querySelector("button").click();await wait(300);
  if(out.textContent.trim()!=="AI")return "新请求先返回时，页面应该已经显示 AI。";
  await wait(500);
  if(out.textContent.trim()!=="AI")return "旧请求覆盖了新结果。写入前再次比较请求编号。";
 }],
 "S7-E14":["在 output 显示数量和标题。测试无筛选、命中和空结果。",()=>{
  const input=document.querySelector("input"),out=document.querySelector("output");
  for(const [q,expected] of [["",2],["切片",1],["不存在",0],["检索",1],["",2]]){
   input.value=q;input.dispatchEvent(new Event("input",{bubbles:true}));
   const s=out.textContent;
   if(Number(s.match(/\d+/)?.[0])!==expected||s.includes("切片")!=="切片".includes(q)||s.includes("检索")!=="检索".includes(q))return "搜索「"+(q||"空字符串")+"」时，数量和匹配标题应同步更新。";
  }
 }]
};
for(const [id,[note,probe]] of Object.entries(browserExercises)){
 window.exerciseFeedback[id]={note,cases:[{label:"页面行为"}],probe,check:r=>r.issue};
}
function testPreview(code,probe){
 return new Promise(resolve=>{
  const frame=document.createElement("iframe");
  frame.sandbox="allow-scripts allow-forms";
  frame.style.cssText="position:fixed;left:0;top:0;width:420px;height:320px;opacity:0;pointer-events:none";
  const finish=issue=>{
   clearTimeout(timer);window.removeEventListener("message",receive);frame.remove();
   resolve({exitCode:0,issue,stdout:""});
  };
  const receive=e=>{
   if(e.source===frame.contentWindow&&typeof e.data?.lessonResult==="string")finish(e.data.lessonResult);
  };
  const timer=setTimeout(()=>finish("未收到页面结果。请先预览，核对脚本和页面结构，再回到前台重试。"),5000);
  window.addEventListener("message",receive);
  frame.tabIndex=-1;
  frame.setAttribute('aria-hidden','true');
  frame.srcdoc=previewDocument(code)+'<script>addEventListener("load",async()=>{await new Promise(requestAnimationFrame);let lessonResult;try{lessonResult=await ('+probe.toString()+')()||""}catch{lessonResult="无法读取页面结果。核对题目指定的元素和输出格式，先在预览中操作一次。"}parent.postMessage({lessonResult},"*")})<\/script>';
  document.body.append(frame);
 });
}
// Only replace the stated example data in an in-memory copy. Never edit the draft.
const dataProbes={
 "S7-E16":[["for","ABAC","ABCC",'["B","C"]',"连续命中同一页不能新增副本。检查追加前是否已移除旧位置。"]],
 "S1-U03":[["text","AI AI","aA a!","3","小写 a 也要统计，标点不能计入。"]],
 "S3-M03":[["for",[20,80,160],[99,100,101],"99 短文本 100 短文本 101 长文本","检查边界 99、100、101，100 本身属于短文本。"]],
 "S6-U01":[["status",429,400,"检查请求","普通请求错误不能走限流分支。"],["status",429,200,"先理解列表，再使用切片。","保留成功响应的解析与输出。"]],
 "S7-E07":[["data",{"title":"  "},{"title":"AI"},"创建","只拒绝空白标题，正常标题仍要创建。"]],
 "S7-E12":[["page",2,3,"[7]","第三页只剩最后一项。"],["page",2,4,"[]","第四页起点已超过末尾。"]],
 "S7-E13":[["b",[5,4,3],[4,3,2],"True","两页长度相同也可能没有交集。"],["b",[5,4,3],[6],"False","长度不同的两页也可能有重复编号。"]],
 "S7-E15":[["codes",[200,201,404,422,502,503],[499,500,599,600,500],"3","500 和 599 都计入，600 不计入。"]],
 "S7-E17":[["pred",{2:"Python",1:"AI"},{2:"AI",1:"AI"},"1","调换预测内容后，按同一编号比较每一个标签。"]]
};
function withProbe(code,[key,original,replacement]){
 return `import ast as _ast
_source = ${JSON.stringify(code)}
_tree = _ast.parse(_source)
_changed = False
for _node in _tree.body:
    if isinstance(_node, _ast.For):
        _pairs = [("for", _node.iter)]
    elif isinstance(_node, _ast.Assign) and len(_node.targets)==1:
        _lhs, _rhs = _node.targets[0], _node.value
        if isinstance(_lhs, (_ast.Tuple,_ast.List)) and isinstance(_rhs, (_ast.Tuple,_ast.List)):
            _pairs = [(_t.id,_v) for _t,_v in zip(_lhs.elts,_rhs.elts) if isinstance(_t,_ast.Name)]
        elif isinstance(_lhs,_ast.Name):
            _pairs = [(_lhs.id, _rhs)]
        else:
            continue
    else:
        continue
    for _name, _value in _pairs:
        if _name != "${key}":
            continue
        try:
            _literal = _ast.literal_eval(_value)
        except (TypeError, ValueError):
            continue
        if _literal == ${JSON.stringify(original).replace(/"(\d+)":/g,"$1:")}:
            _new = _ast.parse('${JSON.stringify(replacement).replace(/"(\d+)":/g,"$1:")}', mode="eval").body
            class _Swap(_ast.NodeTransformer):
                def visit(self, node):
                    return _ast.copy_location(_new,node) if node is _value else super().visit(node)
            _Swap().visit(_tree)
            _changed = True
            break
    if _changed:
        break
if _changed:
    exec(compile(_tree, "<换数据检查>", "exec"), {"__name__":"__main__","__file__":__file__})
else:
    print("__NO_FIXTURE__")`;
}
