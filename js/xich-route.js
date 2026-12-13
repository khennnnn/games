// Xích Cùng Nhau · the Windpost expedition. One clock for platforms, players and links.
(function(D){
  'use strict';
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),step=1/90;
  const zones=['Phế tích Bình Minh','Phố Mái Đồng','Cảng Cần Cẩu','Thác Ngọc Bích','Quần Đảo Trôi','Thành Phố Mây','Đỉnh Thiên Giới'];
  const modes=['Beginner','Normal','Hardcore','Speedrun'];
  // Lateral offset, forward spacing, rise, usable width, depth and motion.
  const sections=[
    [[0,4,.8,4.6,3.3],[1.6,3.8,1,3.5,3.2],[2.5,3.4,1.15,3,3],[-1,4.2,.9,4.3,3.6],[-2,4,1.2,2.65,3.1],[-2.6,3.3,1,3,2.8],[0,4.3,1.2,3,3.2],[1,4.4,1.1,5.8,4.4]],
    [[2.7,3.3,1.1,4.5,2.5],[1,4.3,1.2,2.8,3,'slide'],[-2,3.5,1.3,3.4,2.2],[-2.7,3.5,.9,4.6,3.4],[0,4.5,1.1,2,4.2],[2.8,3.6,.9,2.6,2.6,'lift'],[2,3.5,1.2,4,2.4],[-1.6,4.1,1.45,5.5,4.5]],
    [[-2.4,3.6,1,2,4.1],[-1,4.5,1.2,3,2.7,'slide'],[2.3,3.3,1.2,4.4,1.9],[2.3,3.6,1.2,4.5,3.5],[0,4.3,1,2.4,3.3,'swing'],[-2.1,3.6,1.1,2.8,2.6,'lift'],[-1.6,3.8,1,1.8,3.9],[0,4.5,1.35,6,4.2]],
    [[-2.8,3.4,1.1,3.2,2.8],[-2,3.6,1.4,3,2.6,'slick'],[1.3,4.2,1,3,3,'slick'],[2.4,3.5,1.1,4.1,3.2],[2.9,3.3,1.2,2.6,2.6,'swing'],[1.8,3.6,.85,2.3,2.9,'lift'],[-1.6,4,1.2,2.4,2.8,'slick'],[-2.6,3.4,1.2,5.5,4.1]],
    [[0,4.6,1.3,3,3,'wind'],[2.1,3.7,1.15,3,3,'slide'],[2.9,3.3,1.35,2.2,2.5],[1,4.1,1,4.2,3.5],[-2.8,3.3,1.4,2.3,2.6,'wind'],[-2,3.9,1,3.4,2.1,'wind'],[-2,3.6,1.2,2.4,3.2,'swing'],[1,4.3,1,5.2,4.4]],
    [[2.5,3.8,1.2,3.5,2.6,'fade'],[1.5,3.8,1.2,2.9,2.8,'fade'],[-2.6,3.6,1.2,3.1,2.6,'lift'],[-2.5,3.7,1.15,4.4,3.5],[-1.7,4,1.5,2.4,2.8,'slide'],[2.2,3.8,1.1,3,2.7,'fade'],[2.5,3.5,1.35,2.1,2.7,'fade'],[1,4.4,1.25,5.4,4.4]],
    [[-2.3,3.9,1.35,2.3,2.7,'wind'],[-2.5,3.3,1,2.2,3,'lift'],[0,4.4,1.2,2,2.6,'swing'],[2.6,3.6,1.35,4.3,3.6],[2,4,1.35,2.5,2.8,'fade'],[-1.9,3.9,1.2,2.3,2.5,'fade'],[-1.8,3.8,1.15,2.6,2.6,'slide'],[0,5,1.4,8,6]]
  ];
  let x=0,y=0,z=0;
  const route=[];
  function add(zone,w,d,type=''){
    const i=route.length;
    route.push({i,x,y,z,bx:x,by:y,w,d,zone,type,dx:0,dy:0});
  }
  add(0,7,6);
  sections.forEach((rows,k)=>rows.forEach(([a,b,h,w,d,t])=>{x+=a;z-=Math.max(b,(route[route.length-1].d+d)*.5+.55);y+=h;add(k,w,d,t);}));
  const finish=route.length-1;
  function motion(q,t){
    const wave=Math.sin(t*1.36+q.i*1.93);
    const x=q.bx+wave*(q.type==='slide'?1.32:q.type==='swing'?1.76:0);
    const y=q.by+(q.type==='lift'?.55*wave:q.type==='swing'?.26*wave*wave:0);
    q.dx=x-q.x;q.dy=y-q.y;q.x=x;q.y=y;
    q.wind=q.type==='wind'?Math.sin(t*1.7+q.i)*2.65:0;
  }
  const sync=t=>route.forEach(q=>motion(q,t));
  const contains=(q,p,r=.12)=>Math.abs(q.x-p.x)<=q.w/2+r&&Math.abs(q.z-p.z)<=q.d/2+r;
  const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
  const interval=[4,8,0,8],lengths=[6.4,6,5.55,6];
  function create(n,mode,run){
    const s={mode,run,time:0,save:0,falls:0,done:false,fade:{},people:Array.from({length:n},()=>({jump:0,land:0}))};
    sync(0);reset(s,false);return s;
  }
  function reset(s,count=true){
    if(count)s.falls++;
    const q=route[s.save];s.fade={};
    s.people.forEach((p,i)=>Object.assign(p,{x:q.x+(i-(s.people.length-1)*.5)*Math.min(1.38,(q.w-.95)/3),y:q.y,z:q.z,vx:0,vy:0,vz:0,
      yaw:Math.PI,base:q.i,high:q.i,air:0,buffer:0,pull:false,brace:false,rescue:-1,slip:0}));
  }
  function onGround(s,p,oldY){
    for(const q of route){
      if(Math.abs(p.z-q.z)>3.2||!contains(q,p)||s.fade[q.i]>0&&s.fade[q.i]<=s.time)continue;
      if(oldY>=q.y-q.dy-.035&&p.y<=q.y+.001&&p.vy<=0){
        if(p.air>.1)p.land++;
        p.y=q.y;p.vy=0;p.base=q.i;p.high=Math.max(p.high,q.i);p.air=0;p.rescue=-1;
        if(q.type==='fade'&&!s.fade[q.i])s.fade[q.i]=s.time+(s.mode===0?4:2.5);
        return;
      }
    }
  }
  function ledges(s,p){
    // Keep a dangling climber outside the lip until the partner has hoisted them above it.
    for(const q of route){
      if(p.y>=q.y-.04||Math.abs(p.z-q.z)>3.4||s.fade[q.i]<=s.time)continue;
      const anchor=s.people.some((other,i)=>other.base===q.i&&Math.abs(i-s.people.indexOf(p))===1);
      if(!anchor&&p.y<q.y-(q.zone===1?4.3:.63))continue;
      const x=p.x-q.x,z=p.z-q.z,w=q.w/2+.18,d=q.d/2+.18;
      if(Math.abs(x)>=w||Math.abs(z)>=d)continue;
      if(w-Math.abs(x)<d-Math.abs(z)){p.x=q.x+Math.sign(x||1)*w;p.vx=0;}
      else {p.z=q.z+Math.sign(z||1)*d;p.vz=0;}
    }
  }
  function walk(s,p,u,h){
    const floor=route[p.base],oldY=p.y;
    if(floor){
      p.x+=floor.dx;p.y+=floor.dy;
      if(!contains(floor,p)||s.fade[p.base]<=s.time){p.base=-1;p.air=.01;}
    }
    p.pull=!!u.pull;p.brace=!!(p.base>=0&&(u.brace||p.pull));
    if(u.jump)p.buffer=.14;
    if(p.buffer>0&&p.air<.115&&p.vy<=0){
      p.vy=10.4;p.jump++;p.base=-1;p.air=.13;p.buffer=0;p.brace=false;
    }
    p.buffer=Math.max(0,p.buffer-h);
    let ax=u.x||0,az=u.z||0;
    const helper=s.people[p.rescue];
    if(helper&&helper.base>=0&&helper.pull&&p.base<0){
      ax=clamp((helper.x-p.x)*.55,-1,1);az=clamp((helper.z-p.z)*.55,-1,1);
      if(p.y<helper.y+.1)p.vy=Math.min(9,p.vy+65*h);
    }
    const m=Math.hypot(ax,az),speed=(p.brace?.9:6.45)/Math.max(1,m);
    if(m>.04)p.yaw=Math.atan2(ax,az);
    const k=Math.min(1,h*(p.brace?35:p.base<0?9:floor?.type==='slick'?5:21));
    p.vx+=(ax*speed-p.vx)*k;p.vz+=(az*speed-p.vz)*k;
    if(!p.brace&&floor?.wind)p.vx+=floor.wind*k;
    p.x+=p.vx*h;p.z+=p.vz*h;
    if(p.base>=0&&contains(floor,p))return;
    p.base=-1;p.air+=h;p.vy=Math.max(-28,p.vy-22*h);p.y+=p.vy*h;
    onGround(s,p,oldY);
  }
  // Unilateral constraints: links can go slack. Bracing shifts the load onto the landing.
  function tether(a,b,limit){
    const d=gap(a,b);if(d<=limit)return;
    const nx=(b.x-a.x)/d,ny=(b.y-a.y)/d,nz=(b.z-a.z)/d;
    const weight=p=>p.brace ? .003 : p.base>=0 ? .19 : 1;
    const r=weight(a)/(weight(a)+weight(b));
    const speed=Math.max(0,(b.vx-a.vx)*nx+(b.vy-a.vy)*ny+(b.vz-a.vz)*nz);
    function adjust(p,f){
      p.x+=nx*f*(d-limit);p.z+=nz*f*(d-limit);
      p.vx+=nx*f*speed;p.vz+=nz*f*speed;
      if(p.base<0){p.y+=ny*f*(d-limit);p.vy+=ny*f*speed;}
      else if(!contains(route[p.base],p)){p.base=-1;p.air=.01;}
    }
    adjust(a,r);adjust(b,r-1);
  }
  function tick(s,inputs){
    if(s.done)return;
    s.time+=step;sync(s.time);
    for(const i in s.fade)if(s.time>s.fade[i]+2.4)delete s.fade[i];
    const ps=s.people,limit=lengths[s.mode];
    ps.forEach((p,i)=>{
      const u=inputs[i]||{};
      if(u.pull&&p.base>=0)for(const other of [ps[i-1],ps[i+1]]){
        if(other&&other.base<0&&other.y<p.y-.45)other.rescue=i;
      }
      walk(s,p,u,step);
    });
    const before=ps.map(p=>p.y);
    // Resolve contact before pulling on the next link. Alternate directions so
    // the last courier is not permanently favoured during a three-way fall.
    for(const p of ps)if(p.base<0)ledges(s,p);
    for(let j=0;j<8;j++){
      let tight=false;
      for(let k=1;k<ps.length;k++){
        const i=j%2?ps.length-k:k;
        if(gap(ps[i-1],ps[i])>limit+.0002){tether(ps[i-1],ps[i],limit);tight=true;}
      }
      if(!tight)break;
      for(const p of ps)if(p.base<0)ledges(s,p);
    }
    // In a narrow gap a hanging player cannot move horizontally into the wall.
    // The remaining length therefore limits the vertical drop.
    for(let j=0;j<ps.length;j++)for(let i=1;i<ps.length;i++){
      const a=ps[i-1],b=ps[i],low=a.y<b.y?a:b,top=a.y<b.y?b:a;
      if(low.base>=0||gap(a,b)<=limit+.001)continue;
      const left=limit*limit-(a.x-b.x)**2-(a.z-b.z)**2;
      if(left>0){low.y=top.y-Math.sqrt(left);low.vy=Math.max(low.vy,top.vy);}
    }
    ps.forEach((p,i)=>{
      if(p.base<0)onGround(s,p,before[i]);
      const q=route[p.base];
      p.slip=q?clamp(1-Math.min(q.w/2-Math.abs(p.x-q.x),q.d/2-Math.abs(p.z-q.z))*3,0,1):0;
    });
    if(ps.every(p=>p.base===finish)){s.done=true;return;}
    const progress=Math.min(...ps.map(p=>p.high)),every=interval[s.mode];
    if(every&&progress<finish)s.save=Math.max(s.save,Math.floor(progress/every)*every);
    if(ps.every(p=>p.base<0&&p.vy<0&&p.air>1.28)||ps.some(p=>p.y<-12))reset(s);
  }
  // Follow the expedition leader one landing at a time, aiming ahead of moving decks.
  function pilot(s,i,lead=false){
    const p=s.people[i],q=route[p.high];
    if(!lead&&p.base>=0&&s.people.some((a,j)=>Math.abs(j-i)===1&&a.y<p.y-1.05&&a.base<0))return {pull:true};
    const go=lead||s.people.some(a=>a.high>p.high||a.high===p.high&&a.z<q.z-2.2);
    let target=q,jump=false;
    if(p.high<finish&&(go||p.base<0)&&p.y>q.y-.5){
      const next={...route[p.high+1]};
      motion(next,s.time+(p.base>=0?.8:clamp((p.vy+Math.sqrt(Math.max(0,p.vy*p.vy+44*(p.y-next.y))))/22,0,.84)));
      target=next;
      const d=Math.hypot(next.x-p.x,next.z-p.z);
      jump=p.base>=0&&(d<4.42||!contains(q,p,-.22));
    }
    const f=p.base<0 ? .92:.63;
    const lane=lead?0:Math.min(target.w*.32,1.37)*(i%2?1:-1);
    return {x:(target.x+lane-p.x)*f,z:(target.z-p.z)*f,jump};
  }
  D.SkyRoute={zones,modes,step,route,finish,create,tick,pilot,gap,reset,sync,interval,lengths,clamp};
})(window.DuoArena);
