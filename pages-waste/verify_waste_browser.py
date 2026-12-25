"""Browser smoke test approved disclosure at desktop and mobile widths (localhost only)."""
import argparse, functools, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
def need(ok,msg):
    if not ok: raise RuntimeError(msg)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        if urlsplit(self.path).path=='/favicon.ico':
            self.send_response(204);self.end_headers();return
        return super().do_GET()
def test(root):
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    origin=f'http://127.0.0.1:{server.server_port}'
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            for width in (360,390,768,1366):
                ctx=browser.new_context(viewport={'width':width,'height':900},locale='he-IL')
                errors=[];external=[]
                def guard(route):
                    u=urlsplit(route.request.url)
                    if u.scheme not in ('http','https') or f'{u.scheme}://{u.netloc}'==origin:route.continue_()
                    else:external.append(u.netloc);route.abort()
                ctx.route('**/*',guard)
                p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.goto(origin+'/',wait_until='load')
                for building,unit,level,count,score in [('A','40','high','113','79.3'),('B','34','medium','3','76.2')]:
                    key=building+'-'+unit
                    p.locator('#building').select_option(building)
                    p.locator('#apartmentNumber').fill(unit)
                    panel=p.locator(f'details[data-waste-key="{key}"]')
                    summary=panel.locator('summary')
                    need(panel.count()==1 and level in panel.get_attribute('class'),'wrong unit/class '+key)
                    need(not panel.evaluate('(e)=>e.open'),'initially expanded '+key)
                    need(score in p.locator(f'[data-analysis-key="{key}"]').inner_text(),'score '+key)
                    need('מה לבדוק ונתונים נוספים' not in summary.inner_text(),'redundant text')
                    summary.click();need(panel.evaluate('(e)=>e.open'),'expand '+key)
                    need(panel.locator('.waste-count b').inner_text()==count,'above count '+key)
                    other='corrected' if building=='A' else 'original'
                    p.locator(f'[data-dataset="{other}"]').click()
                    need(panel.evaluate('(e)=>e.open'),'lost open state '+key)
                    summary.click();need(not panel.evaluate('(e)=>e.open'),'collapse '+key)
                    need(p.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),'overflow '+str(width))
                need(not errors and not external,'browser errors or unexpected network requests')
                ctx.close();print('WASTE_VIEWPORT_PASS',width)
            browser.close()
        print('WASTE_BROWSER_PASS')
    finally:server.shutdown();server.server_close()
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--output',type=Path,required=True)
    test(p.parse_args().output.resolve())
