// 画面一览：11 个成品画面加各种转场，每场一个，照着抄最快。数据全部是示意
scene('a',()=>{const b=bigNumber(97,{unit:'%',label:'示例标签',ref:'相当于一百个里有九十七个',source:'示意数据'});b.play({t:at('a1'),ref:at('a2')});keep('n',b.number)});
scene('b',()=>{transition('into',{from:'n'});mythFact('提示词越长越稳定','稳定要靠代码').play({myth:at('b1'),wrong:at('b2'),fact:at('b3')})});
scene('c',()=>{transition('flip');chat([{who:'me',text:'帮我把标题居中'},{who:'ai',name:'AI',text:'好的，已经把整张卡片都居中了，还顺便调整了文字、签名和插画的位置'},{who:'me',text:'不是，我只要标题居中'},{who:'ai',name:'AI',text:'明白，这次只动标题'},{who:'me',text:'对，就是这样'}]).play([at('c1'),at('c1')+1.4,at('c2')+.3,at('c3'),at('c3')+1.4])});
scene('d',()=>{transition('iris',{color:'warm'});codeDiff(['画五张竖版卡片',{del:'边距尽量统一'},{add:'边距固定 80 像素'},'签名放右上角'],{title:'prompt.txt'}).play({show:at('d1'),del:at('d2'),add:at('d3')})});
scene('e',()=>{transition('pan');const c=cycle(['写得更多','范围更窄','还是不准'],{center:'越改越累'});c.play([at('e1'),at('e1')+.9,at('e2')]);c.run(at('e3'),{turns:2,dur:2})});
scene('f',()=>{transition('pan',{to:'down'});funnel([{t:'看到',value:1000,show:'1000 人'},{t:'点开',value:400,show:'400 人'},{t:'看完',value:90,show:'90 人'}],{source:'示意数据'}).play([at('f1'),at('f2'),at('f3')])});
scene('g',()=>{people(37,{label:'每一百人里有这么多',source:'示意数据'}).play({show:at('g1'),count:at('g2')})});
scene('h',()=>{quadrant({x:['每次相同','每次不同'],y:['不易发现','容易发现'],items:[{t:'写代码',x:-.5,y:.5},{t:'交给模型',x:.5,y:.5,color:'warm'},{t:'加检查',x:.5,y:-.5}]}).play({axis:at('h1'),items:[at('h2'),at('h2')+.8,at('h3')]}).only(2,at('h3')+1)});
scene('i',()=>{const t=tree({t:'Skill',children:[{t:'判断',children:['讲什么','怎么画']},{t:'执行',children:['配音','渲染']}]});t.play([at('i1'),at('i2'),at('i3')])});
scene('j',()=>{rankRace([{name:'甲',data:[10,20,30]},{name:'乙',data:[30,25,20]},{name:'丙',data:[15,28,42]}],{labels:['2020','2021','2022'],source:'示意数据'}).play({show:at('j1'),start:at('j1')+1,dur:4.5})});
scene('k',()=>{geoMap('test.geojson',{light:[{name:'甲'}],pins:[{at:[15,12],t:'这里'}],source:'测试图形'}).play({show:at('k1'),light:[at('k2')],pins:[at('k3')]})});
scene('l',()=>{pop(title('第一屏'),at('l1'));stage(1,()=>{pop(title('第二屏'),at('l2')+.5)});panTo(1,at('l2'));stage(2,()=>{keep('z',pop(box('第三屏',{color:'warm'}),at('l3')+.5))});panTo(2,at('l3'))});
scene('m',()=>{const b=box('变成宽框',{w:Math.min(S.w,1100),h:300,color:'cool'});morph('z',b);pulse(b,at('m2'));shake(b,at('m3'))});
