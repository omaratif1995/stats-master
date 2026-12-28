// Offline export, no third-party dependencies. Supports local named imports
// and direct named declarations, the only module syntax used here.
import { readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { Script } from 'node:vm';
const read = file=>readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const units = new Map();
function bundle(path) {
  if(units.has(path)) return units.get(path).name;
  const exports = [];
  const src = read(path)
    .replace(/^import \{([^}]+)\} from '([^']+)';$/gm,(_,names,relative)=>{
      const dep=bundle(posix.join(posix.dirname(path),relative));
      return `const {${names}} = ${dep};`;
    })
    .replace(/^export (function|const) (\w+)/gm,(_,kind,name)=>{
      exports.push(name);
      return `${kind} ${name}`;
    });
  const name='unit'+units.size;
  units.set(path,{name, code:`// ${path}\nconst ${name}=(()=>{\n${src}\nreturn {${exports.join(',')}};\n})();`});
  return name;
}
bundle('js/app.js');
const code=`(()=>{\n"use strict";\n${Array.from(units.values(),u=>u.code).join('\n')}\n})();`;
new Script(code);
const icon='data:image/svg+xml;base64,'+readFileSync('assets/icon.svg').toString('base64');
const html=read('index.html').replace('<html ','<html data-standalone ')
  .replace(/  <link rel="manifest".*\n/,'')
  .replaceAll('./assets/icon.svg',icon)
  .replace(/<link rel="stylesheet".*?\/>/,()=>`<style>${read('css/styles.css')}</style>`)
  .replace(/<script type="module".*?<\/script>/,()=>`<script>\n${code.replace(/<\/script/gi,'<\\/script')}\n</script>`);
if(/(?:src|href)="(?:\.\/|https?:)/.test(html)) throw new Error('Unbundled dependency');
for(const path of units.keys()) if(!read('sw.js').includes('./'+path)) throw new Error('Missing from cache: '+path);
if(process.argv.includes('--check')) {
  if(read('StatReady-standalone.html')!==html) throw new Error('Stale standalone file. Run node build.mjs.');
} else writeFileSync('StatReady-standalone.html',html);
console.log(`${units.size} modules, ${Buffer.byteLength(html)} bytes. Standalone ready.`);
