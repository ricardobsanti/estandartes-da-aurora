// Confere a sintaxe de todo o JavaScript do projeto. Um arquivo novo entra sozinho: não há lista para manter.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFile}=require('node:child_process');
const raiz=path.resolve(__dirname,'..'),anda=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>{const p=path.join(d,e.name);return e.isDirectory()?e.name==='node_modules'?[]:anda(p):/\.[cm]?js$/.test(e.name)?[p]:[];});
const fila=['dist','tools','tests'].flatMap(d=>anda(path.join(raiz,d))),total=fila.length;let erros=0;
const proximo=()=>new Promise(ok=>{const f=fila.pop();if(!f)return ok(false);execFile(process.execPath,['--check',f],(e,_,err)=>{if(e){erros++;console.error(path.relative(raiz,f)+'\n'+err);}ok(true);});});
Promise.all(Array.from({length:Math.min(6,os.cpus().length)},async()=>{while(await proximo());})).then(()=>{console.log(`${total} arquivos conferidos, ${erros} com erro`);process.exitCode=erros?1:0;});
