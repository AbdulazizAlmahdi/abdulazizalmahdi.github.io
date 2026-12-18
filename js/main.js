const root = document.documentElement;
const $ = selector => document.querySelector(selector);

const model = $('.model');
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

function labelModel() {
    const labels = root.lang === 'ar' ? ['تجميع الطبقات','فصل الطبقات'] : ['Assemble layers','Separate layers'];
    $('.model b').textContent = labels[Number(model.ariaPressed === 'true')];
}

model.onclick = () => {
    model.ariaPressed = model.ariaPressed !== 'true';
    labelModel();
};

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
    labelModel();
}
langButton.onclick = () => {
    setLanguage(root.lang === 'ar' ? 'en' : 'ar');
    preference('preferred-language', root.lang);
};
function setTheme(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    $('#themeToggle i').className = dark ? 'fas fa-sun' : 'fas fa-moon';
    $('meta[name=theme-color]').content = dark ? '#171819' : '#f8f8f4';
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
setTheme(preference('theme') === 'dark');
setLanguage(preference('preferred-language') === 'ar' ? 'ar' : 'en');
updateNavigation();
