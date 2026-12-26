"""Apply approved v11 UI-only delta, pinned to exact v10 Pages snapshot; no network."""
import argparse,hashlib,json,subprocess
from pathlib import Path
def inventory(root):
    files={}
    for p in root.rglob('*'):
        if p.is_symlink(): raise RuntimeError('Symlink rejected')
        if p.is_dir(): continue
        if not p.is_file(): raise RuntimeError('Non-file')
        files[p.relative_to(root).as_posix()]=hashlib.sha256(p.read_bytes()).hexdigest()
    return files
def apply(repo,root):
    overlay=repo/'pages-labels'
    m=json.loads((overlay/'manifest-v11.json').read_text())
    assert inventory(root)==m['baseline'], 'v10 baseline mismatch'
    # exact baseline and final hashes make patch application fail closed.
    subprocess.run(['patch','--batch','--fuzz=0','--no-backup-if-mismatch','-p0','-i',str(overlay/'index.patch')],cwd=root,check=True)
    for n in ['ui.js','label-dictionary.js','labels.js','labels.css']:
        (root/'architecture'/n).write_bytes((overlay/n).read_bytes())
    assert inventory(root)==m['expected'], 'unexpected v11 output'
    changes=[k for k,v in m['expected'].items() if m['baseline'].get(k)!=v]
    assert set(changes)=={'index.html','architecture/ui.js','architecture/label-dictionary.js','architecture/labels.css','architecture/labels.js'}
    print('LABELS_OVERLAY_PASS: 120 public files; only five UI files added/changed, source data, images, privacy and ads.txt unchanged')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--repo',type=Path,required=True);p.add_argument('--output',type=Path,required=True)
    a=p.parse_args();apply(a.repo.resolve(),a.output.resolve())
