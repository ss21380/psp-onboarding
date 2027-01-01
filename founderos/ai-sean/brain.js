// Local illustration. No part of the graphic encodes user data.
(() => {
  const canvas = document.getElementById('brain');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const {sin,cos,PI,sqrt,exp,pow} = Math;
  let seed = 12;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const star = (x,y,r,c) => {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,c); g.addColorStop(1,'rgba(110,65,244,0)');
    ctx.fillStyle=g; ctx.fillRect(x-r,y-r,2*r,2*r);
  };
  ctx.scale(2,2);
  star(296,150,156,'rgba(132,65,250,.34)');
  star(340,182,121,'rgba(118,83,253,.22)');
  for(let x=0;x<560;x+=16){
    for(let y=10;y<310;y+=16){
      const f=sin(PI*x/560)*sin(PI*y/310);
      ctx.fillStyle='rgba(193,163,255,'+f*.33+')';
      ctx.fillRect(x,y,1.2,1.2);
    }
  }
  function orbit(r,h,angle,front){
    ctx.save(); ctx.translate(292,158); ctx.rotate(angle);
    ctx.strokeStyle=front?'#cea4fa58':'#ad97ef42'; ctx.lineWidth=.7;
    ctx.beginPath(); ctx.ellipse(0,0,r,h,0,front?0:PI,front?PI:2*PI);ctx.stroke();
    for(const a of (front?[.52,2.61]:[3.6,5.7])){
      const x=r*cos(a),y=h*sin(a);
      star(x,y,11,'#b689ffb0');ctx.fillStyle='#e9d7ff';ctx.beginPath();ctx.arc(x,y,1.9,0,PI*2);ctx.fill();
    }
    ctx.restore();
  }
  orbit(226,56,-.22,false);orbit(192,85,.31,false);
  for(let i=0;i<135;i++){
    const x=rand()*470+54,y=rand()*254+29;
    if (i%18===0) star(x,y,5,'#d398ffaa');
    ctx.fillStyle='rgba(208,175,255,'+rand()*.83+')';ctx.fillRect(x,y,rand()*1.6+.3,1.3);
  }
  const glints=[];
  const sq = x=>x*x;
  // A folded cortical surface, a smaller ridged lobe and a tapering stem.
  function surface(n,m,point,tint){
    for(let i=0;i<n;i++){
      const v=(i+.5)/n;
      let last;
      for(let j=0;j<=m;j++){
        const [x,y,light]=point((j+.5)/(m+1),v);
        const amount=Math.max(.08,Math.min(1,light));
        const strength=.22+.78*amount;
        if(last && j%2===0){
          ctx.strokeStyle='rgba(183,149,255,'+amount*.47+')';ctx.lineWidth=.47;
          ctx.beginPath();ctx.moveTo(...last);ctx.lineTo(x,y);ctx.stroke();
        }
        const red=104+120*amount+tint,green=50+154*amount;
        ctx.fillStyle='rgba('+red+','+green+',255,'+strength+')';
        const size=.55+amount*.82+rand()*.32;
        ctx.fillRect(x,y,size,size);
        if(amount>.78&&rand()<.005) glints.push([x,y]);
        last=[x,y];
      }
    }
  }
  surface(26,38,(u,v)=>[300+v*40+u*(32-17*v)-6*sin(v*PI),207+v*71+7*u,.3+.56*sq(cos(u*PI*1.3))],8);
  surface(37,83,(u,v)=>{
    const a=PI*v,b=PI*u,z=sin(a)*sin(b);
    return [361+55*cos(b)*sin(a)+5*cos(a),216+36*cos(a)+2*sin(u*11+v*5),
      .3+.42*sq(cos(v*32+sin(u*11)))+.22*z];
  },22);
  surface(119,181,(u,v)=>{
    const a=PI*v,b=PI*u,X=cos(b)*sin(a),Y=cos(a),Z=sin(a)*sin(b);
    const x=X+.052*sin(9*Y+4*X)*Z, y=Y+.055*sin(11*X-2*Y)*Z;
    const fold=sin(15*x+2.2*sin(5*y)+1.4*cos(8*y+4*x))*.51
              +cos(14*y+2.1*sin(7*x)+.88*sin(8*y-5*x))*.44
              +sin(24*x+21*y+cos(y*11))*.19;
    const depth=1-.061*fold-.02*cos(17*x-8*y);
    const base=pow(Math.max(0,Y),2);
    const temple=exp(-sq((X+.17)*5.5));
    const px=286+148*X*depth+8*Y+4*sin(Y*8)*Z;
    const py=137+103*Y*depth+12*X+base*(-13+19*temple-23*exp(-sq((X-.34)*3))-35*exp(-sq((X+.41)*4)))
                  +3*sin(7*X+2*Y)*Z;
    const fissure=exp(-sq((y+.05+.55*x+.08*sin(8*x))*14))*exp(-sq((x+.12)*2));
    const ridge=exp(-sq((fold+.03)*3.4));
    const glow=.26+.32*ridge-.32*fold+.27*(1-Z)-.12*Y-.32*fissure;
    return [px,py,glow+.27*exp(-sq((fold+.55)*3))];
  },7);
  orbit(226,56,-.22,true);orbit(192,85,.31,true);
  for(const [x,y] of glints.slice(0,32)){
    star(x,y,10+rand()*9,'#e594ffb8');
    ctx.fillStyle='#fff4ff';ctx.beginPath();ctx.arc(x,y,rand()*1.3+.6,0,PI*2);ctx.fill();
  }
})();
