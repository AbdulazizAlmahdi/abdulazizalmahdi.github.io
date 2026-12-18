const root = document.documentElement;
const $ = selector => document.querySelector(selector);



const langButton = $('#languageToggle');
const themeButton = $('#themeToggle');
function preference(key, value) {
    try {
        if (value) localStorage.setItem(key, value);
        return localStorage.getItem(key);
    } catch { return null; }
}

function setLanguage(lang) {
    const arabic = lang === 'ar';
    root.lang = lang;
    root.dir = arabic ? 'rtl' : 'ltr';
    const copy = translations[lang];
    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = copy[el.dataset.i18n] ?? el.textContent;
    });
    $('h1 span').textContent = copy.name.split(' ')[0];
    $('h1 span:last-child').textContent = copy.name.split(' ')[1];
    $('[data-i18n=cv]').textContent = arabic ? copy['about-resume'] : 'Download CV';
    $('#languageToggle span').textContent = langButton.ariaLabel = arabic ? 'English' : 'العربية';
    themeButton.ariaLabel = arabic ? 'تبديل المظهر' : 'Toggle theme';
    desktop.translate(arabic);
    kernel.update();
}
langButton.onclick = () => {
    setLanguage(root.lang === 'ar' ? 'en' : 'ar');
    preference('preferred-language', root.lang);
};
function setTheme(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    $('#themeToggle i').className = dark ? 'fas fa-sun' : 'fas fa-moon';
    $('meta[name=theme-color]').content = dark ? '#060b0c' : '#f4faf8';
}
themeButton.onclick = () => {
    setTheme(root.dataset.theme !== 'dark');
    preference('theme', root.dataset.theme);
};

document.querySelectorAll('[data-skill]').forEach(card => {
    card.querySelector('.skill-bar').style.width = card.dataset.skill + '%';
});
setTheme(preference('theme') !== 'light');
setLanguage(preference('preferred-language') === 'ar' ? 'ar' : 'en');

const filters = document.querySelectorAll('[data-filter]');
filters.forEach(button => {
    button.onclick = () => {
        filters.forEach(item => item.ariaPressed = item === button);
        document.querySelectorAll('.project-tech').forEach(tech => {
            tech.closest('article').hidden = !tech.textContent.includes(button.dataset.filter);
        });
    };
});


const command = $('#command');
const actions = {
    ...Object.fromEntries(desktop.ids.map(id => [id, () => desktop.open(id)])),
    'projects sql': () => {
        $('[data-filter="SQL"]').click();
        desktop.open('projects');
    },
    'edit': () => {
        desktop.open('geometry');
        $('#endpoint').select();
    },
    'clear': () => $('#history').replaceChildren(),
    'whoami': () => $('#response').textContent = translations[root.lang].name,
    'theme': () => themeButton.click(),
    'lang': () => langButton.click(),
    'cv': () => $('.links [download]').click()
};
function execute(value) {
    const key = value.trim().toLowerCase();
    if (!key) return;
    const row = document.createElement('div');
    row.textContent = '❯ ' + value;
    $('#history').append(row);
    $('#response').textContent='';
    if (Object.hasOwn(actions, key)) {

        if(key === 'projects') filters[0].click();
        actions[key]();
    } else {
        $('#response').textContent = key === 'help' ? Object.keys(actions).join(' · ') :
            (root.lang === 'ar' ? 'أمر غير معروف' : 'Unknown command');
    }
    if ($('#response').textContent) {
        const answer = document.createElement('p');
        answer.textContent=$('#response').textContent;
        $('#history').append(answer);
        $('#response').textContent='';
    }
    $('#history').scrollTop=$('#history').scrollHeight;
    command.value = '';
}
for (const key of Object.keys(actions)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = key;
    button.onclick = () => execute(key);
    $('#commands').append(button);
}
$('#shell').onsubmit = event => {
    event.preventDefault();
    execute(command.value);
};
// Draw a small branch graph between the project icon and its repository number.
document.querySelectorAll('.project-head').forEach((head, index) => {
    const branch = 18 + index * 9;
    const y = index % 2 ? 7 : 33;
    head.querySelector('.project-index').insertAdjacentHTML('beforebegin',
        '<svg viewBox="0 0 160 40" aria-hidden="true" stroke="currentColor" fill="var(--paper)">' +
        '<path opacity=".45" fill="none" d="M0 20H160 M'+branch+' 20 Q'+(branch+8)+' '+y+' '+(branch+20)+' '+y+' H109 Q122 '+y+' 130 20"/>' +
        [[branch,20],[branch+27,y],[108,y],[130,20]].map(([x,v]) =>
            '<circle cx="'+x+'" cy="'+v+'" r="3.5"/>').join('') + '</svg>');
});
