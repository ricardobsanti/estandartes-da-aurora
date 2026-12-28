/* Junta as medidas que vigia.py, regente.py, … imprimem num só arquivo: node atlas-chefes.cjs saida.js nome=medidas.txt … */
const fs=require('fs');const [,,out,...list]=process.argv;
const all=Object.fromEntries(list.map(s=>{const [k,f]=s.split('='),l=fs.readFileSync(f,'utf8').split('\n').find(l=>l.startsWith('{'));return[k.replace('monstro-',''),{src:'assets/'+k+'.png',...JSON.parse(l.replace(/'/g,'"').replace(/\(/g,'[').replace(/\)/g,']'))}];}));
fs.writeFileSync(out,'/* Medidas das folhas dos chefes e dos monstros comuns. Gerado por tools/battle-frames/atlas-chefes.cjs. */\n(function(root){root.AuroraBossAtlas={\n'+Object.entries(all).map(([k,v])=>'  '+k+':'+JSON.stringify(v)).join(',\n')+'\n};})(typeof window===\'undefined\'?globalThis:window);\n');
