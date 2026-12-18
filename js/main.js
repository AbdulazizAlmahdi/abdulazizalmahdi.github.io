const root = document.documentElement;
const $ = selector => document.querySelector(selector);


const menu = $('#navToggle');
const langButton = $('#languageToggle');
const themeButton = $('#themeToggle');
const links = [...document.querySelectorAll('.nav-link')];
const sections = links.map(link => $(link.hash));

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
    menu.ariaLabel = arabic ? 'القائمة' : 'Menu';
    $('#backToTop').ariaLabel = arabic ? 'العودة للأعلى' : 'Back to top';
    landscape.update();
}
langButton.onclick = () => {
    setLanguage(root.lang === 'ar' ? 'en' : 'ar');
    preference('preferred-language', root.lang);
};
function setTheme(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    $('#themeToggle i').className = dark ? 'fas fa-sun' : 'fas fa-moon';
    $('meta[name=theme-color]').content = dark ? '#100e21' : '#fff4ed';
}
themeButton.onclick = () => {
    setTheme(root.dataset.theme !== 'dark');
    preference('theme', root.dataset.theme);
};

function toggleMenu(open) {
    menu.ariaExpanded = open;
    $('#navMenu').classList.toggle('open', open);
    $('#navToggle i').className = open ? 'fas fa-xmark' : 'fas fa-bars';
}
menu.onclick = () => toggleMenu(menu.ariaExpanded !== 'true');
document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') toggleMenu(false);
    if (event.altKey && event.code === 'KeyL') {
        event.preventDefault();
        langButton.click();
    }
});

function updateNavigation() {
    const end = window.scrollY + innerHeight >= root.scrollHeight - 2;
    const current = end ? links.length - 1 : sections.findLastIndex(el => el.getBoundingClientRect().top <= innerHeight * .32);
    links.forEach((link, i) => link.classList.toggle('active', i === current));
    $('#backToTop').hidden = scrollY < innerHeight * .75;
}
$('#backToTop').onclick = () => window.scrollTo(0, 0);
window.addEventListener('scroll', updateNavigation, {passive:true});
window.addEventListener('resize', updateNavigation);

const clock = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Aden', hour:'2-digit', minute:'2-digit'});
function tick() { $('time').textContent = clock.format(new Date()); }
tick();
setInterval(tick, 10000);
$('#current-year').textContent = new Date().getFullYear();
document.querySelectorAll('[data-skill]').forEach(card => {
    card.querySelector('.skill-bar').style.width = card.dataset.skill + '%';
});
setTheme(preference('theme') !== 'light');
setLanguage(preference('preferred-language') === 'ar' ? 'ar' : 'en');
updateNavigation();
const audioButton = $('#audio');
let audioContext, melody, beat = 0;
function playNote() {
    const notes = [50,57,64,69,66,64,57,61,47,54,61,66,69,66,61,54,43,50,57,62,66,62,57,50,45,52,59,64,61,59,52,57];
    const t = audioContext.currentTime;
    const tone = audioContext.createOscillator();
    const volume = audioContext.createGain();
    tone.frequency.value = 440 * 2 ** ((notes[beat++ % notes.length] - 69) / 12);
    volume.gain.setValueAtTime(0,t);
    volume.gain.linearRampToValueAtTime(.055,t+.08);
    volume.gain.exponentialRampToValueAtTime(.0001,t+3);
    tone.connect(volume).connect(audioContext.destination);
    tone.start(t);
    tone.stop(t+3);
}
audioButton.onclick = () => {
    audioContext ??= new AudioContext();
    if (melody) {
        clearInterval(melody);
        melody = null;
        audioContext.suspend();
    } else {
        audioContext.resume();
        playNote();
        melody = setInterval(playNote, 480);
    }
    audioButton.ariaPressed = Boolean(melody);
    $('#audio i').className = melody ? 'fas fa-volume-high' : 'fas fa-volume-xmark';
};

const filters = document.querySelectorAll('[data-filter]');
filters.forEach(button => {
    button.onclick = () => {
        filters.forEach(item => item.ariaPressed = item === button);
        document.querySelectorAll('.project-tech').forEach(tech => {
            tech.closest('article').hidden = !tech.textContent.includes(button.dataset.filter);
        });
    };
});
