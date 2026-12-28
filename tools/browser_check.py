from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import functools,threading,os,json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        for line in (ROOT/'site'/'_headers').read_text(encoding='utf-8').splitlines():
            if line.startswith('  ') and ': ' in line:
                key,value=line.strip().split(': ',1); self.send_header(key,value)
        super().end_headers()
    def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(ROOT/'site')))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
chrome=Path(os.environ['PROGRAMFILES'])/'Google/Chrome/Application/chrome.exe'
assert chrome.exists(), 'Chrome missing'
out=ROOT/'.local'
out.mkdir(exist_ok=True)
report=[]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=str(chrome),headless=True,args=['--disable-background-networking'])
    for width,height in [(360,800),(390,844),(768,1024),(1440,900)]:
        context=browser.new_context(viewport={'width':width,'height':height})
        context.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) else route.abort())
        page=context.new_page()
        page.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:async(value)=>{window.__testClipboard=value}}})")
        errors=[]; bad=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.on('response',lambda r:bad.append(str(r.status)+' '+r.url) if r.status>=400 else None)
        page.goto(url,wait_until='networkidle')
        assert 'Слой за слоем' in page.title() and 'Краснодаре' in page.title()
        assert page.locator('h1').count()==1
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'overflow {width}'
        assert page.locator('.manga-panel-active').count()==1
        if width==1440:
            page.reload(wait_until='domcontentloaded')
            page.wait_for_timeout(470)
            page.screenshot(path=str(out/'print-motion-1440.png'))
            assert page.locator('.print-layer').count()>0
            assert all(page.locator('.print-layer').evaluate_all('(es)=>es.map(e=>getComputedStyle(e).clipPath!=="none")'))
        assert page.locator('.print-line').count()==2
        page.locator('.print-layer').first.wait_for(state='detached',timeout=4500)
        coords=page.locator('.print-line').evaluate_all("(a)=>a.map(e=>({x:e.getBoundingClientRect().x,w:e.getBoundingClientRect().width,scroll:e.scrollWidth}))")
        assert abs(coords[0]['x']-coords[1]['x'])<=1,coords
        assert all(c['scroll'] <= c['w']+1 for c in coords),coords
        for i in [1,2,0]:
            page.locator(f'[data-manga-go="{i}"]').click()
            assert page.locator(f'[data-manga-panel="{i}"]').evaluate("(el)=>el.classList.contains('manga-panel-active')")
        if width >= 1000 and height >= 780:
            page.locator('#manga-track').evaluate("(el)=>{const s=el.querySelector('.manga-stage');window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top-91+(el.offsetHeight-s.offsetHeight)*.50,behavior:'instant'})}")
            page.locator('[data-manga-panel="1"].manga-panel-active').wait_for(state="attached",timeout=5000)
            page.wait_for_timeout(1000)
            page.screenshot(path=str(out/f'manga-mid-{width}.png'))
            page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
            page.locator('[data-manga-panel="0"].manga-panel-active').wait_for(state="attached",timeout=5000)
        for img in page.locator('img').all():
            if not img.is_visible(): continue
            img.scroll_into_view_if_needed()
            img.evaluate('(i)=>i.decode()')
        page.evaluate('window.scrollTo({top:0,behavior:"instant"})')
        page.wait_for_timeout(1500)
        page.screenshot(path=str(out/f'hero-{width}.png'))
        page.screenshot(path=str(out/f'landing-{width}.png'),full_page=True)
        assert page.locator('img').evaluate_all('(imgs)=>imgs.filter(i => i.getClientRects().length && getComputedStyle(i).display !== "none").every(i => i.complete && i.naturalWidth > 0)'), 'missing image'
        assert page.locator('#product').input_value() == 'Свой проект / другие размеры'
        if width > 760:
            for i in range(3):
                page.locator(f'[data-beat="{i}"]').evaluate("(el)=>el.scrollIntoView({block:'center',behavior:'instant'})")
                page.locator(f'[data-scene="{i}"].active').wait_for(state="attached",timeout=5000)
            page.wait_for_timeout(900)
            page.screenshot(path=str(out/f'chapter-{width}.png'))
        else:
            assert page.locator('.mobile-scene:visible').count() == 3
        page.locator('.cap-link').first.click()
        assert page.locator('#product').input_value() == 'Деталь или крепление'
        page.locator('.example .product-select').nth(1).click()
        assert 'Орбита' in page.locator('#product').input_value()
        page.locator('#quantity').fill('2')
        page.locator('#color').select_option('Графитовый')
        page.locator('#extra').fill('Мини 3, 102 мм')
        page.get_by_role('button',name='Подготовить сообщение').click()
        text=page.locator('#message').input_value()
        assert 'Орбита' in text and '2 шт.' in text and 'Мини 3, 102 мм' in text
        page.get_by_role('button',name='Скопировать текст').click()
        page.wait_for_function("document.querySelector('#copy-status').textContent.includes('скопирован')")
        assert page.evaluate('window.__testClipboard') == text
        page.locator('summary').nth(2).click()
        assert page.locator('details').nth(2).get_attribute('open') is not None
        assert page.locator('.max-link').get_attribute('href').startswith('https://max.ru/u/')
        assert page.locator('.channels a').nth(1).get_attribute('href')=='https://vk.ru/club244626015'
        assert not errors,errors
        assert not bad,bad
        report.append({'viewport':f'{width}x{height}','status':'PASS','errors':errors,'bad_responses':bad})
        context.close()
    reduced=browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
    p0=reduced.new_page()
    p0.goto(url,wait_until='networkidle')
    assert p0.locator('.print-layer').count()==0
    assert p0.locator('#hero-title').is_visible()
    p0.locator('[data-manga-go="1"]').click()
    assert p0.locator('[data-manga-panel="1"].manga-panel-active').count()==1
    reduced.close()
    report.append({'reduced_motion':'PASS'})
    browser.close()
server.shutdown()
print(json.dumps(report,ensure_ascii=False))
