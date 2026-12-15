import {copyFile,mkdir,readFile,rm,writeFile} from 'node:fs/promises';
const paths=['index.html','gallery.css','feldspar-lab-ui.js','README.md','LICENSE','NOTICE.md','SECURITY.md','CONTRIBUTING.md','RELEASE.md','CHANGELOG.md','llms.txt','llm.txt','docs/ARCHITECTURE.md','docs/ACCESSIBILITY.md','QUICKSTART.md','CODE_OF_CONDUCT.md','SUPPORT.md','AUTHORS.md','MAINTAINERS.md','PRIVACY.md','DISCLAIMER.md','COMPATIBILITY.md','docs/README.md','docs/API.md','docs/INTEGRATION.md','docs/MEASUREMENT.md','docs/DESIGN_SYSTEM.md','docs/ASSET_PIPELINE.md','docs/TROUBLESHOOTING.md','docs/DEPENDENCY_POLICY.md','docs/VERIFICATION.md','docs/PROJECT-CHECKLIST.md','docs/visuals/field-plate.svg','examples/field-log/index.html'];
for(const slug of ['strata-section','sample-catalogue','mass-ledger'])paths.push(...['index.html','README.md','LICENSE',slug+'.js'].map(f=>slug+'/'+f));
const sha=process.env.GITHUB_SHA??null;
if(sha!==null&&!/^[a-f0-9]{40}$/.test(sha))throw Error('Invalid source SHA');
const {version}=JSON.parse(await readFile('package.json','utf8'));
await rm('dist',{recursive:true,force:true});await mkdir('dist');
for(const f of paths){if(f.includes('/'))await mkdir('dist/'+f.slice(0,f.lastIndexOf('/')),{recursive:true});await copyFile(f,'dist/'+f);}
await writeFile('dist/.nojekyll','');await writeFile('dist/version.json',JSON.stringify({version,sha})+'\n');
