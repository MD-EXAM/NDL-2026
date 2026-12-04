// Éléments détourés de la planche de direction artistique du musée.
function createGalleryDecor(){
  const art={};
  for(const name of ['fleurs','feuillage','banc','buste','statue','vitrine','lierre','lanterne','banniere','tableau','vitrail']){
    const image=new Image();
    image.onload=()=>requestAnimationFrame(render);
    image.src='decor/'+name+'.png';
    art[name]=image;
  }
  // Les groupes sont composés à la main autour du tapis et des œuvres.
  const layout=[
    ['fleurs',254,369,16,24],['feuillage',295,386,21,30],
    ['banc',299,357,15,12],['buste',252,300,12,22],
    ['fleurs',297,284,14,21],['feuillage',254,265,14,24],
    ['vitrine',297,194,12,19],['fleurs',251,162,15,24],
    ['feuillage',296,140,12,22],
    ['statue',95,149,18,33],['fleurs',115,140,13,16],
    ['banc',171,140,27,15],['feuillage',186,280,21,32],
    ['vitrine',107,293,16,22],['fleurs',168,297,13,18],
    ['feuillage',452,144,21,32],['banc',384,139,25,14],
    ['buste',365,284,15,26],['fleurs',384,295,15,21],
    ['vitrine',451,289,16,24],
    ['feuillage',249,51,16,27],['fleurs',303,54,18,26],
    ['banc',287,32,20,12]
  ];
  const props=layout.map(([name,x,y,w,h])=>({x,y,w,h,z:-33,image:art[name]}));
  for(const [x,y,drop,w] of [[266,365,17,9],[286,289,14,8],[269,157,18,8.5]]){
    const ceiling=26+Math.sqrt(30**2-(x-275)**2),h=w*1.65;
    props.push({x,y,w,h,z:ceiling-drop-h,chain:drop,image:art.lanterne});
  }
  const walls=[
    ['tableau','x',245,375,26,17,1],['banniere','x',305,346,15,30,-6],
    ['lierre','x',245,344,22,32,-6],['vitrail','x',305,271,17,22,1],
    ['banniere','x',245,166,13,27,-3],['lierre','x',305,154,20,32,-6],
    ['tableau','y',130,164,26,16,2],['vitrail','y',310,156,20,25,-2],
    ['lierre','y',310,108,24,30,-4],['banniere','x',80,215,12,24,0],
    ['tableau','x',470,262,24,16,2],['banniere','y',130,387,15,27,-3],
    ['lierre','x',350,160,20,29,-4],['vitrail','y',310,432,17,23,1]
  ];
  const hangings=walls.map(([name,axis,plane,at,w,h,base])=>({axis,plane,at,w,h,base,img:art[name]}));
  function rect(g,color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h);}
  function wallStrip(ctx,col,wx,wy,d,horizon,vertical){
    for(const a of hangings){
      if(!a.img.naturalWidth)continue;
      const onX=a.axis==='x',along=onX?wy:wx;
      if(Math.abs((onX?wx:wy)-a.plane)>.015 || Math.abs(along-a.at)>=a.w/2)continue;
      const u=(along-a.at)/a.w+.5;
      ctx.drawImage(a.img,Math.floor(u*a.img.width),0,1,a.img.height,col,horizon-(a.base+a.h)*vertical/d,2,a.h*vertical/d);
    }
  }
  function draw(ctx,width,horizon,focal,vertical,x,y,dx,dy,depths){
    const sorted=props.map(p=>({p,d:(p.x-x)*dx+(p.y-y)*dy})).filter(v=>v.d>3).sort((a,b)=>b.d-a.d);
    ctx.save();ctx.imageSmoothingEnabled=false;
    for(const {p,d} of sorted){
      if(!p.image.naturalWidth)continue;
      const cx=width/2+(-(p.x-x)*dy+(p.y-y)*dx)*focal/d;
      const w=p.w*focal/d,h=p.h*vertical/d,top=horizon-(p.z+p.h)*vertical/d,left=cx-w/2;
      if(left>=width||left+w<=0)continue;
      ctx.save();ctx.beginPath();
      for(let i=Math.max(0,Math.floor(left/2));i<Math.min(depths.length,Math.ceil((left+w)/2));i++){
        if(depths[i]>d)ctx.rect(i*2,0,2,ctx.canvas.height);
      }
      ctx.clip();
      if(p.chain){
        const len=p.chain*vertical/d;
        rect(ctx,'#554637',cx-Math.max(.5,w*.025),top-len,Math.max(1,w*.05),len+1);
        rect(ctx,'#927b57',cx,top-len,Math.max(.5,w*.015),len);
      }
      if(p.chain){
        const cy=top+h*.7,r=Math.max(1,w*.92);
        const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
        glow.addColorStop(0,'rgba(255,195,86,.28)');glow.addColorStop(1,'rgba(255,172,46,0)');
        ctx.fillStyle=glow;ctx.fillRect(cx-r,cy-r,r*2,r*2);
      }else{
        ctx.fillStyle='rgba(44,30,22,.20)';
        ctx.beginPath();ctx.ellipse(cx,top+h-1,w*.39,Math.max(1,w*.065),0,0,Math.PI*2);ctx.fill();
      }
      ctx.drawImage(p.image,left,top,w,h);
      ctx.restore();
    }
    ctx.restore();
  }
  return {wallStrip,draw};
}

window.createGalleryDecor = createGalleryDecor;
