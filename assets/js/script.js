// The `no-js` class is removed in an inline <head> script before first paint,
// so the JS layout is shown immediately without a flash. Both scripts are
// deferred, so the DOM is parsed and `translations` is defined by now.

/* ---- Storage ---- */

const storage = {
    get(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
        try { localStorage.setItem(key, value); } catch { /* not persisted */ }
    },
};

/* ---- i18n ---- */

const LANG_KEY = 'firo_lang';
const supportedLangs = Object.keys(translations);
let currentLang = 'en';

const t = key => translations[currentLang][key] ?? translations.en[key];

function applyLanguage(lang, { skipDom = false } = {}) {
    currentLang = lang;
    document.documentElement.lang = lang;

    if (!skipDom) {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const text = t(el.dataset.i18n);
            if (text !== undefined) el.textContent = text;
        });
        document.querySelectorAll('[data-i18n-label]').forEach(el => {
            const text = t(el.dataset.i18nLabel);
            if (text !== undefined) el.setAttribute('aria-label', text);
        });

        document.getElementById('currentLangIcon').textContent = t('flag');
        document.getElementById('currentLangCode').textContent = lang.toUpperCase();
    }
    langOptions.forEach(opt => opt.setAttribute('aria-checked', opt.dataset.lang === lang));
}

function initialLanguage() {
    const saved = storage.get(LANG_KEY);
    if (supportedLangs.includes(saved)) return saved;

    const preferred = (navigator.languages ?? [navigator.language])
        .map(tag => tag?.split('-')[0].toLowerCase())
        .find(code => supportedLangs.includes(code));
    return preferred ?? 'en';
}

/* ---- Language menu (menu button pattern) ---- */

const langBtn = document.querySelector('.lang-btn');
const langMenu = document.getElementById('langMenu');

const langOptions = supportedLangs.map(lang => {
    const opt = document.createElement('button');
    opt.type = 'button';
    opt.className = 'lang-option';
    opt.setAttribute('role', 'menuitemradio');
    opt.tabIndex = -1;
    opt.lang = lang;
    opt.dataset.lang = lang;

    const flag = document.createElement('span');
    flag.setAttribute('aria-hidden', 'true');
    flag.textContent = translations[lang].flag;
    opt.append(flag, translations[lang].lang_name);

    opt.addEventListener('click', () => {
        applyLanguage(lang);
        storage.set(LANG_KEY, lang);
        closeLangMenu(true);
    });
    return opt;
});
langMenu.append(...langOptions);

const isLangMenuOpen = () => langMenu.classList.contains('show');

function openLangMenu(focusIndex = supportedLangs.indexOf(currentLang)) {
    langMenu.classList.add('show');
    langBtn.setAttribute('aria-expanded', 'true');
    langOptions[focusIndex].focus();
}

function closeLangMenu(restoreFocus) {
    if (!isLangMenuOpen()) return;
    langMenu.classList.remove('show');
    langBtn.setAttribute('aria-expanded', 'false');
    if (restoreFocus) langBtn.focus();
}

langBtn.addEventListener('click', () => {
    if (isLangMenuOpen()) closeLangMenu(false);
    else openLangMenu();
});

langBtn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        openLangMenu(e.key === 'ArrowUp' ? langOptions.length - 1 : undefined);
    }
});

langMenu.addEventListener('keydown', (e) => {
    const current = langOptions.indexOf(document.activeElement);
    const last = langOptions.length - 1;
    let next;

    switch (e.key) {
        case 'ArrowDown': next = current < last ? current + 1 : 0; break;
        case 'ArrowUp': next = current > 0 ? current - 1 : last; break;
        case 'Home': next = 0; break;
        case 'End': next = last; break;
        case 'Tab': closeLangMenu(true); return;
        default: return;
    }

    e.preventDefault();
    langOptions[next].focus();
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.lang-selector')) closeLangMenu(false);
});
window.addEventListener('blur', () => closeLangMenu(false));

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isLangMenuOpen()) {
        e.preventDefault();
        closeLangMenu(langMenu.contains(document.activeElement));
    }
});

/* ---- Tabs (WAI-ARIA tabs pattern) ---- */

const tabs = [...document.querySelectorAll('[role="tab"]')];
const tabById = Object.fromEntries(tabs.map(tab => [tab.id, tab]));
const demoSection = document.getElementById('demo-section');

function selectTab(selected, { updateHash = false } = {}) {
    tabs.forEach(tab => {
        const isActive = tab === selected;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', isActive);
        tab.tabIndex = isActive ? 0 : -1;
        document.getElementById(tab.getAttribute('aria-controls')).classList.toggle('active', isActive);
    });

    demoSection.hidden = selected.id !== 'tab-curl';
    syncDemoPlayback();

    if (updateHash) {
        if (selected.id === 'tab-options') {
            history.replaceState(null, '', '#options');
        } else if (location.hash === '#options' || location.hash === '#options-content') {
            history.replaceState(null, '', location.pathname + location.search);
        }
    }
}

function tabFromHash() {
    if (location.hash === '#options' || location.hash === '#options-content') return tabById['tab-options'];
    if (location.hash === '#quick' || location.hash === '#curl-content') return tabById['tab-curl'];
    return null;
}

tabs.forEach(tab => tab.addEventListener('click', () => selectTab(tab, { updateHash: true })));
window.addEventListener('hashchange', () => {
    const target = tabFromHash();
    if (target) selectTab(target);
});

document.querySelector('[role="tablist"]').addEventListener('keydown', (e) => {
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;

    let next;
    switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown': next = (current + 1) % tabs.length; break;
        case 'ArrowLeft':
        case 'ArrowUp': next = (current - 1 + tabs.length) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
    }

    e.preventDefault();
    tabs[next].focus();
    selectTab(tabs[next], { updateHash: true });
});

/* ---- Copy to clipboard ---- */

const showNotification = (() => {
    let timeoutId;
    const toast = document.getElementById('notification');
    const status = document.getElementById('copyStatus');

    return () => {
        clearTimeout(timeoutId);
        toast.classList.add('show');
        status.textContent = '';
        setTimeout(() => { status.textContent = t('copied'); }, 50);

        timeoutId = setTimeout(() => {
            toast.classList.remove('show');
            status.textContent = '';
        }, 1900);
    };
})();

async function copyToClipboard(source) {
    const text = source.textContent;
    try {
        await navigator.clipboard.writeText(text);
        showNotification();
    } catch {
        fallbackCopy(text, source);
    }
}

function fallbackCopy(text, source) {
    const previousFocus = document.activeElement;
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.setAttribute('readonly', '');
    textArea.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.append(textArea);
    textArea.select();

    let copied = false;
    try {
        copied = document.execCommand('copy');
    } catch {
        // Treated as a failure below
    }
    textArea.remove();
    previousFocus?.focus({ preventScroll: true });

    if (copied) {
        showNotification();
        return;
    }

    const range = document.createRange();
    range.selectNodeContents(source);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    alert(t('copy_failed'));
}

document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
        copyToClipboard(document.getElementById(btn.dataset.copy));
    });
});

document.getElementById('installCard').addEventListener('click', (e) => {
    if (!e.target.closest('.copy-btn')) {
        copyToClipboard(document.getElementById('installCommand'));
    }
});

/* ---- Demo recording ---- */

const demoObject = document.getElementById('demoSvg');
const demoToggle = document.getElementById('demoToggle');
let demoPlayer = null;
let demoDoc = null;
let demoUserPaused = matchMedia('(prefers-reduced-motion: reduce)').matches;
let demoInView = true;

function syncDemoToggle() {
    if (!demoPlayer) return;
    const key = demoPlayer.is_playing ? 'demo_pause' : 'demo_play';
    const [icon, label] = demoToggle.children;
    icon.textContent = demoPlayer.is_playing ? '❚❚' : '▶';
    label.dataset.i18n = key;
    label.textContent = t(key);
}

function syncDemoPlayback() {
    if (!demoPlayer || typeof demoPlayer.setPlaying !== 'function') return;
    const shouldPlay = !demoUserPaused && demoInView && !demoSection.hidden && !document.hidden;
    if (demoPlayer.is_playing !== shouldPlay) {
        demoPlayer.setPlaying(shouldPlay);
    }
    syncDemoToggle();
}

function initDemo() {
    let player;
    try {
        player = demoObject.contentWindow;
        if (typeof player?.togglePlayPause !== 'function' || player.document === demoDoc) return;
    } catch {
        return;
    }
    demoPlayer = player;
    demoDoc = player.document;

    const onSvgControl = (e) => {
        if (e.target.closest?.('#play-button, #pause-button')) {
            demoUserPaused = !demoPlayer.is_playing;
        }
        syncDemoToggle();
    };
    player.document.addEventListener('click', onSvgControl);
    player.document.addEventListener('mouseup', syncDemoToggle);

    syncDemoPlayback();
    demoToggle.hidden = false;
}

demoToggle.addEventListener('click', () => {
    if (!demoPlayer || typeof demoPlayer.togglePlayPause !== 'function') return;
    demoPlayer.togglePlayPause();
    demoUserPaused = !demoPlayer.is_playing;
    syncDemoToggle();
});

if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
        demoInView = entry.isIntersecting;
        syncDemoPlayback();
    }).observe(demoSection);
}
document.addEventListener('visibilitychange', syncDemoPlayback);
demoObject.addEventListener('load', initDemo);

/* ---- Sticky header offset ---- */

const siteHeader = document.querySelector('.site-header');
new ResizeObserver(() => {
    document.documentElement.style.setProperty('--header-h', `${siteHeader.offsetHeight}px`);
}).observe(siteHeader);

/* ---- Init ---- */

const startLang = initialLanguage();
applyLanguage(startLang, { skipDom: startLang === 'en' });

const startTab = tabFromHash();
if (startTab) selectTab(startTab);

initDemo();
