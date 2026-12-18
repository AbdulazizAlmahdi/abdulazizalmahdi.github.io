const kernel=(()=>{
    const get=id=>document.getElementById(id);
    const view=get('view'), preview=document.querySelector('#preview canvas');
    const ctx=view.getContext('2d'), mini=preview.getContext('2d');
    const buttons=[...get('layers').children];
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const ar=()=>document.documentElement.lang==='ar';
    const colors=['#6deaff','#b298ff','#47ffd3'];
    const descriptions=[
        ['The browser sends a GET request and displays the response.','يرسل المتصفح طلب GET ويعرض البيانات التي تعود إليه.'],
        ['The server matches the requested path to a data source.','يحدّد الخادم مصدر البيانات المناسب للمسار المطلوب.'],
        ['The selected records travel back through the API as JSON.','تعود السجلات المطلوبة عبر واجهة البرمجة بصيغة JSON.']
    ];
    let yaw=.72, tilt=.43, paused=reduced.matches, drag, selected=0, visible=false, phase=0, last=0;
    let timer;
    const {sin,cos}=Math;
    function stroke(points,color,width=1,fill){
        ctx.beginPath();
        for(const [x,y] of points)ctx.lineTo(x,y);
        if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    function dot(x,y,r,color){
        ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    }
    function draw(){
        ctx.resetTransform();
        ctx.clearRect(0,0,940,940);
        const angle=yaw+.14*sin(phase*.45),a=cos(angle),b=sin(angle);
        ctx.translate(470,450+sin(phase)*8);
        ctx.lineJoin='round';ctx.lineCap='round';
        const project=(x,z,y)=>[a*x-b*z,(b*x+a*z)*tilt+y];
        const square=(r,y)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([x,z])=>project(x,z,y));
        const gap=223;
        for(let i=2;i>=0;i--){
            const y=(i-1)*gap, color=colors[i], lit=selected===i;
            const corners=square(265,y);
            if(i<2){
                ctx.setLineDash([6,11]);
                for(const [x,h] of square(206,y)){
                    stroke([[x,h+35],[x,h+gap]],color+'a8',3);
                    dot(x,h+40+(phase*.65%1)*(gap-40),6,'#e8ffff');
                }
                ctx.setLineDash([]);
            }
            ctx.shadowColor=color;ctx.shadowBlur=lit?32:14;
            for(let k=0;k<4;k++){
                const l=corners[k],r=corners[(k+1)%4];
                if(l[0]<r[0])continue;
                const panel=[l,r,[r[0],r[1]+43],[l[0],l[1]+43]];
                stroke(panel,color,2,'#0b1a33');
                ctx.shadowBlur=0;
                stroke(panel,color,2,color+(l[0]>150?'38':'18'));
                for(let j=1;j<20;j++){
                    const x=l[0]+(r[0]-l[0])*j/20,h=l[1]+(r[1]-l[1])*j/20;
                    if(j<5)dot(x,h+22,4,color);
                    if(j>9)stroke([[x,h+13],[x,h+29]],color+'94',3);
                }
            }
            ctx.shadowBlur=0;
            const grad=ctx.createLinearGradient(-290,y-135,240,y+125);
            grad.addColorStop(0,'#123059');grad.addColorStop(.48,'#091834');grad.addColorStop(1,'#152849');
            stroke(corners,color,4,grad);
            stroke(corners,color,3,color+(lit?'35':'14'));
            stroke(square(245,y).concat([square(245,y)[0]]),color+'8a',2);
            for(let side=0;side<4;side++){
                const rot=(x,z)=>{
                    for(let n=0;n<side;n++) [x,z]=[-z,x];
                    return project(x,z,y);
                };
                for(let j=-4;j<=4;j++){
                    const path=[rot(j*22,128),rot(j*22,154),rot(j*38,190),rot(j*38,221)];
                    stroke(path,color+'79',2);
                    dot(...path[3],3.8,color);
                }
            }
            ctx.save();
            ctx.translate(0,y);
            ctx.rotate(-.08);
            ctx.scale(1,.72);
            ctx.shadowColor=color;ctx.shadowBlur=18;
            ctx.fillStyle='#f0ffff';ctx.textAlign='center';ctx.textBaseline='middle';
            ctx.font='bold 118px Consolas,monospace';
            ctx.fillText(['</>','API','SQL'][i],0,0);
            ctx.restore();
        }
        if(preview.offsetWidth){
            mini.clearRect(0,0,700,651);
            mini.drawImage(view,24,0,651,651);
        }
    }
    function frame(now){
        if(visible&&!get('boot').open&&!paused&&!drag&&now-last>40){
            phase+=Math.min(now-last,70)*.001;
            last=now;draw();
        }
        requestAnimationFrame(frame);
    }
    function highlight(i){
        selected=i;
        buttons.forEach((btn,j)=>btn.ariaPressed=i===j);
        get('explain').textContent=descriptions[i][Number(ar())];
        draw();
    }
    function update(){
        const arabic=ar();
        get('run').ariaLabel=arabic?'تنفيذ الطلب':'Run request';
        get('reset').ariaLabel=arabic?'إعادة ضبط العرض':'Reset view';
        view.ariaLabel=arabic?'الواجهة والخادم وقاعدة البيانات':'Client, server and database';
        updatePlayback();
        highlight(selected);
        get('payload').textContent='';
        clearTimeout(timer);
    }
    function updatePlayback(){
        const arabic=ar();
        get('pause').firstChild.className=paused?'fas fa-play':'fas fa-pause';
        get('pause').ariaLabel=paused?(arabic?'تشغيل':'Play'):(arabic?'إيقاف مؤقت':'Pause');
    }
    function run(event){
        event?.preventDefault();
        clearTimeout(timer);
        const path=get('endpoint').value.trim();
        const records={
            '/skills':[...document.querySelectorAll('.skill-name')].map(el=>el.textContent),
            '/projects':[...document.querySelectorAll('.project-card:not(.project-card-cta) h3')].map(el=>el.textContent),
            '/profile':{name:document.querySelector('h1').textContent.trim(),role:document.querySelector('.intro h2').textContent}
        };
        const ok=Object.hasOwn(records,path);
        const steps=ok?[0,1,2,1,0]:[0,1,0];
        let cursor=0;
        function step(){
            highlight(steps[cursor++]);
            const tracing=cursor<steps.length;
            get('payload').textContent=tracing?'GET '+path+' …':ok?'200 OK\n'+JSON.stringify(records[path],null,2):'404 Not Found\n/projects · /skills · /profile';
            if(tracing)timer=setTimeout(step,380);
        }
        if(reduced.matches)cursor=steps.length-1;
        step();
    }
    get('api').onsubmit=run;
    get('pause').onclick=()=>{paused=!paused;updatePlayback()};
    get('reset').onclick=()=>{yaw=.72;tilt=.43;phase=0;draw()};
    buttons.forEach((btn,i)=>btn.onclick=()=>highlight(i));
    view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);drag=e};
    view.onpointermove=e=>{
        if(e.pointerId!==drag?.pointerId)return;
        yaw+=(e.clientX-drag.clientX)*.012;
        tilt=Math.max(.24,Math.min(.52,tilt+(e.clientY-drag.clientY)*.003));
        drag=e;draw();
    };
    view.onlostpointercapture=()=>drag=null;
    const observer=new IntersectionObserver(()=>{
        visible=!!(view.offsetWidth||preview.offsetWidth);
        if(visible)draw();
    });
    observer.observe(view);observer.observe(preview);
    requestAnimationFrame(frame);
    return {update};
})();
