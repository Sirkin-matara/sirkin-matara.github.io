"""Validate only the allowlisted public simulator assets. No publish, no network to municipality."""
import argparse, collections, hashlib, json, mimetypes, re, threading, zipfile, shutil
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path, PurePosixPath
from urllib.parse import urlsplit, unquote
REQUIRED = {'actual-v13-load','inventory-original','inventory-corrected','type-panels-exact-ranks','favorites-persistence-and-order','selected-apartment-room-filter-switch','storage-error-recovery','inventory-filters-and-queue','financial-simulation-scenarios','all-eligible-simulations','comparison-workflow','architecture-plan-viewer','mobile-desktop','asset-loading','browser-runtime-errors'}
COUNTS={'inventoryRows':506,'typeRows':253,'typeCards':55,'assetHashes':114,'simulationCases':404}
def need(ok,msg):
    if not ok:raise RuntimeError(msg)
def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def read_json(p):return json.loads(p.read_text(encoding='utf-8'))
def approved_name(rel):
    return rel in {'index.html','architecture/data.js','architecture/ui.js','architecture/style.css'} or bool(re.fullmatch(r'architecture/plans/[ABCD]-[A-Z]+(?:-thumb)?\.png',rel))
def restore(repo,work):
    need(not work.exists() and work.resolve()==work.absolute(),'destination must be new')
    m=read_json(repo/'public-manifest.json')
    catalog=m['files']
    need(len(catalog)==114 and all(approved_name(r) for r in catalog),'unexpected public asset set')
    packs=m['archives']
    need(len(packs)==2 and set(packs)=={'sirkin-pages-v9-part01.zip','sirkin-pages-v9-part02.zip'},'unexpected archive names')
    for name,v in packs.items():
        p=repo/name
        need(p.is_file() and not p.is_symlink() and p.stat().st_size==v['bytes'] and sha(p)==v['sha256'],'archive mismatch '+name)
    work.mkdir(parents=True,exist_ok=False);seen=set()
    for name in sorted(packs):
        with zipfile.ZipFile(repo/name) as z:
            for i in z.infolist():
                rel=i.filename
                need(rel in catalog and rel not in seen and not i.is_dir() and ((i.external_attr>>16)&0o170000)!=0o120000,'unexpected or duplicate member '+rel)
                v=catalog[rel];need(i.file_size==v['bytes'],'entry size mismatch')
                p=work/rel;p.parent.mkdir(parents=True,exist_ok=True)
                with z.open(i) as f,p.open('xb') as o:shutil.copyfileobj(f,o,1024*1024)
                need(sha(p)==v['sha256'],'file SHA mismatch '+rel)
                seen.add(rel)
    need(seen==set(catalog),'partial site')
    h=(work/'index.html').read_text(encoding='utf8')
    def html_data(name):return json.loads(re.search('id="'+name+'">(.*?)</script>',h,re.S)[1])
    original=html_data('apartmentData');corr=html_data('inventoryCorrections');corrected=[{**x,**corr.get(x['key'],{})} for x in original]
    a=json.loads((work/'architecture/data.js').read_text(encoding='utf8').split('window.SIRKIN_ANALYSIS=',1)[1].strip().rstrip(';'))
    units,types=a['units'],a['types']
    need(len(original)==253 and len({x['key'] for x in original})==253 and len(corr)==46 and len(units)==253 and len(types)==55,'data cardinalities')
    need(all(sum(x['market']=='target' for x in rows)==202 for rows in (original,corrected)),'target count')
    need(set(units)=={x['key'] for x in original} and collections.Counter(k for t in types.values() for k in t['keys'])==collections.Counter(units.keys()),'identity/type ownership')
    print('PAGES_PUBLIC_ASSET_RESTORE_PASS: 114 files, 253 apartments, 202 target, 55 types, 46 corrections',flush=True)
    return {'candidate':{'original':original,'corrected':corrected,'units':units,'types':types,'room_counts':a['room_counts'],'catalog':catalog}}
def serve(dist,expected,harness):
    """Whitelist paths. No filesystem browsing, no source/archive access."""
    catalog=expected['candidate']['catalog']
    routes={'/qa/':(harness/'index.html','text/html; charset=utf-8'),
            '/qa/browser-tests.js':(harness/'browser-tests.js','text/javascript; charset=utf-8')}
    routes['/']=(dist/'index.html','text/html; charset=utf-8')
    for rel in catalog:
        routes['/'+rel]=(dist/rel,mimetypes.guess_type(rel)[0] or 'application/octet-stream')
    expected_bytes=json.dumps(expected,ensure_ascii=False,separators=(',',':')).encode()
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*a): pass
        def do_GET(self):
            route=unquote(urlsplit(self.path).path)
            if route=='/favicon.ico':
                self.send_response(204);self.end_headers();return
            if route=='/qa/expected.json':
                return self.respond(expected_bytes,'application/json; charset=utf-8')
            if route not in routes:
                self.send_error(404);return
            path,ctype=routes[route]
            try: self.respond(path.read_bytes(),ctype)
            except (BrokenPipeError,ConnectionResetError):pass
        def respond(self,b,ctype):
            self.send_response(200);self.send_header('Content-Type',ctype)
            self.send_header('Content-Length',str(len(b)));self.send_header('Cache-Control','no-store')
            self.end_headers()
            try:self.wfile.write(b)
            except (BrokenPipeError,ConnectionResetError):pass
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    return server,f'http://127.0.0.1:{server.server_port}'

def run_browser(origin):
    from playwright.sync_api import sync_playwright
    errors=[];external=[];bad_responses=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True)
        version=browser.version
        ctx=browser.new_context(viewport={'width':1440,'height':1000},locale='he-IL',timezone_id='Asia/Jerusalem')
        def guard(route):
            u=urlsplit(route.request.url)
            if u.scheme not in ('http','https') or f'{u.scheme}://{u.netloc}'==origin:route.continue_()
            else:external.append(u.netloc);route.abort()
        ctx.route('**/*',guard)
        ctx.on('page',lambda page:page.on('pageerror',lambda err:errors.append(str(err))))
        ctx.on('response',lambda r:bad_responses.append({'status':r.status,'path':urlsplit(r.url).path}) if r.status>=400 else None)
        page=ctx.new_page()
        page.goto(origin+'/qa/',wait_until='load',timeout=30000)
        page.locator('#run').click()
        page.wait_for_function("document.querySelector('#progress').textContent.startsWith('COMPLETE')",timeout=480000)
        evidence=json.loads(page.locator('#evidence').text_content())
        print('BROWSER_HARNESS_RESULT '+json.dumps(evidence,ensure_ascii=False),flush=True)
        need(evidence['passed'] is True,'browser DOM harness failed')
        need(len(evidence['checks'])==len(REQUIRED) and {x['name'] for x in evidence['checks'] if x['status']=='PASS'}==REQUIRED,'browser check scope mismatch')
        need(evidence['counts']==COUNTS,'browser coverage mismatch')
        # Real pointer interactions in fresh mobile context, beyond DOM dispatch.
        mobile=ctx.new_page()
        mobile.set_viewport_size({'width':390,'height':844})
        # Fresh storage; tests above restore their initial values.
        mobile.goto(origin+'/',wait_until='load',timeout=30000)
        mobile.locator('[data-dataset="corrected"]').click()
        mobile.locator('#building').select_option('B')
        mobile.locator('#apartmentNumber').fill('6')
        unit=mobile.locator('[data-unit="B-6"]')
        need(unit.count()==1 and unit.evaluate('(e)=>e.open'),'mobile unit filter')
        unit.locator('[data-sim="B-6"]').click()
        need('דירה 6' in mobile.locator('#simTitle').inner_text(),'mobile selection')
        mobile.locator('#simFavorite').click()
        mobile.locator('[data-tab="favorites"]').click()
        need(mobile.locator('[data-favorite-row="B-6"]').count()==1,'mobile favorite')
        need(mobile.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),'mobile horizontal overflow')
        mobile.locator('[data-favorite-remove="B-6"]').click()
        need(mobile.locator('[data-favorite-row]').count()==0,'mobile favorite removal')
        ctx.close();browser.close()
        need(not errors,'Page errors: '+repr(errors[:8]))
        need(not external,'Unexpected external requests: '+repr(external[:8]))
        need(not bad_responses,'HTTP failures: '+repr(bad_responses[:8]))
        print('PAGES_REAL_BROWSER_E2E_PASS: Chromium '+version+'; 15 checks plus mobile pointer smoke; no external requests, no page/HTTP errors',flush=True)
        return evidence

def main():
    p=argparse.ArgumentParser();p.add_argument('--repo',type=Path,required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--browser',action='store_true')
    a=p.parse_args();repo=a.repo.resolve();work=a.output.absolute();expected=restore(repo,work)
    server,origin=serve(work,expected,repo/'tests/browser')
    try:
        import urllib.request,urllib.error
        with urllib.request.urlopen(origin+'/',timeout=10) as f:
            need(hashlib.sha256(f.read()).hexdigest()==expected['candidate']['catalog']['index.html']['sha256'],'Pages directory index mismatch')
        for rel,r in expected['candidate']['catalog'].items():
            with urllib.request.urlopen(origin+'/'+rel,timeout=10) as f:
                b=f.read();need(len(b)==r['bytes'] and hashlib.sha256(b).hexdigest()==r['sha256'],'HTTP asset hash mismatch '+rel)
        try:urllib.request.urlopen(origin+'/public-manifest.json',timeout=2)
        except urllib.error.HTTPError as e:need(e.code==404,'server path guard')
        else:raise RuntimeError('unexpected accessible route')
        print('PAGES_ROOT_HTTP_PASS: 114 exact files, no source exposure',flush=True)
        if a.browser:run_browser(origin)
    finally:server.shutdown();server.server_close()
if __name__=='__main__':main()
