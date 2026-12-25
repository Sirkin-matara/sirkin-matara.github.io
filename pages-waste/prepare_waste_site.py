"""Apply the approved v10 waste UI to the exact public v9+info baseline; no network."""
import argparse, hashlib, json
from pathlib import Path
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def require(ok,msg):
    if not ok: raise RuntimeError(msg)
def inventory(root):
    out={}
    for p in root.rglob('*'):
        require(not p.is_symlink(),'symlink')
        if p.is_dir(): continue
        require(p.is_file(),'non-regular file')
        out[p.relative_to(root).as_posix()]=sha(p)
    return out
def apply(repo,root):
    before=inventory(root)
    catalog=json.loads((repo/'public-manifest.json').read_text())['files']
    expected={k:v['sha256'] for k,v in catalog.items()}
    expected.update({'index.html':'c15d91307e23a73860656e56ced04389eacfc884b39bd1541cd5cd04736da09b','ads.txt':'458054c702b53e89a41cbe912d6cdfcd177daeae7314bf5140d0d0b0a427d277','about.html':'3053bf0ea4762124602245a1e318e91919364f60d9191bf428bfd50fdf098920','privacy.html':'c3b500587e9847b87ff86c6e82e3b9be308db59c190bd968f3057e07c74b9e3b'})
    require(len(before)==117 and before==expected,'unexpected public baseline')
    overlay={'architecture/ui.js':'abd41c6087bc2abb049a59c81b5feaa8f4d919d93d3404592f8ca9f3823f2cce','architecture/style.css':'821a317988ef0d042121efd6854f82bc9a0b4ff9998751a7d76564c5295b8fe1'}
    for rel,digest in overlay.items():
        src=repo/'pages-waste'/Path(rel).name
        require(src.is_file() and not src.is_symlink() and sha(src)==digest,'overlay mismatch: '+rel)
        (root/rel).write_bytes(src.read_bytes())
    require(inventory(root)=={**before,**overlay},'unexpected output file change')
    print('WASTE_OVERLAY_GATE_PASS: 117 public files, only ui.js & style.css updated, data/price/rank/info/ads unchanged')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--repo',type=Path,required=True);p.add_argument('--output',type=Path,required=True)
    a=p.parse_args();apply(a.repo.resolve(),a.output.resolve())
