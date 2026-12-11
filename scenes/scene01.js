/* Scene 01: Life Is Dynamic. Deterministic 10-second film sequence.
   All values derive from seconds u; seeking stays frame-correct. */
const Scene01=(()=>{
 const PI=Math.PI, TAU=PI*2, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const smooth=(a,b,v)=>{let q=clamp((v-a)/(b-a));return q*q*(3-2*q)};
 const lerp=(a,b,t)=>a+(b-a)*t;
 const rand=n=>{let x=Math.sin(n*127.1+478.21)*43758.5453;return x-Math.floor(x)};
 const particles=[], volumes=[
 [0,-275,0,72,91,65,950],[0,-97,0,164,176,86,1950],
 [0,88,0,113,116,69,850],[-187,-47,0,48,160,45,510],
 [187,-47,0,48,160,45,510],[-76,245,0,60,175,55,700],
 [76,245,0,60,175,55,700],[-78,428,0,40,122,41,420],
 [78,428,0,40,122,41,420]];
 let index=0;
 for(const [px,py,pz,rx,ry,rz,n] of volumes){
  for(let j=0;j<n;j++){
   const rr=rand(index*7+1),az=rand(index*7+2)*TAU,z=rand(index*7+3)*2-1;
   const r=j%7===0?Math.pow(rr,.36):.94+.065*rr, s=Math.sqrt(1-z*z);
   particles.push({x:px+rx*s*Math.cos(az)*r,y:py+ry*z*r,z:pz+rz*s*Math.sin(az)*r,
    seed:rand(index*7+4),phase:rand(index*7+5)*TAU,kind:index%9,id:index});
   index++;
  }
 }
 const tracks=[
 [[0,-355,0],[0,-293,0],[0,-195,0],[0,-68,0],[0,90,0],[0,170,0]],
 [[0,-165,0],[-48,-135,18],[-94,-90,25],[-123,-25,4],[-132,63,0]],
 [[0,-165,0],[48,-135,18],[94,-90,25],[123,-25,4],[132,63,0]],
 [[0,-65,20],[-52,-28,50],[-73,22,25],[-34,83,15]],
 [[0,-65,20],[52,-28,50],[73,22,25],[34,83,15]],
 [[-36,149,0],[-75,240,10],[-80,320,10],[-76,455,0]],
 [[36,149,0],[75,240,10],[76,320,10],[76,455,0]]
 ];
 function paint(ctx,u,W,H){
  const t=clamp(u,0,10), activation=smooth(1.8,5.65,t),network=smooth(5.55,8.5,t);
  const opening=smooth(.15,1.6,t), fade=1-smooth(9.2,10,t);
  const cx=1310,cy=497,zoom=lerp(.66,1.16,smooth(1,9.5,t));
  ctx.save();ctx.fillStyle='#07090C';ctx.fillRect(0,0,W,H);
  let bg=ctx.createRadialGradient(cx,cy,70,cx,cy,770);
  bg.addColorStop(0,'rgba(42,51,60,.27)');
  bg.addColorStop(.5,'rgba(17,22,29,.16)');
  bg.addColorStop(1,'rgba(7,9,12,0)');
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.globalAlpha=fade;
  ctx.save();ctx.globalAlpha=.13*smooth(4.2,7.4,t);
  ctx.strokeStyle='#89939F';ctx.lineWidth=.7;
  for(let i=-8;i<=8;i++){
   let x=cx+i*74,y=cy+i*76;
   ctx.beginPath();ctx.moveTo(x,125);ctx.lineTo(x,920);ctx.stroke();
   ctx.beginPath();ctx.moveTo(640,y);ctx.lineTo(1860,y);ctx.stroke();
  }ctx.restore();
  let angle=lerp(-.34,.20,smooth(1.8,9,t))+.035*Math.sin(t*.35);
  const project=(x,y,z)=>{
   const xx=x*Math.cos(angle)-z*Math.sin(angle),zz=x*Math.sin(angle)+z*Math.cos(angle);
   const depth=1+zz/1300;
   return [cx+xx*zoom/depth,cy+y*zoom/depth,depth];
  };
  for(let i=0;i<480;i++){
   const rx=rand(i*9+7),ry=rand(i*9+8),rz=rand(i*9+9);
   const x=600+rx*1250+Math.sin(i*91.1+t*.16)*15;
   const y=90+ry*885+Math.cos(i*29.7+t*.13)*12;
   ctx.fillStyle='rgba(177,193,211,'+((.12+.36*rz)*opening*(1-smooth(6,9,t)))+')';
   ctx.fillRect(x,y,rz>.92?2:1,rz>.92?2:1);
  }
  const visible=[];
  for(let i=0;i<particles.length;i++){
   const p=particles[i],swirl=p.phase+t*.38;
   const spread=lerp(3.45,0,smooth(.9,5.75,t));
   const x=p.x+Math.sin(swirl*.79)*spread*(130+170*p.seed)+Math.cos(p.id*.03)*spread*80;
   const y=p.y+Math.cos(swirl*.91)*spread*(80+160*p.seed);
   const z=p.z+Math.sin(swirl*.56)*spread*270;
   const [sx,sy,dep]=project(x,y,z);
   visible.push([sx,sy,dep,p.seed,p.phase,p.kind]);
  }
  visible.sort((a,b)=>b[2]-a[2]);
  for(let i=0;i<visible.length;i++){
   const [x,y,z,seed,ph,kind]=visible[i];if(x<0||x>W||y<0||y>H)continue;
   const a=(.10+.40*seed)*opening*(.32+.68*activation)*(.65+.35*Math.sin(t*1.4+ph));
   ctx.fillStyle='rgba('+(kind===0?'235,239,244':'195,207,218')+','+a+')';
   const r=Math.max(.35,(seed>.96?2.05:.85)+(1.2-z)*.5);
   ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
  }
  function path(points,alpha){
   if(alpha<=0)return;ctx.beginPath();
   points.forEach(([x,y,z],i)=>{let [sx,sy]=project(x,y,z);if(i)ctx.lineTo(sx,sy);else ctx.moveTo(sx,sy)});
   ctx.strokeStyle='rgba(202,215,228,'+alpha+')';ctx.lineWidth=1.1;ctx.stroke();
  }
  tracks.forEach((v,i)=>path(v,(.08+.28*network)*(i<3?1:.65)));
  const heart=project(-29,-95,40), signal=smooth(.6,2.5,t), beat=1+.13*Math.sin(t*6.3);
  if(signal>0){
   let glow=ctx.createRadialGradient(heart[0],heart[1],0,heart[0],heart[1],58);
   glow.addColorStop(0,'rgba(229,72,77,'+(.32*signal)+')');
   glow.addColorStop(1,'rgba(229,72,77,0)');
   ctx.fillStyle=glow;ctx.beginPath();ctx.arc(heart[0],heart[1],58,0,TAU);ctx.fill();
   ctx.fillStyle='rgba(229,72,77,'+signal+')';
   ctx.beginPath();ctx.arc(heart[0],heart[1],4.5*beat,0,TAU);ctx.fill();
   for(let q=0;q<3;q++){
    const r=((t*85+q*57)%190)*signal;
    ctx.beginPath();ctx.arc(heart[0],heart[1],r,0,TAU);
    ctx.strokeStyle='rgba(229,72,77,'+((1-r/190)*.23*signal)+')';ctx.lineWidth=.8;ctx.stroke();
   }
  }
  let moving=smooth(6.5,7.3,t)*fade;
  if(moving>0){
   const track=tracks[0],f=(((t-6.5)*.27)%1)*(track.length-1);
   const a=Math.floor(f),b=Math.min(track.length-1,a+1),v=f-a;
   const node=project(lerp(track[a][0],track[b][0],v),lerp(track[a][1],track[b][1],v),0);
   let rad=ctx.createRadialGradient(node[0],node[1],0,node[0],node[1],23);
   rad.addColorStop(0,'rgba(244,248,253,'+(.85*moving)+')');
   rad.addColorStop(1,'rgba(244,248,253,0)');
   ctx.fillStyle=rad;ctx.beginPath();ctx.arc(node[0],node[1],23,0,TAU);ctx.fill();
  }
  ctx.save();ctx.globalAlpha=smooth(3.6,5.1,t)*fade;
  ctx.font='18px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillStyle='#ADB6C0';ctx.fillText('BIOLOGICAL STATE / t',1530,211);
  ctx.font='15px ui-monospace, SFMono-Regular, monospace';
  ctx.fillStyle='#747F8B';ctx.fillText('TIME-DEPENDENT SYSTEM',1530,239);
  ctx.strokeStyle='rgba(176,193,206,.29)';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(1522,250);ctx.lineTo(1685,250);ctx.stroke();
  ctx.fillText('OBSERVATION  →  EVOLUTION',1530,278);ctx.restore();
  const scan=smooth(3.6,5.0,t)*(1-smooth(7.4,8.5,t));
  if(scan>0){
   const y=lerp(150,885,smooth(4,7.5,t));
   let grad=ctx.createLinearGradient(0,y-28,0,y+28);
   grad.addColorStop(0,'rgba(172,193,210,0)');
   grad.addColorStop(.5,'rgba(172,193,210,'+(.12*scan)+')');
   grad.addColorStop(1,'rgba(172,193,210,0)');
   ctx.fillStyle=grad;ctx.fillRect(765,y-28,1100,56);
  }
  let vign=ctx.createLinearGradient(0,0,850,0);
  vign.addColorStop(0,'rgba(7,9,12,.98)');
  vign.addColorStop(.75,'rgba(7,9,12,.80)');
  vign.addColorStop(1,'rgba(7,9,12,0)');
  ctx.fillStyle=vign;ctx.fillRect(0,0,850,H);
  ctx.restore();
 }
 return {paint};
})();