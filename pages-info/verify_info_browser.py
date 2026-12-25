"""Pre-publication Chromium smoke of the exact candidate, restricted to localhost."""
import argparse, hashlib, functools, threading, urllib.request
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
EXPECTED_ADS='458054c702b53e89a41cbe912d6cdfcd177daeae7314bf5140d0d0b0a427d277'
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        if urlsplit(self.path).path=='/favicon.ico':
            self.send_response(204);self.end_headers();return
        return super().do_GET()
def need(ok,msg):
    if not ok:raise RuntimeError(msg)
def run(root):
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    origin=f'http://127.0.0.1:{server.server_port}'
    try:
        with urllib.request.urlopen(origin+'/ads.txt') as f:
            need(f.status==200 and f.headers.get_content_type()=='text/plain','ads.txt HTTP/content type')
            need(hashlib.sha256(f.read()).hexdigest()==EXPECTED_ADS,'ads.txt bytes')
        with sync_playwright() as pw:
            browser=pw.chromium.launch(headless=True)
            errors=[];external=[];bad=[]
            for width in (360,390,768,1366):
                context=browser.new_context(viewport={'width':width,'height':900},locale='he-IL')
                def guard(route):
                    u=urlsplit(route.request.url)
                    if u.scheme not in ('http','https') or f'{u.scheme}://{u.netloc}'==origin:route.continue_()
                    else:external.append(u.netloc);route.abort()
                context.route('**/*',guard)
                context.on('page',lambda p:p.on('pageerror',lambda err:errors.append(str(err))))
                context.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 else None)
                page=context.new_page()
                page.goto(origin+'/',wait_until='load',timeout=30000)
                need('253' in page.locator('main').inner_text(),'source inventory not loaded')
                page.locator('[data-dataset="corrected"]').click()
                page.locator('#building').select_option('B')
                page.locator('#apartmentNumber').fill('6')
                page.locator('[data-unit="B-6"] [data-sim="B-6"]').click()
                need('דירה 6' in page.locator('#simTitle').inner_text(),'simulator selection')
                page.locator('#equity').fill('497123')
                page.locator('#simFavorite').click()
                with context.expect_page() as info:
                    page.get_by_role('link',name='אודות ומקורות',exact=True).click()
                about=info.value
                about.wait_for_load_state('load')
                need(about.url==origin+'/about.html','about href')
                need('אודות הפרויקט' in about.locator('h1').inner_text(),'about heading')
                need('253' in about.locator('article').inner_text(),'about inventory')
                need(about.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),'about overflow')
                about.get_by_role('link',name='מדיניות פרטיות',exact=True).first.click()
                about.wait_for_url(origin+'/privacy.html')
                need('מדיניות פרטיות' in about.locator('h1').inner_text(),'privacy heading')
                need('localStorage' in about.locator('article').inner_text(),'privacy storage disclosure')
                need(about.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),'privacy overflow')
                about.get_by_role('link',name='חזרה לסימולטור').click()
                about.wait_for_url(origin+'/')
                need('סירקין' in about.locator('h1').inner_text(),'return link')
                about.close()
                need('דירה 6' in page.locator('#simTitle').inner_text(),'selection lost after opening info page')
                need(page.locator('#equity').input_value()=='497123','simulation input lost after opening info page')
                page.locator('[data-tab="favorites"]').click()
                need(page.locator('[data-favorite-row="B-6"]').count()==1,'favorite not retained')
                page.locator('[data-favorite-remove="B-6"]').click()
                with context.expect_page() as direct_privacy:
                    page.get_by_role('link',name='מדיניות פרטיות',exact=True).click()
                privacy=direct_privacy.value
                privacy.wait_for_load_state('load')
                need(privacy.url==origin+'/privacy.html','direct privacy href')
                privacy.close()
                # Context close clears all test storage.
                need(page.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),'site overflow')
                context.close()
                print('INFO_VIEWPORT_PASS',width,flush=True)
            version=browser.version;browser.close()
            need(not errors,'Page errors '+repr(errors))
            need(not external,'Unexpected network requests '+repr(external))
            need(not bad,'HTTP failures '+repr(bad))
        print('INFO_BROWSER_PASS: Chromium '+version+'; two pages, links, simulator and favorites retained; four viewports, no external requests/errors',flush=True)
    finally:
        server.shutdown();server.server_close()
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--output',type=Path,required=True)
    run(p.parse_args().output.resolve())
