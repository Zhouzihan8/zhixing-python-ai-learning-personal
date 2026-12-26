"""演示分组留出与两种方法的离线比较，不依赖比赛数据。"""
from collections import Counter
from math import log
import json

train = [
    ("lin", "Python", "函数 参数"), ("lin", "Python", "列表 切片"),
    ("li", "AI", "模型 训练"), ("li", "AI", "注意力 模型"),
    ("wu", "Python", "函数 列表")
]
valid = [(11, "gao", "Python", "列表 参数"), (12, "gao", "AI", "模型 推理"),
         (13, "chen", "AI", "注意力 训练"), (14, "chen", "Python", "函数 模型")]
assert {r[0] for r in train}.isdisjoint(r[1] for r in valid)
freq = Counter(label for _, label, _ in train)
words = {label: Counter() for label in freq}
for _, label, title in train:
    words[label].update(title.split())
vocab = set().union(*words.values())


def predict(title):
    def score(label):
        counts = words[label]
        prior = log(freq[label] / len(train))
        denominator = sum(counts.values()) + len(vocab)
        return prior + sum(log((counts[t]+1)/denominator) for t in title.split() if t in vocab)
    return max(freq, key=score)


truth = {i: y for i, _, y, _ in valid}
assert len(truth) == len(valid)
for name, model in [("majority", lambda _: max(freq, key=freq.get)), ("NB", predict)]:
    pred = {i: model(text) for i, _, _, text in valid}
    assert truth.keys() == pred.keys() and set(pred.values()) <= set(freq)
    scores = []
    for label in freq:
        tp = sum(pred[i] == truth[i] == label for i in truth)
        denominator = list(pred.values()).count(label) + list(truth.values()).count(label)
        scores.append(2*tp/denominator if denominator else 0)
    print(json.dumps(dict(model=name, split="author-v1", seed=None, macro_f1=sum(scores)/len(scores),
                          predictions=pred, errors=[i for i in truth if pred[i] != truth[i]]), ensure_ascii=False))
