// 本実装の通し確認。U=公開URL node tools/check-app.js（既定はローカル :8765）
const {chromium,webkit}=require(process.env.HOME+'/.dev-browser/node_modules/playwright-core');
const U=process.env.U||'http://localhost:8765/app/';
const T={research:'調査',stock:'在庫',add:'追加',sell:'販売',set:'設定'};
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64');
(async()=>{let bad=0;const ok=(c,m)=>{console.log((c?'✅':'❌')+' '+m);if(!c)bad++};
for(const [eng,name] of [[chromium,'chrome'],[webkit,'webkit']]){let b;try{b=await eng.launch(eng===chromium?{channel:'chrome'}:{})}catch(e){console.log('⏭️ '+name+' 起動不可 '+e.message.split('\n')[0]);continue}
for(const [w,h,tag] of [[390,844,'sp'],[1440,900,'pc']]){const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2});const p=await ctx.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));const L=`${name}-${tag}`;
 const clk=async s=>{await p.$eval(s,e=>e.scrollIntoView({block:'center'}));await p.click(s);await p.waitForTimeout(250)};
 const txt=s=>p.textContent(s);
 await p.goto(U);await p.waitForTimeout(800);
 ok(await txt('#top h1')==='在庫',`${L} 最初は在庫`);
 const d=await txt('#detail');
 for(const v of ['ポケットモンスター 緑','DMG-APBJ-JPN','トレファク','¥9,900','¥18,000','−¥2,340','−¥2,500','¥3,260','¥14,000','−¥1,400','−¥520','¥2,180','★おすすめ'])ok(d.includes(v),`${L} 1号の詳細に ${v}`);
 ok((await txt('#top p b'))==='¥3,260',`${L} 見込み利益 ¥3,260`);
 for(const k of Object.keys(T)){await p.click(`#nav [data-tab=${k}]`);await p.waitForTimeout(300);
  ok(await txt('#top h1')===T[k]&&await p.getAttribute(`#nav [data-tab=${k}]`,'aria-current')==='page',`${L} ${T[k]}に切替・現在地`);
  const bg=await p.$eval('#top',e=>getComputedStyle(e).backgroundColor);ok(bg!=='rgba(0, 0, 0, 0)',`${L} ${T[k]} 色 ${bg}`);
  const g=await p.evaluate(()=>({ov:document.documentElement.scrollWidth>innerWidth+1,small:[...document.querySelectorAll('body *')].filter(e=>e.offsetParent!==null&&[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.trim().slice(0,12))}));
  ok(!g.ov&&!g.small.length,`${L} ${T[k]} はみ出し・12px未満なし ${g.small}`);
  if(name==='chrome'&&!process.env.NOSHOT)await p.screenshot({path:`app/shots/${tag}-${k}.png`})}
 // 下書き
 await p.click('#nav [data-tab=stock]');await p.waitForTimeout(300);await clk('details.dft summary');
 ok((await txt('details.dft pre')).startsWith('Pokemon Green Game Boy DMG-APBJ-JPN CIB Japan'),`${L} eBay英語タイトル`);
 // 追加（写真つき）→調査へ
 await p.click('#nav [data-tab=add]');await p.waitForTimeout(300);
 await p.setInputFiles('[name=ph]',{name:'a.png',mimeType:'image/png',buffer:PNG});await p.waitForTimeout(400);
 await p.fill('[name=name]','ロックマン2');await p.fill('[name=cost]','１１００');await p.check('[name=acc][value=ソフトのみ]');await clk('#go');
 ok(await txt('#top h1')==='調査'&&(await txt('.flash')).includes('在庫に入れました'),`${L} 追加→調査へ`);
 await p.fill('[name=e_med]','30');await p.fill('[name=m_med]','2400');await clk('[data-mkt] .btn');
 ok((await txt('#scr')).includes('相場を保存しました'),`${L} 相場保存`);
 await p.reload();await p.waitForTimeout(700);await p.click('#nav [data-tab=stock]');await p.waitForTimeout(300);
 ok((await txt('#scr')).includes('ロックマン2')&&await p.$('.r .ph img'),`${L} 再読込後も残る・写真あり`);
 // 出品→売却
 await clk('[data-open]');await clk('#detail [data-mv=出品中]');ok(await txt('#top h1')==='販売',`${L} 出品した→販売`);
 await clk('[data-sold] .btn:not(.ghost)');ok((await txt('#scr')).includes('確定した利益'),`${L} 売れた→売却済`);
 // 戻す
 await p.click('#nav [data-tab=set]');p.once('dialog',x=>x.accept());await clk('[data-reset]');
 ok((await txt('#scr')).includes('最初の状態に戻しました'),`${L} 初期化`);
 if(tag==='pc'&&name==='chrome'&&!process.env.NOSHOT){await p.click('#nav [data-tab=stock]');await p.waitForTimeout(400);await p.screenshot({path:'app/shots/pc-stock.png'})}
 ok(!errs.length,`${L} JSエラーなし ${errs}`);await ctx.close()}
await b.close()}
console.log(bad?`❌ ${bad}件NG`:'全部OK');process.exit(bad?1:0)})();
