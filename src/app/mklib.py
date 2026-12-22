import re,json,os
O='/home/claude/oi/';T=str.maketrans('','','\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0670\u0640')
def clean(s):
    s=re.sub(r'<[^>]+>|\bms\d+\b|\u200f|\ufeff','',s);s=re.sub(r'(?<=[\sه0-9])ه\?|(?<=[\d ])ه\?','هـ',s);s=re.sub(r'(?<=\d)ه(?![\u0621-\u0652\u0640])','هـ',s);return re.sub(r'\s+',' ',s).strip()
def body(f):return open(O+f,encoding='utf-8-sig').read().split('#META#Header#End#')[-1]
def shamela(f):
    """returns {vol:[(kind,level,text,page)]}"""
    b=re.sub(r'\n~~',' ',body(f));b=re.sub(r'[ \t]*PageV(\w+?)P(\w+)',lambda m:f'\x01{m[1]}:{m[2]}\x02',b)
    b=re.sub(r'([^\n]?)(\x01[^\x02]*\x02)[ \t]*(?:ms\d+[ \t]*)?# ',lambda m:m[1]+m[2]+('\n# ' if m[1] in '.!؟' and m[1] or not m[1] else ' '),b)
    V={};pend=[];buf=''
    out=[]
    for line in b.split('\n'):
        L=line.strip()
        if not L:continue
        out.append(L)
    # walk, assigning the page whose end marker comes next
    items=[]
    for L in out:
        marks=re.findall('\x01(.*?)\x02',L)
        # a marker that is followed by "# " in the source starts a new paragraph only if the sentence ended
        txt=re.sub('\x01.*?\x02',' ',L)
        lead=re.match('^\x01',L)
        h=re.match(r'^### ?([|$]*)\s*(.*)$',txt)
        if h:
            t=h[2];t=re.sub(r'^(AUTO|CHECK)\b\s*','',t).strip();bio='BIO' in txt
            t=clean(re.sub(r'\$?BIO_\w+\$','',t)).strip(' "$|.')
            t=re.sub(r'^(\d+ - )\(\d+\) ?',r'\1',t)
            items.append(['h',2 if bio or h[1].count('|')>1 else 1,t,marks,bool(lead)])
        else:items.append(['p',0,clean(re.sub(r'^#\s*','',txt)),marks,bool(lead)])
    nxt=None;res=[]
    for it in reversed(items):
        if it[3]:nxt=it[3][0]
        res.append(it+[nxt])
    res.reverse();last=None
    for k,l,t,m,ld,pg in res:
        pg=pg or last;last=pg
        if not t:continue
        # paragraph that begins with an end marker belongs to the following page
        v,p=pg.split(':') if pg else ('01','0')
        V.setdefault(int(re.sub(r'\D','',v) or 1),[]).append((k,l,t,int(re.sub(r'\D','',p) or 0)))
    return V
def hindawi(f):
    b=re.sub(r'\n~~',' ',body(f));i=b.find('# | ');items=[]
    for L in b[i:].split('\n'):
        L=L.strip()
        if not L or not L.startswith('#'):continue
        h=re.match(r'^# (\|+) (.*)',L)
        t=clean(re.sub(r'^#\s*\|*\s*','',L))
        if not t or re.fullmatch(r'[\d\s*]+',t):continue
        items.append(('h',len(h[1]),t,0) if h else ('p',0,t,0))
    return items
def dump(bid,v,items,title):
    paras=[];pages=[];toc=[]
    for k,l,t,p in items:
        if k=='h':
            if toc and toc[-1][2]==len(paras) and l==1 and toc[-1][0]==1 and False:pass
            toc.append([l,t,len(paras)])
        paras.append(('\u0002' if k=='h' else '')+t);pages.append(p)
    if not toc or toc[0][2]>0:toc.insert(0,[1,'البداية',0])
    d=dict(t=title,c=toc,g=pages if any(pages) else 0,x='\n'.join(paras))
    s=json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('\u2028',' ').replace('\u2029',' ')
    fn=f'{bid}{v}.js';open('lib/'+fn,'w').write(f'LIB("{bid}{v}",'+s.replace('</','<\\/')+');')
    w=len(re.findall(r'[\u0621-\u064a]+',d['x']));print(fn,os.path.getsize('lib/'+fn)//1024,'KB',w,'words',len(toc),'sections');return dict(f=bid+str(v),t=title,w=w)
ORD=['','الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع']
if __name__=='__main__':
    M=[]
    EDW=lambda L:[(k,l,re.sub(r'\s*\(\d{1,2}\)','',t).strip(),p) for k,l,t,p in L]
    for bid,f in(('wafayat','w.txt'),('jawahir','j.txt'),('rafii','r.txt'),('shaykhu','s.txt')):
        V=shamela(f)
        if bid=='wafayat':V={v:EDW(L) for v,L in V.items()}
        M.append((bid,[dump(bid,v,V[v],'الجزء '+ORD[v] if len(V)>1 else 'الكتاب كاملًا') for v in sorted(V)]))
    for bid,f in(('lugha','zl.txt'),('tarajim','zt.txt'),('tamaddun','ztm.txt')):
        it=hindawi(f);cut=[i for i,(k,l,t,_) in enumerate(it) if k=='h' and re.search(r'\(الجزء',t)]
        print(bid,[(i,it[i][2]) for i in cut])
        st=[];seen=set()
        for i in cut:
            if it[i][2] not in seen:seen.add(it[i][2]);st.append(i)
        parts=[it] if len(st)<2 else [it[a:b] for a,b in zip(st,st[1:]+[len(it)])]
        M.append((bid,[dump(bid,v+1,p,'الجزء '+ORD[v+1] if len(parts)>1 else 'الكتاب كاملًا') for v,p in enumerate(parts)]))
    json.dump(dict(M),open('lib.json','w'),ensure_ascii=False)
