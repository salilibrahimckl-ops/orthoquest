import re,json,base64,glob
D=[]
for p in range(1,6):
    P=[]
    for b in re.split(r'^=',open(f'p{p}.txt').read(),flags=re.M)[1:]:
        L=b.strip().split('\n');m,k=map(int,L[0].split('|'));L=L[1:]
        pts=[l[2:] for l in L if l.startswith('* ')];L=[l for l in L if not l.startswith('* ')]
        n=2 if ' / ' in L[1] and L[0].endswith(':') else 1
        P.append(dict(m=m,k=k,q='\n'.join(L[:n]),a='\n'.join(L[n:]),p=pts))
    assert all(q['p'] and q['a'] for q in P);D.append(P)
qs=[q['q'] for P in D for q in P];assert len(set(qs))==100
import evid
for (p,q),L in evid.build().items():D[p-1][q-1]['s']=L
json.dump(D,open('data.json','w'),ensure_ascii=False)
F='/home/claude/fonts/'
def f(fam,w,path,ur=''):
    return "@font-face{font-family:%s;font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2')%s}"%(fam,w,base64.b64encode(open(path,'rb').read()).decode(),ur)
am=glob.glob(F+'x_*amiri*')[0]+'/package/files/';fi=glob.glob(F+'x_*figtree*')[0]+'/package/files/'
fonts='\n'.join([f('Amiri',400,am+'amiri-arabic-400-normal.woff2',';unicode-range:U+0600-06FF,U+0750-077F,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF'),f('Amiri',700,am+'amiri-arabic-700-normal.woff2',';unicode-range:U+0600-06FF,U+0750-077F,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF')]+[f('Figtree',w,fi+f'figtree-latin-{w}-normal.woff2') for w in(400,600,700,800)])
open('fonts.css','w').write(fonts)
T=[('Define a term','عرّف، ما المقصود بـ','Give a precise definition, its parts and one example.'),('Explain types or rules','أوضح أنواع، بيّن أحكام','List every type in order with an example for each.'),('Distinguish two things','فرّق بين، ما الفرق بين','Compare point by point, not in two separate blocks.'),('Explain a verse','اشرح البيت','Name the poet, explain hard words, give the meaning, then the image.'),('Translate into Arabic','ترجم إلى العربية','Keep natural Arabic word order and check agreement.'),('Discuss a statement','ناقش، برّر','State your position, argue with evidence, give the limits.'),('Parse','أعرب','Word, function, sign of case, reason.'),('Scan a verse','قطّع البيت','Phonetic spelling, feet, metre, changes.'),('Assess an author or movement','قوّم، بيّن مكانة','Life in one line, works, features, influence, one criticism.'),('Trace a development','تتبّع نشأة','Go stage by stage with dates and leading names.')]
types=''.join(f'<div class="ty"><h3>{a}</h3><p dir="rtl">{b}</p><p>{c}</p></div>' for a,b,c in T)
R=[('Although the novel was banned, it was widely read across the Arab world.','على الرغم من منع الرواية فقد قُرئت على نطاق واسع في العالم العربي.'),('The professor asked the students whether they had finished their research.','سأل الأستاذُ الطلابَ هل أنهَوْا بحوثهم.'),('Had it not been for translation, many works would have remained unknown.','لولا الترجمةُ لبقيت أعمالٌ كثيرةٌ مجهولة.'),('The more a student reads, the richer his vocabulary becomes.','كلّما قرأ الطالبُ ازداد معجمُه ثراءً.'),('Neither the critic nor the poet attended the conference.','لم يحضر المؤتمرَ الناقدُ ولا الشاعر.'),('Kerala has had trade relations with the Arabs since ancient times.','تربط كيرالا بالعرب علاقاتٌ تجاريةٌ منذ أقدم العصور.')]
tr=''.join(f'<details class="ty"><summary style="cursor:pointer">{a}</summary><p dir="rtl">{b}</p></details>' for a,b in R)
g=open('guide.html').read().replace('/*TYPES*/',types).replace('/*TR*/',tr)
h=open('shell.html').read().replace('/*LIBUI*/',open('lib_ui.js').read().replace('/*BOOKS*/',open('lib.json').read())).replace('/*FONTS*/',fonts).replace('/*DATA*/',json.dumps(D,ensure_ascii=False).replace('<','\\u003c')).replace('/*UI*/',open('ui_version.txt').read().strip()).replace('/*BASE*/','https://raw.githubusercontent.com/salilibrahimckl-ops/orthoquest/arabic-prep/').replace('/*GUIDE*/``','`'+g+'`')
open('index.html','w').write(h);print(len(h)//1024,'KB')
# PDFs
M=re.search(r"const M=\[(.*?)\];",h).group(1).replace("'","").split(',')
e=lambda s:s.replace('&','&amp;').replace('<','&lt;')
def vs(l):return l.count(' / ')==1 and len(l)<130 and ':' not in l
def para(t):return ''.join('<div class=v>'+''.join(f'<span>{e(x)}</span>' for x in l.split(' / '))+'</div>' if vs(l) else f'<p>{e(l)}</p>' for l in t.split('\n'))
css=fonts+"""@page{size:A4;margin:15mm 16mm}body{margin:0;font:13.5pt/1.65 Amiri,Figtree;color:#111}h1{font:800 17pt Figtree;margin:0;text-align:center}.s{font:600 9.5pt Figtree;text-align:center;margin:3px 0 8px;color:#8e1538}.h{display:flex;justify-content:space-between;font:600 10.5pt Figtree;border-bottom:1.5px solid #111;padding-bottom:5px;margin-bottom:8px;direction:ltr}.pg{break-before:page}.pg:first-child{break-before:auto}.q{display:grid;grid-template-columns:26px 1fr auto;gap:8px;margin-bottom:5.5px;line-height:1.5}.q b{font:600 11pt/1.9 Figtree}.q i{font:500 9.5pt/2.2 Figtree;direction:ltr}.v{display:flex;gap:34px;justify-content:center;font-weight:700}p{margin:0 0 4px;text-align:justify;orphans:2;widows:2}.a{margin-bottom:15px}.a h3{font-size:14.5pt;margin:0 0 4px;color:#8e1538;break-after:avoid;line-height:1.5}.a h3 small{font:600 9.5pt Figtree;color:#007c80}.pt{background:#e8f5f4;padding:6px 14px;break-inside:avoid;font-size:12.5pt;line-height:1.55;border-radius:5px}.ev{border:1px solid #d9c3c9;border-radius:5px;padding:5px 14px;margin-top:6px;break-inside:avoid;font-size:12.5pt;line-height:1.55}.ev small{color:#007c80}"""
S='MODEL PAPER FOR PRACTICE. NOT A KERALA PSC PAPER.'
def doc(b):return f'<!DOCTYPE html><html lang=ar dir=rtl><meta charset=utf-8><title>Arabic model papers</title><style>{css}</style><body>{b}</body></html>'
b1=''.join(f'<div class=pg><h1>Assistant Professor in Arabic: Model Paper {i+1}</h1><div class=s dir=ltr>{S}</div><div class=h><span>Total questions: 20<br>Time: 2 hours</span><span style="text-align:right">Maximum marks: 100<br>Medium: Arabic</span></div>'+''.join(f'<div class=q><b>{j+1}.</b><div>{para(q["q"]).replace("<p>","<div>").replace("</p>","</div>")}</div><i>({q["k"]} Marks)</i></div>' for j,q in enumerate(P))+'</div>' for i,P in enumerate(D))
open('q.html','w').write(doc(b1))
b2=''.join(f'<div class=pg><h1>Model Paper {i+1}: Model Answers</h1><div class=s dir=ltr>PRACTICE MATERIAL WRITTEN BY AI. CHECK FACTS AGAINST A TEXTBOOK.</div>'+''.join(f'<div class=a><h3>{j+1}. {e(q["q"]).replace(chr(10),"<br>")} <small dir=ltr>({q["k"]} Marks)</small></h3>{para(q["a"])}<div class=pt><b>نقاط الإجابة العالية الدرجة:</b> {"؛ ".join(e(x) for x in q["p"])}.</div>'+(('<div class=ev><b>من أمهات الكتب</b>'+''.join(f'<p>«{e(r["t"])}» <small>({e(r["c"])})</small></p>' for r in q['s'])+'</div>') if 's' in q else '')+'</div>' for j,q in enumerate(P))+'</div>' for i,P in enumerate(D))
open('a.html','w').write(doc(b2))
