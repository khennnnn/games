(function (D) {
  'use strict';
  const names=['Vịt con','Ba lô','Xương rồng','Địa cầu','Ghế đẩu','Sách','Hộp quà'];
  const colors=['#ffba47','#50dedc','#ff8094','#bda0ff'];
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  const tau=Math.PI*2;
  const desks=[[-5,-2],[0,-2],[5,-2],[-5,2],[0,2],[5,2]];
  const shelves=[[-7.2,-6.2],[7.2,-6.2],[-7.2,6.2],[7.2,6.2]];
  const solid=desks.map(([x,z])=>({x,z,w:1.29,d:.72})).concat(
    shelves.map(([x,z])=>({x,z,w:1.53,d:.55})));
  function free(x,z,r=.4) {
    return Math.abs(x)<9-r && Math.abs(z)<7-r &&
      !solid.some(b=>Math.abs(x-b.x)<b.w+r && Math.abs(z-b.z)<b.d+r);
  }
  function move(p,dx,dz,dt) {
    const len=Math.hypot(dx,dz);
    if(!len)return;
    const speed=(p.kind<0?4.85:3.9)*dt/len;
    const x=p.x+dx*speed,z=p.z+dz*speed;
    if(free(x,p.z)) p.x=x;
    if(free(p.x,z)) p.z=z;
    p.yaw=Math.atan2(dx,dz);
  }
  function inReach(p,q) {
    if(dist(p,q)>2.95) return false;
    for(let i=1;i<10;i++) if(!free(p.x+(q.x-p.x)*i/10,p.z+(q.z-p.z)*i/10,.04))return false;
    return true;
  }

  // All classroom pieces are built locally. Batch each rigid model once, including its vertex colours.
  function classroom(T,canvas) {
    const low=D.Perf.lowFx;
    const renderer=new T.WebGLRenderer({canvas,antialias:!low,alpha:false});
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(47,1,.1,85);
    scene.fog=new T.Fog(0xb5e5f4,19,42);
    const sun=new T.DirectionalLight(0xffebc2,2.08);
    sun.position.set(7,11,-4);
    scene.add(new T.HemisphereLight(0xfffafa,0xffcfbb,1.88),sun);
    const mat=new T.MeshLambertMaterial({vertexColors:true});
    const geometries=new Set(), materials=new Set([mat]);
    function geo(g){geometries.add(g);return g;}
    const cube=geo(new T.BoxGeometry()), sphere=geo(new T.SphereGeometry(1,12,8));
    const tube=geo(new T.CylinderGeometry(1,1,1,18)), pot=geo(new T.CylinderGeometry(1,.72,1,16));
    const cone=geo(new T.ConeGeometry(1,1,12)), ring=geo(new T.TorusGeometry(1,.095,6,28));
    const soft=geo(new T.BoxGeometry(1,1,1,4,4,4));
    const vs=soft.attributes.position;
    for(let i=0;i<vs.count;i++){
      const v=new T.Vector3().fromBufferAttribute(vs,i), inner=v.clone().clampScalar(-.34,.34);
      v.sub(inner).normalize().multiplyScalar(.16).add(inner);
      vs.setXYZ(i,v.x,v.y,v.z);
    }
    soft.computeVertexNormals();
    function model(build) {
      const xyz=[], norms=[], rgb=[], indices=[];
      const v=new T.Vector3(), normal=new T.Matrix3(), m=new T.Matrix4();
      function part(shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
        const c=new T.Color(color);
        m.makeRotationFromEuler(new T.Euler(rx,ry,rz)).scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
        normal.getNormalMatrix(m);
        const {position,normal:n}=shape.attributes;
        const offset=xyz.length/3;
        for(let i=0;i<shape.index.count;i++)indices.push(offset+shape.index.getX(i));
        for(let j=0;j<position.count;j++){
          v.fromBufferAttribute(position,j).applyMatrix4(m);
          xyz.push(v.x,v.y,v.z);
          v.fromBufferAttribute(n,j).applyMatrix3(normal).normalize();
          norms.push(v.x,v.y,v.z);
          rgb.push(c.r,c.g,c.b);
        }
      }
      build(part);
      const g=geo(new T.BufferGeometry());
      for(const [k,a] of [['position',xyz],['normal',norms],['color',rgb]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
      g.setIndex(indices);
      return g;
    }
    const object=(g,x=0,y=0,z=0,parent=scene)=>{
      const mesh=new T.Mesh(g,mat); mesh.position.set(x,y,z);parent.add(mesh);return mesh;
    };
    const white='#fff5cc',ink='#27243b',teal='#158592',gold='#ffb329',rust='#be5537',mint='#60d8b1';
    const paint=['#f15b51','#2dbbb8','#ffd453','#9b7bd8','#4386dc'];
    const library=names.map((_,k)=>model(p=>{
      if(k===0) {
        p(sphere,gold,0,.32,0,.48,.32,.5);
        p(sphere,'#ffdb39',0,.65,.16,.355,.34,.33);
        p(sphere,'#ff7620',0,.59,.46,.21,.087,.16);
        p(sphere,gold,0,.44,-.4,.15,.13,.25,.56);
        for(const i of [-1,1]){
          p(sphere,ink,i*.205,.72,.41,.043,.058,.042);
          p(sphere,'#ffdb42',i*.4,.35,0,.13,.17,.29,.2);
        }
      }else if(k===1){
        p(ring,rust,0,.91,0,.18,.17,.19);
        p(soft,'#db3d36',0,.51,0,.77,.95,.58);
        p(soft,'#ff6947',0,.34,.29,.63,.37,.2);
        p(soft,ink,0,.43,.395,.53,.033,.03);
        p(soft,'#ff815c',0,.79,.25,.7,.26,.145);
        p(cube,white,0,.76,.34,.18,.12,.025);
        for(const i of [-1,1]) p(soft,rust,i*.21,.52,-.3,.1,.76,.16);
      }else if(k===2){
        p(pot,'#cf6134',0,.23,0,.36,.46,.36);
        p(tube,'#ff9560',0,.43,0,.39,.1,.39);
        p(tube,ink,0,.49,0,.32,.03,.32);
        p(sphere,'#40af6f',0,.78,0,.235,.49,.22);
        for(const i of [-1,1]) {
          p(sphere,mint,.255*i,.8+.08*i,0,.122,.267,.12,0,0,-.54*i);
          for(let j=0;j<3;j++)p(sphere,white,.09*i,.65+.16*j,.2,.018,.025,.017);
        }
        for(let i=0;i<5;i++)p(sphere,'#ff6284',.085*Math.sin(i*1.26),1.24,.085*Math.cos(i*1.26),.07,.073,.069);
      }else if(k===3){
        p(tube,teal,0,.063,0,.36,.115,.36);
        p(tube,gold,0,.19,0,.052,.24,.052);
        p(ring,gold,0,.68,0,.47,.47,.47,0,.64);
        p(sphere,'#388fd5',0,.68,0,.4,.4,.4);
        for(let j=0;j<10;j++){
          const t=j*2.4,h=.255*Math.sin(j*5),r=Math.sqrt(.15-h*h);
          p(sphere,j%3?'#61c581':'#d7e275',r*Math.sin(t),.68+h,r*Math.cos(t),.13,.105,.045,0,t,j);
        }
      }else if(k===4){
        p(tube,'#ed6741',0,.68,0,.47,.15,.47);
        p(tube,'#ffab57',0,.76,0,.405,.04,.405);
        for(const i of [-1,1])for(const j of [-1,1])p(tube,'#98513d',i*.245,.32,j*.245,.06,.66,.06,-.14*j,0,.14*i);
      }else if(k===5){
        for(let j=0;j<4;j++) {
          const y=.093+j*.17,r=.15*Math.sin(j*4);
          p(cube,paint[j],0,y,0,.8,.165,.62,0,r);
          p(cube,white,.02,y,0,.79,.103,.63,0,r);
        }
      }else{
        p(soft,'#794fd2',0,.4,0,.81,.79,.81);
        p(soft,'#ad83ff',0,.73,0,.86,.19,.86);
        for(const i of [-1,1]){
          p(cube,'#ffce4c',0,.425,0,i<0 ? .13:.87,.86,i<0 ? .87:.13);
          p(ring,gold,.115*i,.936,0,.17,.087,.16,0,0,.46*i);
        }
      }
    }));
    const dog=model(p=>{
      p(sphere,teal,0,.62,0,.425,.48,.37);
      p(sphere,white,0,.58,.28,.24,.34,.14);
      p(sphere,'#ffb056',0,.56,-.4,.18,.21,.27);
      p(sphere,'#ef453a',0,.92,0,.48,.14,.43);
      p(soft,'#e03d30',-.24,.79,-.42,.18,.14,.5,.5,-.5);
      p(sphere,'#f49130',0,1.31,0,.63,.54,.55);
      p(sphere,white,0,1.2,.4,.42,.28,.22);
      p(sphere,ink,0,1.27,.612,.108,.067,.065);
      p(sphere,white,0,1.54,.452,.095,.19,.069);
      for(const i of [-1,1]) {
        p(cone,'#f09237',i*.44,1.78,-.055,.27,.7,.22,0,0,-i*.28);
        p(cone,'#ff947e',i*.447,1.8,.075,.148,.46,.09,0,0,-i*.28);
        p(sphere,ink,i*.255,1.415,.467,.065,.09,.057);
        p(sphere,white,i*.255+.019,1.45,.512,.022,.026,.019);
        p(sphere,'#f7ac53',i*.395,.62,.22,.146,.22,.145,i*.25);
      }
      p(sphere,teal,0,1.785,.07,.48,.205,.45);
      p(sphere,'#115965',0,1.72,.36,.46,.065,.32);
      p(sphere,gold,0,1.995,.07,.075,.037,.075);
      p(tube,'#603c28',.5,.79,.44,.058,.56,.058,0,0,-.34);
      p(ring,gold,.66,1.21,.45,.235,.235,.235);
      p(sphere,'#a1edff',.585,1.33,.465,.061,.029,.022,0,0,.61);
    });
    const boot=model(p=>p(sphere,white,0,0,0,.167,.155,.227));
    function texture(w,h,draw) {
      const surface=document.createElement('canvas'); surface.width=w;surface.height=h;
      draw(surface.getContext('2d'),w,h);
      const t=new T.CanvasTexture(surface);t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?1:2;
      return t;
    }
    function panel(parent,w,h,x,y,z,tex,alpha=false) {
      const m=new T.MeshBasicMaterial({map:tex,transparent:alpha,depthWrite:!alpha});
      materials.add(m);
      const mesh=new T.Mesh(geo(new T.PlaneGeometry(w,h)),m);
      mesh.position.set(x,y,z);parent.add(mesh);return mesh;
    }
    const sky=texture(1280,720,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#80c6e6');g.addColorStop(1,'#d2f4f2');
      c.fillStyle=g;c.fillRect(0,0,w,h);
      c.fillStyle='#ffffff58';
      for(let i=0;i<22;i++){
        const x=(i*287)%w, y=(i*79)%h;
        c.beginPath();
        c.ellipse(x,y,64,13,0,0,tau);c.ellipse(x-15,y-10,24,21,0,0,tau);
        c.ellipse(x+14,y-6,19,16,0,0,tau);c.fill();
      }
    });
    scene.background=sky;
    const shade=texture(96,96,c=>{
      const g=c.createRadialGradient(48,48,6,48,48,47);
      g.addColorStop(0,'#472139af');g.addColorStop(.66,'#50203448');g.addColorStop(1,'#28172600');
      c.fillStyle=g;c.fillRect(0,0,96,96);
    });
    const shadow=panel(scene,1.55,1.32,0,.021,0,shade,true);
    shadow.rotation.x=-Math.PI/2;shadow.removeFromParent();
    const floor=texture(1800,1400,(c,w,h)=>{
      c.fillStyle='#a36137';c.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=70)for(let x=-((y/70)%3)*105;x<w;x+=315){
        c.fillStyle=pick(['#e4a660','#efb973','#eeb26d','#eab270']);c.fillRect(x+1,y+1,313,68);
        for(let i=0;i<18;i++){
          c.fillStyle=i%2?'#ffefb52b':'#86371212';
          c.fillRect(x+Math.random()*145,y+Math.random()*68,40+Math.random()*130,1.7);
        }
      }
      for(const [z,color] of [[0,'#268a98'],[4.8,'#d95c47']]){
        c.save();c.translate(900,700+z*100);
        c.fillStyle=color;c.beginPath();c.roundRect(-275,-96,550,192,38);c.fill();
        c.strokeStyle='#ffe6a5';c.lineWidth=4;c.setLineDash([14,9]);c.stroke();c.setLineDash([]);
        for(let i=-2;i<=2;i++){
          c.save();c.translate(i*97,0);c.rotate(.785);c.strokeRect(-23,-23,46,46);c.fillStyle='#f8c15a';c.fillRect(-10,-10,20,20);c.restore();
        }
        c.restore();
      }
      for(let i=0;i<3;i++){
        c.save();c.translate(1800,95+i*475);c.transform(1,-.25,0,1,0,0);
        const g=c.createLinearGradient(-950,0,0,0);
        g.addColorStop(0,'#ffeb9d00');g.addColorStop(1,'#fff6b293');c.fillStyle=g;
        for(let j=0;j<2;j++)for(let k=0;k<2;k++)c.fillRect(-935+k*470,j*160,453,148);
        c.restore();
      }
      for(const b of solid) {
        c.save();c.shadowColor='#6732237a';c.shadowBlur=26;c.shadowOffsetX=-26;c.shadowOffsetY=13;
        c.fillStyle='#7a3a2444';c.fillRect(900+100*(b.x-b.w),700+100*(b.z-b.d),200*b.w,200*b.d);c.restore();
      }
      for(let i=0;i<60;i++){
        c.strokeStyle='#42232e08';c.lineWidth=2;c.strokeRect(i,i,w-2*i,h-2*i);
      }
    });
    panel(scene,18,14,0,0,0,floor).rotation.x=-Math.PI/2;
    object(model(p=>{
      p(cube,'#286276',0,-.3,0,18.3,.56,14.3);
      p(cube,'#9a563b',0,-.08,0,18.13,.13,14.13);
      for(const [x,z] of desks){
        for(const a of [-1,1]) for(const b of [-1,1]) {
          p(cube,'#346579',x+a*1.08,.54,z+b*.54,.115,1.08,.115);
          p(cube,ink,x+a*1.08,.09,z+b*.54,.155,.16,.155);
        }
        p(cube,'#ba6835',x,.88,z,2.33,.33,1.26);
        p(soft,'#ffd085',x,1.13,z,2.61,.2,1.46);
        p(cube,white,x+.35,1.242,z,.66,.016,.46,0,.19);
        p(cube,teal,x-.6,1.263,z-.15,.54,.07,.67,0,-.17);
        p(cube,white,x-.6,1.295,z-.15,.48,.02,.6,0,-.17);
        p(cube,rust,x+.25,1.268,z+.04,.44,.03,.04,0,.39);
      }
      for(const [x,z] of shelves){
        p(cube,'#975237',x,1,z,3,1.97,.95);
        for(let j=0;j<3;j++){
          p(cube,'#ffbf6b',x,j*.65+.09,z,3.12,.14,1.08);
          for(let n=0;n<13;n++){
            const h=.29+.2*Math.random();
            p(cube,paint[(n+j)%5],x-1.28+n*.21,j*.65+.16+h/2,z-.35*Math.sign(z),.185,h,.5);
          }
        }
        p(cube,'#ffc36c',x,2,z,3.15,.14,1.08);
      }
    }));
    for(const [x,z] of shelves) object(library[2],x,2.07,z);
    function mural(side,width) {
      return texture(width*96,480,(c,w,h)=>{
        const sky=c.createLinearGradient(0,0,0,h);
        sky.addColorStop(0,'#4cbde5'); sky.addColorStop(1,'#fffad3');
        c.fillStyle=side%2?'#72ced0':'#6fc1c7';c.fillRect(0,0,w,h);
        c.fillStyle='#368793';c.fillRect(0,326,w,154);
        for(let x=0;x<w;x+=54){c.fillStyle='#ffffff1e';c.fillRect(x,326,4,154);}
        c.fillStyle='#fbc976';c.fillRect(0,317,w,15);c.fillRect(0,456,w,24);
        if(side%2){
          for(let i=0;i<3;i++){
            const x=65+i*445;
            c.fillStyle='#34788e';c.fillRect(x-14,27,372,292);
            c.fillStyle=sky;c.fillRect(x,40,344,254);
            c.fillStyle='#fffdf1';
            for(let j=0;j<8;j++){
              c.beginPath();c.arc(x+45+j*36,196+Math.cos(j+i*4)*27,39,0,tau);c.fill();
            }
            c.fillStyle='#fff4ce';
            c.fillRect(x+164,36,14,260);c.fillRect(x,130,345,13);
            c.lineWidth=12;c.strokeStyle='#fff4ce';c.strokeRect(x,35,344,264);
            c.fillStyle='#ffc471';c.fillRect(x-20,292,385,19);
          }
        }else{
          c.fillStyle='#914a32';c.fillRect(w/2-442,62,884,243);
          c.fillStyle='#ffcd84';c.fillRect(w/2-437,55,874,239);
          c.fillStyle='#1a5454';c.fillRect(w/2-423,68,846,211);
          c.textAlign='center';c.font='italic bold 64px Georgia';c.fillStyle='#fff3c5';
          c.fillText(side?'Giờ ra chơi':'Lớp học Mây',w/2,184);
          c.fillStyle='#a7e9de'; c.font='bold 25px sans-serif';
          c.fillText(side?'01    +    02    =    03':'T R Ố N   T Ì M    /    4 A',w/2,240);
          c.strokeStyle='#f9c76a'; c.lineWidth=5;
          for(const x of [w/2-302,w/2+302]) {
            c.beginPath();
            for(let j=0;j<=10;j++){
              const r=j%2?25:50;
              c.lineTo(x+r*Math.sin(j*tau/10),170-r*Math.cos(j*tau/10));
            }
            c.stroke();
          }
          for(const x of [240,w-240]){
            c.fillStyle='#ffeab1';c.fillRect(x-87,81,174,167);
            for(let i=0;i<4;i++){
              c.strokeStyle=paint[i];c.lineWidth=13;c.beginPath();c.arc(x,199,63-i*14,Math.PI,tau);c.stroke();
            }
          }
        }
        for(let j=0;j<24;j++){
          const x=j*w/24,y=5+33*Math.abs(Math.sin(j*Math.PI/12));
          c.fillStyle=paint[j%5];c.beginPath();c.moveTo(x,y);c.lineTo(x+48,y);c.lineTo(x+24,y+49);c.fill();
        }
      });
    }
    const walls=[];
    for(let i=0;i<4;i++){
      const width=i%2?14:18;
      const group=new T.Group();scene.add(group);walls.push(group);
      group.rotation.y=-i*Math.PI/2;
      group.translateZ(i%2?-9:-7);
      panel(group,width,5,0,2.5,0,mural(i,width));
      object(model(p=>{
        for(const x of [-1,1])p(cube,'#fff1ca',x*(width/2-.085),2.5,0,.18,5.15,.18);
        p(cube,'#d38c4e',0,5.04,0,width,.16,.32);
        p(cube,'#ffda8a',0,.12,.06,width,.24,.2);
      }),0,0,0,group);
    }
    // Cut away only the wall between the camera and its subject.
    const aim=new T.Vector3(0,.7,0), axis=new T.Vector3();
    const marker=geo(new T.RingGeometry(.62,.687,40));
    function halo(color) {
      const m=new T.MeshBasicMaterial({color,side:T.DoubleSide});
      materials.add(m);
      const h=new T.Mesh(marker,m);h.rotation.x=-Math.PI/2;scene.add(h);return h;
    }
    const focus=halo(0xffff94),self=halo(0x5affef);
    const ripple=halo(0xffedaf);
    const checkedRing=halo(0xeb7050);
    checkedRing.removeFromParent();
    checkedRing.position.y=.045;checkedRing.scale.setScalar(.91);
    let wave=0, lastZoom=9;
    const figures=new Map(),clickable=[];
    const ray=new T.Raycaster();
    function figure(id,actor){
      const node=new T.Group();
      const body=object(library[0],0,0,0,node);
      const blob=shadow.clone();node.add(blob);
      const legs=actor?[-1,1].map(i=>object(boot,i*.202,.15,0,node)):[];
      const f={node,body,legs,kind:null,id};
      body.userData.id=id;
      figures.set(id,f);scene.add(node);
      return f;
    }
    function removeAll(){
      for(const f of figures.values()) scene.remove(f.node);
      figures.clear();
    }
    function place(id,p,actor,dt,time) {
      let f=figures.get(id);
      if(!f) f=figure(id,actor);
      const {body,node}=f;
      const change=f.kind!==p.kind;
      if(change){
        if(f.kind!==null) f.burst=.38;
        f.kind=p.kind;
        body.geometry=p.kind===-1?dog:library[p.kind];
      }
      if(f.x===undefined || dist(f,p)>3){f.x=p.x;f.z=p.z;}
      const lerp=actor?1-Math.exp(-dt*24):1;
      const walking=dist(f,p)>.035;
      f.x+=(p.x-f.x)*lerp; f.z+=(p.z-f.z)*lerp;
      node.position.set(f.x,0,f.z);
      f.burst=Math.max(0,(f.burst||0)-dt);
      const pop=Math.sin(f.burst/.38*Math.PI);
      const bounce=walking?Math.abs(Math.sin(time*12))*.135:0;
      body.position.y=bounce+.43*pop;
      body.scale.set(1-.14*pop,1+.26*pop,1-.14*pop);
      body.rotation.z=(walking ? .095*Math.sin(time*12):0)+pop*.24;
      const turn=p.yaw-(f.turn??p.yaw);
      f.turn=(f.turn??p.yaw)+Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*18));
      const angle=p.kind<0?f.turn:0;
      body.rotation.y=angle+pop*2.8;
      f.legs.forEach((l,i)=>{
        l.visible=p.kind<0;
        const dir=i?1:-1,stride=walking?dir*Math.sin(time*12)*.23:0;
        l.position.set(.2*dir*Math.cos(angle)+stride*Math.sin(angle),.16+Math.max(0,stride),-.2*dir*Math.sin(angle)+stride*Math.cos(angle));
      });
      if(p.kind>=0)clickable.push(body);
      return f;
    }
    let invalid=true,quality=low,scale=1,slow=0;
    const resize=()=>{
      invalid=true;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(w && h){
        renderer.setPixelRatio(Math.min(devicePixelRatio, quality ? .72:1.4,1600/w)*scale);
        renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
      }
    };
    const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
    let roundKey='',lastAngle,drawUntil=0,checkedCount=0;
    return {
      pick(x,y){
        const b=canvas.getBoundingClientRect();
        ray.setFromCamera({x:(x-b.left)/b.width*2-1,y:1-(y-b.top)/b.height*2},camera);
        return ray.intersectObjects(clickable,false)[0]?.object.userData.id;
      },
      pulse(x,z,color) {
        ripple.position.set(x,.076,z);ripple.material.color.set(color);wave=.9;
      },
      draw(s,props,me,angle,zoom,target,dt,time) {
        const key=s.match+'-'+s.round;
        const fresh=key!==roundKey;
        if(fresh){removeAll();roundKey=key;wave=0;}
        if(quality!==D.Perf.lowFx){
          quality=D.Perf.lowFx;scale=1;resize();
        }
        // Stop submitting identical frames when everyone is camouflaged.
        if(!fresh&&!invalid&&checkedCount===s.checked.length&&time>drawUntil&&angle===lastAngle&&Math.abs(lastZoom-zoom)<.02&&wave===0&&
          !props.some((p,i)=>{
            const f=figures.get(i+4);
            return p.out?f?.node.visible:!f||f.px!==p.x||f.pz!==p.z||f.kind!==p.kind;
          })&&!s.people.some((p,i)=>{
            const f=figures.get(i);
            if(p.masked)return false;
            return !p.out&&(!f||p.x!==f.px||p.z!==f.pz||p.kind!==f.kind||p.yaw!==f.yaw)||p.out&&f?.node.visible;
          }))return;
        if(!fresh&&!invalid&&dt>.044){
          if(++slow>=8 && scale>.65){scale*=.8;resize();slow=0;}
        }else slow=Math.max(0,slow-1);
        lastAngle=angle;invalid=false;
        clickable.length=0;
        const mine=s.people[me];
        const watching=mine.out?s.seeker:me;
        const subject=s.people[watching];
        const covered=s.phase==='hide' && s.seeker===me;
        props.forEach((p,i)=>{
          if(p.out){
            const f=figures.get(i+4);
            if(f) f.node.visible=false;
            return;
          }
          const f=place(i+4,p,false,dt,time);
          if(f.px!==p.x||f.pz!==p.z||f.burst>0)drawUntil=time+.45;
          f.px=p.x;f.pz=p.z;f.node.visible=true;
        });
        // A red chalk ring stays under checked scenery until the next round.
        if(fresh)checkedCount=0;
        while(checkedCount<s.checked.length){
          const f=figures.get(s.checked[checkedCount++]);
          f.node.add(checkedRing.clone());
        }
        s.people.forEach((p,i)=>{
          if(p.out || p.masked || (covered && i!==me)){
            const f=figures.get(i); if(f)f.node.visible=false;
          }else{
            const f=place(i,p,true,dt,time);
            if(f.px!==p.x||f.pz!==p.z||f.kind!==p.kind||f.burst>0||f.yaw!==p.yaw)drawUntil=time+.45;
            f.px=p.x;f.pz=p.z;f.yaw=p.yaw;f.node.visible=true;
          }
        });
        const chosen=figures.get(target);
        focus.visible=!!chosen && chosen.node.visible && !mine.out && !covered;
        if(focus.visible) focus.position.set(chosen.x,.065,chosen.z);
        self.visible=!mine.out && !covered;
        if(self.visible)self.position.set(figures.get(me).x,.056,figures.get(me).z);
        wave=Math.max(0,wave-dt);
        ripple.visible=wave>0;
        ripple.scale.setScalar(1+(.9-wave)*4.5);
        const edge=Math.min(2,zoom*.19);
        axis.set(clamp(subject.x,edge-9,9-edge),.71,clamp(subject.z,edge-7,7-edge));
        aim.lerp(axis,fresh?1:1-Math.exp(-dt*14));
        lastZoom+=(zoom-lastZoom)*(1-Math.exp(-dt*10));
        camera.position.set(Math.sin(angle)*lastZoom*.78,lastZoom*.63,Math.cos(angle)*lastZoom*.78).add(aim);
        camera.lookAt(aim);
        walls[0].visible=camera.position.z>-7; walls[1].visible=camera.position.x<9;
        walls[2].visible=camera.position.z<7; walls[3].visible=camera.position.x>-9;
        renderer.render(scene,camera);
      },
      dispose(){
        observer.disconnect();sky.dispose();
        geometries.forEach(g=>g.dispose());materials.forEach(m=>{m.map?.dispose();m.dispose();});
        renderer.dispose();renderer.forceContextLoss();
      }
    };
  }

  // Short paths around desks. Only the host runs the bots.
  function waypoint(start,end) {
    const x=Math.round(start.x),z=Math.round(start.z);
    const queue=[{x,z}], seen=new Set([x+32*z]);
    let best=queue[0], gap=dist(best,end);
    for(let i=0;i<queue.length && gap>.72;i++){
      const a=queue[i];
      for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
        const b={x:a.x+dx,z:a.z+dz}, key=b.x+32*b.z;
        if(seen.has(key)||!free(b.x,b.z))continue;
        seen.add(key);
        b.next=a.next||{x:b.x,z:b.z};queue.push(b);
        if(dist(b,end)<gap){best=b;gap=dist(b,end);}
      }
    }
    return best.next||end;
  }
  function soundKit() {
    const voices=new Set();
    function note(hz,to,delay,duration,volume=.055,type='sine'){
      if(D.SFX.isMuted()||document.hidden)return;
      const c=D.getAudioContext();
      if(!c||c.state!=='running')return;
      const o=c.createOscillator(),g=c.createGain(), t=c.currentTime+delay;
      o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);
      o.type=type;g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
      o.connect(g);g.connect(D.getAudioMasterBus());voices.add(o);
      o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect();};
      o.start(t);o.stop(t+duration+.02);
    }
    return {
      play(id){
        if(id==='birds'){note(1570,2600,0,.15,.018);note(2260,1760,.18,.21,.015);}
        if(id==='hint'){note(680,950,0,.16,.08,'triangle');note(890,540,.15,.27,.09,'triangle');}
        if(id==='step')note(156,65,0,.11,.03,'triangle');
        if(id==='change'){note(290,1060,0,.24,.085);note(940,1510,.08,.15,.04);}
        if(id==='miss'){note(265,132,0,.29,.12,'triangle');note(165,83,.17,.31,.1,'triangle');}
        if(id==='tick')note(720,535,0,.09,.04);
        const seq={hunt:[784,622,784],found:[523,659,988],result:[523,659,784,1047],hide:[659,784]}[id];
        seq?.forEach((f,i)=>{note(f,f,i*.14,.56,.07);note(f*2,f*2,i*.14,.34,.018);});
      },
      clear(){for(const o of voices)o.stop();voices.clear();}
    };
  }
  D.createCloudHide=function(container,opts){
    const online=opts.mode==='online',guest=online&&opts.netRole==='guest',me=guest?opts.seatIndex:0;
    const count=online?opts.playerCount:4,N=D.Net;
    const root=document.createElement('div');
    root.className='cloud-hide';
    root.innerHTML=`<canvas aria-label="Lớp học Mây"></canvas>
      <div class="ph-hud">
        <div class="ph-tag"></div><div class="ph-time"></div><div class="ph-roster"></div>
        <div class="ph-call" role="status"></div>
        <div class="ph-bottom"><div class="ph-options">${names.map((n,i)=>`<button data-form="${i}"><kbd>${i+1}</kbd>${n}</button>`).join('')}</div>
          <div class="ph-help"></div></div>
      </div><div class="ph-screen"></div>`;
    container.append(root);
    const find=q=>root.querySelector(q),canvas=find('canvas'),screen=find('.ph-screen');
    const topbar=document.getElementById('main-topbar');
    const sizing=new ResizeObserver(()=>root.style.setProperty('--bar',topbar.offsetHeight+'px'));
    sizing.observe(topbar);
    if(!window.THREE || !(canvas.getContext('webgl2',{antialias:!D.Perf.lowFx})||canvas.getContext('webgl',{antialias:!D.Perf.lowFx}))){
      screen.textContent='Lớp học Mây cần WebGL. Hãy bật tăng tốc đồ họa và mở lại trò chơi.';
      return {destroy(){sizing.disconnect();root.remove();}};
    }
    const world=classroom(window.THREE,canvas),sound=soundKit();
    const keys=new Set(),abort=new AbortController();
    const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:abort.signal});
    let s=null,props=[],bots=[],inputs=[],angle=0,zoom=9,drag=null,raf;
    const departed=new Set();
    let first=0,match=0,revision=0,lastMap=-10,readyTime=0,nextHint,ambient=0,stepTime=0,eventId=0;
    let call='',callTime=0,prevPanel='',prevScore='',prevTime='',lastEvent=0;
    const label=i=>i===me?'Bạn':s.people[i].bot?'Bot '+i:'P'+(i+1);
    const active=()=>s&&(s.phase==='hide'||s.phase==='hunt');
    const allowed=i=>active()&&!s.people[i].out&&(s.seeker!==i||s.phase==='hunt');
    const at=id=>id>=4?props[id-4]:s.people[id];
    function nearest(i){
      let target,range=Infinity;
      const p=s.people[i];
      for(let j=0;j<props.length+4;j++){
        const q=at(j);
        if(!q||q===p||q.masked||q.out||q.kind<0||(i===s.seeker&&s.checked.includes(j)))continue;
        const d=dist(p,q);
        if(d<range&&inReach(p,q)){range=d;target=j;}
      }
      return target;
    }
    function announce(msg){call=msg;callTime=1.65;}
    function emit(type,i,x,z){
      s.fx={id:++eventId,type,i,x,z};receive(s.fx);
    }
    function receive(f){
      if(!f||f.id<=lastEvent)return;
      lastEvent=f.id;
      if(f.type==='change'&&f.i!==me&&dist(f,s.people[me])>4)return;
      sound.play(f.type);
      if(f.type==='change')return;
      world.pulse(f.x,f.z,{hint:0xffd143,miss:0xff625c,found:0x4ef5b9}[f.type]);
      if(f.type==='hint'){
        const p=s.people[s.seeker],dx=f.x-p.x,dz=f.z-p.z;
        const side=dx*Math.cos(angle)-dz*Math.sin(angle),depth=dx*Math.sin(angle)+dz*Math.cos(angle);
        const way=Math.abs(side)>Math.abs(depth)?(side>0?'bên phải':'bên trái'):(depth>0?'phía dưới':'phía trên');
        announce(s.seeker===me?'Tiếng động '+(dist(p,f)<3?'ngay gần đây':way)+'!':'Có tiếng động gần vòng vàng!');
        return;
      }
      announce(f.type==='miss'?'Đoán sai! Chờ 3 giây':f.i===me?'Bạn đã bị phát hiện!':label(f.i)+' bị phát hiện  ·  '+label(s.seeker)+' +2');
    }
    function nextRound(round) {
      const seeker=(first+round-1)%count;
      const corners=[[-3,-4],[3,4],[3,-4],[-3,4]];
      const people=Array.from({length:count},(_,i)=>{
        const [x,z]=i===seeker?[0,0]:corners.splice(Math.floor(Math.random()*corners.length),1)[0];
        return {x,z,kind:i===seeker?-1:Math.floor(Math.random()*names.length),yaw:0,out:false,score:round===1?0:s.people[i].score,
          bot:i!==0&&(!online||departed.has(i))};
      });
      s={people,seeker,round,match,phase:'hide',time:12,cool:0,checked:[]};
      props=[];
      for(let j=0;j<1500&&props.length<31;j++){
        const q={x:Math.round((Math.random()-.5)*164)/10,z:Math.round((Math.random()-.5)*124)/10,kind:props.length%7};
        if(free(q.x,q.z,.57)&&![...props,...people].some(p=>dist(p,q)<1.26))props.push(q);
      }
      bots=people.map(()=>({wait:0}));
      // Use a different, stable shuffle for each viewer. Real objects and
      // disguises share exactly the same representation and targeting IDs.
      views=people.map((_,seat)=>{
        const ids=props.map((_,i)=>i+4);
        people.forEach((_,i)=>{if(i!==seat && i!==seeker)ids.push(i);});
        for(let i=ids.length-1;i>0;i--){
          const j=Math.floor(Math.random()*(i+1));
          [ids[i],ids[j]]=[ids[j],ids[i]];
        }
        return ids;
      });
      nextHint=39;lastMap=-10;
    }
    function start(n){
      if(guest)return;
      first=n;match++;nextRound(1);
    }
    function act(i,id,form){
      if(!allowed(i))return;
      const p=s.people[i],q=Number.isInteger(id)?at(id):null;
      if(p.kind>=0 && Number.isInteger(form) && form>=0 && form<names.length){
        if(p.kind!==form){p.kind=form;emit('change',i,p.x,p.z);}
        return;
      }
      if(!q||q===p||q.kind<0||q.out||!inReach(p,q))return;
      if(i!==s.seeker)return act(i,null,q.kind);
      if(s.cool>0||s.checked.includes(id))return;
      if(id<4){
        q.out=true;p.score+=2;s.cool=.55;
        emit('found',id,q.x,q.z);
      }else{
        s.checked.push(id);s.cool=3;emit('miss',i,q.x,q.z);
      }
    }
    function travel(p,x,z,dt){
      const oldX=p.x,oldZ=p.z;
      move(p,x,z,dt);
      if(p.kind<0)return;
      // Slide along scenery so a disguise cannot sit inside another object.
      for(const q of [...props,...s.people]){
        if(q===p||q.out||q.kind<0)continue;
        const gap=dist(p,q);
        if(gap>=.84)continue;
        if(gap<.001){p.x=oldX;p.z=oldZ;return;}
        const nx=q.x+(p.x-q.x)*.84/gap,nz=q.z+(p.z-q.z)*.84/gap;
        if(free(nx,nz)){p.x=nx;p.z=nz;}else{p.x=oldX;p.z=oldZ;}
      }
    }
    function botStep(i,p,dt){
      const b=bots[i],hunter=s.people[s.seeker];
      b.wait-=dt;
      if(p===hunter){
        if(s.cool>0)return;
        if(b.wait<=0){
          const hiding=s.people.filter(q=>q!==p&&!q.out).sort((a,b)=>dist(a,p)-dist(b,p));
          if(!hiding.length)return;
          const pool=props.filter((q,j)=>!s.checked.includes(j+4)).sort((a,b)=>dist(a,p)-dist(b,p));
          const nearby=hiding.find(q=>inReach(p,q)&&q.running);
          b.goal=nearby||(!pool.length||Math.random()<.20?hiding[0]:pick(pool.slice(0,5)));
          b.wait=4;b.inspect=.65+Math.random()*.7;
        }
        if(inReach(p,b.goal)){
          p.yaw=Math.atan2(b.goal.x-p.x,b.goal.z-p.z);
          if((b.inspect-=dt)<=0){
            const j=s.people.indexOf(b.goal);
            act(i,j>=0?j:4+props.indexOf(b.goal));b.wait=0;
          }
          return;
        }
      }else{
        if(!b.goal){
          b.goal=pick(props.filter(q=>dist(p,q)>3));
          act(i,null,b.goal.kind);b.wait=3.7;
        }
        if(s.phase==='hunt'&&b.wait<=0&&dist(hunter,p)<2.4&&Math.random()<dt*.52){
          b.goal=pick(props.filter(q=>dist(hunter,q)>5));b.wait=2;
        }
        if(b.wait<=0||dist(p,b.goal)<1.12)return;
      }
      if(!b.step||(b.rethink-=dt)<=0||dist(p,b.step)<.2){
        b.step=inReach(p,b.goal)?b.goal:waypoint(p,b.goal);b.rethink=.45;
      }
      travel(p,b.step.x-p.x,b.step.z-p.z,dt*.73);
    }
    function simulate(dt) {
      s.time-=dt;
      if(s.phase==='result'){
        if(s.time<=0)nextRound(s.round+1);
        return;
      }
      s.cool=Math.max(0,s.cool-dt);
      s.people.forEach((p,i)=>{
        if(!allowed(i))return;
        const input=inputs[i];
        if(p.bot)botStep(i,p,dt);
        else if(input && performance.now()-input.at<520){
          p.running=!!(input.x||input.z);
          travel(p,input.x,input.z,dt);
        }else p.running=false;
      });
      if(s.phase==='hide'){
        if(s.time<=0){s.phase='hunt';s.time=50;}
        return;
      }
      const alive=s.people.filter(p=>!p.out&&p.kind>=0);
      if(!alive.length||s.time<=0){
        alive.forEach(p=>p.score+=3);
        s.phase=s.round===count?'end':'result';s.time=6;
      }else if(s.time<nextHint){
        const q=pick(alive);
        emit('hint',-1,Math.round(q.x/3)*3,Math.round(q.z/3)*3);nextHint-=11;
      }
    }

    let views=[],lastSend=-10,lastInput=-10,lastDir='',lastPacket=performance.now();
    const stamp=()=>({match:s?.match,round:s?.round});
    const same=m=>s&&s.match===m.match&&s.round===m.round;
    function snapshot(seat){
      const covered=seat===s.seeker && s.phase==='hide';
      const people=s.people.map((p,i)=>i===seat || i===s.seeker?p:
        {score:p.score,bot:p.bot,out:p.out,masked:true,kind:0});
      const ids=views[seat];
      const map=covered?[]:ids.map(id=>{
        const p=at(id);
        return p.out?null:[Math.round(p.x*10),Math.round(p.z*10),p.kind];
      });
      const fx=covered || (s.fx?.type==='change' && s.fx.i!==seat)?null:s.fx;
      return {rev:revision,state:{...s,people,fx,checked:s.checked.map(id=>ids.indexOf(id)+4)},map};
    }

    // The room relay broadcasts packets. Seal both the view and the player's
    // controls so a seeker can't read another seat's coordinates or actions.
    const curve={name:'ECDH',namedCurve:'P-256'}, channels=new Map();
    let pair,pub,hello;
    const encode=buf=>btoa(String.fromCharCode(...new Uint8Array(buf)));
    const decode=str=>Uint8Array.from(atob(str),ch=>ch.charCodeAt(0));
    async function send(to,type,data){
      const key=channels.get(to);
      if(!key)return;
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const body=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(data)));
      if(!abort.signal.aborted)N.send({type,to,iv:encode(iv),body:encode(body)});
    }
    async function initChannel(){
      pair=await crypto.subtle.generateKey(curve,false,['deriveKey']);
      pub=encode(await crypto.subtle.exportKey('raw',pair.publicKey));
      if(!guest || abort.signal.aborted)return;
      const request=()=>N.send({type:'ph_key',to:0,pub});
      request();
      hello=setInterval(request,1200);
    }
    if(online){
      N.onMessage(async m=>{
        const i=m._fromSeat;
        if(m.to!==me || !pub || (guest?i!==0:!Number.isInteger(i)||i<1||i>=count))return;
        try{
          if(m.type==='ph_key'){
            const peer=await crypto.subtle.importKey('raw',decode(m.pub),curve,false,[]);
            const key=await crypto.subtle.deriveKey({name:'ECDH',public:peer},pair.privateKey,
              {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
            if(abort.signal.aborted)return;
            channels.set(i,key);
            if(!guest)N.send({type:'ph_key',to:i,pub});
            else clearInterval(hello);
            return;
          }
          if(!channels.has(i)||!(guest?m.type==='ph_state':['ph_in','ph_act'].includes(m.type)))return;
          const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(m.iv)},channels.get(i),decode(m.body));
          if(abort.signal.aborted)return;
          const data=JSON.parse(new TextDecoder().decode(raw));
          if(guest){
            if(data.rev<=revision)return;
            props=data.map.map(v=>v?{x:v[0]/10,z:v[1]/10,kind:v[2],yaw:0}:{out:true});
            revision=data.rev;s=data.state;lastPacket=performance.now();
            receive(s.fx);
          }else if(m.type==='ph_in'&&Number.isFinite(data.x)&&Number.isFinite(data.z)){
            const norm=Math.max(1,Math.hypot(data.x,data.z));
            inputs[i]={x:data.x/norm,z:data.z/norm,at:performance.now()};
          }else if(m.type==='ph_act'&&same(data)){
            act(i,views[i][data.id-4],data.form);
          }
        }catch{ /* Ignore malformed or stale packets from an earlier session. */ }
      });
      initChannel().catch(()=>{screen.textContent='Cần HTTPS để bảo vệ vị trí của người trốn.';});
      if(!guest)N.onPeerLeft(i=>{
        departed.add(i);
        if(s?.people[i])s.people[i].bot=true;
        D.Comms?.refreshMembers();announce('P'+(i+1)+' đã rời phòng · Bot vào thay');
      });
    }
    function request(id,form){
      if(!allowed(me)||D.Pause.isMenuOpen())return;
      if(me===s.seeker&&s.checked.includes(id)){
        announce('Đã kiểm tra đồ vật này rồi!');return;
      }
      if(form===undefined&&(!at(id)||!inReach(s.people[me],at(id)))){
        announce('Đến gần đồ vật hơn nhé!');return;
      }
      if(guest)send(0,'ph_act',{...stamp(),id,form});
      else act(me,id,form);
    }
    function drive(now){
      const down=(a,b)=>+(keys.has(a)||keys.has(b));
      const right=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
      const back=down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
      const x=right*Math.cos(angle)+back*Math.sin(angle),z=back*Math.cos(angle)-right*Math.sin(angle);
      if(guest){
        const dir=x.toFixed(2)+'/'+z.toFixed(2);
        if(now-lastInput>(x||z ? .072:.32)||(dir!==lastDir&&now-lastInput>.018)){
          send(0,'ph_in',{x,z});lastDir=dir;lastInput=now;
        }
      }else inputs[0]={x,z,at:performance.now()};
    }
    listen(window,'keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,[contenteditable]')||D.Pause.isMenuOpen()||!active())return;
      if(!/^(Key[WASDER]|Arrow(Left|Right|Up|Down)|Digit[1-7])$/.test(e.code))return;
      e.preventDefault();keys.add(e.code);
      if(e.repeat)return;
      if(e.code==='KeyE')request(nearest(me));
      if(e.code==='KeyR'){angle=0;zoom=9;}
      if(e.code.startsWith('Digit')&&me!==s.seeker)request(null,Number(e.code.slice(-1))-1);
    });
    listen(window,'keyup',e=>keys.delete(e.code));
    listen(window,'blur',()=>{keys.clear();drag=null;});
    listen(canvas,'pointerdown',e=>{
      drag={x:e.clientX,y:e.clientY,angle,turned:false};
      canvas.setPointerCapture(e.pointerId);
    });
    listen(canvas,'pointermove',e=>{
      if(!drag)return;
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.turned=true;
      if(drag.turned)angle=drag.angle-(e.clientX-drag.x)*.008;
    });
    listen(canvas,'pointerup',e=>{
      if(drag&&!drag.turned&&e.button===0){
        const id=world.pick(e.clientX,e.clientY);
        if(id!==undefined)request(id);
      }
      drag=null;
    });
    listen(canvas,'contextmenu',e=>e.preventDefault());
    listen(canvas,'wheel',e=>{e.preventDefault();zoom=clamp(zoom+Math.sign(e.deltaY)*.78,5.3,14);});
    listen(root,'click',e=>{
      const data=e.target.closest('button')?.dataset;
      if(!data)return;
      if(data.first!==undefined)start(+data.first);
      if(data.form!==undefined)request(null,+data.form);
      if(data.again!==undefined)start((first+1)%count);
      if(data.exit!==undefined)document.getElementById('btn-back-hub').click();
    });

    const tag=find('.ph-tag'),clock=find('.ph-time'),roster=find('.ph-roster'),help=find('.ph-help');
    const options=find('.ph-options'),notice=find('.ph-call');
    const content=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
    function panel(){
      const seeker=me===s?.seeker,phase=s?.phase||(online?'loading':'menu');
      const key=[s?.match,s?.round,phase].join('-');
      if(key===prevPanel)return;
      prevPanel=key;callTime=0;prevTime='';
      root.dataset.phase=phase;
      if(phase==='hide'){angle=0;zoom=9;keys.clear();}
      if(s)sound.play(phase==='end'?'result':phase);
      let html='';
      const badge='LỚP HỌC MÂY';
      if(!s){
        html=online?'<small>'+badge+'</small><h2>Đang tập hợp cả lớp…</h2>':
          `<small>${badge}　 /　 LUYỆN TẬP</small><h2>Trốn Tìm<br><em>Biến Hình</em></h2>
          <p>Ba bot đang chờ bạn trong lớp. Mỗi người làm thám tử một vòng. Chọn vai đầu tiên của bạn.</p>
          <div class="ph-acts"><button data-first="0">Đi tìm</button><button data-first="1">Đi trốn</button></div>`;
      }else if(phase==='hide'&&seeker){
        html=`<small>VÒNG ${s.round} / ${count}　 ·　 THÁM TỬ</small><h2>Nhắm mắt nào!</h2>
        <p>Bạn có 50 giây để tìm ${count-1} người. Đến gần và nhấn <b>E</b> để đánh dấu. Đoán sai phải chờ 3 giây.</p>
        <strong class="ph-count"></strong>`;
      }else if(!active()){
        const final=phase==='end',best=Math.max(...s.people.map(p=>p.score));
        const win=s.people.map((p,i)=>p.score===best?label(i):'').filter(Boolean);
        const left=s.people.filter(p=>p.kind>=0&&!p.out).length;
        const title=final?(win.length===1?win[0]+' thắng!':'Đồng hạng nhất!'):left?left+' người trốn thoát!':'Tìm thấy hết rồi!';
        html=`<small>${final?'CHUNG CUỘC':'KẾT QUẢ'}　 /　 VÒNG ${s.round} · ${count}</small><h2>${title}</h2>
        <div class="ph-table">${s.people.map((p,i)=>`<div><b style="color:${colors[i]}">${label(i)}</b>
          <span>${p.kind===-1?'Thám tử':p.out?'Bị tìm thấy':'Trốn thoát'}　+${p.kind===-1?2*(count-1-left):p.out?0:3}</span>
          <b>${p.score} đ</b></div>`).join('')}</div>
        ${final?`<div class="ph-acts">${guest?'<b>Chờ chủ phòng</b>':'<button data-again>Chơi lại</button>'}<button data-exit>Rời lớp</button></div>`:'<strong class="ph-count"></strong>'}`;
      }else announce(phase==='hide'?'Chọn hình rồi tìm chỗ trốn!':seeker?'Mở mắt! Bắt đầu tìm':'Thám tử đã xuất phát!');
      screen.hidden=!html;
      screen.innerHTML=html?'<section>'+html+'</section>':'';
      find('.ph-hud').hidden=!!html;
    }
    function hud(target){
      panel();
      if(!s)return;
      const sec=Math.max(0,Math.ceil(s.time));
      if(sec!==prevTime){
        prevTime=sec;
        if(sec<=3&&sec>0)sound.play('tick');
        if(!screen.hidden){
          const c=find('.ph-count');
          if(c)content(c,(s.phase==='hide'?'Bắt đầu sau ':'Vòng mới sau ')+sec+' giây');
        }else{
          clock.innerHTML=`<small>${s.phase==='hide'?'ẨN NẤP':'TRUY TÌM'}</small>00:${String(sec).padStart(2,'0')}`;
          clock.classList.toggle('rush',sec<=8);
        }
      }
      if(!screen.hidden)return;
      const mine=s.people[me],seeker=me===s.seeker;
      const score=s.people.map((p,i)=>`<span class="${p.out?'ph-out':''}" style="--ink:${colors[i]}">${label(i)} <b>${p.score}</b></span>`).join('');
      if(prevScore!==score){roster.innerHTML=score;prevScore=score;}
      content(tag,'Vòng '+s.round+'/'+count+'　·　'+(mine.out?'Quan sát':seeker?'Thám tử':names[mine.kind]));
      options.hidden=seeker||mine.out;
      if(!options.hidden)for(let i=0;i<names.length;i++)options.children[i].classList.toggle('on',mine.kind===i);
      const action=mine.out?'Đang theo dõi '+label(s.seeker):seeker&&s.cool>0?'Chờ '+s.cool.toFixed(1)+'s':target===undefined?'Đến gần đồ vật':'E  ·  '+(seeker?'Đánh dấu ':'Sao chép ')+names[at(target).kind];
      content(help,(mine.out?'':'WASD  Di chuyển　 /　')+'Kéo để xoay　 /　Cuộn để zoom　　 '+action);
      content(notice,guest&&performance.now()-lastPacket>2800?'Đang nối lại…':callTime>0?call:'');
    }
    let prev=performance.now();
    function advance(ms){
      const now=ms/1000,dt=clamp((ms-prev)/1000,0,online?2:.5);prev=ms;
      if(D.Pause.isMenuOpen())keys.clear();
      if(!D.Pause.isPaused()){
        drive(now);
        if(!guest){
          if(online&&!s){
            readyTime+=dt;
            if(readyTime>12||Array.from({length:count-1},(_,i)=>inputs[i+1]).every(Boolean))start(0);
          }
          if(s&&s.phase!=='end'){
            for(let t=dt;t>0&&s.phase!=='end';t-=.025)simulate(Math.min(.025,t));
          }
          if(online&&s&&(now-lastSend>(s.phase==='end' ? .5:.08)||lastMap<0)){
            revision++;
            for(const seat of channels.keys())if(!departed.has(seat))send(seat,'ph_state',snapshot(seat));
            lastMap=now;
            lastSend=now;
          }
        }
        if(document.hidden)return;
        const target=allowed(me)?nearest(me):undefined;
        callTime-=dt;hud(target);
        if(active()&&screen.hidden){
          if(allowed(me)&&keys.size&&(stepTime-=dt)<0){sound.play('step');stepTime=.245;}
          if((ambient-=dt)<0){sound.play('birds');ambient=6+Math.random()*5;}
          world.draw(s,props,me,angle,zoom,target,Math.min(dt,.1),now);
        }
      }
    }
    // A background host still runs the room clock when the browser suspends animation frames.
    const background=online&&!guest?setInterval(()=>{
      if(document.hidden)advance(performance.now());
    },100):null;
    function frame(ms){
      if(!document.hidden)advance(ms);
      raf=requestAnimationFrame(frame);
    }
    raf=requestAnimationFrame(frame);
    return {
      restart(){
        if(guest){D.toast('Chủ phòng có thể bắt đầu lại.');return;}
        if(online)start(first);
        else{s=null;prevPanel='';}
      },
      destroy(){
        clearInterval(hello);channels.clear();clearInterval(background);cancelAnimationFrame(raf);abort.abort();sizing.disconnect();sound.clear();
        if(online){N.onMessage(null);if(!guest)N.onPeerLeft(null);}
        world.dispose();root.remove();
      }
    };
  };
})(window.DuoArena);
