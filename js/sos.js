// SPACE STATION DUO • The simulation lives only on the host. Never send its private object.
(function(D){
'use strict';
const episodes=[
 ['Khởi động trạm','Đánh thức máy tính trung tâm trước khi quỹ đạo hạ thấp.',[0,1,6,2,0,1]],
 ['Mê cung tín hiệu','Nối lại mạng anten và xác định nguồn tín hiệu SOS.',[5,0,1,5,2,0,5]],
 ['Khu phòng thí nghiệm','Phục hồi mẫu sinh học trong các tủ đông mất điện.',[4,7,6,4,2,7,1,4]],
 ['Vườn sinh thái không gian','Dẫn robot NEO tưới lại vòm cây đang ngủ đông.',[3,2,5,3,4,6,3,7,2]],
 ['Trung tâm chỉ huy','Hợp nhất tám hệ thống và truyền tọa độ về Trái Đất.',[0,5,4,6,7,2,3,1,5,0]]
];
const transmissions=['Khởi động máy tính','Khớp sóng anten','Mở kho đông','Đánh thức vòm cây','Phát tọa độ SOS'];
const names=['Mật mã quỹ đạo','Cộng hưởng','Lưới năng lượng','Robot làm vườn','Phổ ánh sáng','Đường dẫn plasma','Cân tải','Tủ mẫu'];
const parts=['Thẻ sao','Tinh thể','Pin ion','Lõi NEO','Lăng kính','Ống dẫn','Cuộn từ','Ống mẫu'];
const rooms=['Bến tàu','Đài sóng','Kho lạnh','Nhà kính','Lò sáng','Buồng lái'];
const symbols=['Sao','Trăng','Mắt','Sóng','Núi','Nhẫn'], hues=['Đỏ','Lục','Lam','Vàng','Tím','Ngọc','Trắng'];
const inks=['#ff626e','#65df90','#518aff','#ffce51','#cc8fff','#49efef','#fff'];
const modes=['Thư thả','Tiêu chuẩn','Khẩn cấp'],roles=['Kỹ sư','Điều phối viên'];
const ab=i=>'ABCDEF'[i], num=n=>String(n).padStart(2,'0');
const arr=n=>Array.from({length:n},(_,i)=>i), rand=n=>Math.floor(Math.random()*n);
function shuffled(a){
 const b=a.slice();
 for(let i=b.length-1;i>0;i--){const j=rand(i+1);[b[i],b[j]]=[b[j],b[i]];}
 return b;
}
const pick=a=>a[rand(a.length)], eq=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
const adjacent=(a,b,w)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w))===1;
const neigh=(a,w,n)=>arr(n).filter(b=>adjacent(a,b,w));
const point=(x,y)=>({x,y}),near=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)<86;
const station=point(480,212),spots=[point(175,238),point(785,238),point(215,440),point(745,440)];
function gates(r){
 return neigh(r,3,6).map(id=>({id,...(id===r-1?point(68,335):id===r+1?point(892,335):id<r?point(317,185):point(633,478))}));
}
const exits=arr(6).map(gates);
// Grow a spanning tree from the dock so every destination remains reachable.
function links(maze){
 if(!maze)return exits.map(list=>list.map(g=>g.id));
 const net=arr(6).map(()=>[]),seen=new Set([0]);
 while(seen.size<6){
  const [a,b]=pick([...seen].flatMap(i=>exits[i].filter(g=>!seen.has(g.id)).map(g=>[i,g.id])));
  net[a].push(b);net[b].push(a);seen.add(b);
 }
 return net;
}
const clock=t=>num(Math.floor(Math.ceil(t)/60))+':'+num(Math.ceil(t)%60);
const cross=i=>[i,...neigh(i,3,9)];
function flip(mask,i){for(const j of cross(i))mask^=1<<j;return mask;}
function path(start,end){
 const route=[start];
 while(start!==end){
  const options=[];
  if(start%4!==end%4)options.push(start+Math.sign(end%4-start%4));
  if((start>>2)!==(end>>2))options.push(start+4*Math.sign((end>>2)-(start>>2)));
  start=pick(options);route.push(start);
 }
 return route;
}
// Construct the target from a legal sequence, or reserve an intact path first.
function challenge(k,d){
 const perm=shuffled(arr(6)),seq=arr(3+d).map(()=>rand(6));
 const p={k,keys:[],board:[],cursor:0,mask:0};
 let clue,solution;
 switch(k){
 case 0:
  clue=seq.map(i=>symbols[i]).join(' · ');p.board=perm;
  solution=seq.map(i=>perm.indexOf(i));break;
 case 1:{
  const a=1+rand(8),b=1+rand(8);
  clue='Tổng hai kênh = '+(a+b);p.board=[a-b];p.keys=[0,0];solution=[a,b];break;
 }
 case 2:{
  for(const i of perm.slice(0,2+d))p.mask=flip(p.mask,i);
  solution=rand(512);p.mask^=solution;clue=arr(9).filter(i=>solution>>i&1).map(i=>i+1).join(' · ')||'Tắt hết';break;
 }
 case 3:{
  const safe=path(0,15);
  solution=shuffled(arr(16).filter(i=>!safe.includes(i))).slice(0,4+d);
  clue=solution.map(i=>i+1).join(' · ');break;
 }
 case 4:
  solution=arr(2+d).map(()=>1+rand(7));clue=solution.map(i=>hues[i-1]).join(' · ');break;
 case 5:{
  const start=pick([0,3,12,15]),end=15-start;
  solution=path(start,end);p.board=[start,end];p.keys=[start];
  clue=solution.slice(1).map((x,i)=>({1:'Phải','-1':'Trái',4:'Xuống','-4':'Lên'})[x-solution[i]]).join(' · ');break;
 }
 case 6:
  p.board=shuffled([1,2,4,8,16,32]);solution=1+rand(62);clue=solution+' MW';break;
 case 7:{
  const order=perm.slice(0,4+d);p.board=shuffled(order);
  solution=order;clue=order.map(i=>symbols[i]).join(' > ');break;
 }
 }
 return {p,clue,solution};
}
const weights=p=>p.board.reduce((t,n,i)=>t+((p.mask>>i&1)?n:0),0);
function puzzleAction(q,i){
 const {p,solution:a}=q,k=p.k;
 if(!Number.isInteger(i))return;
 if(i===-2){
  p.keys=k===5?[p.board[0]]:k===1?[0,0]:[];p.cursor=0;p.mask=k===2?q.initial:0;return;
 }
 if(i===-1){
  switch(k){
   case 2:return p.mask===a;
   case 3:return p.cursor===15;
   case 6:return weights(p)===a;
   default:return eq(p.keys,a);
  }
 }
 if(i<0||i>=16)return;
 switch(k){
 case 0:if(i<6&&p.keys.length<a.length)p.keys.push(i);break;
 case 1:if(i<4){const n=i>>1;p.keys[n]=(p.keys[n]+(i%2?1:9))%10;}break;
 case 2:if(i<9)p.mask=flip(p.mask,i);break;
 case 3:
  if(adjacent(i,p.cursor,4)){
   if(a.includes(i)){p.cursor=0;return false;}
   p.cursor=i;if(i===15)return true;
  }break;
 case 4:
  if(i<3)p.mask^=1<<i;
  if(i===3&&p.mask&&p.keys.length<a.length){p.keys.push(p.mask);p.mask=0;}break;
 case 5:
  if(adjacent(i,p.keys.at(-1),4)&&!p.keys.includes(i))p.keys.push(i);break;
 case 6:if(i<6)p.mask^=1<<i;break;
 case 7:if(p.board.includes(i)&&!p.keys.includes(i))p.keys.push(i);break;
 }
}
function createHost(){
 const s={phase:'lobby',level:0,diff:1,engineer:0,ready:[false,false],rev:1,run:0,
  step:0,stage:'',notice:'',event:0,sound:'',penalty:0,stars:0,paused:[false,false],results:[]};
 let secret,task,hold=0,gateList=[],elapsed=0;
 const role=seat=>+(s.engineer!==seat);
 const signal=(sound,msg='')=>{s.sound=sound;s.notice=msg;s.event++;hold=2.7;};
 const change=()=>{s.rev++;};
 function checkpoint(retry=false){
  const list=episodes[s.level][2];
  s.kind=list[s.step];s.total=list.length;s.phase='live';s.stage='find';s.gate=-1;s.done=0;
  if(!retry)s.base=elapsed;
  const from=s.step?s.room:0;
  s.room=from;s.x=480;s.y=360;gateList=gates(from);
  const other=shuffled(arr(6).filter(i=>i!==from));
  s.source=other[0];s.dest=other[1];s.spot=rand(4);
  s.routes=links(s.level===1||s.level===4);
  s.samples=s.level>=2?shuffled(arr(4)):null;
  secret=challenge(s.kind,s.diff);secret.initial=secret.p.mask;
  const length=3+s.diff;
  task={code:arr(length).map(()=>rand(4)),type:(s.level+s.step)%3,values:arr(4).map(()=>0)};
  if(task.type===1)task.code=shuffled(arr(4));
  if(task.type===2)task.code=arr(3).map(()=>rand(4));
  s.budget=[140,96,70][s.diff]+(s.kind===2?25:0);
  s.left=s.budget;s.time=elapsed;
  change();signal('enter',retry?'Đã phục hồi chốt. Mã mới đã được cấp.':'Chặng '+(s.step+1)+' • '+names[s.kind]);
 }
 function start(){
  s.step=0;s.run++;s.penalty=0;elapsed=0;s.stars=0;s.ready=[false,false];checkpoint();
 }
 function miss(msg){
  s.penalty+=4;s.left=Math.max(0,s.left-4);signal('bad',msg+' · −4 giây');
 }
 function complete(){
  if(++s.step<s.total){checkpoint();return;}
  s.phase='win';s.time=elapsed;change();
  const pace=(elapsed+s.penalty)/s.total;
  s.stars=pace<=[60,52,46][s.diff]?3:pace<=[90,75,61][s.diff]?2:1;
  s.results.push({level:s.level,stars:s.stars,time:Math.round(elapsed*10)/10,id:s.run});
  if(s.results.length>5)s.results.shift();
  signal('win');
 }
 function interact(){
  if(s.stage==='find'&&s.room===s.source&&s.samples){
   const n=spots.findIndex(q=>near(s,q));
   if(n!==-1&&n!==s.spot)return miss('Sai mẫu • hỏi lại màu trên máy quét');
  }
  if(s.stage==='find'&&s.room===s.source&&near(s,spots[s.spot])){
   s.stage='install';change();signal('pick','Đã nhận '+parts[s.kind]);return;
  }
  if(s.stage==='install'&&s.room===s.dest&&near(s,station)){
   s.stage='decode';change();signal('plug','Đã kết nối bảng điều khiển');return;
  }
  const g=gateList.find(t=>near(s,t));
  if(g&&g.id===s.gate){
   const last=s.room;s.room=g.id;gateList=gates(s.room);
   const entry=gateList.find(t=>t.id===last);
   s.x=entry.x+(480-entry.x)*.23;s.y=entry.y+(340-entry.y)*.32;s.gate=-1;
   change();signal('door','Khu '+ab(s.room)+' · '+rooms[s.room]);return;
  }
  signal('tick',g?'Nhờ điều phối mở cửa '+ab(g.id):'Tới gần thiết bị hoặc cửa đang sáng.');
 }
 function lock(i){
  if(!Number.isInteger(i)||i<0||i>3)return;
  if(task.type===2){
   if(i<3){task.values[i]=(task.values[i]+1)%4;signal('tick');return;}
   if(!eq(task.values.slice(0,3),task.code))return miss('Sai góc pha');
  }else{
   if(i!==task.code[s.done]){s.done=0;miss('Sai trình tự · nhập lại');return;}
   if(++s.done<task.code.length){signal('tick');return;}
  }
  if(s.step+1===s.total){
   s.stage='sync';s.pulse=-1;s.window=0;s.left=Math.max(s.left,18);
   change();signal('solve','Đếm ngược cùng nhau rồi phát xung');return;
  }
  complete();
 }
 function action(seat,a){
  if(!a||a.rev!==s.rev)return;
  const i=a.i,op=a.op;
  if(op==='lobby'&&!seat){s.phase='lobby';s.ready=[false,false];change();return;}
  if(s.phase==='lobby'){
   if(op==='swap'){s.engineer=1-s.engineer;s.ready=[false,false];change();}
   if(!seat&&(op==='level'||op==='diff')&&Number.isInteger(i)&&i>=0&&i<(op==='level'?5:3)){
    s[op]=i;s.ready=[false,false];change();
   }
   if(op==='ready'){s.ready[seat]=!s.ready[seat];if(s.ready.every(Boolean))start();}
   return;
  }
  if(s.phase==='win'&&!seat&&op==='next'){
   s.level=(s.level+1)%5;s.phase='lobby';s.ready=[false,false];change();return;
  }
  if(s.phase==='failed'&&op==='retry'&&!seat){
   elapsed=s.base;s.penalty+=12;checkpoint(true);return;
  }
  if(s.phase!=='live'||s.left<=0||s.paused.some(Boolean))return;
  if(s.stage==='sync'){
   if(op!=='pulse'||s.pulse===seat)return;
   if(s.pulse===-1){
    s.pulse=seat;s.window=[5,3,2][s.diff];signal('plug','Đang giữ xung');
   }else complete();
   return;
  }
  if(role(seat)===0){
   if(op==='use'&&['find','install'].includes(s.stage))interact();
   if(op==='lock'&&s.stage==='lock')lock(i);
  }else{
   if(op==='gate'&&s.routes[s.room].includes(i)&&['find','install'].includes(s.stage)){
    s.gate=i;signal('door','Đã mở cửa '+ab(i));
   }
   if(op==='solve'&&s.stage==='decode'){
    const result=puzzleAction(secret,i);
    if(result===true){s.stage='lock';change();signal('solve','Đã giải mã · chuyển kênh kỹ sư');}
    else if(result===false)miss(s.kind===3?'NEO gặp ô nhiễu':'Chưa khớp');
    else signal('tick');
   }
  }
 }
 function tick(dt,u){
  if(s.paused.some(Boolean))return;
  if(hold>0&&(hold-=dt)<=0)s.notice='';
  if(s.phase!=='live')return;
  elapsed+=dt;s.time=elapsed;s.left=Math.max(0,s.left-dt);
  if(!s.left){s.phase='failed';change();signal('bad');return;}
  if(s.stage==='sync'&&s.pulse!==-1&&(s.window-=dt)<=0){
   s.window=0;s.pulse=-1;change();signal('bad','Lệch nhịp • thử lại cùng lúc');
  }
  if(s.stage!=='find'&&s.stage!=='install')return;
  const speed=dt*237/(Math.hypot(u.x,u.y)||1);
  s.x=Math.min(909,Math.max(51,s.x+u.x*speed));
  s.y=Math.min(490,Math.max(177,s.y+u.y*speed));
 }
 function view(seat){
  // Allowlist shared fields. Only one side sees the clue or the lock code.
  const {phase,level,diff,engineer,ready,rev,run,step,stage,notice,event,sound,stars,paused,results,
   kind,total,room,x,y,gate,left,time,done,penalty}=s;
  const v={phase,level,diff,engineer,ready,rev,run,step,stage,notice,event,sound,stars,paused,results,
   kind,total,room,x,y,gate,left,time,done,penalty,role:role(seat)};
  if(phase!=='live')return v;
  if(stage==='sync'){
   v.pulse=s.pulse===-1?-1:role(s.pulse);v.window=s.window;return v;
  }
  if(stage==='find'||stage==='install'){
   const goal=stage==='find'?s.source:s.dest;
   if(v.role){
    v.goal=goal;v.routes=s.routes;
    if(s.samples&&stage==='find')v.request=s.samples[s.spot];
   }
   v.doors=s.routes[room];
   if(room===goal){
    if(s.samples&&stage==='find'){if(!v.role)v.samples=s.samples;}
    else v.marker=stage==='find'?s.spot:4;
   }
  }else if(stage==='decode'){
   if(v.role)v.panel=secret.p;
   else v.clue=secret.clue;
  }else{
   v.lock=task.type;v.size=task.code.length;
   if(v.role)v.code=task.code;
   else v.values=task.values;
  }
  return v;
 }
 return {view,action,tick,pause:(seat,on)=>{s.paused[seat]=!!on;}};
}

// A cached cutaway deck with a separately lit, moving foreground.
function viewport(canvas){
 const base=document.createElement('canvas');
 let c,last='',r=1,px,py,walk=0,facing=1,foot=0;
 const navy='#08132b',aqua='#58fff5',orange='#ff983f',white='#ebfaff';
 function box(x,y,w,h,color,b=0,edge){
  c.beginPath();c.roundRect(x,y,w,h,b);c.fillStyle=color;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=1.6;c.stroke();}
 }
 function oval(x,y,w,h,color,angle=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,2*Math.PI);c.fill();
 }
 function band(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
 }
 function poly(points,color){
  c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fillStyle=color;c.fill();
 }
 function glow(x,y,w,h,col){
  if(D.Perf.lowFx)return;
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,'transparent');
  c.globalCompositeOperation='lighter';oval(0,0,1,1,g);c.restore();
 }
 function text(msg,x,y,size,color=white){
  c.font='bold '+size+'px "Be Vietnam Pro",sans-serif';c.fillStyle=color;
  c.textAlign='center';c.textBaseline='middle';c.fillText(msg,x,y);
 }
 function build(room,level){
  const tint=['#53dafa','#c18fff','#ff9662','#54ebbb','#f5cd68'][room%5];
  box(0,0,960,540,band(0,172,'#070c2d','#373086','#b363b3'));
  for(let i=1;i<242;i++)oval((i*227)%960,(i*i*13)%170,i%9?1:2,1,white);
  const cx=548+room*37;
  glow(cx,86,230,145,'#ac8dffb0');
  oval(cx,83,86,86,band(-4,173,'#ffd8f9','#bd87ff','#4831ad','#171142','#080f27'));
  c.save();c.translate(cx,80);c.rotate(-.22);
  for(let i=0;i<6;i++){
   c.beginPath();c.ellipse(0,0,139+i*6,12+i*1.4,0,0,Math.PI);
   c.lineWidth=i===1?6:2;c.strokeStyle=i%2?'#c487ff':'#ffe6f6';c.stroke();
  }
  c.restore();
  for(let x=24;x<960;x+=225){
   poly([x-36,0,x+5,0,x+52,155,x+15,155],navy);
   poly([x-26,0,x-6,0,x+40,145,x+22,145],'#3d517c');
   poly([x,0,x+3,0,x+50,145,x+47,145],aqua);
  }
  box(0,123,960,70,band(123,68,'#8d9fc7','#29395c','#0a1932'));
  for(let x=0;x<960;x+=80){
   box(x,129,76,44,'#203655',4,navy);
   box(x+5,133,65,6,tint,3);
   for(let j=0;j<7;j++)box(x+10+j*8,148,4,16,navy,2);
  }
  box(0,178,960,362,band(178,362,'#182f52','#2f557c','#253f63','#101928'));
  for(let y=180;y<520;y+=57){
   for(let x=(y%2?-67:0);x<960;x+=134){
    box(x,y,132,55,band(y,56,'#385880','#27466d','#1f395c'),5,'#112742');
    box(x+5,y+2,122,1,'#89d9ff55');
    for(const j of [7,123])oval(x+j,y+46,2,2,'#152842');
   }
  }
  for(let x=20;x<960;x+=80){
   glow(x,196,64,152,tint+'42');box(x,183,2,130,band(183,130,'#abdeff50','#94cafa00'));
  }
  for(const side of [0,1]){
   c.save();if(side){c.translate(960,0);c.scale(-1,1);}
   box(-4,0,54,538,band(0,530,'#485888','#12253d','#081322'),6,navy);
   for(let i=0;i<6;i++){
    box(6,12+i*87,33,78,'#364b6d',5,'#6782a3');
    box(16,23+i*87,10,54,navy,3);box(19,26+i*87,4,42,i%2?orange:aqua,2);
   }
   for(let y of [230,425]){
    box(117,y,145,4,'#8bc6ea42',2);
    box(122,y+10,132,2,'#8bc6ea42');
   }
   const x=109;
   if(room===3||(level===3&&side)){
    for(let i=0;i<10;i++)oval(x+Math.sin(i*4)*33,110+i%3*10,12,43,i%2?'#139d99':'#73e9ad',Math.sin(i)*1.1);
    box(x-53,139,110,47,band(139,45,'#e0ebfc','#49658f'),9,navy);
    box(x-40,152,80,9,navy,3);box(x-27,155,40,3,aqua);
   }else if(room===2||(level===2&&!side)){
    for(let i=0;i<3;i++){
     const k=65+i*36;
     box(k,72,31,110,'#172743',9,'#708cb9');
     box(k+4,85,23,77,band(85,78,'#178ea8','#79fff8','#3071b6'),8);
     oval(k+15,124,7,23,'#2c398a',.29);box(k+8,88,3,56,white,2);
    }
   }else{
    box(58,65,113,121,'#192b4a',12,'#62799c');
    for(let i=0;i<6;i++){
     box(66,75+i*17,98,13,'#334d76',3);
     for(let j=0;j<6;j++)box(73+j*10,80+i*17,5,4,(j+i)%3?aqua:orange);
    }
   }
   c.restore();
  }
  box(0,515,960,25,band(515,25,'#41557c','#0a1628'));
  for(let i=0;i<14;i++)box(12+i*69,519,56,5,i%4?navy:orange,2);
  oval(480,345,149,76,'#11244a65');
  c.lineWidth=3;c.strokeStyle='#78e0ff55';c.stroke();
  text(ab(room),480,346,88,'#85e4ff44');
  text('ORBIT    /    0'+(level+1),480,395,13,'#a0d6fd8a');
  // Each deck has a different equipment silhouette behind the pressure glass.
  if(room===1){
   for(let i=0;i<4;i++){
    c.beginPath();c.arc(480,98,40+19*i,Math.PI*1.2,Math.PI*1.8);c.strokeStyle='#86faffaa';c.lineWidth=5;c.stroke();
   }
   oval(480,92,10,10,aqua);box(478,95,4,25,white);
  }else if(room===4){
   for(let i=0;i<6;i++){
    const x=307+i*70;
    box(x,22,47,104,navy,15,'#8088bc');box(x+10,32,27,94,band(34,94,'#fcc481','#ff622c','#622561'),10);
    glow(x+22,80,51,88,'#ff662568');
   }
  }else if(room===5){
   for(const x of [349,610]){
    box(x-45,50,90,62,'#0b304e',7,aqua);
    for(let i=0;i<4;i++)box(x-36,64+i*10,20+(i*21)%52,3,aqua,1);
   }
  }
  for(const x of [160,800]){
   box(x-50,491,100,22,navy,6);for(let i=0;i<8;i++)box(x-45+i*12,495,6,13,tint,2);
   glow(x,480,116,64,tint+'32');
  }
  // Projected workstation with a raised glass console.
  oval(480,216,83,16,'#030a1555');
  box(422,156,116,62,'#101c38',10,'#5875ac');
  box(430,165,100,46,band(166,50,'#526d96','#223152'),5);
  box(441,192,78,12,navy,4);
  box(407,114,146,73,band(114,74,'#afc8e7','#455881'),12,navy);
  box(415,122,130,53,'#061832',7,tint);
  for(let i=0;i<8;i++)box(428+i*8,159-(i*17)%29,5,6+(i*17)%29,tint,2);
  text('0'+(room+1),518,151,22,tint);
  for(const g of gates(room)){
   box(g.x-38,g.y-29,76,62,navy,12,'#81a7d0');
   box(g.x-30,g.y-23,60,49,'#304975',6);
   for(let j=0;j<5;j++)box(g.x-24+11*j,g.y+16,6,5,orange);
  }
 }
 function astronaut(x,y,t,scale,carry){
  c.save();c.translate(x,y);c.scale(scale*facing,scale);
  const stride=Math.sin(walk)*foot,bob=Math.abs(stride)*5+Math.sin(t*3)*1.2;
  const shell=band(-93,60,'#ffffff','#eefbff','#a9c2ea','#526087');
  oval(0,1,34,9,'#00092185');
  for(const i of [-1,1]){
   const h=i*stride*12;
   box(i*11-8+h,-32-bob,16,28,white,6,navy);
   box(i*11-9+h,-14-Math.max(0,h),23,14,'#192644',5,navy);
   box(i*11-7+h,-15-Math.max(0,h),19,6,orange,3);
  }
  c.translate(0,-bob);
  box(-31,-62,37,41,'#e56824',8,navy);box(-27,-54,8,26,orange,3);
  box(-20,-58,43,40,band(-58,40,white,'#93b7e3'),13,navy);
  box(-16,-39,37,9,orange,2);box(-2,-45,18,12,navy,3);box(2,-41,9,3,aqua);
  box(-19,-95,3,22,white);oval(-18,-95,4,4,orange);
  oval(0,-68,37,31,navy);oval(0,-69,35,29,shell);
  box(-21,-92,48,9,orange,5);oval(8,-69,27,22,'#ff812f');
  oval(9,-69,25,20,band(-89,42,'#597dd8','#081741','#070e2e','#1e84ac'));
  oval(2,-80,13,3,'#caecffba',-.27);oval(25,-70,3,7,aqua);
  oval(-26,-68,10,14,'#f38232');oval(-26,-68,6,9,navy);oval(-26,-68,3,5,aqua);
  for(const i of [-1,1]){
   const dy=carry?-7:stride*8*i;
   box(i*21-7,-45+dy,15,21,white,7,navy);
   box(i*21-8,-34+dy,17,8,orange,3);oval(i*21,-24+dy,8,8,'#172842');
  }
  if(carry)crystal(5,-30,.61);
  c.restore();
 }
 function crystal(x,y,z){
  c.save();c.translate(x,y);c.scale(z,z);glow(0,0,57,55,'#00deefaa');
  poly([-21,-11,0,-24,21,-11,21,12,0,25,-21,12],white);
  poly([-18,-9,0,-20,18,-9,0,2],aqua);
  poly([-18,-8,0,3,0,21,-18,10],'#19b7c4');
  poly([0,3,18,-8,18,10,0,21],'#087893');c.restore();
 }
 function drone(x,y,t){
  c.save();c.translate(x,y+Math.sin(t*4)*5);
  glow(0,25,23,35,'#47ffff88');
  for(const i of [-1,1]){
   oval(9*i,16,4,9,aqua);oval(i*20,0,6,10,orange);
  }
  oval(0,0,22,17,band(-17,34,white,'#92aee2'));box(-17,-10,34,19,navy,9);
  for(const i of [-1,1])oval(i*7,-1,3,Math.sin(t*2)>.98?1:5,aqua);
  c.restore();
 }
 function draw(v,t,dt,cam,stepSound){
  const key=v.room+'/'+v.level+'/'+D.Perf.lowFx+'/'+cam;
  if(last!==key){
   last=key;px=v.x;py=v.y;
   r=cam?.75:D.Perf.lowFx?1:1.5;
   base.width=canvas.width=960*r;base.height=canvas.height=540*r;
   c=base.getContext('2d');c.scale(r,r);build(v.room,v.level);
   c=canvas.getContext('2d');c.scale(r,r);
  }
  c.drawImage(base,0,0,960,540);
  if(!D.Perf.lowFx){
   for(let i=0;i<14;i++){
    const x=192+(i*81+t*13)%563,y=10+(i*17)%80;
    oval(x,y,1.6,1.6,'#ffffff8c');
   }
   const scan=185+(t*85)%308;
   box(68,scan,824,2,'#75f0ff20');
  }
  for(let j=0;j<5;j++)box(448+j*14,195,9,5,(Math.floor(t*4)+j)%5?aqua:orange,2);
  glow(480,169,108,85,'#43dfff38');
  for(const g of exits[v.room]){
   if(v.doors&&!v.doors.includes(g.id)){
    box(g.x-30,g.y-22,60,44,'#371d36',5);
    text('×',g.x,g.y,28,'#ff827f');continue;
   }
   const open=g.id===v.gate;
   if(open){glow(g.x,g.y,90,86,'#00eeff99');box(g.x-30,g.y-23,60,49,'#055568',7,aqua);}
   text(ab(g.id),g.x,g.y-4,24,open?aqua:white);
   box(g.x-23,g.y+14,46,5,open?aqua:orange,3);
  }
  if(v.samples)for(let j=0;j<4;j++){
   const q=spots[j],color=v.samples[j],y=q.y-29+Math.sin(t*3+j)*4;
   glow(q.x,q.y,70,47,inks[color]+'85');
   box(q.x-18,y-23,36,42,'#162949',8,white);
   box(q.x-13,y-14,26,28,inks[color],4);
   box(q.x-10,y-11,6,18,'#ffffff99',3);
   box(q.x-41,q.y-4,82,25,navy,7);text(hues[color],q.x,q.y+9,16,white);
  }
  if(v.marker!=null){
   const q=v.marker===4?station:spots[v.marker];
   glow(q.x,q.y,88,60,'#45fff985');
   oval(q.x,q.y,44+Math.sin(t*5)*5,15,'#36f9ff45');c.strokeStyle=aqua;c.lineWidth=2;c.stroke();
   if(v.marker!==4)crystal(q.x,q.y-31+Math.sin(t*3)*5,1);
  }
  const dx=v.x-px,dy=v.y-py,f=1-Math.exp(-dt*26);
  if(Math.abs(dx)>1)facing=Math.sign(dx);
  const before=walk;
  walk+=Math.hypot(dx,dy)*f*.054;foot+=(Math.min(1,Math.hypot(dx,dy)/6)-foot)*f;
  if(!cam&&Math.floor(walk/Math.PI)!==Math.floor(before/Math.PI))stepSound();
  px+=dx*f;py+=dy*f;
  const scale=.85+(py-175)/770;
  if(!D.Perf.lowFx&&!cam){
   c.save();c.globalAlpha=.14;c.translate(0,py*1.5);c.scale(1,-.5);
   astronaut(px,py,t,scale,false);c.restore();
  }
  astronaut(px,py,t,scale,v.stage==='install');
  drone(px+(px>800?-63:63),py-90,t);
  if(!cam&&v.doors){
   const g=exits[v.room].find(q=>near(v,q)&&v.doors?.includes(q.id));
   const sample=v.samples&&spots.findIndex(q=>near(v,q));
   const at=v.marker!=null&&near(v,v.marker===4?station:spots[v.marker]);
   const tip=sample>=0?'E   /   Lấy mẫu '+hues[v.samples[sample]]:at?'E   /   '+(v.marker===4?'Lắp linh kiện':'Nhặt '+parts[v.kind]):g?(v.gate===g.id?'E   /   Qua cửa '+ab(g.id):'Cửa '+ab(g.id)+' đang khóa'):'';
   if(tip){const x=Math.max(135,Math.min(825,px)),y=py-125;
    box(x-125,y-16,250,34,navy,9,aqua);text(tip,x,y+1,16,aqua);}
  }
 }
 return draw;
}

const btn=(op,i,label,cls='',disabled=false)=>'<button type="button" data-op="'+op+'" data-i="'+i+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const grid=(n,content)=>'<div class="ss-grid" style="--n:'+n+'">'+content.join('')+'</div>';
const pill=s=>'<div class="ss-read">'+s+'</div>';
const dot=i=>'<i class="ss-dot" style="background:'+inks[i]+'"></i>';
const glyph=i=>'<svg class="ss-glyph" viewBox="0 0 32 32"><path stroke="currentColor" stroke-width="2.3" fill="none" stroke-linejoin="round" d="'+[
 'M16 2L20 12L30 16L20 20L16 30L12 20L2 16L12 12Z',
 'M22 4A13 13 0 1 0 29 21Q10 23 22 4Z',
 'M2 16Q16 -4 30 16Q16 36 2 16ZM20 16A4 4 0 1 0 12 16A4 4 0 1 0 20 16',
 'M2 12Q9 3 16 12T30 12M2 20Q9 11 16 20T30 20',
 'M3 26L15 5L28 26ZM10 15L17 18L21 14',
 'M26 16A10 10 0 1 0 6 16A10 10 0 1 0 26 16M1 23L31 9'
][i]+'"/></svg>';
const labels=['chuỗi biểu tượng','tổng hai kênh','các ô cần sáng','vùng nhiễu cần tránh','các màu theo thứ tự','hướng đi từ đầu nguồn','mức tải cần đạt','thứ tự mẫu'];
const desc=[
 'Đọc lần lượt các ký hiệu trên máy. Đồng đội cần đúng thứ tự, kể cả ký hiệu lặp.',
 'Báo tổng A + B cho đồng đội. Kênh còn lại cho biết hiệu A − B.',
 'Đọc số các ô phải sáng. Mỗi lần bấm đảo cả ô đó và các ô sát cạnh.',
 'Báo những ô nhiễu để NEO tránh. Ô đánh số từ trái sang phải, trên xuống dưới.',
 'Đọc màu từ trái qua phải. Mỗi màu cần một lần pha riêng.',
 'Đọc từng bước di chuyển, bắt đầu tại ô nguồn sáng.',
 'Báo công suất. Điều phối viên chọn tổ hợp cuộn từ đúng tổng.',
 'Đọc nhãn trên các ống theo thứ tự để đồng đội xếp vào giá.'
];
function panel(v){
 const p=v.panel,k=p.k,b=p.board,a=p.keys;
 const key=(i,label,on=false)=>btn('solve',i,label,on?'on':'');
 let controls='',tip='';
 switch(k){
 case 0:case 7:{
  tip=k===0?'Nhập theo lời đọc, có thể lặp ký hiệu.':'Chọn từng ống theo thứ tự kỹ sư đọc.';
  controls=pill(a.map(i=>symbols[k===0?b[i]:i]).join(' · ')||'Chờ ký hiệu')+
    grid(3,b.map((n,i)=>key(k===0?i:n,glyph(n)+symbols[n],k===7&&a.includes(n))));
  break;
 }
 case 1:
  tip='Hỏi tổng A + B. Chỉnh hai núm để thỏa cả tổng và hiệu.';
  controls=pill('A − B = '+b[0])+grid(3,['A','B'].flatMap((n,i)=>[key(i*2,'−'),pill(n+'   '+a[i]),key(i*2+1,'+')]));
  break;
 case 2:
  tip='Hỏi mẫu đích. Nhấn một ô để đảo nó và các ô chung cạnh. Số sáng phải khớp chính xác.';
  controls=grid(3,arr(9).map(i=>key(i,i+1,p.mask>>i&1)));break;
 case 3:
  tip='Bấm ô kề ngang hoặc dọc để đưa NEO đến ô 16. Hỏi vùng nhiễu trước khi đi.';
  controls=grid(4,arr(16).map(i=>key(i,i===p.cursor?'NEO':i===15?'16 • Đích':i+1,i===p.cursor)));break;
 case 4:
  tip='Bật các màu rồi nạp từng mẫu. Đỏ + lục ra vàng, đỏ + lam ra tím, lục + lam ra ngọc. Cả ba ra trắng.';
  controls=pill(a.map(i=>dot(i-1)+hues[i-1]).join(' ')||'Giá mẫu trống')+
    grid(3,arr(3).map(i=>key(i,dot(i)+hues[i],p.mask>>i&1)))+
    key(3,'Nạp '+(p.mask?dot(p.mask-1)+hues[p.mask-1]:'màu'));break;
 case 5:
  tip='Bắt đầu ở ô nguồn. Nối từng ô theo hướng kỹ sư đọc đến đích. Không nối chéo.';
  controls=grid(4,arr(16).map(i=>key(i,i===b[0]?'Nguồn':i===b[1]?'Đích':a.includes(i)?a.indexOf(i):'·',a.includes(i))));break;
 case 6:
  tip='Bật các cuộn để tổng tải bằng chỉ số kỹ sư đọc.';
  controls=pill(weights(p)+' MW')+grid(3,b.map((n,i)=>key(i,n+' MW',p.mask>>i&1)));break;
 }
 return '<p>'+tip+'</p>'+controls+grid(2,[btn('solve',-2,'Đặt lại'),k===3?'':btn('solve',-1,'Xác nhận','hot')]);
}
function lockPanel(v){
 const dial=v.lock===2;
 const desc=dial?'Góc pha • 3 đĩa':v.lock===1?'Thứ tự dây nối':'Chuỗi xác thực';
 let html='<h3>'+desc+'</h3>';
 if(v.role){
  const code=v.code.map(i=>dial?i*90+'°':i+1);
  return html+'<p>Đọc cho kỹ sư từ trái sang phải. Chỉ bạn nhìn thấy dãy này.</p>'+pill(code.join('   /   '))+
   '<p>'+(dial?'Chờ kỹ sư chốt cả ba đĩa.':'Đã nhận '+v.done+' / '+v.size+' phím.')+'</p>';
 }
 if(dial)return html+'<p>Hỏi ba góc. Bấm 1–3 để xoay mỗi đĩa 90°, phím 4 để khóa.</p>'+
  grid(3,v.values.slice(0,3).map((n,i)=>btn('lock',i,'<b class="ss-dial" style="transform:rotate('+n*90+'deg)"></b>'+(i+1)+' · '+n*90+'°')))+btn('lock',3,'4   /   Chốt pha','hot');
 return html+'<p>Hỏi điều phối viên thứ tự '+v.size+' phím rồi nhập bằng phím số hoặc chuột.</p>'+
   pill(arr(v.size).map(i=>i<v.done?'●':'○').join('  '))+grid(4,arr(4).map(i=>btn('lock',i,(v.lock===1?dot(i):'')+(i+1))));
}
function map(v){
 const moving=v.stage==='find'||v.stage==='install';
 const doors=v.doors||[];
 return '<div class="ss-cap">SƠ ĐỒ  /  '+(moving?'ĐIỀU KHIỂN CỬA':'ĐÃ GHÉP NỐI')+'</div>'+
  grid(3,rooms.map((name,i)=>btn('gate',i,'<strong>'+ab(i)+'</strong>'+name+
   '<small>'+(v.room===i?'KỸ SƯ':v.gate===i?'ĐÃ MỞ':i===v.goal?'ĐÍCH':moving?v.routes[i].map(ab).join(' · '):'')+'</small>',
   (v.room===i?'on ':v.gate===i?'hot ':'')+(i===v.goal?'goal ':'')+ (doors.includes(i)?' adj':''),!moving||!doors.includes(i))));
}
function job(v){
 if(v.stage==='sync'){
  const sent=v.pulse===v.role;
  return '<h3>'+transmissions[v.level]+'</h3><p>Đếm ngược cùng nhau. Hai người cần phát xung cách nhau tối đa '+[5,3,2][v.diff]+' giây.</p>'+
   pill(v.pulse===-1?'Chờ tín hiệu':(sent?'Đã gửi':'Đã nhận')+' · '+Math.ceil(v.window)+'s')+
   btn('pulse',0,sent?'Chờ đồng đội':(v.role?'Phát xung':'E  /  Phát xung'),'hot',sent);
 }
 if(v.stage==='lock')return lockPanel(v);
 if(v.stage==='decode'){
  if(v.role)return panel(v);
  let visual='';
  if(v.kind===2||v.kind===3){
   const n=v.kind===2?3:4,hit=v.clue.split(' · ').map(Number);
   visual=grid(n,arr(n*n).map(i=>'<span class="ss-cell '+(hit.includes(i+1)?'on':'')+'">'+(i+1)+'</span>'));
  }
  if([0,7].includes(v.kind))visual='<div>'+v.clue.split(/ · | > /).map(n=>glyph(symbols.indexOf(n))).join(' ')+'</div>';
  if(v.kind===4)visual='<div>'+v.clue.split(' · ').map(n=>dot(hues.indexOf(n))).join(' ')+'</div>';
  return '<p>'+desc[v.kind]+'</p>'+visual+pill(v.clue)+'<small>Chờ đồng đội giải mã trên bảng tín hiệu.</small>';
 }
 const find=v.stage==='find';
 if(v.role)return '<h3>'+ (find?'Tìm '+parts[v.kind]:'Lắp '+parts[v.kind])+'</h3>'+pill(ab(v.goal)+'  /  '+rooms[v.goal])+
  '<p>'+(v.request!=null&&v.room===v.goal?'Báo cho kỹ sư lấy mẫu '+hues[v.request]+'. Chỉ kỹ sư thấy vị trí và nhãn từng mẫu.':v.room===v.goal?'Đã tới đích. Hướng dẫn kỹ sư đến '+(find?'lõi phát sáng':'máy tính giữa phòng')+' và nhấn E.':'Bấm phòng có viền xanh để mở cửa. Chữ nhỏ liệt kê các lối đi. Báo tên cửa cho kỹ sư, mỗi lần chỉ mở một cửa.')+'</p>'+
  '<div class="ss-cap">TIẾP THEO  /  '+labels[v.kind].toUpperCase()+'</div>';
 return '<h3>'+(find?'Tìm '+parts[v.kind]:'Mang tới trạm sửa')+'</h3><p>'+
  (v.samples?'Hỏi màu mẫu trên máy quét của điều phối viên. Đến đúng màu rồi nhấn E.':v.marker!=null?(find?'Tới linh kiện phát sáng và nhấn E để nhặt.':'Đến máy tính giữa phòng và nhấn E để lắp.'):'Hỏi đồng đội đường đi. Đến sát cửa màu xanh và nhấn E để sang phòng kế tiếp.')+'</p>'+
  pill(v.marker!=null||v.samples?'Đã tới khu mục tiêu':v.gate<0?'Chờ mở cửa':'Cửa '+ab(v.gate)+' đã mở')+
  '<small>W A S D &nbsp; Di chuyển &nbsp; / &nbsp; E &nbsp; Tương tác</small>';
}
function lobby(v,host){
 const rec=D.Progress.getGame('sos').stages;
 return '<section class="ss-lobby"><div class="ss-poster"><div class="ss-cap">SPACE STATION DUO &nbsp; / &nbsp; 02 CREW</div><h2>TRẠM KHÔNG GIAN<br><em>SOS</em></h2><p>'+episodes[v.level][1]+'</p></div>'+
 '<div class="ss-setup"><div class="ss-cap">'+(host?'CHỌN CHƯƠNG':'CHỦ PHÒNG CHỌN CHƯƠNG')+'</div>'+
 episodes.map(([title,,steps],i)=>btn('level',i,'<b>0'+(i+1)+'</b> '+title+'<small>'+steps.length+' chặng &nbsp; '+(rec[i]?.stars?'★'.repeat(rec[i].stars)+' '+clock(rec[i].bestTime):'')+'</small>',v.level===i?'on':'',!host)).join('')+
 grid(3,modes.map((n,i)=>btn('diff',i,n,v.diff===i?'on':'',!host)))+
 '<div class="ss-cap">VAI CỦA BẠN &nbsp; / &nbsp; '+(v.ready[+host]?'ĐỒNG ĐỘI SẴN SÀNG':'CHỜ ĐỒNG ĐỘI')+'</div>'+
 grid(2,roles.map((n,i)=>btn('swap',i,'P'+(i+1)+' · '+n,v.role===i?'on':'',v.role===i)))+
 '<p>'+(v.role?'Mở cửa trên sơ đồ, giải mã theo lời kỹ sư và đọc mã khóa.':'WASD di chuyển, E tương tác. Đọc dữ liệu cho đồng đội rồi nhập mã bằng phím 1–4.')+' Dùng mic hoặc chat để phối hợp.</p>'+
 btn('ready',0,v.ready[+!host]?'Hủy sẵn sàng':'Sẵn sàng  /  '+roles[v.role],'hot')+'</div></section>';
}
function summary(v,host){
 const win=v.phase==='win';
 return '<section class="ss-summary"><div class="ss-cap">CHƯƠNG 0'+(v.level+1)+' &nbsp; / &nbsp; '+episodes[v.level][0].toUpperCase()+'</div>'+
 '<h2>'+(win?(v.level===4?'Tín hiệu đã tới Trái Đất':'Hệ thống hoạt động'):'Mất tín hiệu')+'</h2>'+
 (win?'<div class="ss-stars">'+'★'.repeat(v.stars)+'☆'.repeat(3-v.stars)+'</div><p>'+v.total+' chặng &nbsp; / &nbsp; '+clock(v.time)+' &nbsp; / &nbsp; Phạt '+v.penalty+' giây</p>':
 '<p>Chốt '+num(v.step+1)+' đã lưu. Thử lại chặng này với mã mới và thêm 12 giây phạt vào điểm.</p>')+
 (host?grid(2,[btn('lobby',0,'Chọn lại / đổi vai'),btn(win?'next':'retry',0,win?(v.level===4?'Về chương đầu':'Chương tiếp'):'Từ chốt đã lưu','hot')]):'<p>Chờ chủ phòng tiếp tục.</p>')+'</section>';
}
function audio(){
 const nodes=new Set();
 const themes={step:[103],tick:[620],pick:[440,660],door:[177,266],plug:[360,720,900],
  bad:[220,165,110],solve:[523,784,1047],enter:[330,495,660,880],win:[330,495,660,831,990,1320]};
 function play(id){
  if(document.hidden||D.SFX.isMuted()||!Object.hasOwn(themes,id))return;
  const ac=D.getAudioContext();
  if(!ac||ac.state!=='running')return;
  const step=id==='step';
  (themes[id]||[]).forEach((hz,i)=>{
   const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;
   o.type=step||id==='bad'||id==='door'?'triangle':'sine';
   o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*(step?.4:id==='door'?1.5:1.01),t+.1);
   g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(step?.055:.105,t+.012);
   g.gain.exponentialRampToValueAtTime(.0001,t+(step?.1:id==='win'?.66:.28));
   o.connect(g);g.connect(D.getAudioMasterBus());nodes.add(o);
   o.onended=()=>{nodes.delete(o);o.disconnect();g.disconnect();};
   o.start(t);o.stop(t+.7);
  });
 }
 return {play,stop(){for(const o of nodes)o.stop();nodes.clear();}};
}

// Bound received arrays before using them in controls, drawing or local records.
const index=(i,max)=>Number.isInteger(i)&&i>=0&&i<=max;
const list=(a,n,max)=>Array.isArray(a)&&a.length<=n&&a.every(i=>index(i,max));
function validView(v){
 if(!v||!index(v.level,4)||!index(v.role,1)||!index(v.diff,2)||!Number.isSafeInteger(v.rev)||
   !Array.isArray(v.paused)||!Array.isArray(v.ready)||!Array.isArray(v.results)||v.results.length>5||
   !v.results.every(r=>r&&index(r.level,4)&&index(r.stars,3)&&r.stars>0&&Number.isSafeInteger(r.id)&&Number.isFinite(r.time)&&r.time>0))return false;
 if(v.phase==='lobby')return true;
 if(!index(v.step,10)||!index(v.total,10)||!index(v.stars,3)||!Number.isFinite(v.time)||!Number.isFinite(v.penalty))return false;
 if(v.phase==='failed'||v.phase==='win')return true;
 if(v.phase!=='live'||!index(v.room,5)||!index(v.kind,7)||!Number.isFinite(v.left)||
    !Number.isFinite(v.x)||!Number.isFinite(v.y))return false;
 if(v.stage==='sync')return Number.isFinite(v.window);
 if(v.stage==='lock')return index(v.lock,2)&&index(v.done,5)&&index(v.size,5)&&
   (v.role?list(v.code,5,3):list(v.values,4,3));
 if(v.stage==='decode'){
  if(!v.role)return typeof v.clue==='string'&&v.clue.length<160&&!/[<&]/.test(v.clue);
  const p=v.panel;
  return p&&p.k===v.kind&&list(p.keys,16,15)&&Array.isArray(p.board)&&p.board.length<=6&&
    p.board.every(n=>Number.isInteger(n)&&Math.abs(n)<=32)&&index(p.mask,511)&&index(p.cursor,15);
 }
 if(v.stage!=='find'&&v.stage!=='install')return false;
 return list(v.doors,3,5)&&(v.marker==null||index(v.marker,4))&&(v.role?
  index(v.goal,5)&&Array.isArray(v.routes)&&v.routes.length===6&&v.routes.every(r=>list(r,3,5)):
  v.samples==null||list(v.samples,4,3));
}

D.createStationDuo=function(container,opts){
 if(opts.mode!=='online'||opts.playerCount!==2||!['guest','host'].includes(opts.netRole))throw Error('SOS cần hai người chơi online.');
 const host=opts.netRole==='host',net=D.Net,sim=host?createHost():null,sfx=audio();
 const root=document.createElement('div');root.className='ss-game';
 root.innerHTML='<div class="ss-content"></div><div class="ss-wait">Đang đồng bộ hai máy…</div>';
 container.append(root);
 const $=sel=>root.querySelector(sel),page=$('.ss-content'),wait=$('.ss-wait');
 const ac=new AbortController(),listen=(el,event,f)=>el.addEventListener(event,f,{signal:ac.signal});
 const keys=new Set(),pending=[],zero={x:0,y:0},motion={x:0,y:0},remote={x:0,y:0};
 let v=host?sim.view(0):null,dead=false,raf,prev=performance.now(),lastPeer=-Infinity,
  received=0,ack=0,serial=Date.now()*1000,edge=serial,lastSend=-Infinity,peerSeen=0,
  renderKey='',bodyKey='',mapKey='',lastEvent=0,recordId=0,draw=null,paused=false,lastMove='',lastClock='',lastRoom=-1,lastDraw=0;
 const online=()=>performance.now()-lastPeer<2600;
 function fit(){
  const h=Math.max(370,innerHeight-document.getElementById('main-topbar').offsetHeight-6);
  root.style.height=h+'px';
  root.style.setProperty('--ss',Math.min(h/700,root.clientWidth/1240));
 }
 const observer=new ResizeObserver(fit);observer.observe(container);observer.observe(document.getElementById('main-topbar'));
 listen(window,'resize',fit);listen(document,'fullscreenchange',fit);fit();
 function clear(){keys.clear();motion.x=motion.y=0;}
 function dispatch(op,i=0){
  if(!v||!online()||paused||v.paused.some(Boolean))return;
  const a={id:++edge,op,i,rev:v.rev};
  if(host){sim.action(0,a);v=sim.view(0);}
  else if(pending.length<16)pending.push(a);
  lastSend=-Infinity;
 }
 listen(root,'click',e=>{
  const b=e.target.closest('[data-op]');if(!b||b.disabled)return;
  b.blur();dispatch(b.dataset.op,+b.dataset.i);
 });
 listen(window,'keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,textarea,[contenteditable]')||
    !v||v.role||v.phase!=='live'||paused||!online())return;
  if(!/^(Key[WASDE]|Digit[1-4]|Numpad[1-4])$/.test(e.code))return;
  e.preventDefault();if(e.repeat)return;
  if(e.code==='KeyE')dispatch(v.stage==='sync'?'pulse':'use');
  else if(e.code.startsWith('Key'))keys.add(e.code);
  else if(v.stage==='lock')dispatch('lock',Number(e.code.at(-1))-1);
 });
 listen(window,'keyup',e=>keys.delete(e.code));listen(window,'blur',clear);listen(document,'visibilitychange',clear);
 const unpause=D.Pause.onChange(on=>{paused=on;clear();if(host)sim.pause(0,on);lastSend=-Infinity;});
 // Direction is ephemeral. Only one reliable edge is in flight; ack even rejected
 // edges so a delayed command cannot be reinterpreted in a subsequent step.
 net.onMessage(m=>{
  if(dead||!m||m.type!==(host?'sos_in':'sos_view')||!Number.isSafeInteger(m.seq)||m.seq<=received||
   (m._fromSeat!=null&&m._fromSeat!==(host?1:0)))return;
  const now=performance.now();
  if(host){
   if(!Number.isSafeInteger(m.seen)||m.seen>serial||m.seen<peerSeen||!Number.isFinite(m.x)||!Number.isFinite(m.y))return;
   if(!sent.has(m.seen)||now-sent.get(m.seen)>2600)return;
   peerSeen=m.seen;
   sim.pause(1,m.pause===true);
   const fresh=m.rev===v.rev&&now-sent.get(m.seen)<1100;
   remote.x=fresh?Math.sign(m.x):0;remote.y=fresh?Math.sign(m.y):0;
   if(Number.isSafeInteger(m.a?.id)&&m.a.id>ack){
    if(fresh)sim.action(1,m.a);
    ack=m.a.id;lastSend=-Infinity;
   }
   v=sim.view(0);
  }else{
   if(!Number.isSafeInteger(m.ack)||!validView(m.v)||(v&&m.v.rev<v.rev))return;
   while(pending.length&&pending[0].id<=m.ack)pending.shift();
   if(m.v.rev!==v?.rev){clear();pending.length=0;lastSend=-Infinity;}
   v=m.v;
  }
  lastPeer=now;received=m.seq;
 });
 const sent=new Map();
 function exchange(now){
  const move=motion.x+'/'+motion.y;
  if(now-lastSend<(host?(v.phase==='live'?64:180):pending.length?65:110)&&move===lastMove)return;
  lastMove=move;lastSend=now;
  if(host){
   sent.set(++serial,now);for(const [n,t] of sent)if(now-t>2600)sent.delete(n);
   net.send({type:'sos_view',seq:serial,ack,v:sim.view(1),force:v.phase!=='live'});
  }else if(v){
   net.send({type:'sos_in',seq:++serial,seen:received,rev:v.rev,x:motion.x,y:motion.y,pause:paused,a:pending[0]});
  }
 }
 const stepSound=()=>sfx.play('step');
 function render(now,dt){
  const connected=online();
  const reason=!connected?'Đang đồng bộ hai máy…':v?.paused.some(Boolean)?'Tạm dừng • Chờ cả hai trở lại':'';
  if(wait.hidden===!!reason)wait.hidden=!reason;
  if(reason&&wait.textContent!==reason)wait.textContent=reason;
  if(!v)return;
  const layout=[v.phase,v.level,v.diff,v.role,v.run,v.ready[0],v.ready[1]].join('/');
  if(layout!==renderKey){
   renderKey=layout;bodyKey=mapKey=lastClock='';lastRoom=-1;draw=null;
   if(v.phase==='lobby'){page.innerHTML=lobby(v,host);return;}
   if(v.phase!=='live'){page.innerHTML=summary(v,host);return;}
   page.innerHTML='<header><div><b>SOS</b> &nbsp; 0'+(v.level+1)+' &nbsp; / &nbsp; '+episodes[v.level][0]+'</div><div class="ss-index"></div><div class="ss-timer"></div></header>'+
    '<main class="'+(v.role?'ss-center':'ss-field')+'"><div class="ss-left">'+(v.role?'<div class="ss-map"></div>':'')+
    '<div class="ss-feed"><canvas></canvas><span></span></div></div>'+
    '<aside><div class="ss-cap">P'+(v.role+1)+' &nbsp; / &nbsp; '+roles[v.role].toUpperCase()+'</div><h2></h2><div class="ss-job"></div></aside></main>'+
    '<footer><b></b><span></span><small>P &nbsp; Tạm dừng &nbsp; · &nbsp; F &nbsp; Toàn màn hình</small></footer>';
   draw=viewport($('canvas'));
  }
  if(v.phase!=='live')return;
  const key=[v.rev,v.pulse,Math.ceil(v.window),v.done,v.gate,v.panel?.cursor,v.panel?.mask,v.panel?.keys,v.values].join('/');
  if(key!==bodyKey){
   bodyKey=key;$('.ss-job').innerHTML=job(v);
   $('aside h2').textContent=names[v.kind];
   $('.ss-index').textContent='CHỐT '+num(v.step+1)+' / '+num(v.total)+'   •   '+modes[v.diff];
   $('footer b').textContent=['01  TÌM','02  LẮP','03  GIẢI MÃ','04  XÁC NHẬN','05  ĐỒNG BỘ'][['find','install','decode','lock','sync'].indexOf(v.stage)];
  }
  const mapStamp=[v.rev,v.room,v.goal,v.gate,v.stage].join('/');
  if(v.role&&mapKey!==mapStamp){mapKey=mapStamp;$('.ss-map').innerHTML=map(v);}
  if(v.room!==lastRoom){
   lastRoom=v.room;$('.ss-feed span').textContent=(v.role?'CAM ':'KHU ')+ab(v.room)+'   /   '+rooms[v.room];
  }
  const stamp=clock(v.left);
  if(stamp!==lastClock){lastClock=stamp;$('.ss-timer').textContent=stamp;$('.ss-timer').classList.toggle('urgent',v.left<=15);}
  const msg=v.notice||'Mục tiêu 3 sao   '+clock([60,52,46][v.diff]*v.total)+'   /   Đã dùng '+clock(v.time+v.penalty)+' (phạt '+v.penalty+'s)';
  if($('footer span').textContent!==msg)$('footer span').textContent=msg;
  if(!reason&&now-lastDraw>=(v.role?40:D.Perf.lowFx?30:0)){
   draw(v,now/1000,Math.min(.12,(now-lastDraw)/1000),!!v.role,stepSound);lastDraw=now;
  }
 }
 function frame(now){
  if(dead)return;
  const dt=Math.max(0,Math.min(.18,(now-prev)/1000));prev=now;
  const linked=online();
  if(!linked||paused||v?.paused.some(Boolean)){clear();if(!linked)pending.length=0;}
  motion.x=+keys.has('KeyD')-keys.has('KeyA');motion.y=+keys.has('KeyS')-keys.has('KeyW');
  if(host){
   if(linked)sim.tick(dt,v.engineer===0?motion:now-lastPeer<370?remote:zero);
   v=sim.view(0);
  }
  exchange(now);
  if(v){
   if(v.event>lastEvent){lastEvent=v.event;sfx.play(v.sound);}
   for(const r of v.results)if(r.id>recordId){
    D.Progress.saveStage('sos',r.level,{stars:r.stars,bestTime:r.time});recordId=r.id;
   }
  }
  if(!document.hidden)render(now,dt);
 }
 function animate(now){if(dead)return;if(!document.hidden)frame(now);raf=requestAnimationFrame(animate);}
 const timer=setInterval(()=>{if(document.hidden)frame(performance.now());},125);
 raf=requestAnimationFrame(animate);
 return {
  restart(){
   if(!host){D.toast('Chủ phòng có thể trở về chọn chương.');return;}
   sim.action(0,{op:'lobby',rev:v.rev});v=sim.view(0);clear();lastSend=-Infinity;
  },
  destroy(){
   dead=true;cancelAnimationFrame(raf);clearInterval(timer);ac.abort();observer.disconnect();
   unpause();net.onMessage(null);sfx.stop();root.remove();
  }
 };
};
})(window.DuoArena);
