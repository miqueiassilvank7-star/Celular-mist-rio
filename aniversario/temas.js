(() => {
  "use strict";
  try {
    const body = document.body;
    if (!body) return;
    const canvas = document.createElement("canvas");
    canvas.id = "season-canvas";
    canvas.setAttribute("aria-hidden", "true");
    body.insertBefore(canvas, body.firstChild);
    const greeting = document.querySelector("[data-season-greeting]");
    const greetingLine = document.querySelector("[data-season-message]");
    const greetings = {
      aniversario:["Feliz aniversário","Hoje o mundo ganhou mais brilho porque você nasceu. ✨"],
      natal:["Feliz Natal","Que o nosso amor ilumine cada dia ✨"],"ano-novo":["Feliz Ano Novo","Que venham muitos momentos ao seu lado 🥂"],
      mesversario:["Hoje fazemos mais um mês de amor","Cada mês ao seu lado vale um mundo 💜"],namorados:["Feliz Dia dos Namorados","Escolher você é o meu melhor presente 💜"],
      primavera:["Feliz Primavera","Com você, meu mundo está sempre florindo 🌷"],verao:["Feliz Verão","Seu sorriso é o meu sol 🌞"],outono:["Feliz Outono","Com você, até as folhas caindo são lindas 🍂"],inverno:["Feliz Inverno","Seu abraço é o meu lugar quente ❄️"],
      pascoa:["Feliz Páscoa","Que seu dia seja doce e cheio de carinho 💜"],carnaval:["Feliz Carnaval","Que a alegria acompanhe a gente 💜"],junina:["Feliz Festa Junina","Um arraiá cheio de amor 🌽"],halloween:["Feliz Halloween","Um dia mágico e cheio de carinho 🧡"],maes:["Feliz Dia das Mães","Todo carinho do mundo para você 💐"],pais:["Feliz Dia dos Pais","Um dia cheio de amor e carinho 💙"],criancas:["Feliz Dia das Crianças","Que nunca faltem motivos para sorrir 💛"]
    };
    const neutralGreeting=["Oi, meu amor","Que bom ter você por aqui 💜"];
    const top = document.createElement("div");
    top.className = "season-top";
    top.setAttribute("aria-live", "polite");
    top.innerHTML = '<div class="season-corners" aria-hidden="true"></div><p class="season-message"></p>';
    body.appendChild(top);
    const corners = top.querySelector(".season-corners");
    const message = top.querySelector(".season-message");
    const ctx = canvas.getContext("2d");
    if (!ctx || !corners || !message) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const monthNames = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
    const utcDate = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
    const shift = (date, days) => new Date(date.getTime() + days * 86400000);
    const keyOf = d => `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}-${String(d.getUTCDate()).padStart(2,"0")}`;
    function easter(y) {
      const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),day=(h+l-7*m+114)%31+1;
      return utcDate(y,month,day);
    }
    function nthSunday(y,m,n) { const first=utcDate(y,m,1), offset=(7-first.getUTCDay())%7; return utcDate(y,m,1+offset+7*(n-1)); }
    const fixed = (d,m,y=d.getUTCFullYear()) => keyOf(utcDate(y,m,d));
    function determine(d) {
      const y=d.getUTCFullYear(), m=d.getUTCMonth()+1, day=d.getUTCDate(), k=keyOf(d);
      const eas=easter(y), easK=keyOf(eas), carnival=shift(eas,-49), carnivalStart=shift(carnival,-2);
      const easStart=shift(eas,-6);
      const yearEnd=(m===12&&day>=27)||(m===1&&day<=3);
      const ranges = [
        {id:"mesversario", match:()=>day===20, accent:"#f3d36a", emojis:["💛","💜"], phrase:()=>{const months=(y-2026)*12+(m-6);return `Hoje fazemos mais um mês de amor 💜 · ${months} ${months===1?"mês":"meses"} desde 20/06/2026`;}, kind:"💛"},
        {id:"aniversario",match:()=>m===10&&day===19,accent:"#ffd166",emojis:["🎈","🎉"],phrase:"Hoje é o seu dia! 🎉",kind:"🎊"},
        {id:"namorados",match:()=>m===6&&day===12,accent:"#ff597c",emojis:["❤️","🌹"],phrase:"Um dia para celebrar nosso amor ❤️",kind:"💗"},
        {id:"natal",match:()=>m===12&&day>=1&&day<=26,accent:"#e85263",emojis:["🎄","🎅","⭐"],phrase:"Que o amor ilumine nosso Natal ✨",kind:"❄️",lights:true},
        {id:"ano-novo",match:()=>yearEnd,accent:"#f3d36a",emojis:["🥂","✨"],phrase:"Feliz Ano Novo, meu amor",kind:"✨"},
        {id:"carnaval",match:()=>k>=keyOf(carnivalStart)&&k<=keyOf(shift(carnivalStart,4)),accent:"#f0a9ff",emojis:["🎭","🎊"],phrase:"Que a alegria do nosso amor brilhe!",kind:"🎉"},
        {id:"pascoa",match:()=>k>=keyOf(easStart)&&k<=easK,accent:"#f1c6dd",emojis:["🐰","🥚","🍫"],phrase:"Que seu dia seja doce e cheio de carinho 💜",kind:"🥚"},
        {id:"maes",match:()=>m===5&&k===keyOf(nthSunday(y,5,2)),accent:"#ff9fbe",emojis:["🌷","💐"],phrase:"Todo carinho do mundo para você 💐",kind:"🌸"},
        {id:"pais",match:()=>m===8&&k===keyOf(nthSunday(y,8,2)),accent:"#a9c7ff",emojis:["💙","🌟"],phrase:"Um dia cheio de amor e carinho 💙",kind:"✨"},
        {id:"criancas",match:()=>m===10&&day===12,accent:"#ffd166",emojis:["🎈","🧸"],phrase:"Que nunca faltem motivos para sorrir 💛",kind:"✨"},
        {id:"junina",match:()=>m===6&&day>=10&&day<=30,accent:"#f3c969",emojis:["🔥","🌽","🎆"],phrase:"Um arraiá cheio de amor 🌽",kind:"✨",flags:true},
        {id:"halloween",match:()=>m===10&&day>=25&&day<=31,accent:"#f2a45b",emojis:["🦇","🎃"],phrase:"Um Halloween fofo e cheio de magia 🧡",kind:"🦇"},
        {id:"verao",match:()=>m===12&&day>=21||m<=3&&(m<3||day<=19),accent:"#f3d36a",emojis:["☀️","✨"],phrase:"Nosso amor deixa tudo mais brilhante ☀️",kind:"✨"},
        {id:"outono",match:()=>m===3&&day>=20||m===4||m===5||m===6&&day<=20,accent:"#d5aa76",emojis:["🍂","🍁"],phrase:"Que a gente aproveite cada instante juntos 🍂",kind:"🍂"},
        {id:"inverno",match:()=>m===6&&day>=21||m===7||m===8||m===9&&day<=21,accent:"#a9c7e8",emojis:["☁️","❄️"],phrase:"Meu lugar quentinho é ao seu lado ☁️",kind:"❄️"},
        {id:"primavera",match:()=>m===9&&day>=22||m===10||m===11||m===12&&day<=20,accent:"#f3a8c7",emojis:["🌸","🌷","🦋"],phrase:"Que nosso amor floresça a cada dia 🌸",kind:"🌸"}
      ];
      return ranges.find(x=>x.match()) || null;
    }
    const aliases={mesversario:"mesversario",aniversario:"aniversario",namorados:"namorados",natal:"natal","ano-novo":"ano-novo",reveillon:"ano-novo",carnaval:"carnaval",pascoa:"pascoa",maes:"maes",pais:"pais",criancas:"criancas",junina:"junina",halloween:"halloween",verao:"verao",outono:"outono",inverno:"inverno",primavera:"primavera"};
    const params=new URLSearchParams(location.search);
    const forced=(params.get("tema")||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    function pick(now) {
      if (forced && aliases[forced]) {
        const actual=determine(now);
        if (actual && actual.id===aliases[forced]) return actual;
        const y=now.getUTCFullYear();
        const base={mesversario:["💛","💜","Hoje fazemos mais um mês de amor 💜"],aniversario:["🎈","🎉","Hoje é o seu dia! 🎉"],namorados:["❤️","🌹","Um dia para celebrar nosso amor ❤️"],natal:["🎄","🎅","Que o amor ilumine nosso Natal ✨"],"ano-novo":["🥂","✨","Feliz Ano Novo, meu amor"],carnaval:["🎭","🎊","Que a alegria do nosso amor brilhe!"],pascoa:["🐰","🥚","Que seu dia seja doce e cheio de carinho 💜"],maes:["🌷","💐","Todo carinho do mundo para você 💐"],pais:["💙","🌟","Um dia cheio de amor e carinho 💙"],criancas:["🎈","🧸","Que nunca faltem motivos para sorrir 💛"],junina:["🔥","🌽","Um arraiá cheio de amor 🌽"],halloween:["🦇","🎃","Um Halloween fofo e cheio de magia 🧡"],verao:["☀️","✨","Nosso amor deixa tudo mais brilhante ☀️"],outono:["🍂","🍁","Que a gente aproveite cada instante juntos 🍂"],inverno:["☁️","❄️","Meu lugar quentinho é ao seu lado ☁️"],primavera:["🌸","🌷","Que nosso amor floresça a cada dia 🌸"]}[aliases[forced]];
        if (base) { const birthday=aliases[forced]==="mesversario"; let phrase=base[2]; if(birthday){const months=(y-2026)*12+(now.getUTCMonth()+1-6);phrase=`Hoje fazemos mais um mês de amor 💜 · ${months} ${months===1?"mês":"meses"} desde 20/06/2026`;}return {id:aliases[forced],accent:aliases[forced]==="natal"?"#e85263":aliases[forced]==="halloween"?"#f2a45b":"#f3d36a",emojis:base.slice(0,2),phrase,kind:aliases[forced]==="pascoa"?"🥚":aliases[forced]==="natal"?"❄️":"✨",lights:aliases[forced]==="natal",flags:aliases[forced]==="junina"}; }
      }
      const testDate=params.get("data");
      if(testDate&&/^\d{4}-\d{2}-\d{2}$/.test(testDate)){const [yy,mm,dd]=testDate.split("-").map(Number);const simulated=determine(utcDate(yy,mm,dd));if(simulated)return simulated;}
      return determine(utcDate(now.getFullYear(),now.getMonth()+1,now.getDate()));
    }
    let active=null, particles=[], raf=0, last=0, hidden=document.hidden;
    function resize(){const ratio=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(innerWidth*ratio);canvas.height=Math.round(innerHeight*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);}
    function makeParticles(theme){const amount=reduce?0:Math.min(40,innerWidth<500?20:32),snow=theme.id==="natal"||theme.id==="inverno";particles=Array.from({length:amount},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,size:snow?7+Math.random()*17:5+Math.random()*8,speed:snow?.35+Math.random()*1.25:.3+Math.random()*.8,drift:snow?(Math.random()-.5)*.75:(Math.random()-.5)*.5,phase:Math.random()*6.28,emoji:theme.kind}));}
    function frame(time){raf=0;if(hidden||!active||reduce)return;if(time-last<45){raf=requestAnimationFrame(frame);return;}last=time;try{ctx.clearRect(0,0,innerWidth,innerHeight);ctx.textAlign="center";particles.forEach(p=>{p.y+=p.speed;p.x+=p.drift+Math.sin(time/1000+p.phase)*.18;if(p.y>innerHeight+20){p.y=-15;p.x=Math.random()*innerWidth;}if(p.x< -20)p.x=innerWidth+10;if(p.x>innerWidth+20)p.x=-10;ctx.globalAlpha=.22+Math.sin(time/900+p.phase)*.09;ctx.font=`${p.size}px system-ui`;ctx.fillText(p.emoji,p.x,p.y);});ctx.globalAlpha=1;}catch(_){ }raf=requestAnimationFrame(frame);}
    function paint(){try{const next=pick(new Date());if((next&&next.id)===(active&&active.id))return;canvas.classList.remove("active");top.classList.remove("active");setTimeout(()=>{try{active=next;Array.from(body.classList).filter(name=>name.startsWith("tema-")).forEach(name=>body.classList.remove(name));if(active)body.classList.add(`tema-${active.id}`);body.classList.toggle("season-active",!!active);body.classList.toggle("season-lights",!!(active&&active.lights));const greetingText=active?(greetings[active.id]||neutralGreeting):neutralGreeting;if(greeting)greeting.textContent=greetingText[0];if(greetingLine)greetingLine.textContent=greetingText[1];if(!active){corners.textContent="";message.textContent="";body.style.removeProperty("--season-accent");particles=[];ctx.clearRect(0,0,innerWidth,innerHeight);return;}body.style.setProperty("--season-accent",active.accent);corners.textContent=active.emojis.join("　");message.textContent=active.phrase;makeParticles(active);top.classList.add("active");if(!reduce){canvas.classList.add("active");if(!hidden&&!raf)raf=requestAnimationFrame(frame);}}catch(_){ }},active?450:0);}catch(_){ }}
    function visibility(){try{hidden=document.hidden;if(hidden&&raf){cancelAnimationFrame(raf);raf=0;}else if(!hidden&&active&&!reduce&&!raf)raf=requestAnimationFrame(frame);}catch(_){}}
    resize();addEventListener("resize",()=>{try{resize();makeParticles(active||{kind:"✨"});}catch(_){}});document.addEventListener("visibilitychange",visibility);paint();setInterval(paint,3600000);
  } catch (_) { /* Temas são decorativos: falhas nunca interrompem o restante do site. */ }
})();
