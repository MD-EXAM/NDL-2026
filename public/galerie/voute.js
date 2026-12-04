const supportStone=[227,190,141];
// Rendu du demi-cylindre par intersection des rayons avec sa paroi intérieure.
// La profondeur des bandeaux est mesurée dans les mêmes unités que les salles.
function createStoneVault(start,end,spring) {
  const center=275, radius=30, halfBand=4.8;
  // Les ouvertures latérales occupent y=190..250. Les abaques ont 4,8 unités de rayon.
  const ribCenters=[start+5,190-halfBand,250+halfBand,300,343,386,429];
  const ribProfile=[[halfBand,1.3],[3.85,2.7],[3.12,3.8]];
  // Les deux berceaux se croisent au-dessus du carrefour, à la même hauteur.
  function barrel(first,last,ribs){
    const nearest=Array.from({length:Math.ceil(last-first)+1},(_,i)=>
      ribs.reduce((best,c)=>Math.abs(first+i-c)<Math.abs(first+i-best)?c:best));
    return {first,last,ribs,nearest};
  }
  const main=barrel(start,end,ribCenters);
  const lateral=barrel(200,350,[200+halfBand,350-halfBand]);
  const crossingY=(ribCenters[1]+ribCenters[2])/2;
  function drawGlass(dst,out,cx,cy,vx,vy,vz,minDepth){
    const ratio=55/30, az=vz*ratio, oz=-spring*ratio;
    const aa=vx*vx+vy*vy+az*az,bb=cx*vx+cy*vy+oz*az;
    const cc=cx*cx+cy*cy+oz*oz-55*55,disc=bb*bb-aa*cc;
    if(disc<0)return false;
    const t=(Math.sqrt(disc)-bb)/aa;
    if(t<minDepth || vz*t<spring)return false;
    const px=cx+t*vx,py=cy+t*vy,pz=vz*t-spring;
    const theta=Math.atan2(py,px),radial=Math.hypot(px,py);
    const elevation=Math.atan2(pz*ratio,radial);
    const u=theta*8/Math.PI,v=elevation*8/Math.PI;
    const aisle=Math.abs(u-Math.round(u))*radial*Math.PI/8;
    const hoop=Math.abs(v-Math.round(v))*6.5;
    const crown=radial<7;
    const rim=Math.min(aisle,hoop,Math.abs(radial-7));
    const teal=(Math.floor(u)+Math.floor(v))%2===0;
    const gleam=.5+.5*Math.cos(theta+.7)*Math.cos(elevation);
    let r,g,b;
    if(crown){
      const star=radial<2.8+2.6*Math.cos(8*theta);
      r=star?251:199;g=star?218:157;b=star?145:83;
    }else if(rim<.42){
      const brass=rim>.22;
      r=brass?193:70;g=brass?154:72;b=brass?88:69;
    }else{
      const shimmer=5*Math.sin(px*.31+py*.13)+3*Math.cos(py*.5);
      r=(teal?96:115)+50*gleam+shimmer;
      g=(teal?163:160)+39*gleam+shimmer;
      b=(teal?176:199)+33*gleam+shimmer;
      if(elevation<.085){r+=32;g+=14;b-=25;}
    }
    dst[out]=r;dst[out+1]=g;dst[out+2]=b;dst[out+3]=255;
    return true;
  }
  const ivySheet=new Image();
  let ceilingIvy;
  ivySheet.onload=()=>{
    // Déplier la voûte sur une texture fixe : abscisse en longueur d'arc, ordonnée le long du couloir.
    const canvas=document.createElement('canvas');
    canvas.width=Math.ceil(Math.PI*radius*3);
    canvas.height=Math.ceil((end-start)*3);
    const g=canvas.getContext('2d');
    g.imageSmoothingEnabled=false;
    const patches=[
      [0,12,146,23,-.38],[2,74,164,14,.62],[1,51,196,26,.42],
      [3,20,230,33,-.74],[1,82,250,20,.43],[0,62,275,32,-.4],
      [2,17,300,17,.16],[3,80,330,31,.7],[1,47,357,25,-.6],
      [0,16,378,29,.46],[3,73,407,30,-.47],[2,38,423,13,.29]
    ];
    for(const [sprite,arc,y,width,angle] of patches){
      g.save();
      g.translate(arc*3,(y-start)*3);
      g.rotate(angle);
      g.drawImage(ivySheet,sprite*96,0,96,64,-width*1.5,-width,width*3,width*2);
      g.restore();
    }
    ceilingIvy=g.getImageData(0,0,canvas.width,canvas.height);
    render();
  };
  ivySheet.src='decor/lierre-pixel.png';
  // Chaque caisson est une niche carrée de trois unités de profondeur.
  function drawCoffer(dst,out,x,y,vx,vy,vz,distance){
    const cell=30,half=cell/2;
    const u=x%cell-half,v=y%cell-half;
    const opening=12.8;
    let relief=1;
    if(Math.max(Math.abs(u),Math.abs(v))<opening){
      // Les quatre biseaux se resserrent en montant jusqu'au fond du caisson.
      const tx=(opening-Math.sign(vx||1)*u)/(Math.abs(vx)+.36*vz);
      const ty=(opening-Math.sign(vy||1)*v)/(Math.abs(vy)+.36*vz);
      let hit=Math.min(tx,ty,3/vz);
      // Un rayon presque vertical peut aussi rencontrer le biseau opposé.
      const bx=.36*vz-Math.abs(vx),by=.36*vz-Math.abs(vy);
      if(bx>0)hit=Math.min(hit,(opening+Math.sign(vx||1)*u)/bx);
      if(by>0)hit=Math.min(hit,(opening+Math.sign(vy||1)*v)/by);
      const depth=hit*vz;
      x+=vx*hit;y+=vy*hit;
      if(depth<2.999){
        const px=u+vx*hit,py=v+vy*hit;
        relief=Math.abs(px)>Math.abs(py) ? (px>0?.72:.90) : (py>0?.79:.96);
        if(depth<.24)relief=1.09;
      }else{
        const rim=opening-1.08-Math.max(Math.abs(u+vx*hit),Math.abs(v+vy*hit));
        relief=.84-.12*Math.max(0,1-rim/1.5);
      }
    }
    const grain=stoneGrain(x,y);
    paintLimestone(dst,out,relief*grain*(1-.18*Math.min(1,distance/200)));
  }
  function stoneGrain(x,y){
    const grain=Math.imul(Math.floor(x*1.6),73856093)^Math.imul(Math.floor(y*1.6),19349663);
    return .97+(grain&15)*.004;
  }
  function paintLimestone(dst,out,light){
    for(let i=0;i<3;i++)dst[out+i]=supportStone[i]*light;
    dst[out+3]=255;
  }
  function drawFan(dst,out,x,z,distance){
    const r=Math.hypot(x,z);
    const sector=Math.atan2(z,x)*10/Math.PI;
    const groove=(sector-Math.round(sector))*Math.PI*r/10;
    let light=.96;
    if(r>5 && r<radius-1.7){
      if(Math.abs(groove)<.22)light=.61;
      else if(groove<.58 && groove>0)light=1.12;
    }
    const bevel=Math.min(Math.abs(r-5),Math.abs(r-(radius-1.7)));
    if(bevel<.28)light=.68;
    else if(bevel<.55)light=1.06;
    if(z<1.1){
      const brass=z<.24?.55:z>.85?1:.86;
      dst[out]=222*brass;dst[out+1]=159*brass;dst[out+2]=60*brass;dst[out+3]=255;
      return;
    }
    paintLimestone(dst,out,light*stoneGrain(x,z)*(1-.18*Math.min(1,distance/200)));
  }
  let frame;
  function draw(ctx,width,height,horizon,vertical,focal,x,y,dx,dy,atlas) {
    const rows=Math.min(height,Math.ceil(horizon));
    if(rows<=0)return;
    if(!frame || frame.width!==width || frame.height!==rows)frame=ctx.createImageData(width,rows);
    const dst=frame.data,src=atlas.data;
    const mainOffset=x-center,sideOffset=y-crossingY,oz=-spring;
    // Un rayon ne peut dépasser le plafond de la salle qu'en passant par cette ouverture.
    for(let row=0;row<rows;row++){
      const vz=(horizon-row-.5)/vertical;
      if(vz<=0)continue;
      const entry=spring/vz;
      for(let col=0;col<width;col++){
        const side=(col+.5-width/2)/focal;
        const worldVX=dx-dy*side,worldVY=dy+dx*side;
        const ex=mainOffset+worldVX*entry,ey=y+worldVY*entry;
        const entryX=center+ex;
        const inMain=Math.abs(ex)<=radius && ey>=start && ey<=end;
        const inSide=Math.abs(ey-crossingY)<=radius && entryX>=lateral.first && entryX<=lateral.last;
        const out=4*(row*width+col);
        let shade=.64,stoneX=0,stoneY=0;
        if(inMain || inSide){
          let section=inMain ? main : lateral;
          let aa,bb,root,dist,endDepth,cap,ox,origin,vx,vy;
          // Si la sortie du premier cylindre est dans le second, le rayon continue
          // dans ce dernier. Leur intersection forme une voûte d'arêtes ouverte.
          for(let pass=0;pass<2;pass++){
            const alongAisle=section===main;
            ox=alongAisle ? mainOffset : sideOffset;
            origin=alongAisle ? y : x;
            vx=alongAisle ? worldVX : worldVY;
            vy=alongAisle ? worldVY : worldVX;
            aa=vx*vx+vz*vz;
            bb=ox*vx+oz*vz;
            root=bb*bb-aa*(ox*ox+oz*oz);
            dist=(Math.sqrt(Math.max(0,root+aa*radius*radius))-bb)/aa;
            endDepth=vy>0?(section.last-origin)/vy:vy<0?(section.first-origin)/vy:Infinity;
            cap=endDepth<dist;
            if(cap)dist=endDepth;
            if(pass===1)break;
            const other=alongAisle ? lateral : main;
            const otherAlong=alongAisle ? x+worldVX*dist : y+worldVY*dist;
            if(otherAlong<=other.first || otherAlong>=other.last)break;
            const across=alongAisle ? sideOffset+worldVY*dist : mainOffset+worldVX*dist;
            const above=oz+vz*dist;
            if(across*across+above*above>=radius*radius)break;
            section=other;
          }
          const exitY=origin+vy*dist,entryAlong=origin+vy*entry;
          const lo=Math.min(entryAlong,exitY)-halfBand,hi=Math.max(entryAlong,exitY)+halfBand;
          let material=cap?'cap':'shell',bandCenter=0;
          for(const mid of section.ribs){
            if(mid<lo)continue;
            if(mid>hi)break;
            // Trois moulures concentriques prolongent l'abaque et le fût du pilier.
            for(const [width,inset] of ribProfile){
              const lip=Math.abs(vy)>.00001?(mid-Math.sign(vy)*width-origin)/vy:Infinity;
              const inner=radius-inset;
              if(lip>=entry && lip<dist){
                const lx=ox+vx*lip,lz=oz+vz*lip;
                if(lx*lx+lz*lz>=inner*inner){dist=lip;material='lip';bandCenter=mid;}
              }
              const disc=root+aa*inner*inner;
              if(disc<0)continue;
              const t=(Math.sqrt(disc)-bb)/aa;
              if(t>=entry && t<dist && Math.abs(origin+t*vy-mid)<=width){
                dist=t;material='rib';bandCenter=mid;
              }
            }
          }
          if(section===main && material==="cap" && vy<0 && drawGlass(dst,out,ox,y-75,vx,vy,vz,endDepth))continue;
          const hx=ox+vx*dist,hy=origin+vy*dist,hz=oz+vz*dist;
          if(section===lateral && material==='cap'){
            drawFan(dst,out,hx,hz,dist);
            continue;
          }
          const arc=Math.atan2(hz,hx)*radius;
          // Joints en quinconce sur le berceau; claveaux radiaux sur les arcs.
          const shell=material==='shell',capFace=material==='cap';
          const course=capFace?hz/5:arc/(shell?5.4:7.25);
          const courseIndex=Math.floor(course);
          const along=capFace?(hx+40)/11+(courseIndex%2)*.5:
            shell?hy/11+(courseIndex%2)*.5:(hy-bandCenter+halfBand)/(2*halfBand);
          const frac=along-Math.floor(along),cross=course-courseIndex;
          const seam=Math.min(cross,1-cross)*5;
          const edge=Math.min(frac,1-frac)*11;
          shade=(.95-.17*hx/radius)*(1-.19*Math.min(1,dist/235));
          if(section===main && !capFace){
            const row=Math.min(lampDistanceSquared.length-1,Math.max(0,Math.round(hy-start)));
            const dz=hz+spring-(crown-13);
            shade*=1+190/(95+hx*hx+lampDistanceSquared[row]+dz*dz);
          }
          if(material==='lip')shade*=vy>0?.67:.78;
          if(capFace)shade*=.84;
          if(shell){
            const nearest=section.nearest[Math.max(0,Math.min(section.nearest.length-1,Math.round(hy-section.first)))];
            const gap=Math.abs(hy-nearest)-halfBand;
            if(gap<4)shade*=.74+.26*Math.max(0,gap/4);
          }else if(material==='rib')shade*=1.08;
          if(seam<.11 || ((shell || capFace) && edge<.15))shade*=.64;
          else if(cross<.075 || ((shell || capFace) && frac<.04))shade*=1.08;
          if(section===main && ceilingIvy && !capFace){
            const u=Math.min(ceilingIvy.width-1,Math.max(0,Math.floor(arc*3)));
            const v=Math.min(ceilingIvy.height-1,Math.max(0,Math.floor((hy-start)*3)));
            const i=4*(v*ceilingIvy.width+u);
            if(ceilingIvy.data[i+3]>127){
              for(let c=0;c<3;c++)dst[out+c]=ceilingIvy.data[i+c]*shade;
              dst[out+3]=255;
              continue;
            }
          }
          if(material==='rib' || material==='lip'){
            const flute=.065*Math.cos((hy-bandCenter)*4.8);
            for(let c=0;c<3;c++)dst[out+c]=supportStone[c]*(shade+flute);
            dst[out+3]=255;
            continue;
          }
          // Échantillonner l'intérieur de vraies dalles de sol, hors des zones de tapis.
          const slab=(Math.abs(courseIndex+Math.floor(along)*3)%4);
          stoneX=3*(58+28*slab+frac*21);
          stoneY=3*(34+cross*11);
        } else {
          // Verrière elliptique : entrée du rayon par l'ouverture ronde du tambour.
          const gy=ey-75;
          if(ex*ex+gy*gy<=55*55 && drawGlass(dst,out,mainOffset,y-75,worldVX,worldVY,vz,entry))continue;
          const inLeft=entryX>=104 && entryX<lateral.first;
          const inRight=entryX>lateral.last && entryX<=446;
          if((inLeft||inRight) && ey>=145 && ey<=295){
            drawCoffer(dst,out,entryX-(inLeft?104:lateral.last),ey-145,worldVX,worldVY,vz,entry);
            continue;
          }
          // Plafond ordinaire hors de l'emprise du couloir et de la rotonde.
          const t=Math.min(1,Math.max(0,(row+.5)/horizon));
          dst[out]=45+72*t;dst[out+1]=37+52*t;dst[out+2]=33+38*t;dst[out+3]=255;
          continue;
        }
        const sample=4*(Math.floor(stoneY)*atlas.width+Math.floor(stoneX));
        dst[out]=src[sample]*shade;dst[out+1]=src[sample+1]*shade;
        dst[out+2]=src[sample+2]*shade;dst[out+3]=255;
      }
    }
    ctx.putImageData(frame,0,0);
  }
  const lanternRibs = ribCenters.filter((_, index) => index % 2 === 0);
  const lantern = new Image();
  lantern.onload = () => requestAnimationFrame(render);
  lantern.src = 'decor/lanterne-pixel.png';

  const iris = new Image();
  iris.onload = () => requestAnimationFrame(render);
  iris.src = 'decor/iris-pixel.png';

  const crown = spring + radius - ribProfile[ribProfile.length - 1][1];
  const lampDistanceSquared=Array.from({length:Math.ceil(end-start)+1},(_,i)=>
    Math.min(...lanternRibs.map(y=>(start+i-y)**2)));
  const halo=document.createElement('canvas');
  halo.width=halo.height=96;
  const glow=halo.getContext('2d');
  const amber=glow.createRadialGradient(48,48,0,48,48,48);
  amber.addColorStop(0,'rgba(255,218,134,.80)');
  amber.addColorStop(.21,'rgba(255,182,71,.48)');
  amber.addColorStop(.55,'rgba(250,148,52,.16)');
  amber.addColorStop(1,'rgba(250,148,52,0)');
  glow.fillStyle=amber;
  glow.fillRect(0,0,96,96);
  const fixtures = lanternRibs.map(y => ({x:center, y, image:lantern, height:17, top:crown}));
  // La bordure du tapis est à 11 unités du centre, les angles du carrefour à 30.
  const carpetHalfWidth = 11;
  const potOffset = (radius + carpetHalfWidth) / 2;

  for (const sideX of [-1, 1]) {
    for (const sideY of [-1, 1]) {
      fixtures.push({x:center + sideX * potOffset, y:crossingY + sideY * potOffset,
        image:iris, height:30, top:-33 + 30});
    }
  }

  const shrubs=['arbuste-1.png','arbuste-2.png'].map(file=>{
    const image=new Image();
    image.onload=()=>requestAnimationFrame(render);
    image.src='decor/'+file;
    return image;
  });
  const shrubHeight=36;
  const shrubInset=15; // La branche la plus longue dépasse de 14,5 unités depuis le centre du pot.
  for(const [wing,[west,east]] of [[104,lateral.first],[lateral.last,446]].entries()){
    for(const [side,x] of [west+shrubInset,east-shrubInset].entries()){
      for(const [end,y] of [145+shrubInset,295-shrubInset].entries()){
        fixtures.push({x,y,image:shrubs[(wing+side+end)%2],height:shrubHeight,top:-33+shrubHeight});
      }
    }
  }

  function drawFixtures(ctx, horizon, focal, vertical, x, y, dx, dy, wallDepth) {
    const visible = fixtures.map(item => ({
      item, depth:(item.x - x) * dx + (item.y - y) * dy
    })).filter(({item, depth}) => item.image.naturalWidth && depth > 1)
      .sort((a, b) => b.depth - a.depth);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (const {item, depth} of visible) {
      const lateral = -(item.x - x) * dy + (item.y - y) * dx;
      const width = item.height * item.image.naturalWidth / item.image.naturalHeight;
      const w = width * focal / depth, h = item.height * vertical / depth;
      const left = ctx.canvas.width / 2 + lateral * focal / depth - w / 2;
      const top = horizon - item.top * vertical / depth;
      const lit=item.image===lantern;
      const glowRadius=lit ? h*1.05 : 0;
      const glowX=left+w/2,glowY=top+h*.76;
      const lo=Math.min(left,glowX-glowRadius),hi=Math.max(left+w,glowX+glowRadius);
      if(Math.max(top+h,glowY+glowRadius)<=0 || Math.min(top,glowY-glowRadius)>=ctx.canvas.height || hi<=0 || lo>=ctx.canvas.width)continue;
      ctx.save();
      ctx.beginPath();
      for (let i = Math.max(0, Math.floor(lo / 2)); i < Math.min(wallDepth.length, Math.ceil(hi / 2)); i++) {
        if (depth < wallDepth[i]) ctx.rect(2 * i, 0, 2, ctx.canvas.height);
      }
      ctx.clip();
      if(lit){
        ctx.imageSmoothingEnabled=true;
        ctx.globalCompositeOperation='screen';
        ctx.drawImage(halo,glowX-glowRadius,glowY-glowRadius,2*glowRadius,2*glowRadius);
        ctx.globalCompositeOperation='source-over';
        ctx.imageSmoothingEnabled=false;
      }
      ctx.drawImage(item.image, left, top, w, h);
      ctx.restore();
    }
    ctx.restore();
  }
  // Chaque arc d'entrée repose sur une paire de colonnes.
  const entranceColumns=lateral.ribs.flatMap(x=>
    [crossingY-radius,crossingY+radius].map(y=>({x,y})));
  return {draw, ribCenters, entranceColumns, drawFixtures, ivySheet};
}

window.createStoneVault = createStoneVault;
