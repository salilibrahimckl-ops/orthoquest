# Picks openly licensed images from Wikimedia Commons categories for image questions.
#   python3 tools/img_pick.py <per-category> <Category_name> ...   (names as in the Commons URL, e.g. X-rays_of_osteosarcoma)
# Downloads 520-px thumbnails to /tmp/imgdl/ and writes /tmp/imgdl/picked.json (file, licence, author, description, source).
# Skips files already used (images/CREDITS.json) or already looked at (images/seen.json). Be polite: 1 request per second.
import re,time,subprocess,json,sys,html,urllib.parse,os
UA="OrthoPreSSaleelStudyApp/1.0 (https://github.com/salilibrahimckl-ops/orthoquest; personal study use)"
def get(url,out=None):
    a=["curl","-s","--max-time","30","-A",UA,"-w","\n%{http_code}",url]
    if out: a=["curl","-s","--max-time","30","-A",UA,"-o",out,"-w","%{http_code}",url];r=subprocess.run(a,capture_output=True,text=True);return r.stdout,None
    r=subprocess.run(a,capture_output=True,text=True);b,_,c=r.stdout.rpartition("\n");return c,b
def strip(s): return html.unescape(re.sub(r"<[^>]+>","",s)).strip()
cats=sys.argv[2:];per=int(sys.argv[1]);import pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
used=set(v.get("source","") for v in json.load(open(ROOT/"images"/"CREDITS.json")).values())
seenF=ROOT/"images"/"seen.json";seen=set(json.load(open(seenF))) if seenF.exists() else set()
res={}
os.makedirs("/tmp/imgdl",exist_ok=True)
for c in cats:
    code,h=get("https://commons.wikimedia.org/wiki/Category:"+c);time.sleep(1)
    fs=[f for f in dict.fromkeys(re.findall(r'href="/wiki/(File:[^"#]+)"',h)) if re.search(r'\.(jpe?g|png)$',f,re.I) and not re.search(r'(?i)\(1[89]\d\d\)|atlas|instruction|_\(14\d{9}\)|textbook|book',f)]
    n=0
    for f in fs:
        if n>=per: break
        src="https://commons.wikimedia.org/wiki/"+f
        if src in used or f in seen: continue
        seen.add(f)
        code,p=get("https://commons.wikimedia.org/wiki/"+f);time.sleep(1)
        lic=re.findall(r'class="licensetpl(?:_|&#95;)short"[^>]*>(.*?)</span>',p)
        lic=[strip(x) for x in lic]
        au=re.search(r'id="fileinfotpl(?:_|&#95;)aut"[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>',p,re.S)
        de=re.search(r'id="fileinfotpl(?:_|&#95;)desc"[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>',p,re.S)
        lic=[l.strip() for l in lic];ok=[l for l in lic if re.match(r'(?i)^(public domain|pd|cc0|cc by( \d\.\d)?|cc by-sa( \d\.\d)?)',l)]
        if not ok: continue
        name=urllib.parse.unquote(f[5:]);safe=re.sub(r'[^A-Za-z0-9._-]+','_',name)[:80]
        if not safe.lower().endswith(('.jpg','.jpeg','.png')): continue
        out="/tmp/imgdl/"+safe.rsplit('.',1)[0]+".jpg"
        st,_=get("https://commons.wikimedia.org/w/thumb.php?f="+urllib.parse.quote(name)+"&width=520",out);time.sleep(1)
        if st!="200": continue
        res[f]={"cat":urllib.parse.unquote(c),"license":ok[0],"author":strip(au.group(1))[:120] if au else "","desc":strip(de.group(1))[:400] if de else "","file":out,"source":"https://commons.wikimedia.org/wiki/"+f}
        n+=1;print(c,"->",out,ok[0],flush=True)
    json.dump(res,open("/tmp/imgdl/picked.json","w"),indent=1);json.dump(sorted(seen),open(seenF,"w"))
