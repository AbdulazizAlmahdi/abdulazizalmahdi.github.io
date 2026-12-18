const desktop = (() => {
    const get = id => document.getElementById(id);
    const desk = get('desk'), dock = get('dock'), launcher = get('launcher'), query = get('query');
    const apps = {
        home: ['Welcome','الترحيب','house','blue','welcome.tsx'],
        about: ['About me','نبذة عني','user','purple','profile.md'],
        projects: ['Projects','المشاريع','folder','sky','~/projects'],
        skills: ['Skills','المهارات','code','amber','skills.json'],
        contact: ['Contact','تواصل معي','envelope','pink','mail'],
        geometry: ['Stack Lab','مختبر الأنظمة','cube','aqua','stack.trace'],
        console: ['Terminal','الطرفية','terminal','black','almahdi@os: ~'],
        settings: ['Settings','الإعدادات','gear','steel','System Settings']
    };
    const ids = Object.keys(apps);
    const mobile = matchMedia('(max-width: 740px)');
    let top = 0, lang = 0;
    function icon(id){
        const [, ,symbol,color] = apps[id];
        return '<span aria-hidden="true" class="tile '+color+'"><i class="fas fa-'+symbol+'"></i></span>';
    }
    function shortcut(id,parent){
        const button=document.createElement('button');
        button.dataset.app=id;
        button.innerHTML=icon(id)+'<span class="caption"></span>';
        parent.append(button);
    }
    const overview = document.createElement('button');
    overview.id='overview';
    overview.innerHTML='<span class="tile grid-icon"><i class="fas fa-grip"></i></span>';
    dock.append(overview);
    for(const id of ids){
        const win=get(id);
        win.classList.add('window');
        win.hidden=true;
        win.tabIndex=-1;
        const content=document.createElement('div');
        content.className='content';
        content.append(...win.childNodes);
        const title=document.createElement('div');
        title.className='titlebar';
        title.dir='ltr';
        title.innerHTML='<div class="lights"><button class="close">×</button><button class="min">−</button><button class="max">+</button></div><span><i class="fas fa-'+apps[id][2]+'"></i> '+apps[id][4]+'</span>';
        win.append(title,content);
        title.querySelector('.close').onclick=()=>hide(win,true);
        title.querySelector('.min').onclick=()=>hide(win);
        title.querySelector('.max').onclick=()=>maximize(win);
        title.ondblclick=e=>{if(!e.target.closest('button'))maximize(win)};
        win.addEventListener('pointerdown',()=>focus(win),true);
        win.addEventListener('focusin',()=>focus(win));
        title.onpointerdown=e=>{
            if(mobile.matches || win.classList.contains('maximized') || e.target.closest('button') || e.button!==0)return;
            const x=e.clientX-win.offsetLeft,y=e.clientY-win.offsetTop;
            title.setPointerCapture(e.pointerId);
            title.onpointermove=ev=>{win.dataset.moved=1;position(win,ev.clientX-x,ev.clientY-y)};
            title.onlostpointercapture=()=>title.onpointermove=null;
        };
        shortcut(id,dock);
        shortcut(id,get('results'));
        shortcut(id,get('shortcuts'));
    }
    const active=()=>desk.querySelector('.front');
    function sync(){
        const id=active()?.id;
        get('activeApp').textContent=id?apps[id][lang]:['Desktop','سطح المكتب'][lang];
        for(const b of dock.querySelectorAll('[data-app]')){
            const win=get(b.dataset.app);
            b.classList.toggle('running',!!win.dataset.running);
            b.ariaPressed=id===win.id;
            win.inert=mobile.matches && win.id!==id;
        }
        const hash='#'+(id||'desktop');
        if(location.hash!==hash)history.replaceState(null,'',hash);
    }
    function focus(win){
        if(active()===win)return;
        active()?.classList.remove('front');
        win.classList.add('front');
        win.style.zIndex=++top;
        sync();
    }
    function position(win,x,y){
        win.style.left=Math.max(0,Math.min(x,desk.clientWidth-win.offsetWidth))+'px';
        win.style.top=Math.max(0,Math.min(y,desk.clientHeight-win.offsetHeight))+'px';
    }
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const motions=new WeakMap();
    function motion(win,frames,duration,done){
        motions.get(win)?.cancel();
        if(reduced.matches || document.body.classList.contains('still') || !win.offsetWidth){done?.();return}
        const animation=win.animate(frames,{duration,easing:'cubic-bezier(.2,.78,.22,1)'});
        motions.set(win,animation);
        animation.onfinish=()=>{if(motions.get(win)===animation){motions.delete(win);done?.()}};
    }
    function dockPose(win){
        const icon=dock.querySelector('[data-app="'+win.id+'"]').getBoundingClientRect();
        const box=win.getBoundingClientRect();
        return {opacity:0,transform:'translate('+(icon.x+icon.width/2-box.x-box.width/2)+'px,'+(icon.y-box.y-box.height/2)+'px) scale(.12,.07)'};
    }
    function signal(detail){
        document.dispatchEvent(new CustomEvent('os-action',{detail}));
    }
    function maximize(win){
        signal('zoom');
        motions.get(win)?.cancel();
        const prev=win.getBoundingClientRect();
        win.classList.toggle('maximized');
        if(!win.classList.contains('maximized'))position(win,win.offsetLeft,win.offsetTop);
        const box=win.getBoundingClientRect();
        motion(win,[{transformOrigin:'0 0',transform:'translate('+(prev.x-box.x)+'px,'+(prev.y-box.y)+'px) scale('+prev.width/box.width+','+prev.height/box.height+')'},{transformOrigin:'0 0',transform:'none'}],280);
    }
    function open(id){
        if(!ids.includes(id))return;
        const win=get(id);
        const appear=win.hidden||win.classList.contains('leaving')||!win.offsetWidth;
        motions.get(win)?.cancel();
        win.classList.remove('leaving');
        win.hidden=false;
        if(!win.dataset.running){
            win.dataset.running='1';
            const offset=id==='home'?0:(top%4-1)*23;
            position(win,(desk.clientWidth-win.offsetWidth)/2+offset,(desk.clientHeight-win.offsetHeight)/2+offset);
        }
        if(!mobile.matches && !win.classList.contains('maximized'))position(win,win.offsetLeft,win.offsetTop);
        focus(win);
        if(appear)signal("open");
        if(appear)motion(win,[dockPose(win),{opacity:1,transform:'scale(1.015)',offset:.82},{transform:'none',opacity:1}],360);
        (id==='console'?get('command'):win).focus({preventScroll:true});
    }
    function hide(win,close=false){
        if(win.hidden||win.classList.contains('leaving'))return;
        motions.get(win)?.cancel();
        signal(close?'close':'min');
        win.classList.add('leaving');
        const end=close?{transform:'scale(.86,.015)',opacity:0}:dockPose(win);
        motion(win,[{transform:'none',opacity:1},end],close?190:260,()=>finishHide(win,close));
    }
    function finishHide(win,close){
        win.classList.remove('leaving');
        win.hidden=true;
        win.classList.remove('front');
        if(close){
            delete win.dataset.running;
            delete win.dataset.moved;
            win.classList.remove('maximized');
            win.removeAttribute('style');
            win.querySelector('.content').scrollTop=0;
        }
        const next=[...desk.querySelectorAll('.window:not([hidden]):not(.leaving)')].sort((a,b)=>b.style.zIndex-a.style.zIndex)[0];
        if(next&&!active())focus(next);
        sync();
    }
    function resize(){
        for(const win of desk.querySelectorAll('.window:not(.maximized)')){
            if(!win.hidden && !mobile.matches){
                if(win.dataset.moved)position(win,win.offsetLeft,win.offsetTop);
                else position(win,(desk.clientWidth-win.offsetWidth)/2,(desk.clientHeight-win.offsetHeight)/2);
            }
        }
        sync();
    }
    function route(){
        const id=location.hash.slice(1);
        if(id==='desktop'){
            for(const win of desk.querySelectorAll('.window:not([hidden]):not(.leaving)'))hide(win);
        }else open(ids.includes(id)?id:'home');
    }
    document.addEventListener('click',e=>{
        const button=e.target.closest('[data-app],a[href^="#"]');
        if(!button)return;
        const id=button.dataset.app||button.hash.slice(1);
        if(!ids.includes(id))return;
        e.preventDefault();
        if(launcher.open)launcher.close();
        if(dock.contains(button) && active()?.id===id && !get(id).classList.contains('leaving'))hide(get(id));
        else open(id);
    });
    function launch(){
        if(launcher.open)return launcher.close();
        query.value='';
        query.oninput();
        launcher.showModal();
        get('start').ariaExpanded=true;
    }
    launcher.onclose=()=>get('start').ariaExpanded=false;
    launcher.onclick=e=>{if(e.target===launcher)launcher.close()};
    query.oninput=()=>{
        for(const button of get('results').children){
            button.hidden=!apps[button.dataset.app].join(' ').toLowerCase().includes(query.value.trim().toLowerCase());
        }
    };
    query.onkeydown=e=>{
        if(e.key==='Enter'){
            e.preventDefault();
            get('results').querySelector('button:not([hidden])')?.click();
        }
    };
    get('start').onclick=get('search').onclick=overview.onclick=launch;
    let suspended=[];
    get('reveal').onclick=()=>{
        if(active()){
            suspended=[...desk.querySelectorAll('.window:not([hidden]):not(.leaving)')].sort((a,b)=>a.style.zIndex-b.style.zIndex);
            for(const win of suspended) hide(win);
        } else if(suspended.length) {
            for(const win of suspended)open(win.id);
            suspended=[];
        } else open('home');
    };
    get('full').hidden=!document.fullscreenEnabled;
    get('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
    document.addEventListener('keydown',e=>{
        if(get('boot').open || !get('context').hidden)return;
        if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'){
            e.preventDefault();
            launcher.close();
            if(active()?.id==='console')hide(active());else open('console');
        } else if(e.altKey&&e.code==='KeyL'){
            e.preventDefault();get('languageToggle').click();
        } else if(e.key==='Escape'&&!launcher.open&&!e.target.closest('#editor')&&active())hide(active());
    });
    function tick(){
        const now=new Date(),timeZone='Asia/Aden';
        get('clock').querySelector('strong').textContent=document.querySelector('time').textContent=now.toLocaleTimeString('en-GB',{timeZone,hour:'2-digit',minute:'2-digit'});
        get('date').textContent=now.toLocaleDateString(lang?'ar-YE':'en-US',{timeZone,weekday:'long',month:'short',day:'numeric'});
    }
    function translate(arabic){
        get('restart').title=get('restart').ariaLabel=arabic?'إعادة عرض الإقلاع':'Replay startup';
        lang=Number(arabic);
        for(const button of document.querySelectorAll('[data-app]')){
            const name=apps[button.dataset.app][lang];
            button.ariaLabel=name;
            const label=button.querySelector('.caption');
            if(label)label.textContent=name;
        }
        for(const id of ids){
            const win=get(id);
            win.ariaLabel=apps[id][lang];
            ['close','min','max'].forEach((key,i)=>{
                const b=win.querySelector('.'+key);
                b.title=b.ariaLabel=(arabic?['إغلاق','تصغير','تكبير أو استعادة']:['Close','Minimize','Maximize or restore'])[i];
            });
        }
        get('search').ariaLabel=overview.ariaLabel=query.ariaLabel=query.placeholder=arabic?'البحث في التطبيقات':'Search apps';
        get('reveal').title=get('reveal').ariaLabel=arabic?'إظهار سطح المكتب أو استعادة النوافذ':'Show desktop or restore windows';
        get('full').ariaLabel=arabic?'ملء الشاشة':'Toggle fullscreen';
        tick();sync();
    }
    window.addEventListener('resize',resize);
    window.addEventListener('hashchange',route);
    setInterval(tick,10000);
    route();
    return {open,ids,translate,hide,maximize};
})();
