// 自动检查：出界、压字幕、文字互相重叠、字太小、空画面、长时间不动
window.runCheck=()=>{const R=new Map,add=(level,key,msg,t)=>{const k=level+key;if(!R.has(k))R.set(k,{level,msg,a:t,b:t});else R.get(k).b=t};
 const B=FRAME.bounds,q=e=>'「'+(e.innerText||e.textContent).trim().replace(/\s+/g,' ').slice(0,18)+'」';
 const vis=e=>{let o=1;for(let n=e;n&&n.id!='root';n=n.parentElement){const s=getComputedStyle(n);if(s.visibility=='hidden')return 0;o*=+s.opacity}return o};
 const inkRect=e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect(),k=e.offsetHeight?e.getBoundingClientRect().height/e.offsetHeight:1,c=Math.min(parseFloat(getComputedStyle(e).fontSize)*k*.2,b.height*.2);return new DOMRect(b.x,b.y+c,b.width,b.height-2*c)}; // 去掉行高里的空白
 const RB=$('root').getBoundingClientRect(),onStage=e=>{const r=e.getBoundingClientRect();return RB.height>9&&r.right>B.l&&r.left<B.r&&r.bottom>B.t&&r.top<B.b};
 // 时间线是暂停着逐帧跳的，gsap 的 isActive() 恒为假，只能按起止时间自己算
 const moving=(e,t)=>gsap.getTweensOf(e).some(w=>w.duration()>.02&&t>=w.startTime()-.01&&t<=w.startTime()+w.totalDuration()+.01);
 let blank=null;const total=D.total,STEP=.4,seen=new Map,Wt=s=>[...s].reduce((n,c)=>n+(/\s/.test(c)?0:c.charCodeAt(0)<256?.5:1),0);
 for(let t=.6;t<total-.2;t+=STEP){seek(t);const E=[...document.querySelectorAll('#root .sc>.o')].filter(e=>vis(e)>.6&&e.offsetWidth&&onStage(e));
  if(!E.length){if(blank===null)blank=t;if(t-blank>1.1)add('error','blank'+blank.toFixed(1),'画面是空的',t)}else blank=null;
  const X=E.filter(e=>!e.isSvg&&(e.innerText||'').trim()).map(e=>({e,r:inkRect(e)}));for(const{e}of X){if(e._ghost)continue;const s=seen.get(e)||{n:0,a:t};s.n++;s.s=e.innerText;seen.set(e,s)}
  const zoom=cams.some(c=>t>c[0]&&t<c[1])||D.scenes.some((s,i)=>i&&Math.abs(t-at(s.id+'1')+.3)<.6); // 推近和转场时，出画是有意的
  for(const e of zoom?[]:E){const boxy=!e.isSvg;const r=boxy?e.getBoundingClientRect():null;if(!r)continue;const n=(e.innerText||'').trim()?q(e):e.src?(e.src==SIG?.src?'签名 ':'图片 ')+decodeURIComponent(e.src.split('/').pop()):'图形';
   if(r.left<B.l||r.right>B.r||r.top<B.t||r.bottom>B.b)add('error','out'+n,n+' 超出画面',t);
   else if(!moving(e,t)&&(D.zones||[]).some(z=>r.right>z.x+2&&r.left<z.x+z.w-2&&r.bottom>z.y+2&&r.top<z.y+z.h-2))add('error','zone'+n,n+' 会被平台按钮或文案挡住',t);
   else if(CAPS&&r.bottom>S.capY-4)add('error','cap'+n,n+' 压到字幕',t)}
  // 只比较动画已停稳的文字，避免把转场交错当成重叠
  X.filter(a=>!a.e._ghost&&!moving(a.e,t)).forEach((a,i,Z)=>{const fs=parseFloat(getComputedStyle(a.e).fontSize);if(fs<22)add('warn','small'+q(a.e),`${q(a.e)} 字号只有 ${fs}px，手机上看不清`,t);
   for(const b of Z.slice(i+1)){const w=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),h=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);if(a.e._swap&&b.e._swap)continue;if(w>3&&h>3&&w*h>.08*Math.min(a.r.width*a.r.height,b.r.width*b.r.height))add('error','ov'+q(a.e)+q(b.e),`${q(a.e)} 和 ${q(b.e)} 重叠`,t)}})}
 document.querySelectorAll('#root .sc>.o').forEach(e=>{if(e.idle)add('warn','idle'+e.parentElement.id+q(e),`场景 ${e.parentElement.id.slice(3)} 的 ${q(e)} 没有入场动效，会从场景开头一直显示`,0)});
 // 可读时长：约每秒 9 个字，外加 0.3 秒找到它；采样误差按一步放宽
 for(const[e,s]of seen){const need=.3+Wt(s.s)/9,got=(s.n+1)*STEP;if(got<need)add('warn','read'+q(e),`${q(e)} 只停留约 ${(s.n*STEP).toFixed(1)} 秒，读完要 ${need.toFixed(1)} 秒`,s.a)}
 if(CAPS)D.caps.forEach(([a,b,c])=>{const v=Wt(c)/(b-a);if(v>10)add('warn','cap'+a,`字幕「${c.slice(0,14)}」每秒 ${v.toFixed(0)} 个字，太快了`,a)});
 const T=[...new Set([0,...cams.map(c=>c[0]),...timesUsed,...D.scenes.map(s=>at(s.id+'1')-.3),D.body-1.5])].sort((a,b)=>a-b);T.forEach((t,i)=>{if(i&&t-T[i-1]>4.5)add('warn','dead'+i,`${T[i-1].toFixed(1)}–${t.toFixed(1)}s 画面 ${(t-T[i-1]).toFixed(1)} 秒没有变化`,0)});
 seek(0);return[...R.values()].sort((a,b)=>(a.level>b.level)-(a.level<b.level)||a.a-b.a).map(r=>({level:r.level,msg:(r.a?`${r.a.toFixed(1)}${r.b>r.a?'–'+r.b.toFixed(1):''}s  `:'')+r.msg}))};
