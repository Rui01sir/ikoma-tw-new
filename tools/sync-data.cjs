/* Refresh the file:// snapshot after editing detail JSON or the support catalog. No dependencies. */
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),data=path.join(root,'data'),values={};
const newsDir=path.join(data,'news');
if(fs.existsSync(newsDir)){
  const ids=fs.readdirSync(newsDir,{withFileTypes:true})
    .filter(e=>e.isFile()&&e.name.endsWith('.json')&&e.name!=='index.json')
    .map(e=>path.basename(e.name,'.json')).sort();
  fs.writeFileSync(path.join(newsDir,'index.json'),JSON.stringify({items:ids},null,2)+'\n','utf8');
}
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())walk(file);else if(entry.name.endsWith('.json'))values[path.relative(data,file).split(path.sep).join('/')]=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));}}
walk(data);
const out='/* Generated file:// preview snapshot. Edit detail JSON / support catalog, then run tools/sync-data.cjs. */\nif(location.protocol === "file:"){\n  window.IKOMA_LOCAL_DATA = '+JSON.stringify(values)+';\n}\n';
fs.writeFileSync(path.join(data,'local-data.js'),out,'utf8');
console.log('Updated local preview snapshot: '+Object.keys(values).length+' JSON files');
