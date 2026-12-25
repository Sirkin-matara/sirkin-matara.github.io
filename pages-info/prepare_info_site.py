"""Prepare the informational review overlay on the previously verified site.
No advertising script, no network requests, no deployment."""
import argparse, hashlib, json, re
from pathlib import Path
BASE_FOOTER = '<div class="shell footer">סימולציה מקומית בלבד · אינה מחליפה מחירון, לוח תשלומים חוזי או אישור משכנתה.</div>'.encode()
NEW_FOOTER = '<div class="shell footer">סימולציה מקומית בלבד · אינה מחליפה מחירון, לוח תשלומים חוזי או אישור משכנתה.<div style="display:flex;justify-content:center;flex-wrap:wrap;gap:8px 20px;margin-top:9px" aria-label="מידע על האתר"><a href="about.html" target="_blank" rel="noopener noreferrer">אודות ומקורות</a><a href="privacy.html" target="_blank" rel="noopener noreferrer">מדיניות פרטיות</a></div></div>'.encode()
META = {
  'ads.txt': '458054c702b53e89a41cbe912d6cdfcd177daeae7314bf5140d0d0b0a427d277',
  'about.html': '3053bf0ea4762124602245a1e318e91919364f60d9191bf428bfd50fdf098920',
  'privacy.html': 'c3b500587e9847b87ff86c6e82e3b9be308db59c190bd968f3057e07c74b9e3b',
}
def need(ok,msg):
    if not ok: raise RuntimeError(msg)
def sha(b): return hashlib.sha256(b).hexdigest()
def files(root):
    result={}
    for p in root.rglob('*'):
        need(not p.is_symlink(),'Symlink rejected')
        if p.is_dir():continue
        need(p.is_file(),'Invalid file')
        result[p.relative_to(root).as_posix()]=p
    return result
def apply(repo, root):
    catalog=json.loads((repo/'public-manifest.json').read_text())['files']
    base=files(root)
    need(set(base)==set(catalog)|{'ads.txt'} and len(base)==115,'Unexpected base set')
    for rel,r in catalog.items():
        need(sha(base[rel].read_bytes())==r['sha256'],'Existing file mismatch '+rel)
    need(sha(base['ads.txt'].read_bytes())==META['ads.txt'],'Ads record mismatch')
    additions={}
    for rel in ('about.html','privacy.html'):
        p=repo/'pages-info'/rel
        need(p.is_file() and not p.is_symlink(),'Invalid new page '+rel)
        b=p.read_bytes()
        need(sha(b)==META[rel],'New page digest mismatch')
        text=b.decode('utf-8')
        need(not re.search(r'<\s*(script|iframe|img|object|embed|form|link)\b|\bon\w+\s*=|\b(javascript|data):|url\s*\(',text,re.I),'Unexpected executable or remote asset in info page')
        additions[rel]=b
    index=base['index.html'].read_bytes()
    need(index.count(BASE_FOOTER)==1,'Unexpected footer')
    new=index.replace(BASE_FOOTER,NEW_FOOTER,1)
    need(new.replace(NEW_FOOTER,BASE_FOOTER,1)==index,'Unexpected index change')
    base['index.html'].write_bytes(new)
    for rel,b in additions.items():
        with (root/rel).open('xb') as f:f.write(b)
    final=files(root)
    need(len(final)==117 and set(final)==set(catalog)|set(META),'Unexpected output set')
    for rel,p in final.items():
        expect=sha(new) if rel=='index.html' else (META[rel] if rel in META else catalog[rel]['sha256'])
        need(sha(p.read_bytes())==expect,'Final digest mismatch '+rel)
    print('INFO_OVERLAY_GATE_PASS: 113 original files unchanged; index footer links only; exact ads.txt; two static info pages; no ad scripts',flush=True)
    print('INFO_INDEX_SHA256',sha(new),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--repo',type=Path,required=True);p.add_argument('--output',type=Path,required=True)
    args=p.parse_args();apply(args.repo.resolve(),args.output.resolve())
