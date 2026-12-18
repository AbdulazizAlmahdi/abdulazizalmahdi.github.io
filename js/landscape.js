const landscape = (() => {
    const canvas = document.querySelector('#view');
    const ctx = canvas.getContext('2d');
    const background = document.createElement('canvas');
    const g = background.getContext('2d');
    const W = canvas.width = background.width = 560;
    const H = canvas.height = background.height = 320;
    const horizon = 196;
    const scenes = [
        ['Violet dusk','الشفق البنفسجي','#151034','#552e89','#d2579d','#ff9b79','#ffdf99','#f589ae','#8c468c','#583671','#36235b','#221740','#110e28'],
        ['Blue hour','الساعة الزرقاء','#060c27','#183378','#287cb0','#62dbde','#ccfff2','#66c9ff','#326698','#25477b','#142e5c','#111c3e','#090e26'],
        ['Amber dawn','الفجر الذهبي','#32163e','#913b68','#f77b70','#ffbc71','#fff2ae','#ffb156','#c56765','#8b4360','#522b52','#321939','#1a1028']
    ];
    let current = 0, seed, stars, waves;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const int = n => Math.floor(random()*n);
    function rect(x,y,w,h,c) {
        g.fillStyle = c;
        g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));
    }
    function gradient(y,h,colors) {
        const fill = g.createLinearGradient(0,y,0,y+h);
        colors.forEach((c,i) => fill.addColorStop(i/(colors.length-1),c));
        rect(0,y,W,h,fill);
    }
    function glow(x,y,r,color) {
        const halo = g.createRadialGradient(x,y,0,x,y,r);
        halo.addColorStop(0,color);
        halo.addColorStop(1,color.slice(0,7)+'00');
        rect(x-r,y-r,r*2,r*2,halo);
    }
    function pine(x,y,h,color) {
        rect(x,y-h,Math.max(1,h/32),h,color);
        for(let i=2;i<h*.9;i++) {
            const w = i*.205*(.65+.35*Math.sin(i*35/h)) + random()*h*.035;
            rect(x-w,y-h+i,w*2,1,color);
            if(w>4) rect(x-w+int(w*2),y-h+i,1,3,color);
        }
    }
    function ridge(points,color,light,trees) {
        let noise = 0;
        for(let n=1;n<points.length;n++) {
            const [a,b] = points[n-1], [c,d] = points[n];
            for(let x=a;x<c;x++) {
                noise = noise*.82 + random()*3-1.5;
                const y = Math.floor(b+(d-b)*(x-a)/(c-a)+noise);
                rect(x,y,1,horizon-y,color);
                if(trees) pine(x,y+2,int(trees),color);
                else if((d-b)*(413-x)<0) {
                    const length = int(7)+Math.sin(x*.33)*6;
                    for(let k=0;k<length;k++) rect(x+(x<413?1:-1)*k,y+k,1,1,light);
                }
            }
        }
    }
    function cabin(x,y,ink) {
        rect(x,y-19,42,20,ink);
        rect(x+3,y-17,21,17,'#422043');
        for(let i=0;i<8;i++) rect(x+2,y-i*2,22,1,'#2c1839');
        rect(x+31,y-36,4,16,ink);
        for(let i=0;i<17;i++) {
            rect(x+13-i,y-35+i,21+i*2,2,ink);
            rect(x+13-i,y-35+i,2,1,'#f79483');
            rect(x+14-i,y-34+i,2*i,1,'#382047');
        }
        for(const dx of [6,15,30]) {
            rect(x+dx,y-14,6,10,'#ff964e');
            rect(x+dx+1,y-13,4,8,'#ffe699');
            rect(x+dx+3,y-14,1,10,'#9e473a');
            rect(x+dx,y-10,6,1,'#9e473a');
            glow(x+dx+3,y-9,13,'#ff772655');
        }
        rect(x+12,y-26,3,4,'#ffe6a3');
        glow(x+13,y-24,10,'#ff9a5755');
    }
    function render(index) {
        seed = 19964 + index*701;
        const [, ,night,sky,rose,peach,sun,shine,far,mid,near,forest,ink] = scenes[index];
        gradient(0,horizon,[night,sky,rose,peach,sun]);
        stars = [];
        for(let i=0;i<420;i++) {
            const x=int(W), y=int(123);
            rect(x,y,1,1,'#fff4fa'+(10+int(80)));
            if(i%9===0) stars.push([x,y]);
        }
        const sx = 411, sy = index===1?82:112;
        glow(sx,sy,128,shine+'99');
        glow(sx,sy,78,peach+'bb');
        const r = index===1?25:39;
        for(let i=-r;i<=r;i++){
            const w = Math.sqrt(r*r-i*i);
            if(index!==1 && i>6 && i%6 < (i>24?2:1)) continue;
            rect(sx-w,sy+i,2*w,1,i<0?'#fff4ca':sun);
        }
        for(let i=0;i<32;i++){
            const x=int(W),y=46+int(94);
            if(Math.abs(x-sx)<48 && y<sy+16) continue;
            for(let j=0;j<8;j++){
                const w=int(39),h=1+int(5);
                rect(x+int(32),y-h,w,h,mid+'44');
                rect(x-6,y+int(4),w+5,1,peach+'66');
            }
        }
        ridge([[0,110],[230,117],[295,148],[339,106],[375,143],[389,135],[416,158],[465,124],[482,134],[540,85],[560,97]],far,shine+'99');
        ridge([[0,124],[271,98],[324,155],[355,133],[391,165],[410,174],[438,150],[458,154],[498,103],[530,124],[560,100]],mid,far);
        ridge([[0,94],[248,110],[329,163],[356,157],[409,189],[445,178],[498,148],[560,116]],near,mid,5);
        ridge([[0,130],[269,134],[339,184],[398,198],[453,192],[530,165],[560,152]],forest,near,9);
        // Reflect the skyline one scanline at a time to break up the water.
        gradient(horizon,H-horizon,[shine,mid,ink]);
        g.globalAlpha=.6;
        for(let i=0;i<100;i++) g.drawImage(background,0,horizon-1-i,W,1,int(7)-3,horizon+i,W,1);
        g.globalAlpha=1;
        waves=[];
        for(let i=0;i<1700;i++){
            const x=int(W), y=int(98);
            rect(x,horizon+y,1+int(15),1,random()<.5?sky+'77':shine+'55');
            if(i<180) {
                const dx=(random()-.5)*(33+y*.72);
                rect(sx+dx,horizon+y,int(13),1,sun+'88');
                waves.push([sx+dx,horizon+y,int(8)]);
            }
        }
        for(let x=0;x<W;x++){
            const y = 259 - Math.max(0,x-413)*.35 - Math.max(0,353-x)*.59 + Math.sin(x*.05)*4 +int(3);
            if(x>450 || x<340) rect(x,y,1,H-y,ink);
            if(x<324 && random()<.5) pine(x,y,12+int(55),forest);
        }
        for(let x=443;x<W;x++) rect(x,222+int(3),1,Math.max(1,36-(x-443)*.22),ink);
        for(let i=0;i<28;i++) pine(484+int(76),229,int(67)+20,forest);
        rect(425,224,65,3,ink);
        for(let x=427;x<463;x+=10) rect(x,222,2,12,ink);
        cabin(459,223,ink);
        for(const x of [526,552,511,538,558,302,275,321]) pine(x,248,75+int(102),ink);
        for(let x=0;x<W;x++){
            const y=291-Math.abs(x-413)*.27+Math.sin(x/16)*5+int(4);
            rect(x,y,1,H-y,ink);
            if(random()<.5) pine(x,y+4,int(17),ink);
        }
    }

    function paint(t) {
        ctx.drawImage(background,0,0);
        ctx.fillStyle='#fffadd';
        stars.forEach(([x,y],i)=>{
            ctx.globalAlpha=.55+.45*Math.sin(t*.002+i);
            ctx.fillRect(x,y,1,1);
            if(i%4===0) {
                ctx.fillRect(x-1,y,3,1);
                ctx.fillRect(x,y-2,1,5);
            }
        });
        waves.forEach(([x,y,w],i)=>{
            ctx.globalAlpha=.4+.38*Math.sin(t*.002+i);
            ctx.fillRect(x+Math.round(3*Math.sin(t*.001+i)),y,w,1);
        });
        const phase=(t%9200)/1500;
        if(phase<1) for(let i=0;i<42;i++){
            ctx.globalAlpha=(1-i/42)*Math.sin(phase*Math.PI);
            ctx.fillRect(486-Math.floor(phase*157)+i,12+Math.floor(phase*65-i*.41),1,1);
        }
        ctx.globalAlpha=1;
    }
    for(const [i,card] of [...document.querySelectorAll('.project-card:not(.project-card-cta)')].entries()){
        render(i%3);
        const art=document.createElement('canvas');
        art.width=200; art.height=84;
        art.setAttribute('aria-hidden','true');
        art.getContext('2d').drawImage(background,300,i<3?65:149,260,109,0,0,200,84);
        card.prepend(art);
    }
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let visible=true, last=0;
    function frame(t) {
        if(visible && !reduced.matches && t-last>50) { paint(t); last=t; }
        requestAnimationFrame(frame);
    }
    new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(canvas);
    requestAnimationFrame(frame);
    function update() {
        const ar=document.documentElement.lang==='ar';
        document.querySelector('#scene').textContent=scenes[current][ar?1:0];
        document.querySelector('#previous').ariaLabel=ar?'المشهد السابق':'Previous scene';
        document.querySelector('#next').ariaLabel=ar?'المشهد التالي':'Next scene';
        document.querySelector('#audio').ariaLabel=ar?'الموسيقى':'Ambient music';
    }
    function change(step) {
        current=(current+step+3)%3;
        render(current);
        paint(0);
        update();
    }
    document.querySelector('#next').onclick=()=>change(1);
    document.querySelector('#previous').onclick=()=>change(-1);
    change(0);
    return {update};
})();
