"""Approved v11 browser regression; isolated local HTTP, no public requests."""
import argparse,functools,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        if urlsplit(self.path).path=='/favicon.ico':
            self.send_response(204);self.end_headers();return
        return super().do_GET()
def run(root):
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    origin=f'http://127.0.0.1:{server.server_port}'
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            for width in (360,390,768,1366):
                ctx=browser.new_context(viewport={'width':width,'height':900},locale='he-IL')
                errors=[];external=[];bad=[]
                def guard(route):
                    u=urlsplit(route.request.url)
                    if u.scheme not in ('http','https') or f'{u.scheme}://{u.netloc}'==origin:route.continue_()
                    else:external.append(u.netloc);route.abort()
                ctx.route('**/*',guard)
                p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
                p.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 else None)
                p.goto(origin+'/',wait_until='load')
                assert p.locator('#matches').inner_text()=='202 מתוך 202 דירות תואמות'
                assert not p.locator('.label-preview-banner').count()
                p.locator('#building').select_option('A')
                p.locator('#apartmentNumber').fill('12')
                card=p.locator('[data-unit="A-12"]')
                assert card.count()==1 and card.evaluate('(e)=>e.open')
                card.locator('[data-badge-id="view"]').first.click()
                assert p.locator('#aptLabelDialog').evaluate('(e)=>e.open')
                assert '14 מתוך 15' in p.locator('#aptLabelBody').inner_text()
                p.keyboard.press('Escape')
                assert not p.locator('#aptLabelDialog').evaluate('(e)=>e.open') and card.evaluate('(e)=>e.open')
                p.locator('[data-dataset="corrected"]').click()
                assert card.evaluate('(e)=>e.open') and '66/72' in card.locator('[data-badge-id="rank"]').first.inner_text()
                p.locator('#apartmentNumber').fill('54')
                assert p.locator('[data-unit="A-54"] [data-badge-id="view"]').last.inner_text()=='ללא חסימה מזוהה'
                p.locator('.apt-label-filter-panel summary').click()
                p.locator('[data-label-filter="noView"]').check()
                assert p.locator('[data-unit="A-54"]').count()==1
                p.locator('#apartmentNumber').fill('12')
                assert card.count()==0
                p.locator('[data-label-filter="noView"]').uncheck()
                assert card.count()==1
                p.locator('[data-favorite="A-12"]').first.click()
                p.locator('[data-unit="A-12"] [data-compare="A-12"]').click()
                p.locator('[data-tab="favorites"]').click()
                assert p.locator('[data-favorite-row="A-12"] .apt-label').count()>=3
                p.locator('[data-tab="compare"]').click()
                assert p.locator('#compareBox [data-badge-unit="A-12"]').count()>=8
                p.locator('#compareBox [data-badge-id="winter"]').click()
                assert '45 דק׳' in p.locator('#aptLabelTitle').inner_text()
                p.locator('#aptLabelClose').click()
                p.locator('[data-tab="inventory"]').click()
                p.locator('#apartmentNumber').fill('40')
                a40=p.locator('[data-unit="A-40"]')
                assert a40.locator('[data-badge-id="waste"]').first.inner_text()=='אשפה: גבוה'
                a40.locator('[data-badge-id="waste"]').first.click()
                assert 'חדר שינה צמוד' in p.locator('#aptLabelBody').inner_text()
                p.locator('#aptLabelClose').click()
                panel=a40.locator('[data-waste-key="A-40"]')
                panel.locator('summary').click()
                assert panel.evaluate('(e)=>e.open')
                p.locator('[data-dataset="original"]').click()
                assert panel.evaluate('(e)=>e.open')
                a40.locator('[data-analysis-plan]').first.click()
                dialog=p.locator('#analysisPlanDialog')
                assert dialog.evaluate('(e)=>e.open')
                dialog.locator('img').first.evaluate('(e)=>e.decode()')
                assert dialog.locator('img').first.evaluate('(e)=>e.naturalWidth>0')
                p.keyboard.press('Escape')
                a40.locator('[data-sim="A-40"]').click()
                assert 'דירה 40' in p.locator('#simTitle').inner_text()
                p.locator('#equity').fill('497123')
                assert p.locator('#equity').input_value()=='497123'
                p.reload(wait_until='load')
                p.locator('[data-tab="favorites"]').click()
                assert p.locator('[data-favorite-row="A-12"]').count()==1
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),width
                assert not errors and not external and not bad,(errors,external,bad)
                ctx.close()
                print('LABELS_VIEWPORT_PASS',width,flush=True)
            browser.close()
        print('LABELS_BROWSER_PASS',flush=True)
    finally:server.shutdown();server.server_close()
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--output',type=Path,required=True);run(p.parse_args().output.resolve())
