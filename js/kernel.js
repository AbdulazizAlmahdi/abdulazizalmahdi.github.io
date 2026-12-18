const kernel = (() => {
    const find = id => document.getElementById(id);
    const canvas = find('view'), ctx = canvas.getContext('2d');
    const editor = find('editor'), source = find('source');
    const presets = [[2,3,0.64],[3,5,0.36],[1,6,0.42]];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const {sin,cos,PI,hypot} = Math;
    let index=0, yaw=-.24, pitch=.32, roll=-.46, visible=true, paused=reduced.matches;
    let rings=[], pointer, last=0;
    const ar = () => document.documentElement.lang==='ar';
    function update() {
        find('pause').ariaLabel=paused?(ar()?'تشغيل':'Play'):(ar()?'إيقاف مؤقت':'Pause');
        find('pause').firstChild.className=paused?'fas fa-play':'fas fa-pause';
        find('previous').ariaLabel=ar()?'السابق':'Previous';
        find('next').ariaLabel=ar()?'التالي':'Next';
        find('scene').textContent='0'+(index+1)+' / 03';
        canvas.ariaLabel=ar()?'عقدة تفاعلية ثلاثية الأبعاد':'Interactive 3D knot';
    }

    // Store the local normal and binormal for each ring of the tube.
    function build() {
        const [p,q,r]=presets[index];
        const point=t=>[(2+cos(q*t))*cos(p*t),(2+cos(q*t))*sin(p*t),sin(q*t)*1.24];
        rings=Array.from({length:180+p*42},(_,i)=>i);
        rings=rings.map(i=>{
            const t=i*2*PI/rings.length;
            const [x,y,z]=point(t);
            const [a,b,c]=point(t+.001);
            const d=hypot(a-x,b-y,c-z), h=hypot(a-x,b-y);
            const nx=(b-y)/h, ny=(x-a)/h;
            return [x,y,z,r*nx,r*ny,-r*ny*(c-z)/d,r*nx*(c-z)/d,r*h/d];
        });
        source.value='const turns = '+p+';\nconst waves = '+q+';\nconst radius = '+r+';';
        find('error').textContent='';
        update();
        draw();
    }

    function draw() {
        const dark=document.documentElement.dataset.theme==='dark';
        const scale=445/(3+presets[index][2]);
        const a=cos(yaw), b=sin(yaw), c=cos(pitch), d=sin(pitch), e=cos(roll), f=sin(roll);
        function project(x,y,z) {
            const u=x*a+z*b, w=z*a-x*b, v=y*c-w*d;
            return [(u*e-v*f)*scale,(u*f+v*e)*scale,w*c+y*d];
        }
        ctx.clearRect(0,0,1000,930);
        const projected=rings.map(([x,y,z,nx,ny,bx,by,bz],i)=>({
            i, center:project(x,y,z), n:project(nx,ny,0), m:project(bx,by,bz)
        }));
        ctx.setTransform(1,0,0,1,500,465);
        // Paint back to front, occluding far arcs with each successive slice.
        for(const {center:[x,y,z],n,m,i} of projected.sort((l,r)=>l.center[2]-r.center[2])) {
            const light=Math.min(1,Math.max(.08,.56+z*.26+.14*sin(i*.12)));
            ctx.setTransform(n[0],n[1],m[0],m[1],500+x,465+y);
            ctx.beginPath();
            ctx.arc(0,0,1,0,2*PI);
            ctx.resetTransform();
            ctx.fillStyle=dark?'#061d1b':'#ddf9ef';
            ctx.fill();
            ctx.strokeStyle=dark?'rgba(77,255,185,'+light+')':'rgba(0,109,83,'+light+')';
            ctx.lineWidth=i%10===0?3:1.55;
            ctx.stroke();
            ctx.fillStyle=dark?'#c4ffed':'#006549';
            for(let k=0;k<16;k++){
                const u=cos(k*PI/8),v=sin(k*PI/8);
                if(n[2]*u+m[2]*v<0)continue;
                ctx.fillRect(500+x+n[0]*u+m[0]*v,465+y+n[1]*u+m[1]*v,2,2);
            }
        }
        if (preview.offsetWidth) {
            previewContext.clearRect(0,0,700,651);
            previewContext.drawImage(canvas,0,0,700,651);
        }
    }
    function animate(t) {
        if(visible && !paused && !pointer && editor.hidden && t-last>=33){
            roll+=Math.min(t-last,55)*.00012;
            last=t;
            draw();
        }
        requestAnimationFrame(animate);
    }
    const preview = document.querySelector('#preview canvas');
    const previewContext = preview.getContext('2d');
    const observer = new IntersectionObserver(() => {
        visible = !!(preview.offsetWidth || canvas.offsetWidth);
        if(visible)draw();
    });
    observer.observe(preview);
    observer.observe(canvas);
    new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    canvas.onpointerdown=event=>{
        canvas.setPointerCapture(event.pointerId);
        pointer=event;
    };
    canvas.onpointermove=event=>{
        if(pointer?.pointerId!==event.pointerId)return;
        yaw+=(event.clientX-pointer.clientX)*.009;
        pitch-=(event.clientY-pointer.clientY)*.009;
        pointer=event;
        draw();
    };
    canvas.onlostpointercapture=()=>pointer=null;
    find('pause').onclick=()=>{paused=!paused;update()};
    function change(step) {
        index=(index+step+3)%3;
        editor.hidden=true;
        build();
    }
    find('previous').onclick=()=>change(-1);
    find('next').onclick=()=>change(1);
    find('edit').onclick=()=>{
        editor.hidden=!editor.hidden;
        if(!editor.hidden)source.focus();
    };
    find('closeEdit').onclick=()=>editor.hidden=true;
    editor.onkeydown=event=>{if(event.key==='Escape')editor.hidden=true};
    editor.onsubmit=event=>{
        event.preventDefault();
        const match=source.value.match(/^\s*const\s+turns\s*=\s*([1-5])\s*;\s*const\s+waves\s*=\s*([1-9])\s*;\s*const\s+radius\s*=\s*(0?\.\d+|1)\s*;?\s*$/);
        if(!match || Number(match[3])<.1){
            find('error').textContent='turns: 1–5 · waves: 1–9 · radius: 0.1–1';
            return;
        }
        presets[index]=match.slice(1).map(Number);
        editor.hidden=true;
        build();
    };
    build();
    requestAnimationFrame(animate);
    return {update};
})();
