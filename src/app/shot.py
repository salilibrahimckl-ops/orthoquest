from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page()
    for s,o in(('q','Arabic_Model_Question_Papers_1-5.pdf'),('a','Arabic_Model_Answers_1-5.pdf')):
        g.goto(f'file:///home/claude/app/{s}.html');g.evaluate('document.fonts.ready');g.pdf(path=o,prefer_css_page_size=True,print_background=True)
    g=b.new_page(viewport=dict(width=390,height=844));er=[];g.on('pageerror',lambda e:er.append(str(e)))
    U='file:///home/claude/app/index.html'
    g.goto(U);g.wait_for_timeout(300);g.screenshot(path='s1.png')
    g.goto(U+'#paper-1');g.wait_for_timeout(200);g.locator('details.q summary').nth(9).click();g.locator('details.q').nth(9).scroll_into_view_if_needed();g.evaluate("document.querySelectorAll('details.q')[9].scrollIntoView();scrollBy(0,-60)");g.screenshot(path='s2.png')
    g.goto(U+'#exam-2');g.click('#go');g.fill('#a0','تجربة');g.screenshot(path='s3.png')
    g.reload();assert g.input_value('#a0')=='تجربة'
    g.click('#st2');
    for i in range(0,40):g.locator('.pts input').nth(i).check()
    g.wait_for_timeout(100);g.screenshot(path='s4.png');print('score',g.inner_text('#tot'));g.click('#fin');g.wait_for_timeout(200);print(g.locator('text=Last score').count())
    g.goto(U+'#official');g.wait_for_timeout(200);g.screenshot(path='s5.png')
    g.goto(U+'#modules');g.wait_for_timeout(200);g.locator('details.q summary').first.click();g.screenshot(path='s6.png')
    print('overflow',g.evaluate('document.documentElement.scrollWidth'),er)
