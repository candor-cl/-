const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
 for(const n of process.argv.slice(2)){
  const p=await b.newPage(); await p.goto('file://'+process.cwd()+`/${n}.html`); await p.evaluate(()=>document.fonts.ready);
  const r=await p.evaluate(()=>{const pg=document.querySelector('.page');return {scrollH:pg.scrollHeight,clientH:pg.clientHeight}});
  console.log(n,JSON.stringify(r));
  await p.pdf({path:`${n}.pdf`,format:'A4',printBackground:true,preferCSSPageSize:true}); await p.close();}
 await b.close();})();
