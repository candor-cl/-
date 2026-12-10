const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{
  const b=await chromium.launch();
  for (const [mode,out] of [['a','A_v2_대학정보없음_단면'],['b','B_v2_대학정보포함_양면']]) {
    fs.writeFileSync(`_v2_${mode}.html`, fs.readFileSync('v2.html','utf8').replace('__MODE__',mode));
    const p=await b.newPage(); await p.goto('file://'+process.cwd()+`/_v2_${mode}.html`);
    await p.evaluate(()=>document.fonts.ready);
    const info=await p.evaluate(()=>[...document.querySelectorAll('.page')].filter(e=>e.offsetParent!==null).map(pg=>{
      const kids=[...pg.children]; const last=kids[kids.length-1].getBoundingClientRect().bottom - pg.getBoundingClientRect().top;
      const foot=pg.querySelector('.foot').getBoundingClientRect();
      return {scrollH:pg.scrollHeight, clientH:pg.clientHeight, fnBottomPx:Math.round(last), footTop:Math.round(foot.top-pg.getBoundingClientRect().top)};
    }));
    console.log(mode, JSON.stringify(info));
    await p.pdf({path:`${out}.pdf`,format:'A4',printBackground:true,preferCSSPageSize:true}); await p.close();
  }
  await b.close();
})();
