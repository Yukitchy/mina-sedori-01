// 第2弾: 5案の下メニューを実ブラウザで押して確かめ、撮る。node tools/check2.js（:8818 で配信中に）
const {chromium}=require(process.env.HOME+'/.dev-browser/node_modules/playwright-core');
const U=process.env.U||'http://localhost:8818/v2/';
const T={research:'調査',stock:'在庫',add:'追加',sell:'販売',set:'設定'};
(async()=>{const b=await chromium.launch({channel:'chrome'});let bad=0;
const ok=(c,m)=>{if(!c||process.env.V)console.log((c?'✅':'❌')+' '+m);if(!c)bad++};
const clk=async(p,s)=>{await p.$eval(s,e=>e.scrollIntoView({block:'center'}));await p.click(s)};
const geo=p=>p.evaluate(()=>({ov:document.documentElement.scrollWidth>innerWidth+1,
 small:[...document.querySelectorAll('body *')].filter(e=>e.offsetParent!==null&&[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.trim().slice(0,12)),
 navOut:(r=>r.bottom>innerHeight+1||r.left<-1||r.right>innerWidth+1)(document.querySelector('#nav').getBoundingClientRect())}));
for(const n of [1,2,3,4,5])for(const [w,h,tag] of [[390,844,'sp'],[1440,900,'pc']]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(U+n+'/');await p.waitForTimeout(700);
 ok((await p.textContent('#top h1'))==='在庫',`案${n}${tag} 最初は在庫`);
 ok((await p.textContent('#detail')).includes('¥3,260'),`案${n}${tag} 1号 eBay利益¥3,260`);
 ok((await p.textContent('#detail')).includes('¥2,180'),`案${n}${tag} 1号 メルカリ利益¥2,180`);
 for(const k of Object.keys(T)){await p.click(`#nav [data-tab=${k}]`);await p.waitForTimeout(300);
  ok((await p.textContent('#top h1'))===T[k],`案${n}${tag} ${T[k]}に切替`);
  ok(await p.getAttribute(`#nav [data-tab=${k}]`,'aria-current')==='page',`案${n}${tag} ${T[k]}が現在地`);
  const g=await geo(p);ok(!g.ov,`案${n}${tag} ${T[k]} 横はみ出しなし`);ok(!g.small.length,`案${n}${tag} ${T[k]} 12px未満なし ${g.small}`);ok(!g.navOut,`案${n}${tag} メニュー画面内`);
  if(tag==='sp')await p.screenshot({path:`v2/shots/${n}-${k}.png`});}
 await p.click('#nav [data-tab=research]');await clk(p,'[data-go=add]');await p.waitForTimeout(200);
 ok(await p.inputValue('[name=cost]')==='9,900',`案${n}${tag} 調査→追加で値が入る`);
 await clk(p,'#go');await p.waitForTimeout(300);
 ok((await p.textContent('#top h1'))==='在庫'&&(await p.textContent('.flash')).includes('在庫に入れました'),`案${n}${tag} 追加→在庫へ戻る`);
 ok((await p.textContent('#nav [data-tab=stock] .bd'))==='4',`案${n}${tag} 在庫バッジ3→4`);
 await clk(p,'[data-mv]');await p.waitForTimeout(200);ok((await p.textContent('#top h1'))==='販売',`案${n}${tag} 出品した→販売へ`);
 await p.click('#nav [data-tab=add]');await clk(p,'#go');ok((await p.textContent('#err')).includes('商品名'),`案${n}${tag} 空送信で注意`);
 if(tag==='pc'){await p.goto(U+n+'/#stock');await p.waitForTimeout(500);await p.screenshot({path:`v2/shots/${n}-pc.png`})}
 ok(!errs.length,`案${n}${tag} JSエラーなし ${errs}`);await p.close()}
require('child_process').execSync('cd v2/shots && for f in *.png; do sips -s format jpeg -s formatOptions 82 "$f" --out "${f%.png}.jpg" >/dev/null; done && rm -f *.png');
await b.close();console.log(bad?`❌ ${bad}件`:'✅ 全項目OK');process.exit(bad?1:0)})();
