import json,re,sys,glob
def n(s):
    s=re.sub('[\u064b-\u0652\u0670\u0640]','',s);return s.translate(str.maketrans('أإآٱىةؤئ','اااايهوي'))
B={}
for f in sorted(glob.glob('lib/*.js')):
    s=open(f).read();i=s.index(',');B[f[4:-3]]=json.loads(s[i+1:-2])
def F(q,only='',k=3,w=230):
    Q=[n(x) for x in q.split('|')]
    print('\n### ',q)
    for b,d in B.items():
        if only and not re.match(only,b):continue
        c=0
        for i,p in enumerate(d['x'].split('\n')):
            m=n(p)
            if all(x in m for x in Q):
                j=m.index(Q[0]);sec=[t for l,t,a in d['c'] if a<=i][-1];print(f"[{b} p{d['g'][i] if d['g'] else '-'} #{i} {sec[:40]}] …{m[max(0,j-w//2):j+w]}…");c+=1
                if c>=k:break
