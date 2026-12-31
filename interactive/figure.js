'use strict';
// Native interactive figures for Limited Independence and Distance Five.
function createPlateControls($,element){
  const NS='http://www.w3.org/2000/svg';
  const PI=Math.PI;
  const FACT=[1];
  for(let i=1;i<=32;i++)FACT.push(FACT[i-1]*i);

  function errTerm(h,v){
    return 2*Math.pow(PI*PI*v/3,h)*FACT[h]/FACT[2*h];
  }
  function majorant(h,v){
    return Math.exp(-v/2)+errTerm(h,v);
  }
  function fmt(x,digits=4){
    if(!Number.isFinite(x))return '—';
    if(Math.abs(x)<1e-4&&x!==0)return x.toExponential(2);
    if(Math.abs(x-1)<1e-12)return (1).toFixed(digits);
    // Near one, show enough digits to tell the value from one.
    while(x!==1&&digits<12&&Number(x.toFixed(digits))===1)digits++;
    return x.toFixed(digits);
  }

  const scenes={
    crossing:
      '<p>Choose the number <i>k</i> of uniform sites and move the trace defect <i>v</i>. ' +
      'Along a continuous path of product gates, <i>v</i> is the defect of the gate relative to the first one. If the path joins two exact gates that differ by more than a phase, <i>v</i> takes every value on the shaded interval, where the curve is below 1.</p>' +
      '<div class="figure-controls">' +
      '<div id="kButtons" role="group" aria-label="Number k of uniform sites">' +
      '<i>k</i> ' +
      [2,3,4,5,6,8,10,16,30].map(k=>'<button type="button" data-k="'+k+'">'+k+'</button>').join('') +
      '</div></div>' +
      '<div class="figure-controls lil-slider-row">' +
      '<label for="vSlider">Defect <i>v</i></label>' +
      '<input id="vSlider" type="range" min="0" max="0.45" step="0.001" value="0.1333">' +
      '<output id="vOut">0.1333</output>' +
      '</div>' +
      '<svg id="crossSvg" class="lil-svg" viewBox="0 -26 420 260" role="img" aria-label="Majorant B_h(v) versus trace defect v"></svg>' +
      '<p id="result" class="figure-result" role="status"></p>' +
      '<table class="lil-table"><thead><tr>' +
      '<th><i>k</i> (<i>d</i>, <i>h</i>)</th><th><i>e</i><sup>−<i>v</i>/2</sup></th><th>Error term</th><th><i>B<sub>h</sub></i>(<i>v</i>)</th><th><i>B<sub>h</sub></i>(<i>v</i>)<sup>2</sup></th><th>Theorem 1.3</th>' +
      '</tr></thead><tbody><tr id="crossRow"></tr></tbody></table>',
    escape:
      '<p>Slide the rotation angle <i>θ</i> from 0 to <i>π</i>/2. ' +
      'The distance-4 eigenvalues move closer to the unit circle as <i>M</i> grows. The Reed–Muller eigenvalues pass near the origin.</p>' +
      '<div class="figure-controls">' +
      '<div id="mButtons" role="group" aria-label="Distance-4 parameter M">' +
      '<i>d</i>=4, <i>M</i> ' +
      [12,16,24,48].map(m=>'<button type="button" data-m="'+m+'">'+m+'</button>').join('') +
      '</div>' +
      '<div id="rmButtons" role="group" aria-label="Reed-Muller distance d">' +
      'RM <i>d</i> ' +
      [7,15,31].map(d=>'<button type="button" data-d="'+d+'">'+d+'</button>').join('') +
      '</div></div>' +
      '<div class="figure-controls lil-slider-row">' +
      '<label for="thetaSlider">Angle <i>θ</i></label>' +
      '<input id="thetaSlider" type="range" min="0" max="1" step="0.005" value="0.5">' +
      '<output id="thetaOut">π/4</output>' +
      '</div>' +
      '<div class="lil-pair">' +
      '<svg id="diskSvg" class="lil-svg" viewBox="0 0 210 224" role="img" aria-label="Compression eigenvalues in the complex unit disk"></svg>' +
      '<svg id="survSvg" class="lil-svg" viewBox="0 0 230 224" role="img" aria-label="Lowest survival over all inputs versus the angle theta"></svg>' +
      '</div>' +
      '<p id="result" class="figure-result" role="status"></p>' +
      '<table class="lil-table"><thead><tr>' +
      '<th><i>θ</i></th><th><i>d</i>=4 lowest</th><th>(1−2<i>b</i>)<sup>2</sup></th><th>RM</th><th>2<sup>1−<i>d</i></sup></th>' +
      '</tr></thead><tbody><tr id="escRow"></tr></tbody></table>',
  };

  let current=null;

  function show(scene){
    if(!scene||!scenes[scene]){
      current=null;
      return;
    }
    const model=$('model');
    const plateNode=model.firstElementChild;
    const plateTitle=$('figtitle')?$('figtitle').textContent:'';
    const plateKind=$('kind')?$('kind').textContent:'';
    const plateCaption=$('caption')?$('caption').textContent:'';
    const interactiveCaption=scene==='crossing'
      ? 'The bound \\(B_h(v)=e^{-v/2}+2(\\pi^2 v/3)^h h!/(2h)!\\) from the proof of Theorem 1.3, with its two terms (dashed). At distance five, \\(B_2(2/15)\\approx 0.9676<1\\).'
      : 'Distance four (blue): the eigenvalues \\(\\E[e^{i\\theta R_2}]\\) and \\(\\E[e^{-i\\theta R_3}]\\) of Proposition 4.1, and the lowest survival over all inputs with its lower bound \\((1-2b)^2\\) (dashed). Reed–Muller codes (rust): the survival is \\(\\cos^{2d}\\theta+\\sin^{2d}\\theta\\) for every input, by Proposition 4.2.';

    const box=element('div','','figure-body lil');
    box.innerHTML=scenes[scene];
    let showingPlate=false;

    function mountMode(){
      if(showingPlate&&plateNode){
        model.replaceChildren(plateNode);
        if($('figtitle'))$('figtitle').textContent=plateTitle;
        if($('kind'))$('kind').textContent=plateKind;
        if($('caption'))$('caption').textContent=plateCaption;
      }else{
        model.replaceChildren(box);
        if($('figtitle'))$('figtitle').textContent='Interactive figure';
        if($('kind'))$('kind').textContent='';
        if($('caption'))$('caption').textContent=interactiveCaption;
      }
    }

    if(plateNode&&$('choices')){
      const toggle=element('button','Show the printed plate');
      toggle.type='button';
      toggle.onclick=()=>{
        showingPlate=!showingPlate;
        toggle.textContent=showingPlate?'Use the interactive figure':'Show the printed plate';
        mountMode();
      };
      $('choices').append(toggle);
    }
    mountMode();

    const el=id=>box.querySelector('#'+id);
    const result=el('result');

    if(scene==='crossing'){
      const VMAX={2:0.55,3:0.55,4:0.45,5:0.45,6:1.05,8:1.65,10:2.25,16:3.8,30:7.4};
      const VDEF={2:0.20,3:0.20,4:2/15,5:2/15,6:0.20,8:8/30,10:1/3,16:16/30,30:5.0};
      let k=4,v=VDEF[4];

      function upperCross(h,vmax){
        if(h<2)return 0;
        let lo=0.001,hi=vmax;
        if(majorant(h,hi)<1)return hi;
        for(let i=0;i<40;i++){
          const mid=(lo+hi)/2;
          if(majorant(h,mid)<1)lo=mid; else hi=mid;
        }
        return lo;
      }

      function draw(){
        const h=Math.floor(k/2),ke=2*h,d=k+1,vmax=VMAX[k];
        const slider=el('vSlider');
        slider.max=String(vmax);
        slider.step=String(vmax>2?0.01:0.001);
        if(v>vmax)v=vmax;
        slider.value=String(v);
        el('vOut').textContent=fmt(v,vmax>2?2:4);

        for(const b of el('kButtons').querySelectorAll('button')){
          b.setAttribute('aria-pressed',String(Number(b.dataset.k)===k));
        }

        const W=420,H=220,padL=44,padR=16,padT=16,padB=32;
        const pw=W-padL-padR,ph=H-padT-padB,ymax=1.4;
        const sx=x=>padL+(x/vmax)*pw;
        const sy=y=>padT+(1-Math.min(ymax,Math.max(0,y))/ymax)*ph;

        const N=140;
        const ptsB=[],ptsExp=[],ptsErr=[];
        // A rising curve ends where it leaves the frame.
        function rise(points,f,x){
          let end=x;
          if(f(x)>ymax){
            let lo=Math.max(0,x-vmax/N);
            if(f(lo)>=ymax)return;
            for(let i=0;i<40;i++){const mid=(lo+end)/2;if(f(mid)<ymax)lo=mid; else end=mid}
          }
          points.push(sx(end).toFixed(1)+','+sy(f(end)).toFixed(1));
        }
        for(let i=0;i<=N;i++){
          const x=(i/N)*vmax;
          const ex=Math.exp(-x/2);
          rise(ptsB,y=>majorant(h,y),x);
          ptsExp.push(sx(x).toFixed(1)+','+sy(ex).toFixed(1));
          rise(ptsErr,y=>errTerm(h,y),x);
        }

        const vc=upperCross(h,vmax);
        let shade='';
        if(vc>0){
          const end=sx(vc).toFixed(1);
          shade='<rect class="lil-shade" x="'+sx(0).toFixed(1)+'" y="'+sy(ymax).toFixed(1)+'" width="'+(sx(vc)-sx(0)).toFixed(1)+'" height="'+(sy(0)-sy(ymax)).toFixed(1)+'"/>'+
            '<line class="lil-shade-end" x1="'+end+'" y1="'+sy(ymax).toFixed(1)+'" x2="'+end+'" y2="'+sy(0).toFixed(1)+'"/>';
        }

        const exNow=Math.exp(-v/2),erNow=errTerm(h,v),bNow=exNow+erNow;
        const thmBound=k>=30?Math.min(0.01,Math.exp(-ke/7)):k>=4?Math.exp(-ke/64):NaN;
        const drop=bNow<1;

        const yTicks=[0,0.5,1.0,1.4].map(t=>
          '<line class="lil-grid" x1="'+padL+'" y1="'+sy(t).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+sy(t).toFixed(1)+'"/>' +
          '<text class="lil-tick" x="'+(padL-6)+'" y="'+(sy(t)+4).toFixed(1)+'" text-anchor="end">'+t.toFixed(1)+'</text>'
        ).join('');
        const xTicks=[0,vmax/2,vmax].map(t=>
          '<text class="lil-tick" x="'+sx(t).toFixed(1)+'" y="'+(H-10)+'" text-anchor="middle">'+String(Number(t.toFixed(3)))+'</text>'
        ).join('');

        el('crossSvg').innerHTML=
          shade+yTicks+xTicks+
          '<line class="lil-axis" x1="'+padL+'" y1="'+sy(0).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+sy(0).toFixed(1)+'"/>'+
          '<line class="lil-axis" x1="'+padL+'" y1="'+padT+'" x2="'+padL+'" y2="'+sy(0).toFixed(1)+'"/>'+
          '<line class="lil-one" x1="'+padL+'" y1="'+sy(1).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+sy(1).toFixed(1)+'"/>'+
          '<polyline class="lil-exp" points="'+ptsExp.join(' ')+'"/>'+
          '<polyline class="lil-err" points="'+ptsErr.join(' ')+'"/>'+
          '<polyline class="lil-maj" points="'+ptsB.join(' ')+'"/>'+
          '<line class="lil-cursor" x1="'+sx(v).toFixed(1)+'" y1="'+padT+'" x2="'+sx(v).toFixed(1)+'" y2="'+sy(0).toFixed(1)+'"/>'+
          (bNow<=ymax?'<circle class="'+(drop?'lil-dot-cool':'lil-dot-warm')+'" cx="'+sx(v).toFixed(1)+'" cy="'+sy(bNow).toFixed(1)+'" r="4.5"/>':'')+
          '<text class="lil-label" x="'+(padL+pw/2)+'" y="'+(H+10)+'" text-anchor="middle">Trace defect v</text>'+
          [['lil-maj','B<tspan class="lil-sub" dy="4">h</tspan><tspan dy="-4">(v)</tspan>'],['lil-exp','e<tspan class="lil-sub" dy="-5">−v/2</tspan>'],['lil-err','error term']].map(([line,name],i)=>
            '<line class="'+line+'" x1="'+(padL+i*118)+'" y1="-9" x2="'+(padL+26+i*118)+'" y2="-9"/><text class="lil-label" x="'+(padL+33+i*118)+'" y="-4">'+name+'</text>').join('');

        result.classList.toggle('figure-warm',!drop);
        result.classList.toggle('figure-cool',drop);
        if(h===1){
          result.textContent='At k = '+k+' (pure code of distance '+d+') the curve is above 1 for every v > 0. The error term grows faster than the other term falls, so no barrier follows.';
        }else if(drop){
          const extra=k>=30&&bNow*bNow<0.01?' This is below 1/100, as in Theorem 1.3.':'';
          result.textContent='At k = '+k+' (pure code of distance '+d+') the curve is at '+fmt(bNow,4)+', below 1. Every such path reaches this v, and there every input survives with probability at most about '+fmt(bNow*bNow,4)+'.'+extra;
        }else{
          result.textContent='At this v the curve is at '+fmt(bNow,4)+', not below 1. The shaded interval runs from 0 to about '+vc.toFixed(3)+'.';
        }

        el('crossRow').innerHTML=
          '<td>'+k+' ('+d+', '+h+')</td>'+
          '<td>'+fmt(exNow,4)+'</td>'+
          '<td>'+fmt(erNow,4)+'</td>'+
          '<td class="'+(drop?'figure-cool':'figure-warm')+'">'+fmt(bNow,4)+'</td>'+
          '<td>'+fmt(bNow*bNow,4)+'</td>'+
          '<td>'+(k>=4?fmt(thmBound,4):'none')+'</td>';
      }

      for(const b of el('kButtons').querySelectorAll('button')){
        b.onclick=()=>{k=Number(b.dataset.k);v=VDEF[k];draw()};
      }
      el('vSlider').oninput=e=>{v=Number(e.target.value);draw()};
      current={
        save:()=>({scene,k,v,showingPlate}),
        restore:s=>{k=s.k;v=s.v;showingPlate=!!s.showingPlate;mountMode();draw()}
      };
      draw();
    }else{
      let M=24,dRM=7,u=0.5; // theta = u * pi/2

      function d4Params(m){
        const n=3*m+1,r=1/m,b=(n+1)/(m*m),D=r-(3*n+1)/(m*m*m);
        function law(L){
          const c=D/(L*L*L-L);
          const pL=c,p1=(b-r-(L*L+L)*c)/2,pm1=(b+r-(L*L-L)*c)/2,p0=1-pL-p1-pm1;
          return [[-1,pm1],[0,p0],[1,p1],[L,pL]];
        }
        return {n,b,law2:law(2),law3:law(3)};
      }
      function d4Eig(m,theta){
        const {n,b,law2,law3}=d4Params(m);
        let re0=0,im0=0,re1=0,im1=0;
        for(const [t,p] of law2){
          const ang=theta*(1+m*t);
          re0+=p*Math.cos(ang); im0+=p*Math.sin(ang);
        }
        for(const [t,p] of law3){
          const ang=-theta*(1+m*t);
          re1+=p*Math.cos(ang); im1+=p*Math.sin(ang);
        }
        const s0=re0*re0+im0*im0,s1=re1*re1+im1*im1;
        return {n,b,re0,im0,re1,im1,s:Math.min(s0,s1)};
      }
      function rmEig(d,theta){
        const c=Math.pow(Math.cos(theta),d),s=Math.pow(Math.sin(theta),d);
        // d = 7,15,31 === 3 mod 4, so i^d = -i
        return {re0:c,im0:-s,re1:c,im1:s,s:c*c+s*s};
      }

      function draw(){
        const theta=u*PI/2;
        el('thetaSlider').value=String(u);
        el('thetaOut').textContent=u===0?'0':u===1?'π/2':u===0.5?'π/4':(u/2).toFixed(4)+'π';
        for(const b of el('mButtons').querySelectorAll('button')){
          b.setAttribute('aria-pressed',String(Number(b.dataset.m)===M));
        }
        for(const b of el('rmButtons').querySelectorAll('button')){
          b.setAttribute('aria-pressed',String(Number(b.dataset.d)===dRM));
        }

        // 1. Complex unit disk SVG
        const cx=105,cy=105,R=78;
        const dx=re=>cx+re*R,dy=im=>cy-im*R;
        const N=120;
        const p40=[],p41=[],pr0=[],pr1=[];
        for(let i=0;i<=N;i++){
          const th=(i/N)*PI/2;
          const e4=d4Eig(M,th),er=rmEig(dRM,th);
          p40.push(dx(e4.re0).toFixed(1)+','+dy(e4.im0).toFixed(1));
          p41.push(dx(e4.re1).toFixed(1)+','+dy(e4.im1).toFixed(1));
          pr0.push(dx(er.re0).toFixed(1)+','+dy(er.im0).toFixed(1));
          pr1.push(dx(er.re1).toFixed(1)+','+dy(er.im1).toFixed(1));
        }
        const now4=d4Eig(M,theta),nowR=rmEig(dRM,theta);
        el('diskSvg').innerHTML=
          '<circle class="lil-disk" cx="'+cx+'" cy="'+cy+'" r="'+R+'"/>'+
          '<line class="lil-grid" x1="'+(cx-R-8)+'" y1="'+cy+'" x2="'+(cx+R+8)+'" y2="'+cy+'"/>'+
          '<line class="lil-grid" x1="'+cx+'" y1="'+(cy-R-8)+'" x2="'+cx+'" y2="'+(cy+R+8)+'"/>'+
          '<polyline class="lil-maj" points="'+p40.join(' ')+'"/>'+
          '<polyline class="lil-maj" points="'+p41.join(' ')+'"/>'+
          '<polyline class="lil-err-solid" points="'+pr0.join(' ')+'"/>'+
          '<polyline class="lil-err-solid" points="'+pr1.join(' ')+'"/>'+
          '<circle class="lil-dot-cool" cx="'+dx(now4.re0).toFixed(1)+'" cy="'+dy(now4.im0).toFixed(1)+'" r="4"/>'+
          '<circle class="lil-dot-cool" cx="'+dx(now4.re1).toFixed(1)+'" cy="'+dy(now4.im1).toFixed(1)+'" r="4"/>'+
          '<circle class="lil-dot-warm" cx="'+dx(nowR.re0).toFixed(1)+'" cy="'+dy(nowR.im0).toFixed(1)+'" r="4"/>'+
          '<circle class="lil-dot-warm" cx="'+dx(nowR.re1).toFixed(1)+'" cy="'+dy(nowR.im1).toFixed(1)+'" r="4"/>'+
          '<text class="lil-tick" x="'+(cx+R+6)+'" y="'+(cy+4)+'">1</text>'+
          '<text class="lil-tick" x="'+(cx+5)+'" y="'+(cy-R-5)+'">+i</text>'+
          '<text class="lil-tick" x="'+(cx+5)+'" y="'+(cy+R+13)+'">−i</text>'+
          '<text class="lil-label" x="'+cx+'" y="219" text-anchor="middle">Compression eigenvalues</text>';

        // 2. Survival s(theta) vs theta SVG
        const W=230,H=210,padL=34,padR=12,padT=16,padB=32;
        const pw=W-padL-padR,ph=H-padT-padB;
        const sx=t=>padL+(t/(PI/2))*pw,sy=y=>padT+(1-y)*ph;
        const s4pts=[],srpts=[];
        for(let i=0;i<=N;i++){
          const th=(i/N)*PI/2;
          s4pts.push(sx(th).toFixed(1)+','+sy(d4Eig(M,th).s).toFixed(1));
          srpts.push(sx(th).toFixed(1)+','+sy(rmEig(dRM,th).s).toFixed(1));
        }
        const bound4=Math.pow(1-2*now4.b,2);
        const rmMin=Math.pow(2,1-dRM);
        el('survSvg').innerHTML=
          [0,0.5,1].map(t=>
            '<line class="lil-grid" x1="'+padL+'" y1="'+sy(t).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+sy(t).toFixed(1)+'"/>'+
            '<text class="lil-tick" x="'+(padL-5)+'" y="'+(sy(t)+4).toFixed(1)+'" text-anchor="end">'+t.toFixed(1)+'</text>'
          ).join('')+
          '<line class="lil-axis" x1="'+padL+'" y1="'+sy(0).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+sy(0).toFixed(1)+'"/>'+
          '<line class="lil-axis" x1="'+padL+'" y1="'+padT+'" x2="'+padL+'" y2="'+sy(0).toFixed(1)+'"/>'+
          '<line class="lil-exp" x1="'+padL+'" y1="'+sy(bound4).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+sy(bound4).toFixed(1)+'"/>'+
          '<polyline class="lil-maj" points="'+s4pts.join(' ')+'"/>'+
          '<polyline class="lil-err-solid" points="'+srpts.join(' ')+'"/>'+
          '<line class="lil-cursor" x1="'+sx(theta).toFixed(1)+'" y1="'+padT+'" x2="'+sx(theta).toFixed(1)+'" y2="'+sy(0).toFixed(1)+'"/>'+
          '<circle class="lil-dot-cool" cx="'+sx(theta).toFixed(1)+'" cy="'+sy(now4.s).toFixed(1)+'" r="4"/>'+
          '<circle class="lil-dot-warm" cx="'+sx(theta).toFixed(1)+'" cy="'+sy(nowR.s).toFixed(1)+'" r="4"/>'+
          '<text class="lil-tick" x="'+sx(0).toFixed(1)+'" y="'+(H-14)+'" text-anchor="middle">0</text>'+
          '<text class="lil-tick" x="'+sx(PI/4).toFixed(1)+'" y="'+(H-14)+'" text-anchor="middle">π/4</text>'+
          '<text class="lil-tick" x="'+sx(PI/2).toFixed(1)+'" y="'+(H-14)+'" text-anchor="middle">π/2</text>'+
          '<text class="lil-label" x="'+(padL+pw/2)+'" y="'+(H+9)+'" text-anchor="middle">Lowest survival</text>';

        result.classList.remove('figure-warm');
        result.classList.add('figure-cool');
        const d4Min=Math.min(...Array.from({length:N+1},(_,i)=>d4Eig(M,(i/N)*PI/2).s));
        result.textContent='Lowest survival at θ = '+el('thetaOut').textContent+': '+fmt(now4.s,4)+' at distance 4 (M = '+M+', '+now4.n+' signs), where the minimum over the path is '+fmt(d4Min,4)+', and '+
          fmt(nowR.s,4)+' for Reed–Muller (d = '+dRM+'), whose minimum over the path is '+fmt(rmMin,4)+'.';

        el('escRow').innerHTML=
          '<td>'+el('thetaOut').textContent+'</td>'+
          '<td class="figure-cool">'+fmt(now4.s,4)+'</td>'+
          '<td>'+fmt(bound4,4)+'</td>'+
          '<td class="figure-warm">'+fmt(nowR.s,4)+'</td>'+
          '<td>'+fmt(rmMin,4)+'</td>';
      }

      for(const b of el('mButtons').querySelectorAll('button')){
        b.onclick=()=>{M=Number(b.dataset.m);draw()};
      }
      for(const b of el('rmButtons').querySelectorAll('button')){
        b.onclick=()=>{dRM=Number(b.dataset.d);draw()};
      }
      el('thetaSlider').oninput=e=>{u=Number(e.target.value);draw()};
      current={
        save:()=>({scene,M,dRM,u,showingPlate}),
        restore:s=>{M=s.M;dRM=s.dRM;u=s.u;showingPlate=!!s.showingPlate;mountMode();draw()}
      };
      draw();
    }
  }

  return {show,save:()=>current?.save(),restore(scene,s){if(s&&s.scene===scene)current?.restore(s)}};
}
