/* トップ管理画面＝858ボード案2「グラフ」（home/home.js の集計＋home/2 の描画をそのまま移植）。app.js の V.home から DB を渡して呼ぶ */
(()=>{
const yen=n=>(n<0?'−':'')+'¥'+Math.abs(Math.round(n)).toLocaleString('ja-JP');
const md=s=>s?`${+s.slice(5,7)}/${+s.slice(8,10)}`:'';
const LBL={ebay:'eBay',merc:'メルカリ'};
const addDays=(s,n)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
function agg(D){const c=D.cfg;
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
const TC={research:'#2F5BC8',stock:'#0E7C66',add:'#17181A',sell:'#C2531B',set:'#5A5E66'};
const MON=t=>{const r=[];let y=+t.slice(0,4),m=+t.slice(5,7);for(let i=0;i<6;i++){r.unshift([y,m]);if(--m<1){m=12;y--}}return r};
const HOME=a=>{const G=a.gross||1,seg=[['仕入れ',a.costM,'#9B978F'],['手数料',a.fee,'#C9C4BB'],['送料',a.ship,'#DDD8CF'],['利益',a.exp,'var(--ac)']];
const mx=Math.max(a.ch.ebay,a.ch.merc,1),ms=MON(a.today),mv=ms.map(([y,m])=>a.mon[`${y}-${String(m).padStart(2,'0')}`]||0),mm=Math.max(...mv,1);
return `<div class="st"><button data-go="stock"><b>${a.stock.length}</b><span>在庫</span></button><button data-go="sell"><b>${a.listed.length}</b><span>出品中</span></button><button data-go="sell"><b>${a.sold.length}</b><span>販売済</span></button></div>
<h3>見込み利益の内訳<button class="to" data-go="stock" style="--c:${TC.stock};width:auto">在庫</button></h3>
<div class="cd"><div class="big">${yen(a.exp)}</div><p>見込み売上 ${yen(a.gross)} のうち、手元に残る分</p>
<div class="bar" role="img" aria-label="見込み売上の内訳">${seg.map(s=>`<i style="flex:${Math.max(s[1],0)/G};background:${s[2]}"></i>`).join('')}</div>
<div class="lg">${seg.map(s=>`<i style="background:${s[2]}"></i><span${s[0]=='利益'?' class="t"':''}>${s[0]}</span><b>${yen(s[0]=='利益'?s[1]:-s[1])}</b>`).join('')}</div></div>
<h3>売り先で比べる<button class="to" data-go="research" style="--c:${TC.research};width:auto">調査</button></h3>
<div class="cd"><div class="hb">${[['eBay',a.ch.ebay],['メルカリ',a.ch.merc]].map(([l,v])=>`<span>${l}</span><div><i style="width:${Math.max(v,0)/mx*100}%;background:${v===Math.max(a.ch.ebay,a.ch.merc)?'var(--ac)':'#9B978F'}"></i><b>${yen(v)}</b></div>`).join('')}</div>
<p class="sample" style="margin:10px 0 0">1ドル＝¥${a.cfg.rate}・手数料 eBay ${a.cfg.fee.ebay}%／メルカリ ${a.cfg.fee.merc}%　<button data-go="set" style="width:auto;font-weight:700;color:${TC.set}">設定 →</button></p></div>
<h3>月ごとの実利益<button class="to" data-go="sell" style="--c:${TC.sell};width:auto">販売</button></h3>
<div class="cd" style="--tc2:${TC.sell}"><div class="mo">${mv.map(v=>`<div><i style="height:${Math.max(v,0)/mm*100}%"></i></div>`).join('')}${a.sold.length?'':'<p>まだ売れていません</p>'}</div>
<div class="ml">${ms.map(([y,m])=>`<span>${m}月</span>`).join('')}</div>
<div class="lg"><i style="background:${TC.sell}"></i><span>売上 ${a.sold.length}件</span><b>${yen(a.sales)}</b><i></i><span class="t">実利益</span><b style="color:${TC.sell}">${yen(a.real)}</b></div></div>`}
window.UHOME=D=>HOME(agg(D))})();
