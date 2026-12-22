import zipfile,base64,http.server,threading,functools,os
from playwright.sync_api import sync_playwright
z=zipfile.ZipFile('t.epub','w',zipfile.ZIP_DEFLATED);z.writestr('mimetype','application/epub+zip',zipfile.ZIP_STORED)
z.writestr('META-INF/container.xml','<?xml version="1.0"?><container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf"/></rootfiles></container>')
z.writestr('OEBPS/content.opf','<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" xmlns:dc="http://purl.org/dc/elements/1.1/"><metadata><dc:title>كتاب تجريبي</dc:title><dc:creator>مؤلف</dc:creator></metadata><manifest><item id="n" href="nav.xhtml" properties="nav"/><item id="a" href="t/a%20b.xhtml"/><item id="b" href="t/c.xhtml"/></manifest><spine><itemref idref="n"/><itemref idref="a"/><itemref idref="b"/></spine></package>')
z.writestr('OEBPS/nav.xhtml','<html xmlns="http://www.w3.org/1999/xhtml"><body><nav><p>فهرس</p></nav></body></html>')
pg=lambda v,w:f'<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml"><body><section><h1>الجزء {v}</h1><h2>فصل في الأدب</h2><p>هذا نصٌّ عن <b>امرئ القيس</b> {w}.<sup>1</sup></p><div class="verse"><div>صدر البيت الأول</div><div>عجز البيت الأول</div></div><p>فقرة ثانية</p></section></body></html>'
z.writestr('OEBPS/t/a b.xhtml',pg('الأول','ومعلقته'));z.writestr('OEBPS/t/c.xhtml',pg('الثاني','وزهيرٍ بن أبي سلمى'));z.close()
B=open('t.epub','rb').read();C=1000;parts=[base64.b64encode(B[i:i+C]).decode() for i in range(0,len(B),C)]
os.makedirs('/home/claude/srv',exist_ok=True)
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='/home/claude/app');H.log_message=lambda *a:None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8123),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
MOCK="window.Native=Object.fromEntries(['ok','check','update','shareApk','shareText'].map(k=>[k,()=>{}]));Native.night=()=>false;const P=%s;Native.chunk=i=>P[i];Native.fetchBook=u=>{onBook('progress','1.0 MB');setTimeout(()=>onBook('done',String(P.length)),50)}"%parts
U='http://127.0.0.1:8123/index.html'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-proxy-server']);c=b.new_context(viewport=dict(width=390,height=844));er=[]
    g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto(U+'#library');g.wait_for_timeout(200);g.screenshot(path='l1.png')
    import time
    def S(q,s='all'):
        g.goto(U+'#library');g.fill('#fq',q);g.select_option('#fs',s);t=time.time();g.click('#sf2 button');g.wait_for_function("!document.querySelector('#cnt').textContent.startsWith('Searching')&&document.querySelector('#cnt').textContent",timeout=60000);print(q,s,g.inner_text('#cnt'),round(time.time()-t,2),'s')
    S('بديع الزمان الهمذاني');S('رهين المحبسين');S('المقتطف','shaykhu');S('زززز');S('امرؤ القيس الكعبة')
    S('رهين المحبسين');g.screenshot(path='l2.png');g.locator('.hit').first.click();g.wait_for_selector('.here');g.wait_for_timeout(200);g.screenshot(path='l3.png')
    g.goto(U+'#book-jawahir');g.wait_for_selector('.tl',state='attached');g.fill('#tf','الخطابة');g.screenshot(path='l4.png');g.locator('.tl').first.click();g.wait_for_selector('#tx');print(g.inner_text('#tx')[:120])
    g.set_input_files('#fi','t.epub') if g.locator('#fi').count() else None
    g.goto(U+'#library');g.set_input_files('#fi','t.epub');g.wait_for_function("document.querySelector('#ln').textContent.startsWith('Added')");print(g.inner_text('#ln'))
    g.reload();g.wait_for_timeout(500);assert g.locator('text=كتاب تجريبي').count()>=1;S('زهير بن ابي سلمي');g.screenshot(path='l5.png')
    S('صدر البيت');g.locator('.hit').first.click();g.wait_for_selector('.v');print('verse ok')
    g.goto(U+'#paper-3');g.locator('details.q summary').nth(17).click();print(g.locator('details[open] .ev').inner_text()[:200]);g.locator('.ev a:visible').first.click();g.wait_for_selector('.here');print(g.inner_text('.here')[:100]);g.screenshot(path='l6.png')
    # every evidence link opens on a paragraph that holds its quotation
    bad=g.evaluate("""async()=>{const D=await (await fetch('data.json')).json();let bad=[],n=0;for(const P of D)for(const q of P)for(const r of q.s||[]){n++;if(!window.X)window.X={};const t=await (await fetch('lib/'+r.v+'.js')).text();const d=JSON.parse(t.slice(t.indexOf(',')+1,-2));if(!d.x.split('\\n')[r.i].includes(r.t))bad.push(r.c)}return [n,bad]}""");print('evidence',bad)
    for u in ['#papers','#exam-1','#settings','#official','#library','#book-wafayat','#read-wafayat1-3']:
        g.goto(U+u);g.wait_for_timeout(250);w=g.evaluate('document.documentElement.scrollWidth');assert w==390,(u,w)
    c2=b.new_context(viewport=dict(width=390,height=844));c2.add_init_script(MOCK);
    c2.route('**/android_asset/**',lambda r:r.abort());h=c2.new_page();h.on('pageerror',lambda e:er.append(str(e)));h.goto(U+'#library');h.click('#zd');h.wait_for_function("document.querySelector('#ln').textContent.startsWith('Added')");print('native download:',h.inner_text('#ln'),h.locator('#zd').count(),h.locator('text=تاريخ آداب اللغة العربية').count())
    print('errors',er)
