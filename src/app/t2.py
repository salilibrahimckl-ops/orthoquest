from playwright.sync_api import sync_playwright
U='file:///home/claude/app/index.html'
MOCK="window.L=[];window.Native=Object.fromEntries(['ok','check','update','shareApk','shareText'].map(k=>[k,(...a)=>{L.push([k,...a])}]));Native.night=()=>false"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for native in(1,0):
        c=b.new_context(viewport=dict(width=390,height=844));er=[]
        if native:c.add_init_script(MOCK)
        g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto(U)
        g.evaluate("localStorage.setItem('apa1',JSON.stringify({ex:{},done:[{p:1,t:61,d:'Tue Dec 22 2026'}]}))");g.reload() # v1 saved data
        assert g.locator('text=Last score 61/100').count()==1
        if native:
            g.click('#shr');g.evaluate("onNative('new','3')");g.screenshot(path='n1.png')
            g.goto(U+'#settings');g.evaluate("onNative('latest','You have the latest version.')");g.screenshot(path='n2.png',full_page=True)
            g.click('#up');g.evaluate("onNative('new','3')");g.click('#ub');g.click('#sf');g.click('#sl')
            print(g.evaluate('L'))
            g.evaluate("onNative('error','The update did not finish.')");assert 'did not finish' in g.inner_text('#um')
            g.click('[data-v=dark]');g.click('[data-v="28"]');g.reload();print(g.evaluate("document.documentElement.dataset.theme"),g.evaluate("getComputedStyle(document.querySelector('[dir=rtl]')).fontSize"));g.screenshot(path='n3.png')
            g.click('#rs');g.click('#rs');assert 'No finished' in g.inner_text('#app')
        else:
            g.goto(U+'#settings');g.wait_for_timeout(100);g.screenshot(path='n4.png');assert g.locator('#shr').is_hidden()
        print(er,g.evaluate('document.documentElement.scrollWidth'))
