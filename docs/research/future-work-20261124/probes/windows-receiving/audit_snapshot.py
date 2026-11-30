from pathlib import Path, PureWindowsPath
import json, hashlib, collections, re
root=Path('/private/tmp/typography-receiving-final-v2-20261124')
b=(root/'receiving/snapshot.json').read_bytes(); j=json.loads(b)
files=[f['file'] for f in j['files']]
fold=collections.defaultdict(list)
for f in files: fold[f.casefold()].append(f)
collisions=[v for v in fold.values() if len(v)>1]
reserved=[]
for f in files:
 for part in f.split('/'):
  if part.endswith((' ','.')) or re.fullmatch(r'(?i)(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\..*)?',part) or ':' in part: reserved.append(f)
checks={
'kind':'macOS read-only snapshot inspection; no Windows execution',
'manifestSha256':hashlib.sha256(b).hexdigest(),'sourceHead':j['sourceHead'],
'fileCount':len(files),'fontCount':len(j['fonts']),
'fileHashMismatches':[f['file'] for f in j['files'] if hashlib.sha256((root/f['file']).read_bytes()).hexdigest()!=f['sha256']],
'caseFoldCollisions':collisions,'windowsReservedOrTrailingNames':sorted(set(reserved)),
'windowsAbsoluteOrParentNames':[f for f in files if PureWindowsPath(f).is_absolute() or '..' in PureWindowsPath(f).parts],
'maxRelativePathChars':max(map(len,files)),
'dotFiles':[f for f in files if any(x.startswith('.') for x in f.split('/'))],
'remoteMetadata':{'repository':'KyleAMathews/vite-plugin-capsize-radix-ui','visibility':'public','defaultBranch':'main'},
'localRuntime':{'node':'v24.19.0','pnpm':'11.1.0','lockfileVersion':'9.0'},
}
Path(__file__).with_name('snapshot-audit.json').write_text(json.dumps(checks,indent=2)+'\n')
print(json.dumps(checks,indent=2))
