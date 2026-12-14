// Đội Thợ Tí Hon — pixels are only used for drawing. Simulation units are grid cells.
(function (D) {
  'use strict';
  const WIDTH=15, HEIGHT=10, CELL=60, LEFT=310, TOP=42;
  const tau=Math.PI*2, clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
  const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
  const cell=(x,y)=>Math.floor(y)*WIDTH+Math.floor(x);
  const center=id=>({x:id%WIDTH+.5,y:Math.floor(id/WIDTH)+.5});
  const controls=[
    ['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ','KeyR'],
    ['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','KeyL','KeyK','KeyJ']
  ];
  // # partition, P primer, ~ damaged floor, W window, + plant, S loveseat.
  // r roller, b paint, t floor supply, d disposal, * rubbish, 1/2 workers.
  const plans=[
    ['Gác nắng','#ff8856',[
      '##PP#WW###PP###',
      '#+....#......+#',
      '#..~..#..~..*.#',
      '#.*...P.......#',
      'W....1.r.2....W',
      'W.t....b....d.W',
      '#....~...~....#',
      '#.S..*..#...S.#',
      '#+......#.....#',
      '####P##WW##P###']],
    ['Căn hộ song sinh','#36bca3',[
      '###P#WW##P#WW##',
      '#*....t#...~.+#',
      '#.~....P..*...#',
      '#...##.#..##..P',
      'W...r..1......#',
      'W......2..b...W',
      '#.##...#..##..W',
      'P...*..P..~..*#',
      '#+...~.#d....+#',
      '##WW#P###WW#P##']],
    ['Nhà quanh sân','#de7493',[
      '##P#WW##P#WW###',
      '#+.*.....~...t#',
      '#...~..#....*.P',
      'W..##.###.##..#',
      'W..P..1r2..P..W',
      '#..#..b....#..W',
      'P..##.###.##..#',
      '#.*..~....~..*#',
      '#d....*..~...+#',
      '###PP###WW##P##']],
    ['Hành lang gió','#a190ed',[
      '##PP#WW#P###P##',
      '#.*....d.#.*.+#',
      'P..~..#..#..~.#',
      '#.###.P..#....W',
      'W.b...#..##.#.W',
      'W.1r..#.....P.#',
      '#.2.#.##.##.#.P',
      '#..~#..*.~..#*#',
      '#+..P*..t..~..#',
      '##P##WW###PP###']],
    ['Penthouse mây','#efa537',[
      '#P#WW#PP###WWP#',
      '#t...*..#..~.d#',
      'P.~.##..P.##..P',
      '#..*#..r..#.*.#',
      'W.#.P.1b2.P.#.W',
      'W.#..~...~..#.W',
      '#.###.###.###.#',
      'P.*..~...~..*.P',
      '#+...*#..~...+#',
      '##PP#WW#PP#WW##']]
  ];
  const kinds={r:'roller',b:'bucket',t:'box',d:'bin','*':'trash'};
  const labels={roller:'Con lăn',bucket:'Thùng sơn',box:'Gạch gỗ',tile:'Gạch gỗ',bin:'Thùng rác',trash:'Rác'};
  // Deadline and target completion times for two and three stars, in seconds.
  const timing=[[120,85,50],[135,95,60],[150,110,70],[165,120,80],[210,160,115]];
  const layouts=plans.map(([name,accent,rows],level)=>{
    const grid=rows.join(''), walls=[], floors=[], tools=[], spawn=[];
    if(rows.length!==HEIGHT||rows.some(row=>row.length!==WIDTH))throw Error('Sai kích thước '+name);
    [...grid].forEach((v,i)=>{
      if(v==='P')walls.push(i);
      if(v==='~')floors.push(i);
      if(v==='1'||v==='2')spawn[+v-1]=center(i);
      if(kinds[v])tools.push({...center(i),kind:kinds[v],ink:0});
    });
    const [limit,two,three]=timing[level];
    return {limit,thresholds:[0,limit-two,limit-three],name,grid,accent,walls,floors,tools,spawn,total:tools.filter(t=>t.kind==='trash').length};
  });
  function fresh(level,run,phase){
    const l=layouts[level];
    return {level,run,phase,time:l.limit,stars:0,clean:0,walls:l.walls.slice(),floors:l.floors.slice(),
      items:l.tools.map(t=>({...t})),pools:[],events:[],players:l.spawn.map((p,i)=>({
        ...p,dx:i?-1:1,dy:0,vx:0,vy:0,hand:null,work:null,slip:0,immune:0,step:0
      }))};
  }
  function blocked(l,x,y,r){
    if(x<r||x>=WIDTH-r||y<r||y>=HEIGHT-r)return true;
    for(const a of [-r,r])for(const b of [-r,r]){
      if('#PW+S'.includes(l.grid[cell(x+a,y+b)]))return true;
    }
    return false;
  }
  function move(l,p,x,y){
    if(!blocked(l,p.x+x,p.y,.29))p.x+=x;else p.vx=0;
    if(!blocked(l,p.x,p.y+y,.29))p.y+=y;else p.vy=0;
  }
  function visible(l,p,q,wall=false){
    for(let i=1;i<=8;i++){
      const x=p.x+(q.x-p.x)*i/8,y=p.y+(q.y-p.y)*i/8;
      if(wall&&cell(x,y)===cell(q.x,q.y))return true;
      if(blocked(l,x,y,0))return false;
    }
    return true;
  }
  // Both the action prompt and the authoritative simulation use this resolver.
  function target(s,p){
    const l=layouts[s.level], hand=p.hand;
    let best=null,score=Infinity;
    function offer(type,q,index,text,reach,bias=0){
      const d=distance(p,q);
      if(d>reach||!visible(l,p,q,type==='paint'))return;
      const cost=d+bias-.34*((q.x-p.x)*p.dx+(q.y-p.y)*p.dy);
      if(cost<score){score=cost;best={type,x:q.x,y:q.y,index,text};}
    }
    if(!hand)s.pools.forEach((q,i)=>offer('mop',q,i,'Lau sơn',1.48,-1.2));
    s.items.forEach((q,i)=>{
      if(q.flight)return;
      if(hand?.kind==='roller'&&q.kind==='bucket'&&hand.ink<3)offer('dip',q,i,'Nhúng sơn',1.45,hand.ink ? .65 : 0);
      if(hand?.kind==='trash'&&q.kind==='bin')offer('empty',q,i,'Bỏ rác',1.48);
      // Prevent piles of unused boards from obscuring tools or bloating snapshots.
      if(q.kind==='box'&&s.items.filter(t=>t.kind==='tile').length+
        s.players.filter(t=>t.hand?.kind==='tile').length>=s.floors.length)return;
      if(!hand&&q.kind!=='bin')offer(q.kind==='box'?'take':'pick',q,i,'Lấy '+labels[q.kind].toLowerCase(),1.27,q.kind==='box' ? .25:0);
    });
    if(hand?.kind==='tile')s.floors.forEach(id=>offer('lay',center(id),id,'Lát gỗ',1.08));
    if(hand?.ink)s.walls.forEach(id=>offer('paint',center(id),id,'Sơn tường',1.41));
    return best;
  }
  function perform(s,p,cue){
    const a=target(s,p);
    if(!a)return;
    switch(a.type){
      case 'pick': {
        const item=s.items.splice(a.index,1)[0];
        p.hand={kind:item.kind,ink:item.ink};break;
      }
      case 'take': p.hand={kind:'tile',ink:0};break;
      case 'empty': p.hand=null;s.clean++;break;
      case 'dip': p.hand.ink=3;break;
      case 'paint': case 'lay': case 'mop':
        p.work={...a,progress:0};break;
    }
    cue(a.type,a.x,a.y);
  }
  function work(s,p,cue,dt){
    const a=p.work;
    const list=a.type==='paint'?s.walls:a.type==='lay'?s.floors:s.pools;
    const index=a.type==='mop'?list.findIndex(q=>q.x===a.x&&q.y===a.y):list.indexOf(a.index);
    if(index<0||distance(p,a)>1.52||!visible(layouts[s.level],p,a,a.type==='paint')){p.work=null;return;}
    a.progress+=dt/(a.type==='paint' ? .82:a.type==='mop' ? .67:.39);
    if(a.progress<1)return;
    list.splice(index,1);
    if(a.type==='paint')p.hand.ink--;
    if(a.type==='lay')p.hand=null;
    p.work=null;cue('done',a.x,a.y);
  }
  function release(s,p,thrown,cue){
    if(!p.hand)return;
    const q={...p.hand,x:p.x,y:p.y};
    if(thrown){
      q.flight={vx:12*p.dx,vy:12*p.dy,age:0,from:s.players.indexOf(p)};
      cue('throw',q.x,q.y);
    }else{
      const x=p.x+.62*p.dx,y=p.y+.62*p.dy;
      if(!blocked(layouts[s.level],x,y,.25)&&visible(layouts[s.level],p,{x,y})){q.x=x;q.y=y;}
      cue('drop',q.x,q.y);
    }
    s.items.push(q);p.hand=null;
  }
  function flights(s,dt,cue){
    const l=layouts[s.level];
    for(let i=s.items.length-1;i>=0;i--){
      const q=s.items[i],f=q.flight;
      if(!f)continue;
      const x=q.x+dt*f.vx,y=q.y+dt*f.vy,hit=blocked(l,x,y,.25);
      if(!hit){q.x=x;q.y=y;}
      f.age+=dt;
      const other=s.players[1-f.from],caught=distance(other,q)<.61&&visible(l,other,q);
      if(!hit&&!caught&&f.age<.52)continue;
      delete q.flight;
      if(q.kind==='bucket'&&(hit||caught)){
        if(!s.pools.some(b=>distance(b,q)<.68))s.pools.push({x:q.x,y:q.y});
        cue('splash',q.x,q.y);
      }else if(caught&&!other.hand&&!other.slip&&!other.work){
        other.hand={kind:q.kind,ink:q.ink};s.items.splice(i,1);cue('catch',q.x,q.y);
      }else cue('drop',q.x,q.y);
    }
  }
  function tick(s,input,dt,cue){
    const l=layouts[s.level];
    s.time=Math.max(0,s.time-dt);
    s.players.forEach((p,i)=>{
      const u=input[i],n=Math.hypot(u.x,u.y),len=n||1;
      p.slip=Math.max(0,p.slip-dt);p.immune=Math.max(0,p.immune-dt);
      if(!p.slip){
        if(n){p.dx=u.x/len;p.dy=u.y/len;}
        if(!p.work){
          if(u.action===1)perform(s,p,cue);
          if(u.action===2||u.action===3)release(s,p,u.action===2,cue);
        }
        if(p.work)work(s,p,cue,dt);
        const speed=p.work?0:4.35;
        p.vx+=(u.x*speed/len-p.vx)*.38;p.vy+=(u.y*speed/len-p.vy)*.38;
      }else{p.vx*=.976;p.vy*=.976;}
      const before=p.step;
      move(l,p,p.vx*dt,p.vy*dt);
      p.step+=Math.hypot(p.vx,p.vy)*dt;
      if(Math.floor(p.step)!==Math.floor(before)&&!p.slip)cue('step',p.x,p.y);
    });
    const [a,b]=s.players,d=distance(a,b);
    if(d<.71){
      const dx=d?(a.x-b.x)/d:1,dy=d?(a.y-b.y)/d:0,k=(.71-d)*.47;
      move(l,a,k*dx,k*dy);move(l,b,-k*dx,-k*dy);
    }
    flights(s,dt,cue);
    for(const p of s.players){
      if(!p.immune&&!p.work&&s.pools.some(q=>distance(p,q)<.64)){
        p.slip=.46;p.immune=1.8;p.vx=6*p.dx;p.vy=6*p.dy;cue('slip',p.x,p.y);
      }
    }
    if(!s.walls.length&&!s.floors.length&&s.clean===l.total&&!s.pools.length&&!s.items.some(q=>q.kind==='bucket'&&q.flight)){
      s.phase='win';s.stars=l.thresholds.filter(t=>s.time+1e-6>=t).length;cue('win',7,4);
    }else if(s.time<=0){s.phase='lose';cue('lose',7,4);}
  }


  // Artwork is drawn in a common 60 px cell space. Static rooms are cached.
  const navy='#173249', cream='#fff6db', teal='#0b827c', blue='#238ade', gold='#ffbf43';
  const colors=['#ff7149','#32d3d0'];
  function painter(canvas){
    const c=canvas.getContext('2d');
    function place(x,y,k=1,r=0){c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);}
    function pop(){c.restore();}
    function fill(color,edge,w=2){
      if(color){c.fillStyle=color;c.fill();}
      if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke();}
    }
    function box(x,y,w,h,r,color,edge,sw){
      c.beginPath();c.roundRect(x,y,w,h,r);fill(color,edge,sw);
    }
    function oval(x,y,w,h,color,edge,sw,r=0){
      c.beginPath();c.ellipse(x,y,w,h,r,0,tau);fill(color,edge,sw);
    }
    function path(points,color,edge,w){
      c.beginPath();c.moveTo(points[0],points[1]);
      for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);
      if(color)c.closePath();fill(color,edge,w);
    }
    function text(str,x,y,sz,color=navy,align='center',weight=900){
      c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
      c.font=weight+' '+sz+'px "Be Vietnam Pro","Plus Jakarta Sans",sans-serif';
      c.fillText(str,x,y);
    }
    function star(x,y,r,on=true){
      const pts=[];
      for(let j=0;j<10;j++){
        const a=j*tau/10,k=j%2?r*.54:r;
        pts.push(x+k*Math.sin(a),y-k*Math.cos(a));
      }
      path(pts,on?'#ffcb42':'#dbcdb5',on?'#bc6328':'#b6a98d',2);
      if(on)path([x,y-r*.8,x-2,y-r*.2,x-r*.64,y-r*.22,x-4,y-r*.36],'#fff5af');
    }
    function splat(x,y,k,color){
      place(x,y,k);
      oval(0,0,31,19,color);
      for(let n=0;n<7;n++){
        const t=n*tau/7;
        oval(Math.cos(t)*25,Math.sin(t)*14,6+n%4,8,color);
      }
      oval(-34,14,4,3,color);oval(30,-19,3,2,color);oval(-10,-12,8,2,'#ffffff8a');
      pop();
    }
    function prop(kind,x,y,k=1,ink=0,angle=0){
      place(x,y,k,angle);
      if(kind==='roller'){
        path([0,16,0,-1,16,-4,16,-14,10,-14],null,navy,5);
        path([0,16,0,-1,16,-4,16,-14,10,-14],null,'#bfd1dc',2);
        box(-5,7,10,18,4,'#ff7041',navy,2.4);
        box(-22,-21,34,16,4,ink?blue:cream,navy,2.6);
        box(-18,-18,25,4,2,ink?'#78daff':'#fff');
        box(-22,-18,4,10,2,'#d3af8b');
        if(ink)box(-13,-10,5,10,2,blue);
      }else if(kind==='bucket'){
        box(-16,-12,32,32,6,'#d8e3df',navy,2.6);
        box(-15,-3,30,16,1,blue);box(-12,-1,5,12,2,'#54cdf5');
        oval(0,-12,17,7,cream,navy,2.6);oval(0,-11,14,4.8,blue);
        box(5,-11,6,12,3,blue);oval(-6,-12,5,1,'#affcff');
        path([-16,-7,-21,-1,-18,6,-10,10,9,10,16,3,16,-7],null,navy,2);
        box(-7,8,14,5,2,cream,navy,1.5);
      }else if(kind==='box'||kind==='tile'){
        if(kind==='box'){
          box(-22,-9,44,29,4,'#b4642e',navy,2.4);
          box(-22,-13,44,13,2,'#ffcd69',navy,2.4);
          box(-6,-1,12,19,0,'#ffd486');
        }
        place(0,kind==='box'?-11:0,kind==='box' ? .94:1,-.16);
        box(-19,-14,38,32,3,'#9b4e2a',navy,2);
        for(let i=-1;i<=1;i++){
          const y=i*10-1;
          box(-19,y-5,38,10,1,i===0?'#e69247':'#ffbe64','#914924',1.4);
          path([-15,y-2,1+i*5,y-1,9,y-2],null,'#ffe2a5',1.7);
        }
        pop();
      }else if(kind==='trash'){
        path([-6,-11,-11,-21,0,-18,10,-22,6,-10,16,1,18,13,10,18,-12,18,-18,11,-16,1],'#49536a',navy,2.5);
        path([-12,10,-12,3,-6,-5],null,'#8793a5',4);
        path([9,0,13,10,5,13],null,'#29374f',3);
        box(-8,-13,16,5,2,'#ffd154',navy,1.4);
      }else if(kind==='bin'){
        for(const side of [-1,1])oval(side*12,20,5,5,navy);
        box(-18,-14,36,34,4,'#187061',navy,2.8);
        box(-16,-11,29,28,2,'#38b577');
        for(let j=-1;j<=1;j++)box(j*8-2,-5,4,17,2,'#1a8559');
        box(-12,-24,24,8,2,'#27996a',navy);
        box(-22,-20,44,10,3,'#64df94',navy,2.5);
        path([-17,-17,17,-17],null,'#bfffc8',2);
      }
      pop();
    }
    function worker(i,x,y,k,walk,look,lean=0){
      const fox=i===0,coat=fox?'#df582c':'#188d9d',fur=fox?'#f78c47':'#9aaebe';
      const hat=fox?'#ffba24':'#3acfd2',rim=fox?'#d07918':'#19869c';
      place(x,y,k,lean);
      place(0,-Math.abs(walk)*3);
      for(const side of [-1,1]){
        box(side*10-8,12+side*walk*5,16,12,5,'#624137',navy,2.3);
        oval(side*19,6+side*walk*4,7,10,coat,navy,2.3);
        oval(side*19,10+side*walk*4,6,6,cream,navy,2);
      }
      box(-17,-4,34,23,8,coat,navy,2.4);
      box(-12,1,24,17,4,'#244663',navy);
      for(const side of [-1,1])oval(side*8,7,2,2,gold);
      box(-6,10,12,5,1,'#527c97');
      place(look.x*2,look.y*1.5-2);
      for(const d of [-1,1]){
        if(fox){
          path([d*10,-24,d*22,-37,d*25,-11],fur,navy,2.4);
          path([d*15,-23,d*21,-30,d*22,-18],'#b34e36');
        }else{
          oval(d*19,-23,9,10,fur,navy,2.4);oval(d*19,-24,5,6,'#505270');
        }
      }
      oval(0,-10,24,18,fur,navy,2.6);
      for(const d of [-1,1]){
        oval(d*10,-4,12,9,cream,null,0,d*.16);
        if(!fox)oval(d*11,-9,11,7,'#374661',null,0,-d*.24);
        const ex=d*10+look.x*3,ey=-9+look.y*2;
        oval(ex,ey,3.5,4.5,'#142637');oval(ex-1,ey-1.4,1.25,1.25,'#fff');
        oval(d*16,-3,3.7,1.8,'#ff9e80');
      }
      oval(0,-3,8,6,cream);oval(look.x*1.7,-5,4,2.8,navy);
      path([-3,-1,0,.5,3,-1],null,navy,1.35);
      box(-20,-39,40,22,13,hat,navy,2.5);
      box(-5,-41,10,20,4,hat,rim,1.6);
      box(-3,-39,3,12,1,'#ffffff70');
      path([-16,-27,-14,-32,-10,-34],null,'#ffffff9a',3);
      box(-24,-24,48,8,4,rim,navy,2.2);
      box(-21,-23,41,3,1,hat);box(-6,-34,12,10,3,cream,navy,1.4);
      path([-3,-29,0,-32,3,-29,3,-26,-3,-26],coat);
      pop();pop();pop();
    }
    function backdrop(){
      const sky=c.createLinearGradient(0,0,1180,740);
      sky.addColorStop(0,'#115369');sky.addColorStop(1,'#13394e');
      box(0,0,1240,720,0,sky);
      for(let x=0;x<1240;x+=24)box(x,0,1,720,0,'#71d6e816');
      for(let y=0;y<720;y+=24)box(0,y,1240,1,0,'#71d6e816');
      for(let x=0;x<1240;x+=120)for(let y=0;y<720;y+=120){
        box(x-4,y,9,1,0,'#95e5f25c');box(x,y-4,1,9,0,'#95e5f25c');
      }
    }
    function room(s){
      const l=layouts[s.level];
      backdrop();
      place(LEFT,TOP);
      box(-6,-17,918,636,15,'#041c313d');
      box(-4,-18,908,628,12,'#9a523c',navy,5);
      box(-3,-12,906,615,10,'#e2c59b');
      for(let i=0;i<l.grid.length;i++){
        const a=center(i),x=60*a.x,y=60*a.y,v=l.grid[i];
        place(x,y);
        const damaged=s.floors.includes(i),wood=v==='~'&&!damaged;
        box(-29,-29,59,59,3,damaged?'#94756a':(i%2?'#f8e7c9':'#f3dcbb'));
        if(wood){
          for(let j=-1;j<=1;j++){
            box(-29,j*19-9,58,19,1,j?'#dc893d':'#f5a958','#af6636',1.5);
            path([-24,j*19,5,j*19+3,23,j*19],null,'#c27832',1.6);
            path([-27,j*19-6,26,j*19-6],null,'#ffd994',1);
          }
        }else if(damaged){
          box(-26,-26,52,52,4,'#b3957a');
          c.setLineDash([6,5]);box(-24,-24,48,48,3,null,'#ffdb75',2);c.setLineDash([]);
          path([-15,-24,-8,-15,-10,-10,0,-2,-2,9,9,23],null,'#69483e',3);
          path([-3,-5,6,-10,20,-7],null,'#805848',2);
          for(let j=0;j<3;j++)box(8+j*5,7-j*3,4,4,1,'#876256');
        }else{
          box(-26,-27,52,2,1,'#fffae8aa');
          oval(16,-14,2,1,'#d4b07852');oval(10,-10,1,1,'#d4b07852');
          if('#PW'.includes(l.grid[i-WIDTH]||' '))box(-30,-30,60,7,0,'#57251d1e');
        }
        pop();
      }
      for(let i=0;i<l.grid.length;i++){
        const a=center(i),v=l.grid[i];
        place(a.x*60,a.y*60);
        if('#WP'.includes(v)){
          const raw=s.walls.includes(i),painted=v==='P'&&!raw;
          const top=painted?'#58caff':raw?'#fff4cd':'#ffc994';
          box(-30,-25,60,57,4,painted?'#16588a':'#a85f48','#6d433a',2);
          box(-29,7,58,18,1,painted?'#187fc6':raw?'#e9a863':'#d38a61');
          box(-30,-45,60,58,4,top,painted?'#155487':'#9d5945',2);
          box(-27,-42,54,5,2,painted?'#acfaff':'#ffe6c0');
          if(v==='W'){
            box(-24,-32,48,38,3,'#b6edff','#754d41',2);
            for(let k=-1;k<=1;k+=2)path([k*10-8,1,k*10+2,-28],null,'#ffffff99',4);
            box(-2,-32,4,38,1,cream);box(-25,-16,50,4,1,cream);
            box(-27,3,54,7,2,cream,'#915f47',1.6);
          }else if(raw){
            c.setLineDash([5,4]);box(-24,-39,48,46,4,null,'#397bab',2);c.setLineDash([]);
            splat(0,-16,.53,blue);prop('roller',1,-14,.53,0,.48);
          }else if(painted){
            path([-10,-17,-3,-9,13,-25],null,cream,4);
          }else{
            box(-24,-34,48,40,4,null,'#ebaa77',1.8);
            path([-18,-27,16,-27],null,'#ffdcaa',2);
          }
        }
        if(v==='S'){
          box(-29,-19,58,48,9,'#954137',navy,2.5);
          box(-27,-23,54,41,8,l.accent,navy);
          box(-27,-29,54,14,6,'#ffac82',navy);
          for(const side of [-1,1])box(side*22-6,-14,12,33,6,'#fa8765',navy);
          place(0,0,1,.17);box(-10,-10,20,20,4,cream,'#aa6e4d',2);pop();
        }
        if(v==='+'){
          oval(1,16,24,12,'#5e381e38');
          box(-15,-4,30,26,6,'#ed764d',navy,2);
          oval(0,-5,18,10,'#895735',navy,2);
          for(let j=0;j<7;j++){
            const t=j*tau/7;
            oval(12*Math.sin(t),-13+12*Math.cos(t),9,16,j%2?'#3ab47a':'#7ccf64','#196653',1.6,-t);
          }
          oval(0,-11,8,10,'#bbeb72');
        }
        pop();
      }
      pop();
    }
    return {c,place,pop,box,oval,path,text,star,splat,prop,worker,room,backdrop};
  }


  function team(art,x,y,k,t){
    const {place,pop,path,splat,worker,prop,star,oval}=art;
    place(x,y,k);
    splat(0,1,2.85,'#50c8c8');
    for(const i of [-1,1])star(i*83,-57,10);
    oval(0,45,98,12,'#0b345544');
    worker(0,-38,4,1.63,0,{x:.4,y:.2},-.16);
    worker(1,38,4,1.63,0,{x:-.4,y:.2},.16);
    prop('roller',-77,10,1.7,3,-.5+.09*Math.sin(t*3));
    prop('bucket',1,27,1.54);
    prop('tile',78,20,1.36,0,.37);
    for(const i of [-1,1])path([i*89,-4,i*104,-13,i*98,-1],cream);
    pop();
  }
  function soundBank(){
    const active=new Set();
    function tone(from,to,duration,gain,type='sine',delay=0){
      if(document.hidden||D.SFX.isMuted())return;
      const ac=D.getAudioContext();
      if(!ac||ac.state!=='running')return;
      const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
      o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.008);
      g.gain.exponentialRampToValueAtTime(.0001,t+duration);
      o.connect(g);g.connect(D.getAudioMasterBus());
      active.add(o);o.onended=()=>{active.delete(o);o.disconnect();g.disconnect();};
      o.start(t);o.stop(t+duration+.01);
    }
    function play(id){
      if(id==='step')tone(140+Math.random()*25,55,.11,.038,'triangle');
      else if(id==='win'||id==='lose'){
        (id==='win'?[523,659,784,1047,1319]:[392,330,262,196]).forEach((v,i)=>tone(v,v,.5,.085,'triangle',i*.13));
      }else if(id==='paint'||id==='mop'){
        for(let i=0;i<16;i++)tone(260+Math.random()*490,110,.12,.022,'triangle',i*.036);
      }else if(id==='splash'||id==='dip'){
        for(let i=0;i<6;i++)tone(160+i*40,680+i*60,.16,.054,'sine',i*.04);
      }else if(id==='slip')tone(990,132,.39,.066,'triangle');
      else if(id==='throw')tone(302,1215,.21,.058);
      else if(id==='done'||id==='empty'){tone(660,680,.19,.058);tone(990,1100,.24,.045,'sine',.075);}
      else if(id==='lay'||id==='drop')tone(216,52,.15,.13,'triangle');
      else tone(384,802,.14,.07,'triangle');
    }
    return {play,stop(){active.forEach(o=>o.stop());active.clear();}};
  }

  function renderer(canvas){
    const art=painter(canvas);
    const {c,place,pop,box,oval,path,star,splat,text,prop,worker}=art;
    const cache=document.createElement('canvas'),base=painter(cache);
    let lastRoom='',lastRun=-1,poses=[];
    const particles=[];
    function resize(scale){
      const ratio=clamp(scale*(D.Perf.lowFx?1:devicePixelRatio),.75,D.Perf.lowFx?1:1.65);
      canvas.width=cache.width=Math.round(1240*ratio);
      canvas.height=cache.height=Math.round(720*ratio);
      for(const ctx of [c,base.c]){
        ctx.setTransform(canvas.width/1240,0,0,canvas.height/720,0,0);
        ctx.lineJoin=ctx.lineCap='round';
      }
      lastRoom='';
    }
    function burst(type,x,y){
      if(!['pick','take','dip','done','empty','catch','splash','win','slip'].includes(type))return;
      const win=type==='win';
      const n=win?(D.Perf.lowFx?24:72):(D.Perf.lowFx?4:9);
      for(let i=0;i<n;i++)particles.push({
        x:type==='win'?(i%2?852:388):LEFT+x*60,y:type==='win'?387:TOP+y*60,age:0,
        dx:type==='win'?(i%2?1:-1)*Math.random()*350:(Math.random()-.5)*185,dy:-55-Math.random()*(win?500:152),
        color:type==='splash'||type==='dip'?blue:[cream,gold,'#38ddcc','#ff8452'][i%4],life:win?1.45:.48
      });
    }
    function plaque(x,y,w,h){
      box(x,y+7,w,h,20,'#08243e8c');box(x,y,w,h,20,cream,navy,3);
      box(x+7,y+7,w-14,h-14,14,null,'#ebd5af',2);
    }
    function panel(s,t,best){
      const l=layouts[s.level],num=String(s.level+1).padStart(2,'0');
      if(s.phase==='start'){
        plaque(20,28,270,622);
        text('HỢP TÁC   /   2 NGƯỜI',155,65,15,teal);
        place(155,116,1,-.052);
        text('ĐỘI THỢ',0,0,44);text('TÍ HON',0,50,52,'#e65934');pop();
        team(art,155,271,1.07,t);
        text('CĂN HỘ   '+num+' / '+String(layouts.length).padStart(2,'0'),155,363,15,teal);
        text(l.name,155,398,23);
        for(let i=0;i<3;i++)star(125+i*30,432,12,i<best);
        text(l.limit+' giây để bàn giao',155,536,18);
        text('Sơn tường, lát gỗ, dọn sạch.',155,562,15,'#576473','center',700);
        return;
      }
      const sec=s.phase==='win'?Math.floor(s.time+1e-6):Math.ceil(s.time);
      plaque(20,28,270,622);
      text('CĂN HỘ   '+num,155,67,16,teal);
      text(l.name,155,100,23);
      box(39,130,232,88,16,sec<=20?'#cd4739':navy);
      text(Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'),155,177,52,cream);
      box(44,235,222,7,4,'#d3cab6');box(44,235,222*s.time/l.limit,7,4,sec<20?'#ed5b46':teal);
      text('VIỆC CẦN LÀM',46,275,17,navy,'left');
      const rows=[
        ['roller','Sơn xanh',l.walls.length-s.walls.length,l.walls.length],
        ['tile','Lát gỗ',l.floors.length-s.floors.length,l.floors.length],
        ['trash','Dọn rác',s.clean,l.total],
        ['pool','Vũng sơn',s.pools.length]
      ];
      rows.forEach(([kind,label,n,total],i)=>{
        const y=322+i*60,ok=total?n===total:!n;
        if(kind==='pool')splat(63,y,.54,blue);else prop(kind,63,y,.78,1);
        text(label,91,y,17,ok?teal:navy,'left',800);
        text(total?n+'/'+total:String(n),259,y,19,ok?teal:navy,'right');
        if(i<3)box(47,y+29,216,1,0,'#e1cba8');
      });
      box(44,550,222,1,0,'#cfbd9e');
      text('MỐC THỜI GIAN CÒN LẠI',155,579,14,teal);
      for(let j=0;j<3;j++){
        star(52+74*j,611,10,s.time+1e-6>=l.thresholds[j]);
        text(j?l.thresholds[j]+'s':'Xong',68+74*j,612,15,navy,'left');
      }
    }
    function hints(s,online,guest){
      s.players.forEach((p,i)=>{
        const x=20+i*605;
        const action=target(s,p),h=p.hand;
        const tip=i?'Lấy gạch, lát ô nứt':'Lăn → nhúng → sơn';
        const msg=s.phase==='start'?tip:p.slip?'Trượt chân!':p.work?p.work.text+'…':action?.text||
          (h?{roller:h.ink?'Tới ô tường có dấu sơn':'Nhúng vào thùng sơn',bucket:'Đặt thùng hoặc ném',trash:'Bỏ vào thùng xanh',tile:'Tới sàn có vết nứt'}[h.kind]:'Tới gần một món đồ');
        box(x,664,594,48,13,'#092c40');
        box(x+6,670,59,36,10,colors[i]);
        text(online&&i===+guest?'Bạn':'P'+(i+1),x+36,689,17,navy);
        if(online&&i!==+guest){
          text('Đồng đội',x+88,689,17,cream,'left');
        }else{
          const keys=online||i===0?['WASD','E','Q','R']:['↑←↓→','L','K','J'];
          text(keys[0]+'   '+keys[1]+' Làm   '+keys[2]+' Ném   '+keys[3]+' Thả',x+79,689,16,cream,'left',800);
        }
        text(msg,x+575,689,16,'#8be9d3','right',800);
      });
    }
    function draw(s,t,dt,guest,online,best,waiting){
      const id=[s.level,s.walls.length,s.floors.length].join('/');
      if(id!==lastRoom){base.room(s);lastRoom=id;}
      c.drawImage(cache,0,0,1240,720);
      if(lastRun!==s.run){poses=[];lastRun=s.run;particles.length=0;}
      panel(s,t,best);hints(s,online,guest);
      place(LEFT,TOP);
      for(const q of s.pools){
        splat(q.x*60,q.y*60,.97,'#234d93');splat(q.x*60,q.y*60-3,.93,'#209ff2');
      }
      const active=s.phase==='play';
      if(active)s.players.forEach((p,i)=>{
        const a=p.work||target(s,p);
        if(a){
          const y=a.y*60-(a.type==='paint'?16:0);
          const r=27+(D.Perf.lowFx?0:1.7*Math.sin(t*6));
          box(a.x*60-r,y-r,2*r,2*r,10,null,colors[i],4);
        }
      });
      // Dots follow the same collision steps and range as the thrown object.
      if(active)s.players.forEach((p,i)=>{
        if(!p.hand||p.work||p.slip||online&&i!==+guest)return;
        let x=p.x,y=p.y;
        for(let j=1;j<=32;j++){
          x+=p.dx*.2;y+=p.dy*.2;
          if(blocked(layouts[s.level],x,y,.25))break;
          if(Math.hypot(s.players[1-i].x-x,s.players[1-i].y-y)<.61)break;
          if(j>3&&j%2===0)oval(x*60,y*60,3.5,3.5,colors[i],cream,1.5);
        }
      });
      for(const q of s.items){
        if(q.flight)continue;
        const x=q.x*60,y=q.y*60;
        oval(x,y+15,24,10,'#70482c42');
        prop(q.kind,x,y-2+Math.sin(t*3+x)*1.8,1.04,q.ink);
      }
      s.players.forEach((p,i)=>{
        const f=poses[i]||(poses[i]={x:p.x,y:p.y});
        const k=guest?1-Math.exp(-dt*30):1;
        if(f.hand!==p.hand?.kind){f.hand=p.hand?.kind;f.lift=1;}
        f.lift=Math.max(0,(f.lift||0)-dt*5);
        f.x+=(p.x-f.x)*k;f.y+=(p.y-f.y)*k;
        const x=f.x*60,y=f.y*60;
        oval(x,y+12,25,11,'#5e342641');
        oval(x,y+10,23,10,null,colors[i],3);
        place(x,y,1,Math.atan2(p.dy,p.dx));
        path([31,-7,42,0,31,7],colors[i],navy,2);pop();
        const bounce=p.work?Math.sin(t*21)*.09:0;
        const walk=Math.hypot(p.vx,p.vy)>.4?Math.sin(p.step*Math.PI):0;
        worker(i,x,y-4+Math.sin(t*3+i)*1.5,.89,walk,p,p.slip?1.3*Math.sin(p.slip/.46*Math.PI):bounce);
        if(p.hand){
          const dir=p.dx<0?-1:1;
          const lift=Math.sin(f.lift*Math.PI);
          const stroke=p.work?Math.sin(t*18):0;
          prop(p.hand.kind,x+dir*(20+stroke*4),y+7-lift*9+walk*2-stroke*5,
            .68+lift*.11,p.hand.ink,.1+stroke*.46+walk*.08);
          if(p.hand.kind==='roller'){
            box(x-14,y+20,28,10,5,navy);
            for(let j=0;j<3;j++)oval(x-8+j*8,y+25,3,3,p.hand.ink>j?'#55caff':'#617789');
          }
        }
        if(p.work){
          box(x-26,y-58,52,11,5,navy);box(x-23,y-55,46*p.work.progress,5,3,'#8ff2b8');
        }else{
          box(x-15,y-62,30,19,7,colors[i],navy,1.6);
          text('P'+(i+1),x,y-52,13);
        }
      });
      for(const q of s.items)if(q.flight){
        const x=q.x*60,y=q.y*60,age=q.flight.age;
        oval(x,y+9,14,6,'#50322345');prop(q.kind,x,y-8-45*Math.sin(age/.53*Math.PI),1,q.ink,age*8);
      }
      pop();
      if(s.phase==='win'||s.phase==='lose'){
        const win=s.phase==='win';
        box(0,0,1240,720,0,'#05283c99');plaque(372,130,496,455);
        text(layouts[s.level].name.toUpperCase(),620,181,18,teal);
        text(win?'Nhà mới tinh!':'Hết giờ rồi!',620,240,43);
        for(let j=0;j<3;j++)star(532+j*88,320+(j===1?-11:0),j===1?47:38,j<s.stars);
        text(win?'Bàn giao sớm '+Math.floor(s.time+1e-6)+' giây':'Còn '+(s.walls.length+s.floors.length+layouts[s.level].total-s.clean+s.pools.length)+' việc cần làm',620,401,22);
        if(guest)text('Chờ chủ phòng chọn màn',620,486,19,teal);
      }
      for(let j=particles.length-1;j>=0;j--){
        const q=particles[j];q.age+=dt;
        if(q.age>=q.life){particles.splice(j,1);continue;}
        place(q.x+q.dx*q.age,q.y+q.dy*q.age+335*q.age*q.age,1,q.age*9);
        box(-4,-5,8,10,2,q.color);pop();
      }
      if(waiting){
        box(450,330,340,62,14,navy);text('Đang chờ đồng đội kết nối…',620,362,19,cream);
      }
    }
    return {draw,resize,burst};
  }


  D.createRepairCrew=function(container,opts){
    const online=opts.mode==='online', guest=online&&opts.netRole==='guest',net=D.Net;
    const root=document.createElement('section');
    root.className='fixit';
    root.innerHTML='<div class="fix-board"><canvas aria-label="Đội Thợ Tí Hon"></canvas><div class="fix-controls"></div></div>';
    container.append(root);
    const board=root.firstElementChild,canvas=board.firstElementChild,buttons=board.lastElementChild;
    const view=renderer(canvas),audio=soundBank(),events=new AbortController();
    const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal});
    const bar=document.getElementById('main-topbar');
    function fit(){
      root.style.height=Math.max(290,innerHeight-bar.offsetHeight)+'px';
      const scale=Math.min(root.clientWidth/1240,root.clientHeight/720);
      board.style.transform='translate(-50%,-50%) scale('+scale+')';
      view.resize(scale);
    }
    const resize=new ResizeObserver(fit);
    listen(document,'fullscreenchange',fit);
    resize.observe(bar);resize.observe(container);listen(window,'resize',fit);fit();
    const keys=new Set(),queues=[[],[]];
    const best=level=>D.Progress.getGame('suanha').stages[level]?.stars||0;
    // Carry best results across restarts, including a lost final snapshot.
    const results={};
    function saveResult(level,stars,time){
      if(!layouts[level]||!Number.isInteger(stars)||stars<1||stars>3||
        !Number.isFinite(time)||time<=0||time>layouts[level].limit+.01)return;
      const old=results[level];
      if(old&&old.stars>=stars&&old.bestTime<=time)return;
      D.Progress.saveStage('suanha',level,{stars,bestTime:time});
      results[level]={stars:Math.max(stars,old?.stars||0),bestTime:Math.min(time,old?.bestTime||Infinity)};
    }
    let s=fresh(0,0,'start'),actionSeq=0,ack=0,serial=0,lastSeq=0,fxId=0,lastFx=0;
    let lastPeer=0,lastSend=-1000,lastMove='',lastMenu='',remote={x:0,y:0},actionAt=0;
    let previous=performance.now(),debt=0,raf,dead=false;
    const timeout=3000;
    const connected=()=>!online||lastPeer>0&&performance.now()-lastPeer<timeout;
    function effect([id,type,x,y]){
      if(id<=lastFx)return;
      lastFx=id;audio.play(type);view.burst(type,x,y);
    }
    function cue(type,x,y){
      const record=[++fxId,type,x,y];
      if(s.events.length>=6)s.events.shift();
      s.events.push(record);effect(record);
    }
    function resetInputs(){
      keys.clear();queues.forEach(q=>q.length=0);remote={x:0,y:0};
    }
    function replace(level,phase){
      if(guest)return;
      ack=0;resetInputs();audio.stop();s=fresh(level,s.run+1,phase);
      debt=0;lastSend=-1000;previous=performance.now();
      audio.play('pick');
    }
    function menu(){
      const key=s.run+'-'+s.phase+'-'+connected();
      if(key===lastMenu)return;
      lastMenu=key;root.dataset.phase=s.phase;root.dataset.level=s.level;
      buttons.replaceChildren();
      function add(id,title,x,y,w,primary=false){
        const b=document.createElement('button');
        b.type='button';b.dataset.fix=id;b.textContent=title;
        b.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px';
        b.classList.toggle('primary',primary);
        if(id==='prev'||id==='next')b.setAttribute('aria-label',id==='prev'?'Căn hộ trước':'Căn hộ sau');
        buttons.append(b);
      }
      if(s.phase==='start'){
        if(guest){
          const msg=document.createElement('div');msg.className='fix-wait';msg.textContent='Chờ chủ phòng bắt đầu';buttons.append(msg);
        }else{
          add('prev','‹',47,461,95);add('next','›',168,461,95);
          if(connected())add('start','Bắt đầu',45,583,220,true);
        }
      }else if(s.phase!=='play'&&!guest){
        const win=s.phase==='win';
        add('again','Chơi lại',411,455,win?190:418,!win);
        if(win)add('advance',s.level===layouts.length-1?'Về màn đầu':'Màn kế tiếp',616,455,213,true);
        add('choose','Chọn căn hộ',515,513,210);
      }
    }
    listen(buttons,'click',e=>{
      const id=e.target.dataset.fix;
      if(guest||!id||D.Pause.isMenuOpen()||(!connected()&&s.phase!=='start'))return;
      if(id==='next'||id==='prev')replace((s.level+(id==='next'?1:-1)+layouts.length)%layouts.length,'start');
      if(id==='choose')replace(s.level,'start');
      if(id==='advance')replace((s.level+1)%layouts.length,'play');
      if((id==='start'||id==='again')&&connected())replace(s.level,'play');
    });
    function direction(i){
      const map=controls[i];
      return {x:+keys.has(map[3])-keys.has(map[1]),y:+keys.has(map[2])-keys.has(map[0])};
    }
    listen(window,'keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,[contenteditable]')||D.Pause.isMenuOpen())return;
      if(s.phase!=='play'||!connected())return;
      const side=controls[0].includes(e.code)?0:1;
      const k=controls[side].indexOf(e.code);
      if(k<0||online&&side===1)return;
      e.preventDefault();
      if(e.repeat||keys.has(e.code))return;
      keys.add(e.code);
      if(k>=4&&queues[side].length<6)queues[side].push({id:++actionSeq,action:k-3});
    });
    listen(window,'keyup',e=>keys.delete(e.code));
    function clearLocal(){
      keys.clear();queues[0].length=0;
      if(!online)queues[1].length=0;
    }
    listen(window,'blur',clearLocal);
    listen(document,'visibilitychange',()=>{
      clearLocal();previous=performance.now();debt=0;
    });

    // Only the host changes inventory, checks collisions or awards stars.
    // A guest repeats each discrete action until its sequence is acknowledged.
    // Echo the newest snapshot so a one-way outage also stops the host clock.
    const sentAt=new Map();
    function exchange(now){
      if(!online)return;
      if(guest){
        const u=direction(0),move=u.x+'/'+u.y,edge=queues[0][0];
        if(now-lastSend<(edge||u.x||u.y?55:225)&&lastMove===move)return;
        lastMove=move;lastSend=now;
        net.send({type:'fix_input',seq:++serial,run:s.run,seen:lastSeq,...u,edge});
      }else if(now-lastSend>=(s.phase==='play'?67:240)){
        lastSend=now;
        sentAt.set(++serial,now);
        for(const [id,at] of sentAt)if(now-at>timeout)sentAt.delete(id);
        net.send({type:'fix_state',seq:serial,ack,state:s,results,force:s.phase!=='play'});
      }
    }
    if(online)net.onMessage(m=>{
      if(dead||!Number.isSafeInteger(m?.seq)||m.seq<=lastSeq)return;
      if(m._fromSeat!=null&&m._fromSeat!==(guest?0:1))return;
      const now=performance.now();
      if(guest){
        const next=m.state;
        if(m.type!=='fix_state'||!Number.isInteger(next?.level)||!layouts[next.level]||
          !Number.isSafeInteger(next.run)||next.run<s.run||!Number.isSafeInteger(m.ack)||
          !['start','play','win','lose'].includes(next.phase)||!Number.isFinite(next.time)||
          next.players?.length!==2||!['players','items','walls','floors','pools','events'].every(k=>Array.isArray(next[k])))return;
        const point=q=>Number.isFinite(q?.x)&&Number.isFinite(q?.y);
        if(!next.players.every(point)||!next.items.every(point)||!next.pools.every(point)||
          !next.events.every(e=>Array.isArray(e)&&Number.isSafeInteger(e[0]))||
          next.time<0||next.time>layouts[next.level].limit)return;
        if(next.run!==s.run||!connected()){resetInputs();audio.stop();}
        s=next;
        while(queues[0].length&&queues[0][0].id<=m.ack)queues[0].shift();
        for(let i=0;i<layouts.length;i++){
          const r=m.results?.[i];
          if(r)saveResult(i,r.stars,r.bestTime);
        }
        s.events.forEach(effect);
      }else{
        if(m.type!=='fix_input'||!Number.isFinite(m.x)||!Number.isFinite(m.y)||
          !sentAt.has(m.seen)||now-sentAt.get(m.seen)>timeout||m.run!==s.run)return;
        if(s.phase==='play'){
          remote={x:Math.sign(m.x),y:Math.sign(m.y)};
          const e=m.edge;
          if(Number.isSafeInteger(e?.id)&&e.id>ack&&!queues[1].length&&[1,2,3].includes(e.action)){
            queues[1].push({id:e.id,action:e.action});
          }
          actionAt=now;
        }
      }
      lastPeer=now;lastSeq=m.seq;
    });
    function update(now){
      if(dead)return;
      const dt=clamp((now-previous)/1000,0,1);
      previous=now;
      if(online&&!connected())resetInputs();
      if(D.Pause.isMenuOpen())clearLocal();
      if(online&&!guest&&now-actionAt>440){remote={x:0,y:0};queues[1].length=0;}
      if(!guest&&s.phase==='play'&&!D.Pause.isPaused()&&connected()){
        debt+=dt;
        const inputs=[direction(0),online?{...remote}:direction(1)];
        while(debt>=1/60&&s.phase==='play'){
          const edge=queues[1].shift();
          inputs[0].action=queues[0].shift()?.action;
          inputs[1].action=edge?.action;
          tick(s,inputs,1/60,cue);debt-=1/60;
          if(online&&edge){ack=edge.id;lastSend=-1000;}
          if(s.phase==='win')saveResult(s.level,s.stars,layouts[s.level].limit-s.time);
          if(s.phase!=='play')lastSend=-1000;
        }
      }
      exchange(now);
      if(document.hidden)return;
      menu();
      view.draw(s,now/1000,Math.min(dt,.1),guest,online,s.phase==='start'?best(s.level):0,!connected());
    }
    function frame(now){
      if(dead)return;
      if(!document.hidden)update(now);
      if(!dead)raf=requestAnimationFrame(frame);
    }
    const background=online?setInterval(()=>{if(document.hidden){keys.clear();update(performance.now());}},100):null;
    raf=requestAnimationFrame(frame);
    return {
      restart(){
        if(guest){D.toast('Chủ phòng có thể bắt đầu lại.');return;}
        replace(s.level,'start');
      },
      destroy(){
        if(dead)return;
        dead=true;events.abort();clearInterval(background);cancelAnimationFrame(raf);
        if(online)net.onMessage(null);
        resize.disconnect();audio.stop();root.remove();
      }
    };
  };
})(window.DuoArena=window.DuoArena||{});
