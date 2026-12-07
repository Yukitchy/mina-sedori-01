// 5案を実ブラウザで押して確かめ、PC/スマホ/詳細を撮る。node tools/check.js（:8818 で配信中に）
const {chromium}=require(process.env.HOME+'/.dev-browser/node_modules/playwright-core');
const U=process.env.U||'http://localhost:8818/';
(async()=>{const b=await chromium.launch({channel:'chrome'});let bad=0;
const ok=(c,m)=>{if(!c||process.env.V)console.log((c?'✅':'❌')+' '+m);if(!c)bad++};
const geo=p=>p.evaluate(()=>({ov:document.documentElement.scrollWidth>innerWidth+1,
  small:[...document.querySelectorAll('body *')].filter(e=>e.offsetParent!==null&&!e.closest('dialog:not([open])')&&[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.trim().slice(0,12))}));
for(const n of [1,2,3,4,5]){
 for(const [w,h,tag] of [[1440,900,'pc'],[390,844,'sp']]){
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(U+n+'/');await p.waitForTimeout(800);
  const cnt=()=>p.locator('[data-id]').count();
  ok(await cnt()===7,`案${n}${tag} 7件表示`);
  if(n!==4){await p.click('#flt [data-f=sold]');ok(await cnt()===2,`案${n}${tag} 売却済で2件`);await p.click('#flt [data-f=all]')}
  let g=await geo(p);ok(!g.ov,`案${n}${tag} 横はみ出しなし`);ok(!g.small.length,`案${n}${tag} 12px未満なし ${g.small}`);
  await p.screenshot({path:`shots/${n}-${tag}.png`});
  await p.click('[data-id="1"]');await p.waitForTimeout(300);
  ok((await p.textContent('#dt')).includes('DMG-APBJ-JPN'),`案${n}${tag} 1号の詳細が開く`);
  ok((await p.textContent('#dt')).includes('+¥3,760'),`案${n}${tag} eBay利益+¥3,760`);
  await p.click('#dt [data-dr=mer]');ok(await p.isVisible('[data-drb=mer]'),`案${n}${tag} メルカリ下書きに切替`);
  g=await geo(p);ok(!g.ov,`案${n}${tag} 詳細 横はみ出しなし`);ok(!g.small.length,`案${n}${tag} 詳細 12px未満なし ${g.small}`);
  await p.goto(U+n+'/?d=1');await p.waitForTimeout(500);await p.screenshot({path:`shots/${n}-${tag}-d.png`,fullPage:tag==='sp'&&n!==1&&n!==4});
  await p.click('#dt [data-set=listed]');ok((await p.textContent('#dt')).includes('出品中'),`案${n}${tag} ステータス変更`);
  await p.locator('[data-close]').last().click();await p.waitForTimeout(200);
  ok(!(await p.evaluate(()=>document.body.classList.contains('open'))),`案${n}${tag} 詳細を閉じる`);
  await p.click('#cam');ok(await p.evaluate(()=>document.querySelector('#add').open),`案${n}${tag} 撮って登録が開く`);
  await p.click('#go');ok((await p.textContent('#err')).includes('商品名'),`案${n}${tag} 空送信で注意`);
  await p.fill('[name=name]','テスト');await p.fill('[name=cost]','１２００');ok(await p.inputValue('[name=cost]')==='1,200',`案${n}${tag} 全角→1,200`);
  await p.click('#go');await p.waitForTimeout(300);ok(await cnt()===8,`案${n}${tag} 登録で8件`);
  ok(!errs.length,`案${n}${tag} JSエラーなし ${errs}`);
  if(tag==='sp'){await p.goto(U+n+'/?add');await p.waitForTimeout(400);await p.screenshot({path:`shots/${n}-add.png`})}
  await p.close()}}
require('child_process').execSync('cd shots && for f in *.png; do sips -s format jpeg -s formatOptions 82 "$f" --out "${f%.png}.jpg" >/dev/null; done && rm -f *.png');
await b.close();console.log(bad?`❌ ${bad}件`:'✅ 全項目OK');process.exit(bad?1:0)})();
