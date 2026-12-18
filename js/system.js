(() => {
    const boot=$('#boot'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const arabic=()=>root.lang==='ar';
    let frame;
    function finish(){
        cancelAnimationFrame(frame);
        boot.close();
        document.dispatchEvent(new CustomEvent("os-action",{detail:"ready"}));
        if(reduced.matches || document.body.classList.contains('still'))return;
        $('#dock').animate([{transform:'translate(-50%,110%)'},{transform:'translate(-50%,0)'}],{duration:480,easing:'ease-out'});
        $('.front')?.animate([{opacity:0,transform:'translateY(36px) scale(.94)'},{opacity:1,transform:'none'}],{duration:450,easing:'ease-out'});
    }
    function start(){
        const labels=arabic()?['تهيئة النواة','تحميل التطبيقات','بدء سطح المكتب','جاهز']:['Initializing kernel','Mounting applications','Starting desktop','Ready'];
        boot.showModal();
        const startTime=performance.now();
        function progress(now){
            const n=Math.min(100,Math.floor((now-startTime)/(reduced.matches?4:21)));
            $('.progress div').style.width=n+'%';
            $('.bootlog output').textContent=n+'%';
            $('.bootlog span').textContent=labels[n<32?0:n<72?1:n<96?2:3];
            if(n===100)finish();
            else frame=requestAnimationFrame(progress);
        }
        progress(startTime);
    }
    $('#skip').onclick=finish;
    boot.oncancel=e=>{e.preventDefault();finish()};
    $('#restart').onclick=start;

    // The same translated headings are used by the category switcher.
    const categories=document.createElement('div');
    categories.className='categories';
    $('.skill-block').before(categories);
    const blocks=[...document.querySelectorAll('.skill-block')];
    blocks.forEach((block,i)=>{
        const button=document.createElement('button');
        button.append(block.querySelector('h3').cloneNode(true));
        categories.append(button);
        button.onclick=()=>blocks.forEach((panel,j)=>{
            panel.hidden=i!==j;
            categories.children[j].ariaPressed=i===j;
        });
    });
    categories.firstChild.click();
    $('#layout').onclick=()=>{
        const list=$('.projects-grid').classList.toggle('rows');
        $('#layout').ariaPressed=list;
        $('#layout i').className=list?'fas fa-grip':'fas fa-list';
    };
    $('#compose').onsubmit=e=>{
        e.preventDefault();
        const subject=encodeURIComponent($('#compose input').value);
        const body=encodeURIComponent($('#compose textarea').value);
        location.href=$('.contact-item').href+'?subject='+subject+'&body='+body;
    };
    const localize=()=>{
        $('#layout').ariaLabel=arabic()?'تغيير عرض المشاريع':'Change project layout';
        $('#layout').title=$('#layout').ariaLabel;
        $('#about .section-title').textContent=translations[root.lang].name;
        $('#preview').ariaLabel=arabic()?'استكشف طبقات التطبيق':'Explore the application stack';
    };
    langButton.addEventListener('click',localize);
    localize();
    start();
})();
