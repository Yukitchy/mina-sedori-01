/* タブが変わった時だけ #scr に .go を付け直す（案1 バネ・tab-anim/anim.js と同一）。向き(--d)と押したボタンの位置(--x)も渡す */
(()=>{const T=['research','stock','add','sell','set'],b=document.body,sc=document.getElementById('scr');let prev=b.dataset.tab,tm;
document.addEventListener('pointerdown',e=>{const n=e.target.closest('#nav [data-tab]');if(n){const r=n.getBoundingClientRect();b.style.setProperty('--x',(r.left+r.width/2)+'px')}},true);
new MutationObserver(()=>{const t=b.dataset.tab;if(t===prev)return;b.style.setProperty('--d',T.indexOf(t)>T.indexOf(prev)?1:-1);prev=t;
sc.classList.remove('go');b.classList.remove('sw');void sc.offsetWidth;sc.classList.add('go');b.classList.add('sw');clearTimeout(tm);tm=setTimeout(()=>{sc.classList.remove('go');b.classList.remove('sw')},700)}).observe(b,{attributes:true,attributeFilter:['data-tab']});})();
