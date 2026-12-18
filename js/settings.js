(() => {
    const defaults = {
        wall:'orbit', sounds:false, volume:32, voice:'sine', clock:true, still:false,
        size:46, icons:true, snap:false, positions:{}, pins:['about','projects','skills','contact','console']
    };
    let state;
    try { state={...defaults,...JSON.parse(preference('mahdiOS'))}; }
    catch { state={...defaults}; }
    const text=(en,ar)=>root.lang==='ar'?ar:en;
    const walls=['orbit','aurora','violet','eclipse','matrix','slate'];
    const names=['Orbit','Aurora','Violet','Eclipse','Matrix','Slate','Custom'];
    const arabicNames=['المدار','الشفق','البنفسج','الكسوف','الشبكة','الفحم','صورتي'];
    const shortcuts=$('#shortcuts'), menu=$('#context'), panel=$('#settings .content');
    const buttons=[...shortcuts.children];
    const custom=preference('mahdiWallpaper');
    if(custom?.startsWith('data:image/jpeg;base64,')){
        root.style.setProperty('--custom','url('+custom+')');
        walls.push('custom');
    }
    if(!walls.includes(state.wall))state.wall='orbit';
    const save=()=>preference('mahdiOS',JSON.stringify(state));

    // Audio is synthesized locally after a user gesture.
    let audio;
    const cues={open:[523,784],close:[659,392],min:[440,330],zoom:[587,880],ready:[392,523,784],drop:[700],test:[392,523,659,784]};
    function play(name){
        if((!state.sounds && name!=='test')||!state.volume||!window.AudioContext||!navigator.userActivation?.hasBeenActive)return;
        audio??=new AudioContext();
        if(audio.state==='suspended')audio.resume();
        cues[name].forEach((frequency,i)=>{
            const tone=audio.createOscillator(),gain=audio.createGain();
            const t=audio.currentTime+i*.075;
            tone.frequency.value=frequency;
            tone.type=state.voice;
            gain.gain.setValueAtTime(0,t);
            gain.gain.linearRampToValueAtTime(state.volume*.0013,t+.013);
            gain.gain.exponentialRampToValueAtTime(.0001,t+.3);
            tone.connect(gain).connect(audio.destination);
            tone.start(t);tone.stop(t+.32);
        });
    }
    document.addEventListener('os-action',e=>play(e.detail));
    function apply(){
        $('#wallpaper').dataset.wall=state.wall;
        $('#clock').hidden=!state.clock;
        document.body.classList.toggle('still',state.still);
        shortcuts.style.setProperty('--icon-size',state.size+'px');
        shortcuts.hidden=!state.icons;
        $('#soundTray i').className='fas fa-volume-'+(state.sounds&&state.volume?'high':'xmark');
        $('#soundTray').title=$('#soundTray').ariaLabel=text('Sound settings','إعدادات الصوت');
        arrange();
    }

    let tab='appearance';
    const pages={
        appearance:['palette','Appearance','المظهر'],
        desktop:['desktop','Desktop','سطح المكتب'],
        audio:['volume-high','Sounds','الأصوات']
    };
    const toggle=(id,label,value=state[id])=>`<label class="setting">${label}<input id="os-${id}" type="checkbox" ${value?'checked':''}></label>`;
    const select=(id,label,options)=>`<label class="setting">${label}<select id="os-${id}">${options.map(([v,name])=>`<option value="${v}" ${v===state[id]?'selected':''}>${name}</option>`).join('')}</select></label>`;
    function render(){
        const pageName=id=>text(pages[id][1],pages[id][2]);
        const swatches=walls.map((wall,i)=>`<button class="wall-choice" data-wall="${wall}" aria-pressed="${wall===state.wall}" aria-label="${text(names[i],arabicNames[i])}" title="${text(names[i],arabicNames[i])}"></button>`).join('');
        const appearance=`
            <div class="sample" data-wall="${state.wall}"><div>MahdiOS</div></div>
            <div class="swatches">${swatches}</div>
            <button class="small-btn" id="upload"><i class="fas fa-image"></i>${text('Choose an image','اختر صورة')}</button>
            ${walls.includes('custom')?'<button class="small-btn" id="forget">'+text('Remove image','حذف الصورة')+'</button>':''}
            <input type="file" id="imageFile" accept="image/png,image/jpeg,image/webp" hidden>
            <output id="uploadStatus"></output>
            <h4>${text('Interface','الواجهة')}</h4>
            <div>${toggle('dark',text('Dark mode','الوضع الداكن'),root.dataset.theme==='dark')}
            ${toggle('arabic',text('Arabic interface','واجهة عربية'),root.lang==='ar')}
            ${toggle('still',text('Reduce window motion','تقليل حركة النوافذ'))}</div>`;
        const workspace=`
            <div>${toggle('clock',text('Desktop clock','ساعة سطح المكتب'))}
            ${toggle('icons',text('Show desktop icons','إظهار الأيقونات'))}
            ${toggle('snap',text('Snap to grid','محاذاة إلى الشبكة'))}
            ${select('size',text('Icon size','حجم الأيقونات'),[[36,text('Small','صغير')],[46,text('Medium','متوسط')],[56,text('Large','كبير')]])}</div>
            <p>${text('Drag an icon to move it. Right-click or touch and hold for more actions.','اسحب الأيقونة لنقلها. انقر بالزر الأيمن أو اضغط مطولًا لخيارات إضافية.')}</p>
            <button class="small-btn" id="tidy"><i class="fas fa-border-all"></i>${text('Arrange icons','ترتيب الأيقونات')}</button>
            <h4>${text('Desktop shortcuts','اختصارات سطح المكتب')}</h4>
            <div id="pins"></div>`;
        const sound=`
            <div>${toggle('sounds',text('System sounds','أصوات النظام'))}
            <label class="setting">${text('Volume','مستوى الصوت')} <input id="os-volume" type="range" min="0" max="100" value="${state.volume}"><output id="level">${state.volume}%</output></label>
            ${select('voice',text('Sound profile','نمط الصوت'),[['sine',text('Glass','زجاجي')],['triangle',text('Digital','رقمي')]])}</div>
            <button class="small-btn" id="testSound"><i class="fas fa-play"></i>${text('Preview sound','تجربة النغمة')}</button>
            <p>${text('Volume applies only to MahdiOS. Preview plays even when system sounds are off.','مستوى الصوت خاص بالموقع. يمكنك تجربة النغمة حتى عند تعطيل أصوات النظام.')}</p>`;
        panel.innerHTML=`<div class="prefs"><nav><h2>${text('Settings','الإعدادات')}</h2>
            ${Object.keys(pages).map(id=>`<button data-page="${id}" aria-pressed="${tab===id}"><i class="fas fa-${pages[id][0]}"></i>${pageName(id)}</button>`).join('')}
            </nav><article><h3>${pageName(tab)}</h3>${{appearance,desktop:workspace,audio:sound}[tab]}</article></div>`;
        if(tab==='desktop'){
            for(const b of buttons)$('#pins').insertAdjacentHTML('beforeend',toggle('pin-'+b.dataset.app,b.ariaLabel,state.pins.includes(b.dataset.app)));
        }
    }
    function settings(page){
        tab=page;
        render();
        desktop.open('settings');
        panel.scrollTop=0;
    }
    $('#soundTray').onclick=()=>settings('audio');
    themeButton.addEventListener('click',render);
    langButton.addEventListener('click',()=>{render();apply()});
    function setWall(wall){
        state.wall=wall;apply();save();render();
    }
    async function loadImage(file){
        if(!file)return;
        try{
            const image=await createImageBitmap(file);
            const scale=Math.min(1,2048/Math.max(image.width,image.height));
            const canvas=document.createElement('canvas');
            canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);
            canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
            image.close();
            const url=canvas.toDataURL('image/jpeg',.84);
            if(!preference('mahdiWallpaper',url))throw Error();
            root.style.setProperty('--custom','url('+url+')');
            if(!walls.includes('custom'))walls.push('custom');
            setWall('custom');
        }catch{
            if($('#uploadStatus'))$('#uploadStatus').textContent=text('Unable to save. Try a smaller image.','تعذّر الحفظ. جرّب صورة أصغر.');
        }
    }
    function tidy(){
        state.positions={};state.icons=true;
        apply();save();render();
    }
    function pin(id){
        state.pins=state.pins.includes(id)?state.pins.filter(v=>v!==id):[...state.pins,id];
        if(state.pins.includes(id))state.icons=true;
        apply();save();
    }
    panel.onclick=e=>{
        const b=e.target.closest('button');
        if(!b)return;
        if(b.dataset.page){tab=b.dataset.page;render();panel.scrollTop=0}
        if(b.dataset.wall)setWall(b.dataset.wall);
        if(b.id==='forget'){
            localStorage.removeItem('mahdiWallpaper');
            root.style.removeProperty('--custom');
            walls.splice(walls.indexOf('custom'),1);
            setWall(state.wall==='custom'?'orbit':state.wall);
        }
        if(b.id==='tidy')tidy();
        if(b.id==='upload')$('#imageFile').click();
        if(b.id==='testSound')play('test');
    };
    panel.oninput=e=>{
        if(e.target.id==='os-volume'){
            state.volume=Number(e.target.value);
            $('#level').textContent=state.volume+'%';
            apply();save();
        }
    };
    panel.onchange=e=>{
        const el=e.target, key=el.id.slice(3);
        if(el.id==='imageFile')return loadImage(el.files[0]);
        if(key==='dark')return themeButton.click();
        if(key==='arabic')return langButton.click();
        if(key.startsWith('pin-'))return pin(key.slice(4));
        if(!Object.hasOwn(defaults,key))return;
        state[key]=el.type==='checkbox'?el.checked:typeof defaults[key]==='number'?Number(el.value):el.value;
        apply();save();
        if(key==='sounds'||key==='voice')play('open');
    };

    const clamp=(n,max)=>Math.min(max,Math.max(n,0));
    const placed=new Map();
    let grid;
    function point(x,y){
        if(state.snap){
            x=Math.round(x/grid.dx)*grid.dx;
            y=Math.round(y/grid.dy)*grid.dy;
        }
        return {x:clamp(x,grid.w),y:clamp(y,grid.h)};
    }
    function vacant(p){
        return ![...placed.values()].some(q=>Math.abs(q.x-p.x)<grid.width && Math.abs(q.y-p.y)<grid.height);
    }
    function locate(b,p){
        b.style.left=p.x+'px';b.style.top=p.y+'px';
    }
    function arrange(){
        if(shortcuts.hidden)return;
        const pins=buttons.filter(b=>{
            b.hidden=!state.pins.includes(b.dataset.app);
            return !b.hidden;
        });
        placed.clear();
        if(!pins.length)return;
        const width=pins[0].offsetWidth,height=Math.max(...pins.map(b=>b.offsetHeight));
        const w=Math.max(0,shortcuts.clientWidth-width),h=Math.max(0,shortcuts.clientHeight-height);
        const mobile=innerWidth<=740;
        const cols=Math.max(1,Math.floor(shortcuts.clientWidth/width));
        const rows=Math.max(1,Math.floor(shortcuts.clientHeight/height));
        const dx=cols>1?w/(cols-1):width,dy=rows>1?Math.min(106,h/(rows-1)):height;
        grid={width,height,w,h,dx,dy};
        const slots=[];
        for(let i=0;i<rows*cols;i++){
            const col=mobile?i%cols:Math.floor(i/rows);
            const row=mobile?Math.floor(i/cols):i%rows;
            slots.push({x:root.dir==='rtl'?w-col*dx:col*dx,y:row*dy});
        }
        // Place custom positions first so an unplaced icon cannot displace them.
        const saved=b=>state.positions[b.dataset.app];
        pins.sort((a,b)=>Number(!!saved(b))-Number(!!saved(a)));
        for(const b of pins){
            const loc=saved(b);
            const wanted=loc&&point(loc.x*w,loc.y*h);
            const p=wanted&&vacant(wanted)?wanted:slots.find(vacant)||slots[placed.size%slots.length];
            placed.set(b,p);
            locate(b,p);
        }
    }
    let drag,hold,suppressed;
    function isDesktop(el){
        return el===document.body||el===root||!!el.closest('#clock,#shortcuts');
    }
    function cancelDrag(){
        clearTimeout(hold);
        if(!drag)return;
        drag.button.classList.remove('dragging');
        drag=null;
        arrange();
    }
    document.addEventListener('pointerdown',e=>{
        if(!menu.contains(e.target))menu.hidden=true;
        suppressed=null;
        if(e.button!==0||!e.isPrimary)return;
        const button=e.target.closest('#shortcuts button');
        if(button){
            const start=placed.get(button);
            if(!start)return;
            drag={button,start,x:e.clientX,y:e.clientY,id:e.pointerId};
            button.setPointerCapture(e.pointerId);
        }
        if(e.pointerType==='touch' && (isDesktop(e.target)||e.target.closest('#dock [data-app]'))){
            hold=setTimeout(()=>{
                suppressed=e.target.closest('button')||e.target;
                cancelDrag();
                context(e.target,e.clientX,e.clientY);
            },550);
        }
    },true);
    document.addEventListener('pointermove',e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const x=e.clientX-drag.x,y=e.clientY-drag.y;
        if(!drag.dest&&Math.hypot(x,y)<6)return;
        clearTimeout(hold);
        drag.button.classList.add('dragging');
        drag.dest=point(drag.start.x+x,drag.start.y+y);
        locate(drag.button,drag.dest);
    });
    document.addEventListener('pointerup',e=>{
        clearTimeout(hold);
        if(!drag||drag.id!==e.pointerId)return;
        const {button,dest,start}=drag;
        if(dest){
            suppressed=button;
            const remember=(b,p)=>state.positions[b.dataset.app]={x:p.x/(grid.w||1),y:p.y/(grid.h||1)};
            for(const [other,p] of placed)remember(other,p);
            for(const [other,p] of placed){
                if(other!==button && Math.abs(dest.x-p.x)<grid.width && Math.abs(dest.y-p.y)<grid.height){
                    remember(other,start);
                    dest.x=p.x;dest.y=p.y;
                    break;
                }
            }
            remember(button,dest);
            save();play('drop');
        }
        cancelDrag();
    });
    document.addEventListener('pointercancel',cancelDrag);
    document.addEventListener('click',e=>{
        if(suppressed&&e.detail&&suppressed.contains(e.target)){
            e.preventDefault();e.stopImmediatePropagation();suppressed=null;
        }
    },true);
    function context(el,x,y){
        const shortcut=el.closest('#shortcuts button,#dock [data-app]');
        const title=el.closest('.titlebar');
        if(!shortcut&&!title&&!isDesktop(el))return false;
        menu.replaceChildren();
        const item=(icon,label,action)=>{
            const b=document.createElement('button');
            b.setAttribute('role','menuitem');
            b.innerHTML='<i class="fas fa-'+icon+'"></i>';
            b.append(label);
            b.onclick=()=>{menu.hidden=true;action()};
            menu.append(b);
        };
        const divider=()=>menu.append(document.createElement('hr'));
        if(shortcut||title){
            const id=shortcut?.dataset.app||title.parentElement.id;
            const win=document.getElementById(id);
            if(!title)item('arrow-up-right-from-square',text('Open','فتح')+' · '+win.ariaLabel,()=>desktop.open(id));
            if(!win.hidden){
                item('minus',text('Minimize','تصغير'),()=>desktop.hide(win));
                if(innerWidth>740)item('expand',win.classList.contains('maximized')?text('Restore','استعادة'):text('Maximize','تكبير'),()=>{desktop.open(id);desktop.maximize(win)});
                item('xmark',text('Close','إغلاق'),()=>desktop.hide(win,true));
            }
            divider();
            item('thumbtack',state.pins.includes(id)?text('Unpin from desktop','إزالة من سطح المكتب'):text('Pin to desktop','تثبيت على سطح المكتب'),()=>{pin(id);render()});
        }else{
            item('terminal',text('Open terminal','فتح الطرفية'),()=>desktop.open('console'));
            item('arrows-rotate',text('Refresh desktop','تحديث سطح المكتب'),()=>{
                arrange();
                if(!state.still&&!matchMedia('(prefers-reduced-motion: reduce)').matches)shortcuts.animate([{opacity:.1},{opacity:1}],240);
            });
            divider();
            item('border-all',text('Arrange icons','ترتيب الأيقونات'),tidy);
            item(state.icons?'eye-slash':'eye',state.icons?text('Hide icons','إخفاء الأيقونات'):text('Show icons','إظهار الأيقونات'),()=>{
                state.icons=!state.icons;apply();save();render();
            });
            item('image',text('Next wallpaper','الخلفية التالية'),()=>setWall(walls[(walls.indexOf(state.wall)+1)%walls.length]));
            item('volume-high',text('Sound settings','إعدادات الصوت'),()=>settings('audio'));
        }
        divider();
        item('gear',text('Personalize','تخصيص النظام'),()=>settings('appearance'));
        menu.hidden=false;
        menu.style.left=clamp(x,innerWidth-menu.offsetWidth-5)+'px';
        menu.style.top=clamp(y,innerHeight-menu.offsetHeight-5)+'px';
        menu.firstElementChild.focus({preventScroll:true});
        return true;
    }
    document.addEventListener('contextmenu',e=>{
        if(menu.contains(e.target)){e.preventDefault();return}
        if(context(e.target,e.clientX,e.clientY)){
            e.preventDefault();cancelDrag();
        }
    });
    document.addEventListener('keydown',e=>{
        if(menu.hidden)return;
        if(e.key==='Escape'||e.key==='Tab'){
            e.stopImmediatePropagation();menu.hidden=true;return;
        }
        if(['ArrowDown','ArrowUp'].includes(e.key)){
            e.preventDefault();
            const items=[...menu.querySelectorAll('button')];
            items[(items.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();
        }
    },true);
    window.addEventListener('resize',()=>{menu.hidden=true;cancelDrag();arrange()});
    window.addEventListener('blur',()=>{menu.hidden=true;cancelDrag()});
    document.fonts.ready.then(arrange);
    apply();
    render();
})();
