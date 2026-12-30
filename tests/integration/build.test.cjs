// Verify a fresh checkout can build without using older generated files.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync,spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'triadloop-build-'));
const outputs=['index.html','sw.js','favicon.svg','favicon.png','favicon.ico'];
const run=(dir,...args)=>execFileSync(process.execPath,['scripts/build.cjs',...args],{cwd:dir,encoding:'utf8'});
try{
 run(root,'--check');
 fs.mkdirSync(path.join(tmp,'scripts'));
 fs.copyFileSync(path.join(root,'scripts/build.cjs'),path.join(tmp,'scripts/build.cjs'));
 fs.cpSync(path.join(root,'src'),path.join(tmp,'src'),{recursive:true});
 assert.ok(!fs.existsSync(path.join(tmp,'index.html')));
 run(tmp);
 for(const output of outputs)assert.ok(fs.readFileSync(path.join(root,output)).equals(fs.readFileSync(path.join(tmp,output))),output+' must match from a clean build');
 run(tmp,'--check');
 fs.appendFileSync(path.join(tmp,'index.html'),'<!-- stale artifact -->');
 const mismatch=spawnSync(process.execPath,['scripts/build.cjs','--check'],{cwd:tmp,encoding:'utf8'});
 assert.notEqual(mismatch.status,0,'stale generated output must fail the check');
 assert.match(mismatch.stderr,/index.html is out of date/);
 run(tmp);
 run(tmp,'--check');
 // A source module cannot silently disappear from the entry template.
 fs.writeFileSync(path.join(tmp,'src','unlisted.js'),'// test only');
 const omitted=spawnSync(process.execPath,['scripts/build.cjs','--check'],{cwd:tmp,encoding:'utf8'});
 assert.notEqual(omitted.status,0);
 assert.match(omitted.stderr,/Unreferenced source modules/);
 console.log('Clean build, reproducible output, stale-artifact detection, and omitted-module detection passed.');
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
