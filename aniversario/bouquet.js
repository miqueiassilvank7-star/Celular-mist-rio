(() => {
  const overlay = document.querySelector('#bouquet');
  const canvas = document.querySelector('#bouquetCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const openButton = document.querySelector('#bouquetBtn');
  const closeButton = document.querySelector('#bouquetClose');
  const flowers = [
    [-.04,-.88],[-.48,-.72],[.43,-.68],[-.75,-.42],[.72,-.38],[-.25,-.35],
    [.25,-.3],[-.52,.02],[.5,.04],[0,.08],[-.24,.39],[.3,.42]
  ];
  const glyphs = ['(;)', 'tulip()', 'tulip{}', '*o', 'bloom()'];
  let raf = 0, lastFrame = 0, start = 0, width = 0, height = 0, dpr = 1;
  let dust = [], petals = [];
  const rand = (a,b) => a + Math.random() * (b-a);
  const smooth = x => { x = Math.max(0, Math.min(1,x)); return x*x*(3-2*x); };

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    width = Math.max(1, r.width || window.innerWidth);
    height = Math.max(1, r.height || window.innerHeight * .74);
    canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function seedParticles() {
    dust = Array.from({length:48}, () => ({x:rand(.08,.92),y:rand(0,1),s:rand(1,2.4),p:rand(0,7),v:rand(.025,.085)}));
    petals = Array.from({length:17}, () => ({x:rand(.12,.88),y:rand(-.8,.8),s:rand(12,19),p:rand(0,7),v:rand(.08,.2),glyph:Math.random()<.5?'~':'petal'}));
  }
  function text(s,x,y,size,color,align='center',alpha=1) {
    size=Math.max(14,size);
    ctx.globalAlpha=alpha; ctx.fillStyle=color; ctx.font=`600 ${size}px ui-monospace, "Courier New", monospace`; ctx.textAlign=align; ctx.textBaseline='middle'; ctx.fillText(s,x,y);
  }
  function drawFlower(x,y,size,open,phase,index) {
    const sway=Math.sin(phase*.72+index*1.7)*size*.035;
    const stemEndY=y+size*1.42;
    ctx.save(); ctx.lineCap='round';
    ctx.strokeStyle='#78934d'; ctx.lineWidth=Math.max(2,size*.018);
    ctx.beginPath();ctx.moveTo(x,y+size*.25);ctx.quadraticCurveTo(x+sway*.5,y+size*.9,x+sway,stemEndY);ctx.stroke();
    for(let leaf=0;leaf<2;leaf++){
      const side=leaf?1:-1, ly=y+size*(.82+leaf*.21), lx=x+sway*.4;
      ctx.save();ctx.translate(lx,ly);ctx.rotate(side*(.42+Math.sin(phase+index)*.05));
      for(let k=0;k<3;k++) text(['leaf;', ';,', 'leaf()'][k],side*size*(.16+k*.105),-k*size*.025,size*.095,k===1?'#94b866':'#59783c',side>0?'left':'right',.85);
      ctx.restore();
    }
    const bloom=size*(.2+.8*smooth(open));
    ctx.translate(sway,y);ctx.rotate(Math.sin(phase*.72+index*1.7)*.045);
    const lines=Math.max(3,Math.round(4+open*5));
    for(let row=0;row<lines;row++){
      const q=row/(lines-1), spread=(.1+open*.34)*Math.sin(q*Math.PI*.78);
      const count=3+Math.round(open*2);
      for(let col=0;col<count;col++){
        const u=count===1?0:col/(count-1)*2-1;
        const px=u*spread*bloom, py=-q*bloom*1.07;
        const edge=Math.abs(u), blend=Math.max(0,1-edge*.7-q*.2);
        const color=blend>.65?'#ffb2c8':blend>.35?'#f36b97':'#cf356e';
        const token=glyphs[(row*3+col+index)%glyphs.length];
        text(token,px,py,Math.max(14,size*.11),color,'center',.76+blend*.24);
      }
    }
    text('·',0,-bloom*.48,Math.max(14,size*.1),'#ffe8cf');
    ctx.restore();
  }
  function frame(now) {
    if(!start) start=now;
    if(now-lastFrame<33){raf=requestAnimationFrame(frame);return;}
    lastFrame=now;
    const t=(now-start)/1000, growth=smooth(t/3.8);
    ctx.fillStyle='#0b0810';ctx.fillRect(0,0,width,height);
    const cx=width/2, bouquetY=height*.48, unit=Math.min(width*.42,height*.34);
    const glow=ctx.createRadialGradient(cx,bouquetY,2,cx,bouquetY,unit*2.7);
    glow.addColorStop(0,'rgba(119,38,83,.18)');glow.addColorStop(1,'rgba(11,8,16,0)');
    ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
    // A little opening envelope of characters mirrors the original's gradual reveal.
    flowers.forEach(([fx,fy],i)=>{
      const opened=smooth((t-(.18+i/flowers.length*.65))/2.7);
      drawFlower(cx+fx*unit,bouquetY+fy*unit,unit*(.46+Math.max(0,fy)*.035),opened,t,i);
    });
    // Loose falling text petals and warm, slowly rising dust.
    for(const p of petals){
      p.y += p.v/30; if(p.y>1.12){p.y=-.12;p.x=rand(.12,.88);}
      const px=p.x*width+Math.sin(t*.8+p.p)*10, py=p.y*height;
      text(p.glyph,px,py,p.s,`rgba(255,146,178,${.48+.3*Math.sin(t+p.p)})`,'center',.8);
    }
    for(const d of dust){
      d.y -= d.v/30;if(d.y<-.03){d.y=1.03;d.x=rand(.08,.92);}
      const alpha=(.25+.55*(.5+.5*Math.sin(t*2+d.p)))*growth;
      ctx.globalAlpha=alpha;ctx.fillStyle='#ffd184';ctx.beginPath();ctx.arc(d.x*width+Math.sin(t+d.p)*5,d.y*height,d.s,0,Math.PI*2);ctx.fill();
      if(d.s>1.7){text('✦',d.x*width,d.y*height,14,'#ffe1a0','center',alpha*.7);}
    }
    ctx.globalAlpha=1;
    raf=requestAnimationFrame(frame);
  }
  function open() {
    cancelAnimationFrame(raf);
    overlay.hidden=false;overlay.setAttribute('aria-hidden','false');
    requestAnimationFrame(()=>{
      resize();seedParticles();start=0;lastFrame=0;
      overlay.classList.add('open');
      raf=requestAnimationFrame(frame);
    });
  }
  function close() {
    cancelAnimationFrame(raf);raf=0;
    overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true');
    setTimeout(()=>{if(!overlay.classList.contains('open'))overlay.hidden=true;},680);
  }
  openButton.addEventListener('click',open);
  closeButton.addEventListener('click',close);
  overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)close();});
  addEventListener('resize',()=>{if(!overlay.hidden)resize();},{passive:true});
})();
