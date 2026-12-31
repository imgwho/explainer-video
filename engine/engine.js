// 科普视频引擎。场景代码只用这里的函数，坐标一律是“中心点”。说明见 references/api.md
const $=i=>document.getElementById(i),sfx=[];let D,tl,cur,W,H,S,portrait,K,scenes={},IM={},timesUsed=[],SIG=null,FRAME,CAPS,frameDef,capDef,TRANS={},trans,sceneT,kept={},cams=[],GEO={},ZONES=[];
const defineFrame=f=>{frameDef=f},defineCaptions=c=>{capDef=c},defineTransition=(n,f)=>{TRANS[n]=f};
const arr=x=>(Array.isArray(x)?x.flat(9):[x]).filter(Boolean);
const snd=(t,k)=>{if(k)sfx.push([+t.toFixed(3),k])};
function at(id,p=0){const l=D.lines[id];if(!l)throw Error(`at(): 没有台词 ${id}`);if(typeof p=='number')return l.t+l.d*p;
 const i=l.text.indexOf(p);if(i<0)throw Error(`at(): 台词 ${id}「${l.text}」里没有「${p}」`);
 const m=l.marks;for(let k=1;k<m.length;k++)if(i<m[k][0]||k==m.length-1){const[a,s]=m[k-1],[b,e]=m[k];return l.t+s+(e-s)*(i-a)/(b-a)}}
const end=id=>at(id,1);
function scene(id,fn){scenes[id]=fn}
// ---- 元素
function mk(cls,html,st={}){const e=document.createElement('div');e.className='o '+cls;e.innerHTML=html;Object.assign(e.style,st);cur.append(e);return e}
function place(e,x,y){const w=e.offsetWidth,h=e.offsetHeight;e.style.left=x-w/2+'px';e.style.top=y-h/2+'px';e.b={x,y,w,h};return e}
const color=c=>({warm:'warm',cool:'cool',dark:'dark'}[c]||'');
function text(s,{x=S.cx,y=S.cy,size=48,max=S.w,serif=false,color:c,weight,align}={}){
 const e=mk('tx'+(serif?' serif':''),s,{fontSize:size+'px'});if(c)e.style.color=({mute:'var(--mute)',accent:'var(--accent)'}[c]||c);if(weight)e.style.fontWeight=weight;if(align)e.style.textAlign=align;
 if(e.offsetWidth>max)e.style.fontSize=Math.floor(size*max/e.offsetWidth)+'px';place(e,x,y);
 if(align=='left'){e.style.left=x+'px';e.b.x=x+e.b.w/2}return e}
const title=(s,o={})=>text(s,{size:portrait?76:92,serif:true,...o});
function pill(s,{x=S.cx,y=S.cy,color:c='warm',size=32}={}){return place(mk('tx pl '+color(c),s,{fontSize:size+'px',...(color(c)?{}:{background:'var(--card)'})}),x,y)}
function box(s,{x=S.cx,y=S.cy,w=300,h=150,color:c,size=42,sub,dashed,serif=true,bold=true,wrap}={}){
 const e=mk('bx tx '+(dashed?'dash ':color(c)+' ')+(serif?'serif':''),'',{width:w+'px',height:h+'px',fontSize:size+'px',fontWeight:bold?700:500});const i=document.createElement('div');i.innerHTML=s+(sub?`<div class=sub>${sub}</div>`:'');e.append(i);if(wrap)Object.assign(i.style,{whiteSpace:'normal',width:w-90+'px'});
 let z=size;while(z>18&&(i.offsetWidth>w-32||i.offsetHeight>h-16)){z--;e.style.fontSize=z+'px'}return place(e,x,y)}
function image(n,{x=S.cx,y=S.cy,w,h,shadow=true}={}){const m=IM[n];if(!m)throw Error(`image(): assets/ 里没有 ${n}，现有：${Object.keys(IM).join('、')||'空'}`);const r=m.naturalWidth/m.naturalHeight||1;if(!w&&!h)w=S.w*.5;if(w&&h){if(w/h>r)w=h*r;else h=w/r}else if(w)h=w/r;else w=h*r;
 const e=document.createElement('img');e.src=m.src;e.className='o '+(shadow?'img':'');e.style.width=w+'px';e.style.height=h+'px';cur.append(e);return place(e,x,y)}
// 品牌签名，可放进任何场景；没有设置签名时返回 null（动效函数会忽略 null）
function signature({x=S.cx,y=S.cy,h=120}={}){if(!SIG)return null;const e=sigNode(h);e.className='o';cur.append(e);return place(e,x,y)}
function code(lines,{x=S.cx,y=S.cy,size=40}={}){return place(mk('cd',arr(lines).join('\n'),{fontSize:size+'px'}),x,y)}
function svg(m,b){const e=mk('',`<svg width=${W} height=${H}>${m}</svg>`,{left:0,top:0,width:W+'px',height:H+'px'});e.b=b||{x:W/2,y:H/2,w:W,h:H};if(b)e.style.transformOrigin=`${b.x}px ${b.y}px`;e.isSvg=true;return e}
const col=c=>c?({accent:'var(--accent)',mute:'var(--mute)',warm:'var(--warm)',cool:'var(--cool)',ink:'var(--ink)'}[c]||c):'var(--ink)';
function shape(d,{color:c,fill='none',width=4,dashed}={}){return svg(`<path d="${d}" stroke="${col(c)}" fill="${fill=='none'?fill:col(fill)}" stroke-width=${width} ${dashed?'data-f=1 stroke-dasharray="10 11"':''} />`)}
function circle(x,y,r,{color:c,fill='none',width=4}={}){return svg(`<circle cx=${x} cy=${y} r=${r} stroke="${col(c)}" fill="${fill=='none'?fill:col(fill)}" stroke-width=${width} />`,{x,y,w:2*r,h:2*r})}
function arrow(x1,y1,x2,y2,{curve=0,color:c,dashed,width=4,head=true}={}){const mx=(x1+x2)/2,my=(y1+y2)/2,n=Math.hypot(x2-x1,y2-y1)||1,cx=mx+(y2-y1)/n*curve*2,cy=my-(x2-x1)/n*curve*2,a=Math.atan2(y2-cy,x2-cx),q=o=>`${x2-20*Math.cos(a+o)} ${y2-20*Math.sin(a+o)}`,k=`stroke="${col(c)}" stroke-width=${width}`;
 const e=svg(`<path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}" ${k} ${dashed?'data-f=1 stroke-dasharray="10 11"':''} />${head?`<path d="M${q(.5)}L${x2} ${y2}L${q(-.5)}" ${k} />`:''}`);e.mid={x:(x1+2*cx+x2)/4,y:(y1+2*cy+y2)/4};return e}
// 两个元素之间自动算起止点；offset 把连线整体平移，用来画一来一回两条
function connect(a,b,{gap=16,offset=0,...o}={}){a=a.b;b=b.b;const hz=Math.abs(b.x-a.x)/(a.w+b.w)>=Math.abs(b.y-a.y)/(a.h+b.h);
 if(hz){const s=Math.sign(b.x-a.x);return arrow(a.x+s*(a.w/2+gap),a.y+offset,b.x-s*(b.w/2+gap),b.y+offset,o)}const s=Math.sign(b.y-a.y);return arrow(a.x+offset,a.y+s*(a.h/2+gap),b.x+offset,b.y-s*(b.h/2+gap),o)}
function cross(x,y,r=30){return svg(`<circle cx=${x} cy=${y} r=${r} fill="var(--card)" stroke="var(--accent)" stroke-width=5 /><path d="M${x-r*.4} ${y-r*.4}l${r*.8} ${r*.8}m0 ${-r*.8}l${-r*.8} ${r*.8}" stroke="var(--accent)" stroke-width=5 />`,{x,y,w:2*r,h:2*r})}
// 圈出元素；region=[左,上,宽,高] 用 0–1 表示元素内的局部
function ring(e,{region=[0,0,1,1],pad=8,color:c='accent'}={}){const b=e.b,x=b.x-b.w/2+b.w*region[0]-pad,y=b.y-b.h/2+b.h*region[1]-pad,w=b.w*region[2]+2*pad,h=b.h*region[3]+2*pad;return svg(`<rect x=${x} y=${y} width=${w} height=${h} rx=16 stroke="${col(c)}" stroke-width=6 />`,{x:x+w/2,y:y+h/2,w,h})}
function strike(e,{color:c='accent'}={}){const b=e.b;return svg(`<path d="M${b.x-b.w/2-16} ${b.y+4}H${b.x+b.w/2+16}" stroke="${col(c)}" stroke-width=9 />`,b)}
function marker(e,{color:c='warm'}={}){const b=e.b,m=mk('','',{width:b.w+30+'px',height:b.h*.55+'px',background:col(c),borderRadius:'12px',transformOrigin:'left'});cur.insertBefore(m,e);place(m,b.x,b.y+b.h*.14);m.grow='x';return m}
// ---- 排版
const cols=(n,{from=S.x,to=S.x+S.w,gap=40}={})=>{const w=(to-from-gap*(n-1))/n;return Array.from({length:n},(_,i)=>({x:from+w/2+i*(w+gap),w}))};
const rows=(n,{from=S.y,to=S.y+S.h,gap=36}={})=>{const h=(to-from-gap*(n-1))/n;return Array.from({length:n},(_,i)=>({y:from+h/2+i*(h+gap),h}))};
// 流程：横屏横排、竖屏竖排。返回 {boxes, links}
function flow(items,{y=S.cy,h=170,gap=80,size=46}={}){const L=arr(items).map(i=>typeof i=='string'?{t:i}:i);let B;
 if(portrait){const r=rows(L.length,{gap:64});B=L.map((i,k)=>box(i.t,{y:r[k].y,w:Math.min(620,S.w),h:Math.min(r[k].h,190),size,...i}))}
 else{const c=cols(L.length,{gap});const w=Math.min(c[0].w,340),t=L.length*w+(L.length-1)*gap;B=L.map((i,k)=>box(i.t,{x:S.cx-t/2+w/2+k*(w+gap),y,w,h,size,...i}))}
 return{boxes:B,links:B.slice(1).map((b,k)=>connect(B[k],b,{gap:10}))}}
// 柱状图 data=[{label,value,color,show}]。返回 {bars, labels, values, axis}
function bars(data,{x=S.cx,y=S.cy,w=S.w*.7,h=S.h*.75,max}={}){const m=max||Math.max(...data.map(d=>d.value)),c=cols(data.length,{from:x-w/2,to:x+w/2,gap:w*.5/data.length}),base=y+h/2-60,top=h-130;
 const bs=data.map((d,i)=>{const bh=Math.max(6,top*d.value/m),e=mk('bx '+(color(d.color)||'cool'),'',{width:c[i].w+'px',height:bh+'px',borderRadius:'14px 14px 0 0',transformOrigin:'bottom'});place(e,c[i].x,base-bh/2);e.grow='y';return e});
 return{bars:bs,labels:data.map((d,i)=>text(d.label,{x:c[i].x,y:base+36,size:32,max:c[i].w+w*.4/data.length})),values:data.map((d,i)=>text(d.show??d.value,{x:c[i].x,y:bs[i].b.y-bs[i].b.h/2-34,size:40,weight:700})),axis:arrow(x-w/2-20,base,x+w/2+20,base,{head:false})}}
// 点阵/散点：points=[[x,y],…]
const dots=(p,{r=14,color:c='warm'}={})=>p.map(([x,y])=>place(mk('bx '+color(c),'',{width:2*r+'px',height:2*r+'px',borderRadius:'50%',borderWidth:'3px'}),x,y));
let sd=7;const reseed=s=>{sd=7;for(const c of s)sd=(sd*31+c.charCodeAt(0))%2147483646+1};const rand=()=>(sd=(sd*16807)%2147483647)/2147483647,gauss=()=>Math.sqrt(-2*Math.log(rand()))*Math.cos(6.2832*rand());
// ---- 动效：el 可为数组；gap=依次出现的间隔秒数；sound=false 静音
const each=(e,t,g,f)=>{if(!(t>=0))throw Error('动效时间无效，请用 at(...)');arr(e).forEach((x,i)=>f(x,t+i*g));return e};
const use=t=>timesUsed.push(t);
const enter=(from,to,k)=>(e,t,{gap=.12,sound=k}={})=>each(e,t,gap,(x,u)=>{use(u);tl.fromTo(x,{autoAlpha:0,...from},{autoAlpha:1,...to},u);snd(u,sound)});
const pop=enter({scale:.82,y:18},{scale:1,y:0,duration:.45,ease:'back.out(1.7)'},'pop');
const stamp=enter({scale:1.7,rotation:-6},{scale:1,rotation:0,duration:.3,ease:'power3.in'},'thud');
const up=enter({y:26},{y:0,duration:.5,ease:'power3.out'});
const fade=enter({},{duration:.4});
const drop=enter({y:-120},{y:0,duration:.4,ease:'bounce.out'},'tick');
const slide=(e,t,{from='left',gap=.12,sound}={})=>enter({x:from=='left'?-300:from=='right'?300:0},{x:0,duration:.7,ease:'power3.out'},sound)(e,t,{gap});
const draw=(e,t,{dur=.6,gap=.12,sound}={})=>each(e,t,gap,(x,u)=>{use(u);snd(u,sound);tl.set(x,{autoAlpha:1},u);x.querySelectorAll('path,circle,rect,line').forEach(p=>{if(p.dataset.f)return tl.fromTo(p,{opacity:0},{opacity:1,duration:dur},u);const n=p.getTotalLength()+1;p.style.strokeDasharray=n;tl.fromTo(p,{strokeDashoffset:n,opacity:0},{strokeDashoffset:0,opacity:1,duration:dur,ease:'power2.inOut'},u)});if(!x._h){x._h=1;gsap.set(x,{autoAlpha:0})}});
const grow=(e,t,{dur=.6,gap=.12,sound='tick'}={})=>each(e,t,gap,(x,u)=>{use(u);snd(u,sound);const k=x.grow=='x'?'scaleX':'scaleY';tl.fromTo(x,{autoAlpha:0,[k]:0},{autoAlpha:1,[k]:1,duration:dur,ease:'power2.out'},u)});
const out=(e,t,{dur=.25}={})=>each(e,t,0,(x,u)=>{x._out=1;tl.to(x,{autoAlpha:0,duration:dur},u)});
const move=(e,t,{x=0,y=0,scale=1,rotate=0,dur=.6}={})=>each(e,t,0,(v,u)=>{use(u);tl.to(v,{x,y,scale,rotation:rotate,duration:dur,ease:'power2.inOut'},u)});
const pulse=(e,t)=>each(e,t,0,(x,u)=>{use(u);tl.to(x,{scale:1.12,duration:.25,yoyo:true,repeat:1,ease:'power1.inOut'},u)});
const shake=(e,t)=>each(e,t,0,(x,u)=>{use(u);snd(u,'thud');tl.to(x,{keyframes:{x:[0,-14,12,-8,5,0]},duration:.5},u)});
const dim=(e,t,o=.22)=>each(e,t,0,(x,u)=>{use(u);tl.to(x,{opacity:o,duration:.3},u)}),undim=(e,t)=>dim(e,t,1);
const swap=(a,b,t)=>{out(a,t-.12,{dur:.2});return pop(b,t+.08)};
const count=(e,t,{from=0,to=100,dur=1.2,fmt=n=>Math.round(n)}={})=>{use(t);const o={n:from};e.innerHTML=fmt(from);tl.to(o,{n:to,duration:dur,ease:'power1.inOut',onUpdate(){e.innerHTML=fmt(o.n)}},t);return e};
// 清场：本场景到此为止创建的元素全部退出（keep 除外）
const clear=(t,{keep=[]}={})=>{const k=arr(keep);out([...cur.children].filter(e=>!e._out&&!k.includes(e)),t-.15)};
// ---- 镜头与转场
// 推近某个元素（或它的局部 region），再用 unfocus 拉回。放大倍数会自动限制在装得下的范围
const camEnd=t=>{const c=cams[cams.length-1];if(c&&c[2]==cur&&c[1]>t)c[1]=t};
let cam={x:0,y:0};
function focus(e,t,{scale=1.8,region=[0,0,1,1],dur=.8}={}){const b=e.b,x=b.x-b.w/2+b.w*(region[0]+region[2]/2),y=b.y-b.h/2+b.h*(region[1]+region[3]/2),k=Math.min(scale,S.w*.96/(b.w*region[2]),S.h*.96/(b.h*region[3]));
 use(t);snd(t,'swish');camEnd(t);cams.push([t,1e9,cur]);const m=`linear-gradient(#000 ${S.capY-70}px,transparent ${S.capY-8}px)`;cur.parentElement.style.maskImage=m;
 tl.to(cur,{scale:k,x:(S.cx-x)*k,y:(S.cy-y)*k,duration:dur,ease:'power3.inOut'},t);return e}
const unfocus=(t,{dur=.7}={})=>{use(t);camEnd(t+dur);tl.to(cur,{scale:1,...cam,duration:dur,ease:'power3.inOut'},t)};
// 场内长镜头：stage(1,()=>{…}) 在隔壁一屏布置内容，panTo(1,t) 把镜头移过去（横屏向右，竖屏向下）
const shift=i=>portrait?{x:0,y:-i*H}:{x:-i*W,y:0};
function stage(i,fn){const s=S,d=shift(i);S={...s,x:s.x-d.x,cx:s.cx-d.x,y:s.y-d.y,cy:s.cy-d.y};try{return fn()}finally{S=s}}
function panTo(i,t,{dur=.9}={}){use(t);snd(t,'swish');camEnd(t);cams.push([t,t+dur,cur]);cam=shift(i);tl.to(cur,{scale:1,...cam,duration:dur,ease:'power3.inOut'},t)}
// 随转场一起进来的元素：场景一开始就在画面上，不再单独入场
const here=e=>each(e,sceneT,0,x=>{use(sceneT);tl.fromTo(x,{autoAlpha:1},{autoAlpha:1,duration:.01},sceneT)});
// 本场景怎么进来：transition('push'|'whip'|'wipe'|'fade',{…})；不写就用 script.json 的 transition
const transition=(n,o={})=>{if(!TRANS[n])throw Error(`没有名为 ${n} 的转场，现有：${Object.keys(TRANS).join('、')}`);trans=[n,o]};
// 带着元素过场：上一场 keep('名字',元素)，下一场 carry('名字',新元素)，看起来就是同一个东西移过来、变了大小
const keep=(n,e)=>{kept[n]={e,sc:cur};return e};
function lastRect(n,who){const k=kept[n];if(!k)throw Error(`${who}: 前面的场景没有 keep('${n}')`);if(k.sc!=prevSc)throw Error(`${who}: 「${n}」要在紧挨着的上一场里 keep`);
 tl.seek(sceneT-.001,false);const q=k.e.isSvg?k.e.querySelector('svg>*:only-child')||k.e.querySelector('svg'):k.e,r=q.getBoundingClientRect(),o=+getComputedStyle(k.e).opacity;tl.seek(0,false);if(o<.5||!r.width)throw Error(`${who}: 「${n}」在上一场结束前已经消失，没法带过来`);return r}
// 变形过场：旧方框的形状、颜色连续变成新方框，长宽比可以不同。只用于 box / pill / image 这类块状元素
function morph(n,e,{t=sceneT,dur=.8}={}){const r=lastRect(n,'morph()'),k=kept[n];if(k.e.isSvg||e.isSvg)throw Error('morph() 只能用于 box、pill、image，线条图形请用 carry');trans=['carry',{}];k.used=1;use(sceneT);
 const c=getComputedStyle(k.e),d=getComputedStyle(e),st=(s,x,y,w,h)=>({left:x,top:y,width:w,height:h,backgroundColor:s.backgroundColor,borderRadius:Math.min(parseFloat(s.borderTopLeftRadius)||0,h/2)+'px',borderColor:s.borderTopColor}),g=mk('','',{border:'3.5px solid',overflow:'hidden'}),b=e.b,s=r.width/k.e.offsetWidth;g._ghost=1;cur.insertBefore(g,e);
 const old=k.e.cloneNode(true);Object.assign(old.style,{left:'50%',top:'50%',transform:`translate(-50%,-50%) scale(${s})`,visibility:'inherit',opacity:1,background:'none',borderColor:'transparent',boxShadow:'none'});g.append(old);
 tl.fromTo(g,{autoAlpha:1,...st(c,r.x,r.y,r.width,r.height)},{...st(d,b.x-b.w/2,b.y-b.h/2,b.w,b.h),duration:dur,ease:'power3.inOut'},t);tl.fromTo(old,{opacity:1},{opacity:0,duration:dur*.35},t);
 tl.fromTo(e,{autoAlpha:0},{autoAlpha:1,duration:.22},t+dur-.2);tl.set(g,{autoAlpha:0},t+dur+.02);return e}
function carry(n,e,{t=sceneT,dur=.75}={}){const r=lastRect(n,'carry()'),k=kept[n];trans=['carry',{}];k.used=1;
 const b=e.b,f={x:r.x+r.width/2-b.x,y:r.y+r.height/2-b.y,scaleX:r.width/b.w,scaleY:r.height/b.h};use(sceneT);tl.fromTo(e,{autoAlpha:1,...f},{autoAlpha:1,x:0,y:0,scaleX:1,scaleY:1,duration:dur,ease:'power3.inOut'},t);return e}
let prevSc;
function boundary(from,to,t){const[n,o]=trans,F=from.parentElement,T=to.parentElement;let linger=0;
 if(n=='carry'){const ks=Object.values(kept).filter(k=>k.used&&k.sc==from).map(k=>k.e);tl.to([...from.children].filter(e=>!ks.includes(e)&&!e._out),{opacity:0,duration:.28},t-.28)}
 else linger=TRANS[n]({rectOf:m=>m?lastRect(m,`transition('${n}')`):{x:S.cx-W*.15,y:S.cy-H*.15,width:W*.3,height:H*.3},tl,from:F,to:T,t,W,H,S,opt:o,layer:st=>{const e=document.createElement('div');Object.assign(e.style,{position:'absolute',inset:0,zIndex:9,visibility:'hidden',...st});$('root').append(e);return e}});
 if(typeof linger!='number')linger=0;tl.set(F,{visibility:'hidden'},t+linger)}
// ---- 启动：载入组件，再载入场景
const sigNode=h=>{const e=document.createElement('img');e.src=SIG.src;e.style.height=h+'px';e.style.width=h*SIG.naturalWidth/SIG.naturalHeight+'px';if(D.brand.invert_on_dark&&getComputedStyle(document.documentElement).getPropertyValue('--scheme').trim()=='dark')e.style.filter='invert(1)';return e};
(async()=>{const tag=(n,a)=>new Promise((ok,no)=>{const e=document.createElement(n);Object.assign(e,a);e.onload=ok;e.onerror=()=>no(Error('载入失败：'+(a.src||a.href)));document.head.append(e)});
const css=u=>tag('link',{rel:'stylesheet',href:u}),js=u=>tag('script',{src:u}),J=async u=>(await fetch(u)).json();
 D=await J('/build/time.json');W=D.W;H=D.H;portrait=H>W;tl=gsap.timeline({paused:true});const enc=encodeURIComponent;
 document.body.style.width=W+'px';document.body.style.height=H+'px';
 await css(`/_c/font/${enc(D.font)}/font.css`);await css(`/_c/theme/${enc(D.theme)}.css`);for(const k in D.colors)document.documentElement.style.setProperty('--'+k,D.colors[k]);
 const src=await(await fetch('/scenes.js')).text(),comp=(await Promise.all((await J('/elements.json')).map(async n=>(await fetch(`/_c/elements/${enc(n)}.js`)).text()))).join('').replace(/^\s*\/\/.*$/gm,''),all=src+comp+D.title+(D.brand.label||'')+(D.brand.outro?.text||'')+D.caps.map(c=>c[2]).join('')+D.scenes.map(s=>s.name).join('')+'0123456789.%',rs=getComputedStyle(document.documentElement);
 await Promise.all([[700,'--serif'],[400,'--sans'],[500,'--sans'],[700,'--sans']].map(([w,v])=>document.fonts.load(`${w} 40px ${rs.getPropertyValue(v)}`,all)));
 const pic=async(u,n)=>{const i=new Image;i.src=u;await i.decode().catch(()=>{throw Error('图片打不开：'+n)});return i};
 for(const n of await J('/assets.json'))IM[n]=await pic('/assets/'+enc(n),n);
 for(const n of await J('/geo.json'))GEO[n]=await J('/assets/'+enc(n));
 if(D.brand.signature)SIG=await pic(`/_c/brand/${enc(D.brand.name)}/${D.brand.signature.split('/').map(enc).join('/')}`,'签名 '+D.brand.signature);
 await js(`/_c/frame/${enc(D.frame)}.js`);await js(`/_c/captions/${enc(D.captions)}.js`);CAPS=capDef;
 FRAME=frameDef({W,H,portrait,brand:D.brand,title:D.title,total:D.total,inset:D.inset||null,signature:h=>SIG?sigNode(h):null,el:(n,st)=>{const e=document.createElement(n);Object.assign(e.style,st);$('frame').append(e);return e}});
 S={...FRAME.safe};S.cx=S.x+S.w/2;S.cy=S.y+S.h/2;S.capY=FRAME.caption.y;FRAME.init?.(tl);
 for(const n of await J('/elements.json'))await js(`/_c/elements/${enc(n)}.js`);
 for(const n of await J('/transitions.json'))await js(`/_c/transition/${enc(n)}.js`);
 await js('/scenes.js');
 const O=D.brand.outro,mkScene=id=>{cur=document.createElement('div');cur.className='sc';cur.id='sc-'+id;cur.style.transformOrigin=`${S.cx}px ${S.cy}px`;const w=document.createElement('div');w.className='tr';w.style.transformOrigin=cur.style.transformOrigin;w.append(cur);$('root').append(w)};
 $('root').style.clipPath=`inset(${FRAME.bounds.t}px ${W-FRAME.bounds.r}px ${H-FRAME.bounds.b}px ${FRAME.bounds.l}px)`;if(!TRANS[D.transition])throw Error(`script.json 的 transition 写错：${D.transition}，可选 ${Object.keys(TRANS).join('、')}`);
 D.scenes.forEach((s,i)=>{if(!scenes[s.id])throw Error(`scenes.js 缺少 scene('${s.id}')`);prevSc=cur;mkScene(s.id);const a=i?at(s.id+'1')-.3:0,n=D.scenes[i+1],b=n?at(n.id+'1')-.3:O?D.body:0;
  trans=[D.transition,{}];sceneT=a;cam={x:0,y:0};reseed(s.id);tl.set(cur.parentElement,{visibility:'visible'},a);FRAME.chapter?.(s.name,a,tl);if(i)snd(a,'swish');const u=timesUsed.length;scenes[s.id]();
  timesUsed.slice(u).forEach(t=>{if(t<a-.01||(b&&t>b))throw Error(`场景 ${s.id}：有动效发生在 ${t.toFixed(1)}s，不在本场景 ${a.toFixed(1)}–${(b||D.total).toFixed(1)}s 内`)});
  if(i)boundary(prevSc,cur,a);[...cur.children].forEach(e=>{if(!gsap.getTweensOf(e).length&&!e._h)e.idle=1});});
 if(O){prevSc=cur;mkScene('outro');trans=['fade',{}];tl.set(cur.parentElement,{visibility:'visible'},D.body);boundary(prevSc,cur,D.body);FRAME.chapter?.('',D.body,tl);const g=signature({y:S.cy-(O.text?70:0),h:O.height||150});if(g)up(g,D.body+.1);if(O.text)up(text(O.text,{y:SIG?S.cy+90:S.cy,size:52,serif:true}),D.body+.35)}
 // 字幕：先量宽度，过长的自动缩小
 if(CAPS){const c=$('cap'),q=c.firstChild,F=FRAME.caption,cs=CAPS.size(portrait);c.style.cssText=`left:${F.x}px;width:${F.w}px;top:${F.y}px`;Object.assign(c.style,CAPS.style||{});Object.assign(q.style,CAPS.inner||{});
  D.caps.forEach(([a,b,t],i)=>{q.textContent=t;let z=cs;c.style.fontSize=z+'px';while(z>28&&q.offsetWidth>F.w)c.style.fontSize=--z+'px';tl.set(q,{textContent:t},a);tl.set(c,{fontSize:z},a);const n=D.caps[i+1];if(!n||n[0]-b>.3)tl.set(q,{textContent:''},b)});q.textContent=''}
 tl.set({},{},D.total);window.seek=t=>{tl.seek(t,false)};seek(D.total);seek(0);window.sfx=sfx;window.ready=1})();
