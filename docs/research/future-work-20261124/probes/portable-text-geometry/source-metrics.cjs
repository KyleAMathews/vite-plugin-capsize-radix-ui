// Research only. Read exact original assets; do not mutate fonts or production.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createRequire } = require('node:module');
const root = require('path').resolve(__dirname,'../../../../..');
const requireRepo = createRequire(path.join(root, 'package.json'));
const fontkit = createRequire(requireRepo.resolve('@capsizecss/unpack'))('fontkit');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'prototype/dist/manifest.json')));
const resources = manifest.fonts.flatMap(family => family.faces.map(face => ({...face,family:family.id,file:path.join(root,'prototype/dist',face.file)})));
for (const family of ['inter','josefin-sans','literata','source-code-pro','space-mono']) {
  for (const weight of [300,400,500,700]) for (const style of ['normal','italic']) {
    if (resources.some(r=>r.family===family&&r.weight===weight&&r.style===style)) continue;
    const file=path.join(root,`example/node_modules/@fontsource/${family}/files/${family}-latin-${weight}-${style}.woff2`);
    if (!fs.existsSync(file)) continue;
    const resource='sha256:'+crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    resources.push({family,weight,style,file,resource});
  }
}
const inventory=JSON.parse(fs.readFileSync(path.join(root,'docs/evidence/compatibility-20261124/font-inventory.json')));
if (inventory.length!==resources.length || inventory.some(a=>resources.filter(b=>a.family===b.family&&a.weight===b.weight&&a.style===b.style&&a.resource===b.resource).length!==1)) throw Error('Exact catalog mismatch');
const rows = resources.map(face => {
  const file = face.file;
  const bytes = fs.readFileSync(file);
  const resource = 'sha256:' + crypto.createHash('sha256').update(bytes).digest('hex');
  if (resource !== face.resource) throw Error('Manifest resource mismatch: ' + file);
  const font = fontkit.create(bytes), os2 = font['OS/2'], hhea = font.hhea;
  const h = [hhea.ascent, -hhea.descent, hhea.lineGap];
  const t = [os2.typoAscender, -os2.typoDescender, os2.typoLineGap];
  const w = [os2.winAscent, os2.winDescent, 0];
  const x = font.layout('x').glyphs[0].bbox;
  const baselineDiff = (a,b) => ((a[0]-a[1])-(b[0]-b[1]))*16/font.unitsPerEm/2;
  return { family:face.family, weight:face.weight, style:face.style, resource,
    unitsPerEm:font.unitsPerEm, capHeight:font.capHeight, tableXHeight:os2.xHeight,
    actualXHeight:x.maxY-x.minY, useTypoMetrics:os2.fsSelection.useTypoMetrics,
    hhea:h, typo:t, win:w,
    hheaTypoBaselineDifferenceAtPhysical16:baselineDiff(h,t),
    hheaWinBaselineDifferenceAtPhysical16:baselineDiff(h,w),
    currentFlagWindowsCandidateDifferenceAtPhysical16:baselineDiff(h,os2.fsSelection.useTypoMetrics?t:w)
  };
});
const summary = { observedAt:'2026-11-24', probe:'source tables only; browser metric selection is NOT observed',
  families:manifest.fonts.length, faces:rows.length,
  hheaTypoTriplesDiffer:rows.filter(r=>JSON.stringify(r.hhea)!==JSON.stringify(r.typo)).length,
  hheaWinBaselineDiffers:rows.filter(r=>r.hheaWinBaselineDifferenceAtPhysical16!==0).length,
  flagWindowsCandidateBaselineDiffers:rows.filter(r=>r.currentFlagWindowsCandidateDifferenceAtPhysical16!==0).length,
  actualVsTableXHeightDiffers:rows.filter(r=>r.tableXHeight!==r.actualXHeight).length,
  maxCandidateBaselineDifferenceAtPhysical16:Math.max(...rows.map(r=>Math.abs(r.currentFlagWindowsCandidateDifferenceAtPhysical16))),
  discrepantCandidates:rows.filter(r=>r.currentFlagWindowsCandidateDifferenceAtPhysical16!==0).map(r=>({family:r.family,weight:r.weight,delta:r.currentFlagWindowsCandidateDifferenceAtPhysical16}))
};
fs.writeFileSync(path.join(__dirname,'source-metrics.json'),JSON.stringify({summary,rows},null,2)+'\n');
console.log(JSON.stringify(summary,null,2));
