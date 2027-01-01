// Assemble the canonical source files into a standalone GitHub Pages website.
// A build must not depend on a previously generated index.html.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.resolve(__dirname,'..'), src = name => path.join(root, 'src', name);
const read = name => fs.readFileSync(src(name), 'utf8');
const bytes = name => fs.readFileSync(src(name));
const escapeHtml = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const {name, year, coffeeUrl} = JSON.parse(read('footer.json'));
if (coffeeUrl && new URL(coffeeUrl).protocol !== 'https:') throw Error('Use an HTTPS support link');
const support = coffeeUrl ? '<a href="'+escapeHtml(coffeeUrl)+'" target="_blank" rel="noopener noreferrer">Buy me a coffee <span aria-hidden="true" class="arrow">↗</span></a>' : '';
const footer = '<footer id="credit"><span>© '+escapeHtml(year)+' '+escapeHtml(name)+'</span><a href="/lessons/">Lessons</a><a href="mailto:support@triadloop.com">support@triadloop.com</a>'+support+'<button id="analyticsSettings" type="button" hidden>Privacy &amp; analytics</button></footer>';
const icon = read('triadloop.svg').trim();
const mark = '<img alt="TriadLoop" width="720" height="165" src="data:image/png;base64,'+bytes('wordmark.png').toString('base64')+'">';
const favicon = '<link rel="icon" href="./favicon.ico?v=1020" sizes="16x16 32x32 48x48 64x64">\n<link rel="icon" type="image/svg+xml" sizes="any" href="./favicon.svg?v=1020">\n<link rel="icon" type="image/png" sizes="64x64" href="./favicon.png?v=1020">';
const portableIcons = '<link rel="icon" type="image/png" sizes="64x64" href="data:image/png;base64,'+bytes('favicon.png').toString('base64')+'">\n<link rel="icon" sizes="any" type="image/svg+xml" href="data:image/svg+xml;base64,'+Buffer.from(icon).toString('base64')+'">';
const seen = new Set();
let html = read('template.html').replace(/<!-- SOURCE:([\w.-]+) -->/g, (_,name) => {
 if (seen.has(name)) throw Error('Duplicate source: '+name);
 seen.add(name);
 return read(name);
});
for (const [token,value] of Object.entries({'<!-- WORDMARK -->':mark,'<!-- FAVICONS -->':favicon,'<!-- FOOTER -->':footer,'<!-- OPERATOR -->':escapeHtml(name),'/* PORTABLE_ICONS */':JSON.stringify(portableIcons)})){
 if (html.split(token).length!==2) throw Error('Missing or duplicate build token: '+token);
 html = html.replace(token,()=>value);
}
const unused = fs.readdirSync(src('.')).filter(file=>/\.(js|css)$/.test(file)&&file!=='sw.js'&&!seen.has(file));
if(unused.length) throw Error('Unreferenced source modules: '+unused.join(', '));
const revision = crypto.createHash('sha256').update(html).digest('hex').slice(0,16);
const output = {'index.html':Buffer.from(html),'sw.js':Buffer.from(read('sw.js').replace('BUILD_ID',revision)),'favicon.png':bytes('favicon.png'),'favicon.ico':bytes('favicon.ico'),'favicon.svg':Buffer.from(icon)};
// Only scan public content sections. Hash routes and exercise parameters share the homepage.
const siteOrigin = 'https://www.triadloop.com';
const urls = ['/'];
function collectPages(dir) {
 const folder = path.join(root, dir);
 if (!fs.existsSync(folder)) return;
 if (fs.existsSync(path.join(folder,'index.html'))) urls.push('/'+dir+'/');
 for (const entry of fs.readdirSync(folder, {withFileTypes:true})) {
  if (!/^[a-z0-9-]+$/.test(entry.name) || !entry.isDirectory()) continue;
  collectPages(dir+'/'+entry.name);
 }
}
for (const section of ['bass','guitar','blog','learn','lessons']) collectPages(section);
output['sitemap.xml'] = Buffer.from([
 '<?xml version="1.0" encoding="UTF-8"?>',
 '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
 ...urls.sort().map(url=>'  <url><loc>'+siteOrigin+url+'</loc></url>'),
 '</urlset>', ''
].join('\n'));
for(const [file,content] of Object.entries(output)){
 const dest=path.join(root,file);
 if(process.argv.includes('--check')){
   if(!fs.existsSync(dest)||!fs.readFileSync(dest).equals(content)) throw Error(file+' is out of date. Run npm run build and commit the generated files.');
 }else fs.writeFileSync(dest,content);
}
console.log(process.argv.includes('--check')?'Build outputs match sources.':'Built TriadLoop '+revision);
