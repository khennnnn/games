(function(D,T){
  'use strict';
  const {route,finish,clamp,gap,lengths,interval}=D.SkyRoute;
  const pi=Math.PI,tau=2*pi, V=T.Vector3;
  const colors=['#e23c30','#099ca2','#7553c5','#efa32f'];
  const scarf=['#ffb517','#ff7224','#56f6e4','#ed4164'];
  const gold='#ffba48',cream='#ffefd0',leather='#71372a',ink='#222437',iron='#38465a';
  const decks=['#ecc58e','#b36957','#f5a133','#9f7147','#c9b5e1','#68bada','#fde2bc'];
  const fog=['#ffe7c6','#f1b6a4','#ffc777','#b9ebe5','#cbb5fe','#b8ebff','#ffe5a5'];
  const sunColors=['#ffdfb3','#ffb885','#ffe7b2','#c9fff0','#ffbbdb','#e0edff','#ffde92'];
  D.skyScene=function(canvas){
    const renderer=new T.WebGLRenderer({canvas,antialias:!D.Perf.lowFx,powerPreference:'high-performance'});
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.09,195);
    scene.fog=new T.FogExp2(fog[0],.026);
    const skyTex=new T.TextureLoader().load('assets/xich-sky.webp');
    skyTex.colorSpace=T.SRGBColorSpace;
    const sky=new T.Mesh(new T.SphereGeometry(160,60,32),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,depthWrite:false}));
    sky.rotation.y=-.78;sky.renderOrder=-1;scene.add(sky);
    const light=new T.DirectionalLight(0xffe4bb,2.35),bounce=new T.HemisphereLight(0xfffafa,0xcfafc0,1.87);
    scene.add(light,light.target,bounce);
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    Object.assign(light.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.5,far:65});
    light.shadow.camera.updateProjectionMatrix();light.shadow.normalBias=.025;light.shadow.bias=-.0004;
    const shapes=new Set(),mats=new Set(),tex=new Set([skyTex]);
    const geom=g=>(shapes.add(g),g),material=m=>(mats.add(m),m);
    geom(sky.geometry);material(sky.material);
    let seed=3744;
    function rand(){seed=seed*16807%2147483647;return seed/2147483647;}
    const stoneData=new Uint8Array(256*256*4);
    for(let i=0;i<65536;i++){
      const a=i%256,b=i>>8;
      const c=225+Math.sin(a*.098+Math.cos(b*.049)*4)*5+Math.cos(a*.246+b*.123)*4+rand()*19;
      stoneData.set([c,c,c,255],4*i);
    }
    const stone=new T.DataTexture(stoneData,256,256);stone.wrapS=stone.wrapT=T.RepeatWrapping;
    stone.magFilter=T.LinearFilter;stone.generateMipmaps=true;stone.minFilter=T.LinearMipmapLinearFilter;stone.needsUpdate=true;tex.add(stone);
    const paint=material(new T.MeshLambertMaterial({vertexColors:true,map:stone}));
    const far=material(new T.MeshLambertMaterial({vertexColors:true}));
    const box=geom(new T.BoxGeometry()),ball=geom(new T.SphereGeometry(1,16,12));
    const boulder=geom(new T.DodecahedronGeometry(1)),post=geom(new T.CylinderGeometry(1,1,1,14));
    const taper=geom(new T.CylinderGeometry(1,.3,1,8)),cone=geom(new T.ConeGeometry(1,1,10));
    const hoop=geom(new T.TorusGeometry(1,.106,7,28)),round=geom(new T.BoxGeometry(1,1,1,4,4,4));
    const pos=round.attributes.position;
    for(let i=0;i<pos.count;i++){
      const v=new V().fromBufferAttribute(pos,i),mid=v.clone().clampScalar(-.32,.32);
      v.sub(mid).normalize().multiplyScalar(.18).add(mid);pos.setXYZ(i,v.x,v.y,v.z);
    }
    round.computeVertexNormals();
    // Merge rigid pieces once. Only the articulated parts get their own transforms.
    function batch(parent,build,mat=paint){
      const xyz=[],normal=[],rgb=[],uv=[],indices=[],m=new T.Matrix4(),n=new T.Matrix3(),v=new V(),c=new T.Color();
      function part(shape,col,x,y,z,w,h,d,rx=0,ry=0,rz=0){
        const from=xyz.length/3,at=shape.attributes;
        m.makeRotationFromEuler(new T.Euler(rx,ry,rz)).scale(v.set(w,h,d)).setPosition(x,y,z);
        n.getNormalMatrix(m);c.set(col);
        for(let i=0;i<at.position.count;i++){
          v.fromBufferAttribute(at.position,i).applyMatrix4(m);xyz.push(v.x,v.y,v.z);
          uv.push(v.x+v.z*.42+v.y*.12,v.z-v.y);
          v.fromBufferAttribute(at.normal,i).applyMatrix3(n).normalize();normal.push(v.x,v.y,v.z);
          const shade=.91+.09*v.y;rgb.push(c.r*shade,c.g*shade,c.b*shade);
        }
        if(shape.index)for(const j of shape.index.array)indices.push(from+j);
        else for(let j=0;j<at.position.count;j++)indices.push(from+j);
      }
      build(part);
      const g=geom(new T.BufferGeometry());
      for(const [a,b] of [['position',xyz],['color',rgb],['normal',normal],['uv',uv]])g.setAttribute(a,new T.Float32BufferAttribute(b,a==='uv'?2:3));
      g.setIndex(indices);g.computeBoundingSphere();
      const mesh=new T.Mesh(g,mat);parent.add(mesh);
      mesh.receiveShadow=mesh.castShadow=mat===paint;
      return mesh;
    }
    function courier(i){
      const body=new T.Group(),col=colors[i],trim=scarf[i];scene.add(body);
      const torso=batch(body,p=>{
        p(ball,col,0,.78,0,.37,.43,.29);
        p(post,leather,0,.64,0,.36,.11,.29);
        p(round,gold,0,.64,.29,.15,.105,.05);
        p(ball,trim,0,1.055,0,.4,.118,.35);
        p(round,leather,0,.82,-.295,.56,.6,.29);
        p(round,'#ba6a36',0,.89,-.45,.525,.32,.08);
        p(round,gold,0,.8,-.502,.102,.105,.04);
        p(round,cream,0,.98,-.49,.314,.139,.016);
        for(const a of [-1,1])p(box,'#cc6548',a*.07,1,-.504,.159,.02,.02,0,0,a*.4);
        for(const sign of [-1,1]){
          p(round,'#8b4932',sign*.207,.8,-.474,.053,.49,.046);
          p(round,'#914a31',sign*.22,.88,.223,.075,.345,.055,0,0,sign*.22);
          for(let j=0;j<2;j++)p(ball,gold,sign*.11,.78+j*.142,.263,.03,.03,.03);
        }
        p(hoop,gold,0,.565,-.49,.096,.096,.09);
      });
      const head=batch(body,p=>{
        p(ball,col,0,.34,0,.492,.485,.445);
        p(ball,'#f5b766',0,.313,.18,.452,.368,.34);
        p(ball,'#192437',0,.315,.211,.435,.338,.331);
        p(ball,'#3e5272',-.12,.48,.481,.106,.036,.016,0,-.18,-.3);
        p(post,leather,0,.57,0,.462,.086,.406);
        for(const a of [-1,1]){
          p(ball,'#fff3a3',a*.147,.303,.53,.045,.108,.028);
          p(ball,leather,a*.464,.367,0,.075,.162,.155);
          p(ball,gold,a*.52,.367,0,.037,.091,.091);
          for(let j=0;j<3;j++)p(ball,cream,a*(.48+.044*j),.452+.084*j,0,.054,.15+j*.022,.074,0,0,-a*.8);
          p(ball,iron,a*.189,.694,.285,.173,.148,.119);
          p(hoop,gold,a*.189,.719,.35,.158,.146,.16,-.45);
          p(ball,'#99deeb',a*.189-.035,.787,.396,.059,.023,.016,-.45);
        }
        if(i===1)p(ball,trim,0,.855,0,.103,.102,.102);
        if(i===2)for(const a of [-1,1])p(cone,trim,a*.27,.788,0,.12,.28,.12,0,0,-a*.32);
        if(i===3)p(post,cream,0,.806,0,.17,.072,.17);
      });head.position.y=1;
      const tail=batch(body,p=>{
        p(round,trim,0,0,-.368,.183,.067,.792,-.15);
        p(round,cream,0,-.05,-.632,.19,.074,.045,-.15);
      });tail.position.set(.18,1.02,-.215);
      const arms=[],legs=[];
      for(const a of [-1,1]){
        const arm=batch(body,p=>{
          p(ball,col,a*.035,-.15,0,.132,.25,.139);
          p(post,cream,a*.057,-.326,0,.125,.09,.125);
          p(ball,leather,a*.055,-.45,.022,.139,.155,.142);
          p(ball,'#aa623d',a*.002,-.423,.122,.07,.09,.063);
        });
        arm.position.set(.356*a,.942,0);arms.push(arm);
        const leg=batch(body,p=>{
          p(ball,col,0,-.16,0,.151,.209,.15);
          p(post,cream,0,-.295,0,.148,.116,.15);
          p(round,leather,0,-.442,.05,.299,.24,.397);
          p(round,ink,0,-.546,.056,.318,.072,.41);
          p(round,gold,0,-.402,.25,.148,.044,.018);
        });
        leg.position.set(.181*a,.58,0);legs.push(leg);
      }
      const shade=new T.Mesh(geom(new T.CircleGeometry(.45,24)),material(new T.MeshBasicMaterial({color:0x35233b,opacity:.28,transparent:true,depthWrite:false})));
      shade.rotation.x=-pi/2;scene.add(shade);
      let swing=0,squash=0,lastLand;
      return {body,shade,update(p,t,dt,won){
        const speed=Math.min(1,Math.hypot(p.vx,p.vz)/6),fly=p.base<0;
        if(lastLand!==undefined&&lastLand!==p.land)squash=1;lastLand=p.land;
        swing+=speed*dt*13;squash=Math.max(0,squash-dt*6);
        const stride=Math.sin(swing)*speed;
        body.position.set(p.x,p.y+(won?Math.abs(Math.sin(t*5))*.45:fly?0:Math.abs(stride)*.085),p.z);
        const yaw=won?0:p.yaw;
        body.rotation.y+=Math.atan2(Math.sin(yaw-body.rotation.y),Math.cos(yaw-body.rotation.y))*(1-Math.exp(-dt*17));
        body.scale.y=1-.17*squash-(p.brace?.12:0);
        torso.rotation.z=!fly?p.slip*.09*Math.sin(t*7):0;
        head.rotation.x=.06*Math.sin(t*3)+.08*speed;head.rotation.z=torso.rotation.z;
        tail.rotation.x=.27+speed*.25+.16*Math.sin(t*8);tail.rotation.y=.32*Math.sin(t*6);
        for(let j=0;j<2;j++){
          const a=j?1:-1;
          arms[j].rotation.x=p.pull?-1.4:fly?-.65:-stride*a*.93;
          arms[j].rotation.z=a*(won?2.5:fly?1.28:.17+Math.max(0,p.slip)*1.21);
          legs[j].rotation.x=fly?a*.57+.15:stride*a*.96;
        }
        shade.visible=false;
        for(const q of route)if(q.y<=p.y+.02&&Math.abs(q.x-p.x)<q.w/2&&Math.abs(q.z-p.z)<q.d/2){
          shade.position.set(p.x,q.y+.038,p.z);shade.visible=true;shade.material.opacity=.32/(1+p.y-q.y);break;
        }
      }};
    }
    function foliage(p,x,y,z,size,pink=false){
      p(taper,'#70503c',x,y+size*.81,z,.14*size,1.72*size,.14*size,0,0,.08);
      for(let j=0;j<6;j++){
        const h=size*(.52+rand()*.39);
        p(boulder,(pink?['#f28589','#fbc7ac','#ee789c']:['#327963','#7ea844','#aabe50'])[j%3],x+Math.cos(j*3)*size*.53,y+size*(1.32+j*.15),z+Math.sin(j*3)*size*.49,h,h*.81,h,0,j);
      }
    }
    function column(p,x,y,z,h,w){
      p(post,'#efd2a1',x,y+h*.5,z,w,h,w);
      for(const a of [0,.12,.88,1])p(post,a===.12||a===.88?gold:cream,x,y+a*h,z,w*1.29,h*.069,w*1.29);
    }
    function arch(p,x,y,z,h){
      for(const a of [-1,1])column(p,x+a*h*.36,y,z,h*.65,h*.061);
      for(let j=0;j<13;j++){
        const a=pi*(j+.5)/13;
        p(box,j===6?gold:cream,x+h*.36*Math.cos(a),y+h*(.65+.36*Math.sin(a)),z,h*.15,h*.085,h*.137,0,0,a);
      }
    }
    // Carved landings, roof sections, suspended girders, timber and porcelain.
    function landing(q){
      const {w,d,zone:k,i,type}=q;
      return batch(scene,p=>{
        const deck=decks[k],metal=k===2,wood=k===3;
        p(box,metal?iron:wood?leather:'#805c59',0,-.262,0,w,.434,d);
        const nx=wood||metal?1:Math.ceil(w/1.42),nz=metal?1:Math.ceil(d/(wood?.47:1.45));
        for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
          const color=new T.Color(deck).multiplyScalar(.9+rand()*.22);
          p(box,color,(a+.5-nx/2)*w/nx,-.083,(b+.5-nz/2)*d/nz,w/nx-.023,.166,d/nz-.023);
        }
        for(const sign of [-1,1]){
          p(box,metal?gold:wood?'#623b29':cream,sign*(w/2-.06),-.125,0,.132,.262,d);
          p(box,metal?'#f17b22':gold,0,-.285,sign*d/2,w,.072,.06);
          for(let a=0;a<4;a++)p(post,metal?iron:gold,sign*(w/2-.174),.011,(a-1.5)*d*.233,.045,.028,.045);
        }
        if(metal){
          for(let a=0;a<6;a++)for(const b of [-1,1])p(box,iron,(a-2.5)*w/6,.011,b*(d/2-.22),w/13,.021,.42,0,.38);
          for(const a of [-1,1])for(const b of [-1,1])p(box,'#813f27',a*(w/2-.14),-.74,b*(d/2-.15),.18,.81,.18);
          p(box,iron,0,-1.12,0,w,.15,d);
        }else if(k===1){
          p(box,'#6b5857',0,-2.34,0,w*.89,3.93,d*.88);
          for(const sign of [-1,1])for(let j=0;j<3;j++)p(box,j===1?'#fc9944':ink,(j-1)*w*.283,-1.38,sign*d*.443,w*.16,.96,.061);
          p(box,'#7e3935',0,-.41,0,w+.12,.085,d+.12);
        }else if(wood){
          for(const a of [-1,1])p(post,'#603423',a*w*.34,-.48,0,.16,d+.18,.16,pi/2);
        }else{
          p(taper,k===6?cream:k===4?'#675293':'#ae8260',0,-1.32,0,w*.49,1.85,d*.49);
          p(post,gold,0,-.595,0,w*.46,.12,d*.46);
          if(k===4||k===6)for(let j=-1;j<2;j++)p(cone,j?'#876bca':gold,w*j*.18,-2.21,0,.3,1.3,.28,pi);
        }
        if(k===0||wood||i%8===0){
          for(let j=0;j<16;j++){
            const a=(j%2?1:-1)*(w/2-.003),z=(rand()-.5)*d;
            p(boulder,j%3?'#72943d':'#abbb39',a,-.16,z,.15,.13+rand()*.16,.21,rand());
            if(j%3===0)p(ball,'#ff8c61',a,.1,z,.07,.074,.07);
          }
        }
        if(i===0||i===finish){
          for(const a of [-1,1]){
            column(p,a*(w/2-.4),0,-1.9,3.45,.27);
            p(cone,gold,a*(w/2-.4),3.97,-1.9,.342,.85,.342);
            p(box,'#d93626',a*(w/2-.63),2.5,-1.9,.55,1.66,.07);
            p(box,gold,a*(w/2-.63),2.46,-1.853,.261,.26,.052,0,0,.785);
            p(box,gold,a*(w/2-.63),1.79,-1.853,.57,.08,.052);
          }
        }
        if(i%4===0){
          const size=Math.min(w,d)*.34;
          p(post,'#4b5153',0,.002,0,size,.013,size);
          p(post,gold,0,.011,0,size*.945,.011,size*.945);
          p(post,'#126264',0,.016,0,size*.9,.009,size*.9);
          for(let j=0;j<16;j++){
            const a=j*pi/8;
            p(box,j%2?cream:gold,Math.sin(a)*size*.74,.021,Math.cos(a)*size*.74,size*.04,.007,(j%2?.11:.24)*size,0,a);
          }
          for(const side of [-1,1]){
            p(box,gold,side*(w/2-.29),.009,0,.036,.015,d-.44);
            p(box,gold,0,.009,side*(d/2-.23),w-.58,.015,.036);
            for(const corner of [-1,1]){
              p(box,'#267270',side*(w/2-.29),.021,corner*(d/2-.23),.21,.019,.21,0,pi/4);
              p(box,gold,side*(w/2-.29),.037,corner*(d/2-.23),.115,.018,.115,0,pi/4);
            }
          }
        }
        if(type==='fade'||type==='slick'||type==='wind'){
          const accent=type==='fade'?'#ff618a':type==='slick'?'#72fff9':'#efcbff';
          for(const a of [-1,1]){
            p(box,accent,a*(w/2-.16),.005,0,.076,.014,d);
            p(box,accent,0,-.14,a*d*.502,w,.116,.045);
          }
        }
        if(i!==finish){
          const yaw=Math.atan2(route[i+1].bx-q.bx,route[i+1].z-q.z);
          for(const a of [-1,1]){
            const angle=yaw-a*.88;
            const x=.21*a*Math.cos(yaw),z=-.21*a*Math.sin(yaw);
            p(box,metal?ink:'#49352b',x,.032,z,.158,.015,.69,0,angle);
            p(box,type==='fade'?'#ff70b6':'#fff4b6',x,.046,z,.099,.013,.59,0,angle);
          }
        }
      });
    }
    const spray=[];
    function skyline(k){
      const origin=route[k*8+4];
      const mesh=batch(scene,p=>{
        for(const a of [-1,1])for(let j=0;j<6;j++){
          const x=a*(9+rand()*9),z=(j-2.5)*6,h=3+rand()*10,y=-h-z*.31+rand()*4;
          if(k!==1&&k!==2){
            for(let b=0;b<7;b++){
              const a=tau*b/7;
              p(boulder,b%2?'#776262':'#aa8066',x+2.8*Math.cos(a),y-1.83-rand()*2,z+2.91*Math.sin(a),1.5,2.3+rand()*2,1.31,0,a,.19);
              p(boulder,k===4?'#cc85cc':'#8fa840',x+3.12*Math.cos(a),y-.07,z+2.99*Math.sin(a),1.21,.7,1.15);
            }
            p(taper,k===4?'#735694':'#997969',x,y-6,z,3.6,12,3.7,0,j);
            p(boulder,k===6?'#ffdfbb':k===4?'#af8bd5':'#7c9e5d',x,y,z,4.2,1.28,3.8,0,j);
          }
          if(k===0){
            if(j%2)arch(p,x,y+.65,z,h);
            else for(let n=-1;n<=1;n++)column(p,x+n*1.83,y+.56,z,h*(.7+rand()*.55),.46);
            foliage(p,x-a*2,y+.37,z,1.68,true);
          }else if(k===1){
            const roof=y+h+rand()*8;
            p(box,j%2?'#ad6553':'#806675',x,roof-15,z,5.4,30,5.4);
            for(let b=0;b<6;b++){
              p(box,'#dba379',x,roof-b*3.42,z,5.74,.33,5.74);
              for(let c=-1;c<=1;c++)for(const face of [0,1]){
                const lit=rand()>.79;
                p(box,lit?'#f9aa56':'#37344b',face?x-a*2.71:x+c*1.51,roof-1.67-3.42*b,face?z+c*1.51:z+2.71,face?.12:.91,1.83,face?.91:.12);
              }
            }
            if(j%2)p(post,'#804233',x,roof+1.64,z,1.28,2.9,1.28);
            p(cone,'#4e4447',x,roof+(j%2?3.5:.92),1*z,1.85,1.59,1.85);
          }else if(k===2){
            if(j%2===0)continue;
            const top=6+rand()*10;
            for(let b=0;b<14;b++){
              const r=top-b*2.35;
              for(const c of [-1,1]){
                p(box,gold,x+c,r,z,.19,2.4,.19);
                p(box,'#e87021',x,r,z,.16,3.05,.18,0,0,c*.7);
              }
              p(box,iron,x,r-1.12,z,2.27,.19,.34);
            }
            p(box,iron,x,top+.8,z,3,1.8,2.72);
            p(box,gold,x-a*2.5,top+2,z,13,.66,1);
            for(const c of [-1,1])p(post,iron,x-a*7+c*.68,top-1,z,.055,6,.055);
            p(box,'#cb5431',x-a*7,top-4.7,z,2.85,1.4,1.85);
          }else if(k===3){
            for(let b=-1;b<=1;b++)foliage(p,x+b*1.35,y+.1,z+b,2.3+rand()*3);
            if(j%2===0){
              const flow=batch(scene,draw=>{
                for(let n=0;n<35;n++)draw(box,'#e5ffff',rand()*.15,-rand()*14,rand()*2.5-1.25,.06,.35+rand(),.068);
              },far);
              flow.position.set(origin.x+x-a*3.28,origin.y+y,origin.z+z);flow.userData.top=flow.position.y; spray.push(flow);
              for(let b=0;b<7;b++)p(box,b%3?'#68deda':'#caffff',x-a*(2.8+rand()*.27),y-7.35,z+(b-3)*.37,.3,16,.39,0,0,-a*.022);
            }
          }else if(k===4){
            for(let b=0;b<6;b++){
              const h=rand()*6+1;
              p(cone,b%2?'#ab93ea':'#8cdfea',x+rand()*3-1.5,y+h*.45,z+rand(),.87,h,.8,0,0,rand()-.5);
            }
            foliage(p,x+a*2,y+1,z,2,true);
          }else if(k===5){
            p(post,cream,x,y+h*.72,z,2.3,h*1.4,2.3);
            for(let m=1;m<6;m++)p(post,m%2?gold:'#4689ac',x,y+h*.27*m,z,2.48,.32,2.48);
            p(ball,'#3494b1',x,y+h*1.43,z,2.56,2.4,2.56);
            p(cone,gold,x,y+h*1.43+3.3,z,.51,2.2,.51);
          }else{
            column(p,x,y,z,h+9,.83);
            p(hoop,gold,x,y+h+10,z,2.5,2.5,2.5,0,a*.72);
          }
        }
        if(k===6)arch(p,route[finish].x-origin.x,route[finish].y-origin.y,route[finish].z-origin.z-3.9,12);
      },far);
      mesh.position.set(origin.x,origin.y,origin.z);
      return mesh;
    }
    const platforms=[],groups=[],players=[],gates=[];
    const faint=material(paint.clone());faint.transparent=true;faint.opacity=.13;faint.depthWrite=false;
    function build(i){
      const q=route[i],mesh=landing(q);
      if(i%4!==0){
        const lod=new T.LOD();
        const simple=batch(lod,p=>{
          p(box,decks[q.zone],0,-.3,0,q.w,.6,q.d);
          p(taper,'#a2816f',0,-1.25,0,q.w*.46,1.46,q.d*.46);
        },far);
        lod.addLevel(mesh,0);lod.addLevel(simple,31,.1);scene.add(lod);
        platforms[i]=lod;
      }else platforms[i]=mesh;
      if(i%4===0&&i){
        const r=i===finish?3.6:1.34;
        const halo=batch(scene,p=>{
          p(hoop,gold,0,0,0,r,r,r*.5);
          for(let j=0;j<12;j++){
            const a=j*pi/6;
            p(box,cream,r*Math.cos(a),r*Math.sin(a),0,.26,.26,.27,0,0,a+.78);
          }
        },far);
        halo.position.set(q.x,q.y+r+.06,q.z);gates[i]=halo;
      }
    }
    const chainGeo=geom(new T.TorusGeometry(.101,.024,6,12));
    chainGeo.scale(.85,1.45,1);
    const chainMat=material(new T.MeshStandardMaterial({color:0xffba44,metalness:.39,roughness:.28,emissive:0x653109}));
    const links=new T.InstancedMesh(chainGeo,chainMat,108);links.frustumCulled=false;scene.add(links);
    const temp=new T.Object3D(),up=new V(0,1,0),dir=new V();
    function chain(s,t){
      let count=0;
      for(let i=1;i<s.people.length;i++){
        const a=s.people[i-1],b=s.people[i],d=gap(a,b),limit=lengths[s.mode];
        const sag=Math.min(2.5,d*.52,Math.sqrt(Math.max(0,limit*limit-d*d))*.36);
        const n=Math.min(36,Math.ceil((d+sag*.52)*4.55));
        const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
        for(let j=0;j<n;j++){
          const r=(j+.5)/n;
          temp.position.set(a.x+x*r,a.y+.705+y*r-4*r*(1-r)*sag,a.z+z*r);
          for(const id of [a.base,b.base]){
            const q=route[id];
            if(q&&Math.abs(temp.position.x-q.x)<q.w/2&&Math.abs(temp.position.z-q.z)<q.d/2&&q.y<Math.max(a.y,b.y)+.1)
              temp.position.y=Math.max(temp.position.y,q.y+.115);
          }
          dir.set(x,y-4*(1-2*r)*sag,z).normalize();
          temp.quaternion.setFromUnitVectors(up,dir);temp.rotateY(j%2*pi/2+Math.sin(t*4+j*.3)*.25);
          temp.updateMatrix();links.setMatrixAt(count++,temp.matrix);
        }
      }
      links.count=count;links.instanceMatrix.needsUpdate=true;
    }
    const dustGeo=geom(new T.BufferGeometry()),dustCoords=new Float32Array(420*3);
    for(let i=0;i<dustCoords.length;i++)dustCoords[i]=(rand()-.5)*30;
    dustGeo.setAttribute('position',new T.BufferAttribute(dustCoords,3));
    const dust=new T.Points(dustGeo,material(new T.PointsMaterial({size:.057,color:0xffefb1,transparent:true,opacity:.81,depthWrite:false})));
    scene.add(dust);
    const aim=new V(),goal=new V(),offset=new V(),ray=new T.Ray(),hit=new V(),bounds=new T.Box3();
    let quality=-1,lastKey='',radius=7,lastBiome=-1,slow=0,scale=1,fast=0;
    function resize(){
      const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
      renderer.setPixelRatio(Math.min(devicePixelRatio,[880,1366,1920,2560][quality]/w)*scale);
      renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    }
    function setQuality(q){
      if(q===quality)return;
      quality=q;scale=1;slow=fast=0;renderer.shadowMap.enabled=light.castShadow=q>=2;
      light.shadow.mapSize.setScalar(q===3?2048:1024);
      if(light.shadow.map){light.shadow.map.dispose();light.shadow.map=null;}
      for(const m of mats)m.needsUpdate=true;
      dustGeo.setDrawRange(0,[40,120,240,420][quality]);resize();
    }
    setQuality(D.Perf.lowFx?0:2);
    const observer=new ResizeObserver(resize);observer.observe(canvas);
    return {setQuality,draw(s,me,yaw,pitch,distance,dt,t){
      const mine=s.people[me],at=mine.high,zone=Math.min(6,Math.floor(at/8));
      // Change only the render buffer. Leave physics, networking and selected detail intact.
      slow=dt>.043?slow+(dt>.1?3:1):Math.max(0,slow-1);
      fast=dt<.021?fast+1:0;
      if(slow>=9 && scale>.58){
        scale=Math.max(.58,scale*.8);slow=fast=0;resize();
      }else if(fast>=180 && scale<1){
        scale=Math.min(1,scale+.08);slow=fast=0;resize();
      }
      const key=s.run+'-'+s.falls;
      const fresh=lastKey!==key;lastKey=key;
      if(zone!==lastBiome){
        lastBiome=zone;scene.fog.color.set(fog[zone]);light.color.set(sunColors[zone]);
        sky.material.color.set(['#ffffff','#ffceba','#ffeace','#cef9fa','#e3caff','#def7ff','#ffdfac'][zone]);
      }
      for(let i=0;i<7;i++){
        const near=i===zone||i===zone+1||(i===zone-1&&(quality>0||at%8<4));
        if(near&&!groups[i])groups[i]=skyline(i);
        if(groups[i])groups[i].visible=near;
      }
      for(const f of spray){
        f.visible=zone>=2&&zone<=4;f.position.y=f.userData.top-(t*6%2);
      }
      for(const q of route){
        const i=q.i,visible=i>=at-6&&i<=at+10+quality*3;
        if(visible&&!platforms[i])build(i);
        const m=platforms[i];if(!m)continue;
        const left=s.fade[i]-s.time;
        m.visible=visible&&!(left<0);
        if(m.visible){
          const surface=m.isLOD?m.levels[0].object:m;
          if(surface.material===faint)surface.material=paint;
          m.position.set(q.x,q.y,q.z);
          m.rotation.z=left>0?Math.sin(t*28)*.026:0;
        }
        if(gates[i]){
          gates[i].visible=visible&&(i===finish||interval[s.mode]>0&&i%interval[s.mode]===0&&i>s.save);
          gates[i].rotation.z=t*.26;
        }
      }
      s.people.forEach((p,i)=>{
        if(!players[i])players[i]=courier(i);
        players[i].body.visible=true;players[i].update(p,t,dt,s.done);
      });
      for(let i=s.people.length;i<players.length;i++)players[i].body.visible=players[i].shade.visible=false;
      chain(s,t);
      goal.set(mine.x,mine.y+1.2,mine.z);
      aim.lerp(goal,fresh?1:1-Math.exp(-dt*18));
      light.position.set(aim.x+9,aim.y+17,aim.z+6);light.target.position.copy(aim);
      dust.position.copy(aim);dust.rotation.y=t*.056;dust.position.y+=Math.sin(t)*2;
      offset.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
      ray.set(aim,offset);
      let cap=distance;
      for(const q of route){
        if(!platforms[q.i]?.visible||Math.abs(q.z-aim.z)>distance+4)continue;
        bounds.min.set(q.x-q.w/2-.12,q.y-(q.zone===1?4.4:1.4),q.z-q.d/2-.12);
        bounds.max.set(q.x+q.w/2+.12,q.y+.17,q.z+q.d/2+.12);
        const deck=platforms[q.i],surface=deck.isLOD?deck.levels[0].object:deck;
        const blocked=ray.intersectBox(bounds,hit)&&hit.distanceTo(aim)<distance;
        const fade=blocked&&(hit.distanceTo(aim)<2.35||bounds.containsPoint(aim));
        surface.material=fade?faint:paint;
        if(blocked&&!fade)cap=Math.min(cap,Math.max(1.4,hit.distanceTo(aim)-.32));
      }
      radius=Math.min(cap,radius+(cap-radius)*(1-Math.exp(-dt*9)));
      camera.position.copy(aim).addScaledVector(offset,radius);camera.lookAt(aim);sky.position.copy(camera.position);
      renderer.render(scene,camera);
    },dispose(){
      observer.disconnect();links.dispose();
      for(const set of [shapes,mats,tex])for(const asset of set)asset.dispose();
      renderer.dispose();renderer.forceContextLoss();
    }};
  };
})(window.DuoArena,window.THREE);
