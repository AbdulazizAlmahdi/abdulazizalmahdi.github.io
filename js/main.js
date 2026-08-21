/* ============================================================
   ABDULAZIZ ALMAHDI — PORTFOLIO
   Main interactions script
   ============================================================ */

/* ---------- AOS ---------- */
AOS.init({
    duration: 900,
    easing: 'ease-out-cubic',
    once: true,
    mirror: false,
    offset: 60
});

/* ---------- Year ---------- */
const currentYear = new Date().getFullYear();
const yearEl = document.getElementById('current-year');
if (yearEl) yearEl.textContent = currentYear;

/* ---------- State ---------- */
let currentLanguage = localStorage.getItem('preferred-language') || 'en';
let typedInstance = null;

/* ---------- Language ---------- */
function changeLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('preferred-language', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key]) {
            el.innerHTML = translations[lang][key];
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations[lang] && translations[lang][key]) {
            el.placeholder = translations[lang][key];
        }
    });

    updateLanguageToggleUI();

    if (typedInstance) typedInstance.destroy();
    initTyped(lang);

    // Re-run stats animation if currently in view
    animateStatsIfVisible();
}

function updateLanguageToggleUI() {
    const toggleText = document.getElementById('languageToggleText');
    if (toggleText) {
        toggleText.textContent = currentLanguage === 'en' ? 'ع' : 'EN';
    }
    const navToggle = document.getElementById('languageToggle');
    if (navToggle) {
        navToggle.title = currentLanguage === 'en' ?
            'التبديل إلى العربية (Alt + L)' :
            'Switch to English (Alt + L)';
    }
}

/* ---------- Keyboard shortcut: Alt + L ---------- */
document.addEventListener('keydown', (event) => {
    if (event.altKey && (event.key.toLowerCase() === 'l' || event.key === 'م')) {
        event.preventDefault();
        const newLang = currentLanguage === 'en' ? 'ar' : 'en';
        changeLanguage(newLang);
    }
});

/* ---------- Typed.js ---------- */
function initTyped(lang) {
    const strings = lang === 'ar' ? [
        'محلل نظم',
        'مطور شامل',
        'حلال المشكلات',
        'عاشق التقنية'
    ] : [
        'System Analyst',
        'Full-Stack Developer',
        'Problem Solver',
        'Tech Enthusiast'
    ];

    typedInstance = new Typed('.typed-text', {
        strings: strings,
        typeSpeed: 55,
        backSpeed: 35,
        backDelay: 2200,
        loop: true,
        smartBackspace: false
    });
}

/* ---------- Theme ---------- */
function initTheme() {
    const theme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', theme);
}
function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
}
function initLanguage() {
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = currentLanguage === 'ar' ? 'rtl' : 'ltr';
    changeLanguage(currentLanguage);
}

/* ---------- Scroll progress bar + navbar state + back to top ---------- */
const scrollProgress = document.getElementById('scrollProgress');
const navbar = document.getElementById('navbar');
const backToTop = document.getElementById('backToTop');

function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) scrollProgress.style.width = pct + '%';

    if (navbar) {
        if (scrollTop > 24) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    }

    if (backToTop) {
        if (scrollTop > 600) backToTop.classList.add('visible');
        else backToTop.classList.remove('visible');
    }
}
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------- Active section highlight ---------- */
const navLinks = document.querySelectorAll('.nav-link');
const sections = ['home', 'about', 'skills', 'projects', 'contact']
    .map(id => document.getElementById(id))
    .filter(Boolean);

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach(link => {
                link.classList.toggle('active', link.getAttribute('href') === '#' + id);
            });
        }
    });
}, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

sections.forEach(sec => sectionObserver.observe(sec));

/* ---------- Smooth scroll for in-page anchors ---------- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            e.preventDefault();
            const navH = 72;
            const top = target.getBoundingClientRect().top + window.scrollY - navH - 8;
            window.scrollTo({ top, behavior: 'smooth' });
            // Close mobile nav
            const navMenu = document.getElementById('navMenu');
            const navToggle = document.getElementById('navToggle');
            if (navMenu && navMenu.classList.contains('open')) {
                navMenu.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            }
        }
    });
});

/* ---------- Mobile nav toggle ---------- */
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        const open = navMenu.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!navMenu.contains(e.target) && !navToggle.contains(e.target) && navMenu.classList.contains('open')) {
            navMenu.classList.remove('open');
            navToggle.setAttribute('aria-expanded', 'false');
        }
    });
}

/* ---------- Back to top ---------- */
if (backToTop) {
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* ---------- Theme toggle button ---------- */
const themeToggleBtn = document.getElementById('themeToggle');
if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);

/* ---------- Language toggle button ---------- */
const langToggleBtn = document.getElementById('languageToggle');
if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => {
        const newLang = currentLanguage === 'en' ? 'ar' : 'en';
        changeLanguage(newLang);
    });
}

/* ---------- Cursor glow (desktop only) ---------- */
const cursorGlow = document.getElementById('cursorGlow');
if (cursorGlow && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let raf = null;
    document.addEventListener('mousemove', (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
            cursorGlow.style.left = e.clientX + 'px';
            cursorGlow.style.top = e.clientY + 'px';
            raf = null;
        });
    });
}

/* ---------- Stat counters ---------- */
const stats = document.querySelectorAll('.stat-num');
let statsAnimated = false;

function animateCount(el) {
    const target = parseInt(el.dataset.count, 10) || 0;
    const duration = 1600;
    const start = performance.now();
    function step(now) {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.floor(eased * target).toString();
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = target.toString();
    }
    requestAnimationFrame(step);
}

function animateStatsIfVisible() {
    if (statsAnimated) return;
    const firstStat = stats[0];
    if (!firstStat) { statsAnimated = true; return; }
    const rect = firstStat.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
        statsAnimated = true;
        stats.forEach(animateCount);
    }
}

if (stats.length) {
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateStatsIfVisible();
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });
    statsObserver.observe(stats[0].closest('.stats-row') || stats[0]);
}

/* ---------- Skill bar animation ---------- */
function animateSkillBars() {
    const skillCards = document.querySelectorAll('.skill-card-pro');
    skillCards.forEach(card => {
        const pct = parseInt(card.dataset.skill, 10) || 0;
        const bar = card.querySelector('.skill-bar');
        if (bar) {
            requestAnimationFrame(() => { bar.style.width = pct + '%'; });
        }
    });
}

const skillsSection = document.getElementById('skills');
if (skillsSection) {
    const skillsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateSkillBars();
                skillsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    skillsObserver.observe(skillsSection);
}

/* ---------- Magnetic hover on project cards (subtle) ---------- */
document.querySelectorAll('.project-card, .skill-card-icon, .skill-card-pro').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
        const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
        card.style.transform = `translateY(-4px) translate(${x * 6}px, ${y * 6}px)`;
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
    });
});

/* ---------- Init ---------- */
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initLanguage();
    onScroll();
});
