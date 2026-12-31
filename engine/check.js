// 自动检查：出界、压字幕、文字互相重叠、字太小、空画面、长时间不动
window.runCheck=()=>{const R=new Map,add=(level,key,msg,t)=>{const k=level+key;if(!R.has(k))R.set(k,{level,msg,a:t,b:t});else R.get(k).b=t};
 const B=FRAME.bounds,q=e=>'「'+(e.innerText||e.textContent).trim().replace(/\s+/g,' ').slice(0,18)+'」';
 const vis=e=>{let o=1;for(let n=e;n&&n.id!='root';n=n.parentElement){const s=getComputedStyle(n);if(s.visibility=='hidden')return 0;o*=+s.opacity}return o};
 const inkRect=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()};
 const RB=$('root').getBoundingClientRect(),onStage=e=>{const r=e.getBoundingClientRect();return RB.height>9&&r.right>B.l&&r.left<B.r&&r.bottom>B.t&&r.top<B.b};
 let blank=null;const total=D.total;
 for(let t=.6;t<total-.2;t+=.4){seek(t);const E=[...document.querySelectorAll('#root .sc>.o')].filter(e=>vis(e)>.6&&e.offsetWidth&&onStage(e));
  if(!E.length){if(blank===null)blank=t;if(t-blank>1.1)add('error','blank'+blank.toFixed(1),'画面是空的',t)}else blank=null;
  const X=E.filter(e=>!e.isSvg&&(e.innerText||'').trim()).map(e=>({e,r:inkRect(e)}));
  const zoom=cams.some(c=>t>c[0]&&t<c[1])||D.scenes.some((s,i)=>i&&Math.abs(t-at(s.id+'1')+.3)<.6); // 推近和转场时，出画是有意的
  for(const e of zoom?[]:E){const boxy=!e.isSvg;const r=boxy?e.getBoundingClientRect():null;if(!r)continue;const n=(e.innerText||'').trim()?q(e):e.src?(e.src==SIG?.src?'签名 ':'图片 ')+decodeURIComponent(e.src.split('/').pop()):'图形';
   if(r.left<B.l||r.right>B.r||r.top<B.t||r.bottom>B.b)add('error','out'+n,n+' 超出画面',t);
   else if(CAPS&&r.bottom>S.capY-4)add('error','cap'+n,n+' 压到字幕',t)}
  // 只比较动画已停稳的文字，避免把转场交错当成重叠
  X.filter(a=>!gsap.getTweensOf(a.e).some(w=>w.isActive())).forEach((a,i,Z)=>{const fs=parseFloat(getComputedStyle(a.e).fontSize);if(fs<22)add('warn','small'+q(a.e),`${q(a.e)} 字号只有 ${fs}px，手机上看不清`,t);
   for(const b of Z.slice(i+1)){const w=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),h=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);if(w>3&&h>3&&w*h>.08*Math.min(a.r.width*a.r.height,b.r.width*b.r.height))add('error','ov'+q(a.e)+q(b.e),`${q(a.e)} 和 ${q(b.e)} 重叠`,t)}})}
 document.querySelectorAll('#root .sc>.o').forEach(e=>{if(e.idle)add('warn','idle'+e.parentElement.id+q(e),`场景 ${e.parentElement.id.slice(3)} 的 ${q(e)} 没有入场动效，会从场景开头一直显示`,0)});
 const T=[...new Set([0,...cams.map(c=>c[0]),...timesUsed,...D.scenes.map(s=>at(s.id+'1')-.3),D.body-1.5])].sort((a,b)=>a-b);T.forEach((t,i)=>{if(i&&t-T[i-1]>4.5)add('warn','dead'+i,`${T[i-1].toFixed(1)}–${t.toFixed(1)}s 画面 ${(t-T[i-1]).toFixed(1)} 秒没有变化`,0)});
 seek(0);return[...R.values()].sort((a,b)=>(a.level>b.level)-(a.level<b.level)||a.a-b.a).map(r=>({level:r.level,msg:(r.a?`${r.a.toFixed(1)}${r.b>r.a?'–'+r.b.toFixed(1):''}s  `:'')+r.msg}))};
