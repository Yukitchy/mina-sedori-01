/* トップ管理画面5案の共通部品。本番app.jsは無改造。起動時とヘッダー左上のロゴを押した時に #scr をトップに差し替える。見た目は各案の window.HOME */
(()=>{
const SEED={cfg:{rate:150,fee:{ebay:13,merc:10},ship:{ebay:2500,merc:520}},items:[{id:1,name:'ポケットモンスター 緑',hw:'ゲームボーイ',photos:['img/green-1.jpg'],cost:9900,shop:'トレファク',date:'2026-12-07',status:'在庫',ebay:{med:120},merc:{med:14000},mdate:'2026-12-07'}]};
const load=()=>{let d;try{d=JSON.parse(localStorage.getItem('uridoki-v1'))}catch(e){}return d&&Array.isArray(d.items)?d:SEED};
const yen=n=>(n<0?'−':'')+'¥'+Math.abs(Math.round(n)).toLocaleString('ja-JP');
const md=s=>s?`${+s.slice(5,7)}/${+s.slice(8,10)}`:'';
const LBL={ebay:'eBay',merc:'メルカリ'};
const addDays=(s,n)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
function agg(){const D=load(),c=D.cfg;
 const A={stock:[],listed:[],sold:[],cost:0,listedCost:0,exp:0,sales:0,real:0,gross:0,fee:0,ship:0,costM:0,ch:{ebay:0,merc:0},ev:[],todo:[],items:[],mon:{},cfg:c,today:today()};
 D.items.forEach((it,i)=>{let p=null;
  if(it.ebay&&it.merc){p={};for(const ch of ['ebay','merc']){const g=ch==='ebay'?it.ebay.med*c.rate:it.merc.med,f=Math.round(g*c.fee[ch]/100);p[ch]={ch,label:LBL[ch],gross:g,fee:f,ship:c.ship[ch],profit:g-f-c.ship[ch]-it.cost}}p.best=p.ebay.profit>=p.merc.profit?p.ebay:p.merc}
  const x={id:it.id,name:it.name,hw:it.hw||'',shop:it.shop,cost:it.cost,status:it.status,date:it.date,ph:it.photos?.[0]||it.photo||'',col:it.col||'#8A9099',p};A.items.push(x);
  A.ev.push({d:it.date,o:i*3,k:'add',t:'在庫に追加',n:it.name,v:yen(it.cost),go:'stock'});
  if(it.mdate)A.ev.push({d:it.mdate,o:i*3+1,k:'mkt',t:'相場を調べた',n:it.name,v:p?`${p.best.label}で ${yen(p.best.profit)}`:'',go:'research'});
  if(it.status==='売却済'&&it.sold){const s=it.sold,pr=s.price-Math.round(s.price*c.fee[s.ch]/100)-s.ship-it.cost;x.real=pr;A.sold.push(x);A.sales+=s.price;A.real+=pr;
   const m=(s.date||'').slice(0,7);A.mon[m]=(A.mon[m]||0)+pr;A.ev.push({d:s.date,o:i*3+2,k:'sold',t:`${LBL[s.ch]}で売れた`,n:it.name,v:yen(pr),go:'sell'});return}
  if(it.status==='出品中'){A.listed.push(x);A.listedCost+=it.cost}else{A.stock.push(x);A.cost+=it.cost}
  if(!p){A.todo.push({t:'相場を調べる',n:it.name,v:'まだ調べていません',go:'research',k:'mkt'});return}
  A.exp+=p.best.profit;A.gross+=p.best.gross;A.fee+=p.best.fee;A.ship+=p.best.ship;A.costM+=it.cost;A.ch.ebay+=p.ebay.profit;A.ch.merc+=p.merc.profit;
  const due=addDays(it.mdate,7);
  if(it.status==='在庫')A.todo.push({t:`${p.best.label}に出品する`,n:it.name,v:`見込み ${yen(p.best.profit)}`,go:'stock',k:'add'});
  else A.todo.push({t:'売れたら記録する',n:it.name,v:`${p.best.label}で出品中`,go:'sell',k:'sold'});
  A.todo.push(due<=A.today?{t:'相場を調べ直す',n:it.name,v:`${md(it.mdate)}の相場は古くなりました`,go:'research',k:'mkt'}:{t:'相場の見直し',n:it.name,v:`${md(due)}に古くなります`,go:'research',k:'mkt',later:1})});
 A.ev.sort((a,b)=>(b.d||'').localeCompare(a.d||'')||b.o-a.o);
 return A}
window.U={yen,md,LBL,TC:{research:'#2F5BC8',stock:'#0E7C66',add:'#17181A',sell:'#C2531B',set:'#5A5E66'}};
const b=document.body,$=s=>document.querySelector(s);
function home(){b.dataset.tab='home';$('#top h1').textContent='全体';
 $('#scr').innerHTML=`<div class="wrap"><div class="home">${window.HOME(agg())}</div></div>`;
 document.querySelectorAll('#nav [aria-current]').forEach(x=>x.removeAttribute('aria-current'));
 history.replaceState(null,'','#home');scrollTo(0,0)}
document.addEventListener('click',e=>{if(e.target.closest('#top .brand'))home()});
addEventListener("DOMContentLoaded",home)})();
