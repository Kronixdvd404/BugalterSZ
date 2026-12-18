(() => {
  'use strict';

  const { parseMoney, formatMoney, formatSigned, formatShort: formatShortRu, calcExpr } = window.Money;
  const t = window.I18N.t;
  const formatShort = (n) => { const s = formatShortRu(n); return window.I18N.lang === 'en' ? s.replace(/ккк/, 'B').replace(/кк/, 'M').replace(/к/, 'K').replace(',', '.') : s; };
  const $app = document.getElementById('app');

  /* ===================== утилиты ===================== */

  /** h('div', {class:'x', onclick}, 'text', child) — без innerHTML, весь текст экранируется. */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'value' || k === 'checked' || k === 'disabled') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    add(el, kids);
    return el;
  }
  function add(el, kids) {
    for (const k of kids.flat(Infinity)) {
      if (k === null || k === undefined || k === false) continue;
      el.append(k.nodeType ? k : document.createTextNode(String(k)));
    }
  }

  const ICONS = {
    auction: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
    ledger: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1"/><path d="M7 3.5h10"/>',
    notes: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.4-4.4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    chev: '<path d="M9 5l7 7-7 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    donate: '<circle cx="12" cy="12" r="9"/><path d="M14.6 9.3c-.4-1-1.4-1.6-2.6-1.6-1.5 0-2.6.8-2.6 2s1 1.7 2.6 2.1 2.6.9 2.6 2.1-1.1 2-2.6 2c-1.2 0-2.2-.6-2.7-1.7M12 6v1.7M12 16.3V18"/>',
    support: '<circle cx="12" cy="12" r="6.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/><path d="M10 14.4l3.6-3.6"/><circle cx="14.4" cy="9.6" r="1.5"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.9-3.6 3.8-5.5 7.5-5.5s6.6 1.9 7.5 5.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    eye: '<path d="M2.5 12C3.5 10.2 7 6 12 6s8.5 4.2 9.5 6c-1 1.8-4.5 6-9.5 6s-8.5-4.2-9.5-6z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 8.5 4.2 9.5 6-.4.7-1.2 1.8-2.4 2.9M6.6 7.7C4.7 9.100 3.300 10.900 2.500 12c1 1.800 4.500 6 9.500 6 1.400 0 2.700-.3 3.800-.9M9.900 10a3 3 0 0 0 4.100 4.100"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
    lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'
  };
  function icon(name, cls) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '1.8');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true');
    if (cls) s.setAttribute('class', cls);
    s.innerHTML = ICONS[name]; // только статичные строки из ICONS
    return s;
  }

  const rub = (n) => formatMoney(n) + ' ₽';
  const pad = (n) => String(n).padStart(2, '0');
  const MONTHS_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const months = () => (window.I18N.lang === 'en' ? MONTHS_EN : MONTHS_RU);

  function ago(ts) {
    if (!ts) return '';
    const s = Math.max(0, (Date.now() - ts) / 1000);
    if (s < 45) return t('только что');
    if (s < 3600) return Math.round(s / 60) + t(' мин назад');
    if (s < 86400) return Math.floor(s / 3600) + t(' ч назад');
    return Math.floor(s / 86400) + t(' д назад');
  }
  const dayKey = (ts) => {
    const d = new Date(ts);
    return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
  };
  function dayLabel(ts) {
    const d = new Date(ts);
    const today = new Date();
    if (dayKey(ts) === dayKey(today)) return t('Сегодня');
    if (dayKey(ts) === dayKey(today.getTime() - 86400000)) return t('Вчера');
    return d.getDate() + ' ' + months()[d.getMonth()] + (d.getFullYear() !== today.getFullYear() ? ' ' + d.getFullYear() : '');
  }
  const clock = (ts) => {
    const d = new Date(ts);
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  };

  // Дни бухгалтерии считаются по UTC+3 (в 00:00 по UTC+3 день закрывается и уходит в архив).
  const TZ3 = 3 * 3600 * 1000;
  const WEEKDAYS_RU = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekdays = () => (window.I18N.lang === 'en' ? WEEKDAYS_EN : WEEKDAYS_RU);
  function fmtDay(ts) {
    const d = new Date(ts + TZ3);
    const year = d.getUTCFullYear() !== new Date(Date.now() + TZ3).getUTCFullYear() ? ' ' + d.getUTCFullYear() : '';
    return d.getUTCDate() + ' ' + months()[d.getUTCMonth()] + year + ', ' + weekdays()[d.getUTCDay()];
  }
  function fmtDateTime(ts) {
    const d = new Date(ts);
    return d.getDate() + ' ' + months()[d.getMonth()] + ' ' + d.getFullYear() + ', ' + clock(ts);
  }

  // Ссылки для значков в шапке. Пока пусто: по нажатию показывается подсказка «скоро».
  const LINKS = { donate: 'https://send.monobank.ua/jar/2cc6p7nAeA' };
  const SUPPORT = { email: 'support.bugaltersz@gmail.com', subject: 'Вопрос по сайту' };
  
  const QLT = [
    ['Обычный', 'var(--q0)'],
    ['Необычный', 'var(--q1)'],
    ['Особый', 'var(--q2)'],
    ['Редкий', 'var(--q3)'],
    ['Исключительный', 'var(--q4)'],
    ['Легендарный', 'var(--q5)']
  ];

  async function api(path, { method = 'GET', body } = {}) {
    const res = await fetch('/api' + path, {
      method,
      credentials: 'same-origin',
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    let data = null;
    try {
      data = await res.json();
    } catch (_) {}
    if (!res.ok) {
      const err = new Error(t((data && data.error) || 'Ошибка ' + res.status));
      err.status = res.status;
      if (res.status === 401 && state.user) {
        state.user = null;
        renderAuth(t('Сессия закончилась. Войдите снова.'));
      }
      throw err;
    }
    return data;
  }

  /** Кнопка с двойным нажатием вместо всплывающего окна подтверждения. */
  function deleteButton(onConfirm, { label = t('Удалить') } = {}) {
    let timer = null;
    const btn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': label });
    const reset = () => {
      btn.className = 'icon-btn';
      btn.replaceChildren(icon('trash'));
      btn.setAttribute('aria-label', label);
    };
    reset();
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!timer) {
        btn.className = 'icon-btn danger-confirm';
        btn.textContent = t('Точно удалить?');
        timer = setTimeout(() => {
          timer = null;
          reset();
        }, 3000);
      } else {
        clearTimeout(timer);
        timer = null;
        reset();
        onConfirm();
      }
    });
    return btn;
  }

  function thumb(src, name, cls) {
    const t = h('div', { class: 'thumb' + (cls ? ' ' + cls : '') });
    const letter = () => t.replaceChildren(String(name || '?').trim().charAt(0).toUpperCase());
    if (src) {
      const img = h('img', { src, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer', width: 44, height: 44 });
      img.addEventListener('error', letter);
      t.append(img);
    } else letter();
    return t;
  }

  /* ===================== состояние и роутинг ===================== */

  const state = { user: null, regions: ['ru', 'eu'], demo: false, region: 'all', hidden: new Set(), feedTypes: new Set() };

  /** Личный чёрный список: предметы, скрытые из ленты и выгодных лотов (поиск их по-прежнему находит). */
  async function loadHidden() {
    try {
      const r = await api('/hidden');
      state.hidden = new Set(r.items.map((i) => i.id));
      return r.items;
    } catch (_) {
      return [];
    }
  }
  let cleanups = [];
  const onLeave = (fn) => cleanups.push(fn);
  const interval = (fn, ms) => onLeave(((id) => () => clearInterval(id))(setInterval(fn, ms)));
  function runCleanups() {
    const c = cleanups;
    cleanups = [];
    c.forEach((f) => {
      try {
        f();
      } catch (_) {}
    });
  }

  const TABS = [
    ['auction', 'Аукцион'],
    ['ledger', 'Бухгалтер'],
    ['notes', 'Заметки']
  ];

  function parseHash() {
    const m = location.hash.replace(/^#\/?/, '').split('/');
    const tab = TABS.some((t) => t[0] === m[0]) ? m[0] : m[0] === 'account' ? 'account' : 'auction';
    return { tab, id: m[1] || '' };
  }

    /** Значок в шапке: «Поддержка» открывает окошко с почтой, остальные открывают ссылку из LINKS (или показывают подсказку, пока ссылки нет). */
  function headerIcon(name, label, linkKey, text) {
    let tip = null;
    let box = null;
    const closeBox = () => {
      if (box) box.remove();
      box = null;
      document.removeEventListener('click', outside, true);
    };
    function outside(e) {
      if (box && !box.contains(e.target) && !btn.contains(e.target)) closeBox();
    }
    // Почта: не через window.open('mailto:'), иначе без почтовой программы открывается пустая вкладка с вечной загрузкой.
    function openSupport() {
      if (box) return closeBox();
      const copy = h('button', { class: 'btn small', type: 'button' }, t('Скопировать адрес'));
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(SUPPORT.email);
          copy.textContent = t('Скопировано');
        } catch (_) {
          const r = document.createRange();
          r.selectNodeContents(addr);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(r);
          copy.textContent = t('Выделено, нажмите Ctrl+C');
        }
      });
      const addr = h('div', { class: 'pop-mail num' }, SUPPORT.email);
      const gmail = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(SUPPORT.email) + '&su=' + encodeURIComponent(t(SUPPORT.subject));
      box = h(
        'div',
        { class: 'pop pop-support', role: 'dialog', 'aria-label': label },
        h('div', { class: 'pop-title' }, t('Написать в поддержку')),
        addr,
        h(
          'div',
          { class: 'pop-actions' },
          copy,
          h('a', { class: 'btn small', href: gmail, target: '_blank', rel: 'noopener noreferrer' }, t('Открыть Gmail')),
          h('a', { class: 'btn ghost small', href: 'mailto:' + SUPPORT.email + '?subject=' + encodeURIComponent(t(SUPPORT.subject)) }, t('Почтовая программа'))
        )
      );
      btn.parentNode.append(box);
      setTimeout(() => document.addEventListener('click', outside, true), 0);
    }
    const btn = h(
      'button',
      {
        class: text ? 'top-icon pill' : 'top-icon',
        type: 'button',
        title: label,
        'aria-label': label,
        onclick: () => {
          if (linkKey === 'support') return openSupport();
          if (LINKS[linkKey]) return window.open(LINKS[linkKey], '_blank', 'noopener');
          if (tip) return;
          tip = h('div', { class: 'pop', role: 'status' }, label + t(': ссылка появится позже'));
          btn.parentNode.append(tip);
          setTimeout(() => {
            tip.remove();
            tip = null;
          }, 2600);
        }
      },
      icon(name),
      text ? h('span', { class: 'pill-text' }, text) : null
    );
    return btn;
  }


  /* ===================== настройки: язык и дизайн ===================== */

  const THEMES = [['acid', 'Кисель', '#c8ff2e'], ['cherry', 'Студень', '#ff4d5e'], ['lemon', 'Жарка', '#ffe94a'], ['orange', 'Карусель', '#ff8a1f'], ['bw', 'ЧБ', '#f2f2f2']];
  const THEME_BG = { acid: '#080a09', cherry: '#0b0809', lemon: '#0a0a07', orange: '#0b0907', bw: '#000000' };
  const getTheme = () => document.documentElement.getAttribute('data-theme') || 'acid';
  function setTheme(k) {
    document.documentElement.setAttribute('data-theme', k);
    try { localStorage.setItem('bsz_theme', k); } catch (_) {}
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', THEME_BG[k] || THEME_BG.acid);
  }
  function applyDocTitle() {
    document.title = window.I18N.lang === 'en' ? 'BugalterSZ — STALZONE auction, money tracking and notes' : 'BugalterSZ — аукцион STALZONE, учёт денег и заметки';
  }
  let reopenSettings = false;
  function setLang(l) {
    window.I18N.set(l);
    applyDocTitle();
    reopenSettings = true;
    if (state.user) {
      shell = null;
      route();
    } else renderAuth();
  }

  /** Шестерёнка с маленьким окошком: язык и цветовая тема. */
  function settingsButton() {
    let box = null;
    const close = () => {
      if (box) box.remove();
      box = null;
      document.removeEventListener('click', outside, true);
    };
    function outside(e) {
      if (box && !box.contains(e.target) && !btn.contains(e.target)) close();
    }
    function build() {
      const langs = h('div', { class: 'seg', role: 'group', 'aria-label': t('Язык') }, ['ru', 'en'].map((l) => h('button', { type: 'button', 'aria-pressed': String(window.I18N.lang === l), onclick: () => window.I18N.lang !== l && setLang(l) }, l === 'ru' ? 'RU' : 'ENG')));
      const grid = h('div', { class: 'theme-grid', role: 'group', 'aria-label': t('Дизайн') });
      for (const [k, label, color] of THEMES) {
        grid.append(
          h('button', {
            class: 'theme-opt', type: 'button', 'data-k': k, 'aria-pressed': String(getTheme() === k),
            onclick: () => {
              setTheme(k);
              for (const b of grid.children) b.setAttribute('aria-pressed', String(b.getAttribute('data-k') === k));
            }
          }, h('i', { class: 'swatch', style: { background: color } }), t(label))
        );
      }
      return h('div', { class: 'pop pop-settings', role: 'dialog', 'aria-label': t('Настройки') },
        h('div', { class: 'pop-title' }, t('Настройки')),
        h('div', { class: 'set-row' }, h('span', { class: 'set-label' }, t('Язык')), langs),
        h('div', { class: 'set-col' }, h('span', { class: 'set-label' }, t('Дизайн')), grid));
    }
    const btn = h('button', {
      class: 'top-icon', type: 'button', title: t('Настройки'), 'aria-label': t('Настройки'),
      onclick: () => {
        if (box) return close();
        box = build();
        btn.parentNode.append(box);
        setTimeout(() => document.addEventListener('click', outside, true), 0);
      }
    }, icon('gear'));
    if (reopenSettings) {
      reopenSettings = false;
      setTimeout(() => btn.click(), 0);
    }
    return btn;
  }
  setTheme(getTheme());
  applyDocTitle();

  let shell = null;
  function renderShell() {
    const tabs = h('nav', { class: 'tabs', 'aria-label': t('Разделы') });
    const ind = h('span', { class: 'tab-ind' });
    tabs.append(ind);
    const buttons = {};
    for (const [key, rawLabel] of TABS) {
      const label = t(rawLabel);
      const b = h('button', { class: 'tab', type: 'button', onclick: () => (location.hash = '#/' + key) }, icon(key), label);
      buttons[key] = b;
      tabs.append(b);
    }
    const main = h('main', { id: 'view' });
    $app.replaceChildren(
      h(
        'div',
        { class: 'shell' },
        h(
          'header',
          { class: 'topbar' },
          h(
            'div',
            { class: 'topbar-in' },
            h('div', { class: 'brand' }, h('a', { class: 'logo', href: '#/auction', 'aria-label': t('BugalterSZ, на главную') }, 'Bugalter', h('b', {}, 'SZ'))),
            tabs,
            h(
              'div',
              { class: 'user' },
              h('div', { class: 'brand-icons' }, settingsButton(), headerIcon('support', t('Поддержка'), 'support', t('Поддержка'))),
              h('button', { class: 'user-nick', type: 'button', title: t('Мой аккаунт'), 'aria-label': t('Мой аккаунт: ') + state.user.nick, onclick: () => (location.hash = '#/account') }, icon('user'), h('span', {}, state.user.nick)),
              h(
                'button',
                {
                  class: 'icon-btn',
                  type: 'button',
                  title: t('Выйти'),
                  'aria-label': t('Выйти'),
                  onclick: async () => {
                    try {
                      await api('/auth/logout', { method: 'POST', body: {} });
                    } catch (_) {}
                    state.user = null;
                    runCleanups();
                    location.hash = '';
                    renderAuth();
                  }
                },
                icon('logout')
              )
            )
          )
        ),
        main,
        siteFooter()
      )
    );
    shell = { tabs, ind, buttons, main };
    moveIndicator(false);
  }

  function moveIndicator(animate = true) {
    if (!shell) return;
    const { tab } = parseHash();
    for (const [k, b] of Object.entries(shell.buttons)) {
      if (k === tab) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    }
    const b = shell.buttons[tab];
    const ind = shell.ind;
    if (!animate) ind.style.transition = 'none';
    if (!b) {
      ind.style.width = '0px'; // страница аккаунта не входит в вкладки
    } else {
      ind.style.width = b.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + b.offsetLeft + 'px)';
    }
    if (!animate) {
      void ind.offsetWidth;
      ind.style.transition = '';
    }
  }
  window.addEventListener('resize', () => moveIndicator(false));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveIndicator(false));

  function route() {
    if (!state.user) return;
    if (!shell || !document.body.contains(shell.main)) renderShell();
    runCleanups();
    moveIndicator(true);
    const { tab, id } = parseHash();
    shell.main.replaceChildren();
    window.scrollTo(0, 0);
    if (tab === 'auction') viewAuction(shell.main);
    else if (tab === 'ledger') viewLedger(shell.main);
    else if (tab === 'account') viewAccount(shell.main);
    else if (id) viewNote(shell.main, id);
    else viewNotes(shell.main);
  }
  window.addEventListener('hashchange', route);

  /* ===================== подвал сайта ===================== */

  // discord: сюда вставь ссылку-приглашение на свой сервер
  const SITE = { name: 'BugalterSZ', developer: 'Kronixdvd404', year: 2026, discord: 'https://discord.gg/K2geV4Vmjm' };

  /** Подвал на всех страницах: название, копирайт, юридические ссылки, разработчик. */
  function siteFooter() {
    const dot = () => h('span', { class: 'foot-dot', 'aria-hidden': 'true' });
    return h(
      'footer',
      { class: 'site-footer' },
      h(
        'div',
        { class: 'site-footer-in' },
        h(
          'div',
          { class: 'foot-left' },
          h('a', { class: 'foot-brand', href: '/', 'aria-label': SITE.name }, 'Bugalter', h('b', {}, 'SZ')),
          h('span', { class: 'foot-copy' }, '© ' + SITE.year + ' All rights reserved'),
          dot(),
          h('a', { class: 'foot-link', href: '/privacy' }, t('Политика конфиденциальности')),
          dot(),
          h('a', { class: 'foot-link', href: '/terms' }, t('Пользовательское соглашение'))
        ),
        h(
          'div',
          { class: 'foot-right' },
          h('span', { class: 'foot-donate' }, headerIcon('donate', t('Пожертвовать'), 'donate', t('Пожертвовать'))),
          h('a', { class: 'foot-discord', href: SITE.discord, target: '_blank', rel: 'noopener noreferrer', title: t('Наш Discord-сервер'), 'aria-label': t('Discord-сервер') }, h('span', { class: 'foot-discord-ico', 'aria-hidden': 'true' })),
          h('span', { class: 'foot-dev' }, t('Разработчик: '), h('b', {}, SITE.developer))
        )
      )
    );
  }

  /* ===================== гайд после регистрации ===================== */

  const guideKey = () => 'bsz_guide_' + (state.user && (state.user.id || state.user.nick));
  function guideFlag(val) {
    try {
      if (val === undefined) return localStorage.getItem(guideKey());
      if (val === null) localStorage.removeItem(guideKey());
      else localStorage.setItem(guideKey(), val);
    } catch (_) {}
    return null;
  }

  /** Название как в шапке: Bugalter + акцентное SZ. */
  const logoText = () => h('span', { class: 'logo guide-logo' }, 'Bugalter', h('b', {}, 'SZ'));

  /** Показывает гайд, если он ещё не закрыт кнопкой «Я ознакомился». */
  function maybeShowGuide() {
    if (!state.user || guideFlag() !== 'pending' || document.querySelector('.guide-root')) return;
    const feature = (ico, title, text) =>
      h('section', { class: 'guide-item' }, h('div', { class: 'guide-ico' }, icon(ico)), h('div', {}, h('h3', { class: 'guide-grad' }, title), h('p', {}, text)));

    const close = () => {
      guideFlag('done');
      document.removeEventListener('keydown', trap);
      document.body.classList.remove('guide-open');
      root.classList.remove('open');
      setTimeout(() => root.remove(), 220);
    };
    const ok = h('button', { class: 'btn wide', type: 'button', onclick: close }, t('Я ознакомился'));
    const trap = (e) => {
      if (e.key === 'Tab') {
        const f = [...root.querySelectorAll('a[href], button')];
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) (e.preventDefault(), f[f.length - 1].focus());
        else if (!e.shiftKey && i === f.length - 1) (e.preventDefault(), f[0].focus());
      }
    };

    const body = h(
      'div',
      { class: 'guide-body' },
      h('h2', { class: 'guide-title', id: 'guide-title' }, t('Гайд по '), logoText()),
      h('p', { class: 'guide-lead' }, t('Основные функции сайта')),
      feature('auction', t('Аукцион'), t('Удобный интерфейс отображает новые лоты, выставленные на аукцион в двух регионах: RU и EU, а также выгодные предложения, цена которых существенно ниже рынка. Вы можете найти любой внутриигровой предмет в поиске и просмотреть историю его цен.')),
      feature('ledger', t('Бухгалтер'), t('Ваш личный помощник для подсчёта доходов и расходов: введите стартовую сумму и следите за своими финансовыми операциями. Смотрите итоги дня по кнопке, а по окончании дня все ваши операции заносятся в личный архив.')),
      feature('notes', t('Заметки'), t('Простой блокнот, встроенный в сайт: оставляйте себе напоминания, записывайте цели и всё, что душе угодно.')),
      h('section', { class: 'guide-item' }, h('div', { class: 'guide-ico' }, h('span', { class: 'guide-fav', 'aria-hidden': 'true' })), h('p', { class: 'guide-plain' }, t('Нажмите на свой никнейм, чтобы попасть в личный кабинет и просмотреть необходимую информацию, а также оформить платную подписку на расширенные функции.'))),
      h(
        'section',
        { class: 'guide-important' },
        h('h3', {}, t('Важно!')),
        h('p', {}, t('Ознакомьтесь перед использованием сервиса '), logoText(), ':'),
        h('ul', {}, h('li', {}, h('a', { href: '/privacy', target: '_blank', rel: 'noopener' }, t('Политика конфиденциальности'))), h('li', {}, h('a', { href: '/terms', target: '_blank', rel: 'noopener' }, t('Пользовательское соглашение'))))
      ),
      h('p', { class: 'guide-note' }, t('Перейдите в Discord по иконке внизу сайта, если нуждаетесь в особых услугах, связанных с внутриигровой валютой ;)')),
      h('p', { class: 'guide-note' }, t('Если хотите поддержать проект, все реквизиты по кнопке «Пожертвовать» внизу сайта. Спасибо!'))
    );

    const panel = h('div', { class: 'guide', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'guide-title' }, body, h('div', { class: 'guide-foot' }, ok));
    const root = h('div', { class: 'guide-root' }, h('div', { class: 'guide-scrim' }), panel);
    document.body.append(root);
    document.body.classList.add('guide-open');
    document.addEventListener('keydown', trap);
    requestAnimationFrame(() => {
      root.classList.add('open');
      ok.focus();
    });
  }

  /* ===================== вход и регистрация ===================== */

  function renderAuth(message) {
    runCleanups();
    shell = null;
    let mode = 'login';
    const err = h('div', { class: 'auth-err', role: 'alert' }, message || '');
    const nick = h('input', { class: 'input', id: 'nick', autocomplete: 'username', placeholder: t('Например, Stalker_77'), maxlength: 20, required: true });
    const pass = h('input', { class: 'input', id: 'pass', type: 'password', autocomplete: 'current-password', placeholder: t('Ваш пароль'), maxlength: 128, required: true });
    const pass2 = h('input', { class: 'input', id: 'pass2', type: 'password', autocomplete: 'new-password', placeholder: t('Повторите пароль'), maxlength: 128 });
    const field2 = h('div', { class: 'field hidden' }, h('label', { for: 'pass2' }, t('Повторите пароль')), pass2);
    const passHint = h('div', { class: 'hint', 'aria-live': 'polite' });
    const eye = h(
      'button',
      {
        class: 'pass-toggle',
        type: 'button',
        'aria-label': t('Показать пароль'),
        onclick: () => {
          const show = pass.type === 'password';
          pass.type = pass2.type = show ? 'text' : 'password';
          eye.replaceChildren(icon(show ? 'eyeoff' : 'eye'));
          eye.setAttribute('aria-label', show ? t('Скрыть пароль') : t('Показать пароль'));
        }
      },
      icon('eye')
    );
    const submit = h('button', { class: 'btn wide', type: 'submit' }, t('Войти'));
    const seg = h('div', { class: 'seg full', role: 'group', 'aria-label': t('Режим') });
    const bLogin = h('button', { type: 'button', 'aria-pressed': 'true', onclick: () => setMode('login') }, t('Вход'));
    const bReg = h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => setMode('register') }, t('Регистрация'));
    seg.append(bLogin, bReg);

    function setMode(m) {
      mode = m;
      bLogin.setAttribute('aria-pressed', String(m === 'login'));
      bReg.setAttribute('aria-pressed', String(m === 'register'));
      submit.textContent = m === 'login' ? t('Войти') : t('Создать аккаунт');
      pass.setAttribute('autocomplete', m === 'login' ? 'current-password' : 'new-password');
      pass.setAttribute('placeholder', m === 'login' ? t('Ваш пароль') : t('Не короче 10 символов'));
      field2.classList.toggle('hidden', m === 'login');
      pass2.required = m === 'register';
      passHint.textContent = m === 'register' ? t('Лучше длинная фраза: цифры и символы не обязательны. Восстановить пароль нельзя, запомните его.') : '';
      err.textContent = '';
    }

    const form = h(
      'form',
      {
        class: 'card auth-form',
        onsubmit: async (e) => {
          e.preventDefault();
          err.textContent = '';
          if (mode === 'register') {
            if (pass.value.length < 10) return void (err.textContent = t('Пароль должен быть не короче 10 символов'));
            if (pass.value !== pass2.value) return void (err.textContent = t('Пароли не совпадают'));
          }
          submit.disabled = true;
          try {
            const r = await api('/auth/' + mode, { method: 'POST', body: { nick: nick.value, password: pass.value } });
            state.user = r.user;
            await loadHidden();
            if (mode === 'register') guideFlag('pending');
            if (location.hash && location.hash !== '#/') route();
            else location.hash = '#/auction';
            maybeShowGuide();
          } catch (ex) {
            err.textContent = ex.message;
          } finally {
            submit.disabled = false;
          }
        }
      },
      seg,
      h('div', { class: 'field' }, h('label', { for: 'nick' }, t('Ник')), nick),
      h('div', { class: 'field' }, h('label', { for: 'pass' }, t('Пароль')), h('div', { class: 'pass-wrap' }, pass, eye)),
      field2,
      passHint,
      err,
      submit
    );

    $app.replaceChildren(
      h(
        'div',
        { class: 'auth-wrap' },
        h('div', { class: 'auth-settings' }, settingsButton()),
        h(
          'div',
          { class: 'auth-card' },
          h('div', { class: 'auth-logo' }, h('div', { class: 'logo' }, 'Bugalter', h('b', {}, 'SZ')), h('p', { class: 'sub' }, t('Аукцион, учёт денег и заметки в одном месте'))),
          form
        )
      ),
      siteFooter()
    );
    nick.focus();
  }

  /* ===================== вкладка 1: аукцион ===================== */

  function qualityBits(l) {
    const out = [];
    if (l.mod) out.push(h('span', { class: 'tag mod' }, '«' + l.mod + '»')); // оружейный модуль: название идёт первым
    if (l.qlt !== null && l.qlt !== undefined && QLT[l.qlt]) out.push(h('span', { class: 'q', style: { color: QLT[l.qlt][1] } }, t(QLT[l.qlt][0])));
    // заточка показывается всегда, даже +0: от неё сильно зависит цена
    if (l.ptn !== null && l.ptn !== undefined && (l.qlt !== null || l.ptn > 0)) out.push(h('span', { class: 'tag' }, '+' + l.ptn));
    return out;
  }

  /** «Редкий +5»: с чем именно сравнивалась цена лота. */
  function basisLabel(b) {
    if (!b) return '';
    const q = b.qlt !== null && b.qlt !== undefined && QLT[b.qlt] ? t(QLT[b.qlt][0]) : '';
    let p = '';
    if (b.ptn !== null && b.ptn !== undefined) p = b.exact ? '+' + b.ptn : '+' + b.ptnFrom + '…+' + b.ptn;
    const qp = (q + ' ' + p).trim();
    return b.mod ? (b.mod + (qp ? ' · ' + qp : '')).trim() : qp;
  }
  function refTitle(ref) {
    if (!ref) return '';
    const label = basisLabel(ref.basis);
    return t('Медиана продаж') + (label ? ' (' + label + ')' : '') + ': ' + rub(ref.median) + t(', продаж в выборке: ') + ref.samples + (ref.basis && ref.basis.exact === false ? t('. Точных продаж мало, взяты соседние заточки ниже.') : '');
  }

  function lotRow(l, { onOpen, showName = true, fresh = false } = {}) {
    const hasBuyout = l.buyoutPrice > 0;
    const main = h(
      'div',
      { class: 'lot-main' },
      h('div', { class: 'lot-name' }, showName ? h('span', { class: 'nm' }, l.name) : null, h('span', { class: 'tag region' }, l.region.toUpperCase()), qualityBits(l)),
      h('div', { class: 'lot-meta' }, l.amount > 1 ? h('span', {}, '×' + formatMoney(l.amount)) : null, h('span', {}, ago(l.startTime)), !hasBuyout ? h('span', {}, t('только ставки')) : null)
    );
    const disc = l.deal ? l.deal.discount : l.discount;
    const badge =
      disc !== null && disc !== undefined && Math.abs(disc) >= 0.05
        ? h('span', { class: 'badge' + (disc < 0 ? ' neg' : ''), title: refTitle(l.deal || l.ref) }, (disc > 0 ? '−' : '+') + Math.round(Math.abs(disc) * 100) + '%')
        : null;
    const price = h(
      'div',
      { class: 'lot-price' },
      h('div', { class: 'price num' }, hasBuyout ? rub(l.buyoutPrice) : h('span', {}, rub(l.currentPrice), ' ', h('small', {}, t('ставка')))),
      hasBuyout && l.amount > 1 ? h('div', { class: 'unit num' }, rub(l.unit) + t(' за шт.')) : null,
      badge
    );
    const tag = onOpen ? 'button' : 'div';
    return h(tag, { class: 'lot' + (fresh ? ' fresh' : ''), type: onOpen ? 'button' : null, onclick: onOpen }, thumb(l.icon, l.name), main, price);
  }

  function regionSeg(value, onChange, { all = true } = {}) {
    const box = h('div', { class: 'seg', role: 'group', 'aria-label': t('Регион') });
    const opts = [...(all ? [['all', t('Все')]] : []), ...state.regions.map((r) => [r, r.toUpperCase()])];
    for (const [v, label] of opts) {
      box.append(h('button', { type: 'button', 'aria-pressed': String(v === value), onclick: () => onChange(v) }, label));
    }
    return box;
  }

  // Типы для фильтра ленты: по первой части категории каталога (armor/…, artefact/…).
  const FEED_TYPES = [
    ['armor', 'Броня', ['armor']],
    ['artefact', 'Артефакты', ['artefact']],
    ['weapon', 'Оружие', ['weapon']],
    ['mods', 'Модули и обвесы', ['attachment', 'weapon_modules']],
    ['bags', 'Рюкзаки', ['backpacks', 'backpack', 'containers']],
    ['other', 'Прочее', []]
  ];
  const FEED_MAX_AGE = 15 * 60 * 1000;
  function typeOf(cat) {
    const top = String(cat || '').split('/')[0];
    const f = FEED_TYPES.find((x) => x[2].includes(top));
    return f ? f[0] : 'other';
  }

  function viewAuction(root) {
    const view = { region: state.region, lastSeq: 0, open: null };
    const top = h('div', { class: 'page-head' }, h('h1', { class: 'page-title' }, t('Аукцион')), h('div', { id: 'status' }));
    const input = h('input', { class: 'input', type: 'search', placeholder: t('Найти предмет: АК-74, Душа, аптечка…'), autocomplete: 'off', 'aria-label': t('Поиск предмета') });
    const searchbox = h('div', { class: 'searchbox' }, icon('search'), input);
    const results = h('div', { class: 'card results hidden' });
    const body = h('div', { class: 'page' });
    root.append(h('div', { class: 'page' }, top, h('div', {}, searchbox, results), body));

    /* --- статус сканера --- */
    const statusEl = top.querySelector('#status');
    async function refreshStatus() {
      if (document.hidden) return; // скрытая вкладка не опрашивает сервер
      try {
        const s = await api('/auction/status');
        const demo = s.mode === 'demo';
        statusEl.replaceChildren(
          h('span', { class: 'status-pill' + (demo ? ' demo' : ''), title: demo ? s.demoReason : s.lastError || '' }, h('i'), demo ? t('Демо-данные') : 'Live · ' + s.regions.map((r) => r.toUpperCase()).join(' + '))
        );
        state.demo = demo;
        view.status = s;
      } catch (_) {}
    }
    refreshStatus();
    interval(refreshStatus, 15000);

    /* --- сканер: на Cloudflare нет фонового процесса, поэтому шаг сканирования запускает открытая страница --- */
    // Тики шлёт одна вкладка на браузер (остальные ждут), а если сервер отвечает «занято», пауза растёт: 3, 5, 7, 9 с.
    // Так сотня открытых страниц не бомбит сервер запросами, а скорость сканирования у одного пользователя прежняя.
    const TAB_ID = Math.random().toString(36).slice(2);
    const LEADER_KEY = 'bsz_tick_leader';
    function isTickLeader() {
      try {
        const now = Date.now();
        const cur = JSON.parse(localStorage.getItem(LEADER_KEY) || 'null');
        if (cur && cur.id !== TAB_ID && now - cur.t < 20000) return false;
        localStorage.setItem(LEADER_KEY, JSON.stringify({ id: TAB_ID, t: now }));
      } catch (_) {}
      return true;
    }
    let ticking = false;
    let tickSkips = 0;
    let tickTimer = null;
    async function runTick() {
      let next = 3000;
      if (!document.hidden && !ticking && !state.serverScan && isTickLeader()) {
        ticking = true;
        try {
          const r = await api('/auction/tick', { method: 'POST', body: {} });
          if (r && r.background) state.serverScan = true; // сервер сканирует сам, вкладке тики не нужны
          tickSkips = r && r.skipped ? tickSkips + 1 : 0;
        } catch (_) {
          tickSkips += 1;
        } finally {
          ticking = false;
        }
        next = [3000, 5000, 7000, 9000][Math.min(tickSkips, 3)];
      }
      if (!state.serverScan) tickTimer = setTimeout(runTick, next + Math.random() * 500);
    }
    runTick();
    onLeave(() => clearTimeout(tickTimer));

    /* --- поиск --- */
    let searchTimer = null;
    let searchSeq = 0;
    input.addEventListener('input', () => {
      clearTimeout(searchTimer);
      const q = input.value.trim();
      if (!q) return results.classList.add('hidden');
      searchTimer = setTimeout(async () => {
        const my = ++searchSeq;
        try {
          const r = await api('/auction/search?q=' + encodeURIComponent(q));
          if (my !== searchSeq) return;
          results.replaceChildren();
          if (!r.items.length) results.append(h('div', { class: 'empty' }, h('strong', {}, t('Ничего не нашлось')), t('Проверьте название: поиск идёт по русским названиям предметов.')));
          for (const it of r.items) {
            results.append(
              h(
                'button',
                {
                  class: 'result',
                  type: 'button',
                  onclick: () => {
                    results.classList.add('hidden');
                    input.value = '';
                    openItem(it.id, view.region === 'all' ? state.regions[0] : view.region);
                  }
                },
                thumb(it.icon, it.name),
                h('span', { class: 'nm' }, it.name)
              )
            );
          }
          results.classList.remove('hidden');
        } catch (_) {}
      }, 180);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        input.value = '';
        results.classList.add('hidden');
      }
    });

    /* --- главная: лента + выгодные лоты --- */
    let feedTimer = null;
    let dealsTimer = null;
    let ageTimer = null;
    function stopPolling() {
      clearInterval(feedTimer);
      clearInterval(dealsTimer);
      clearInterval(ageTimer);
    }
    onLeave(() => {
      stopPolling();
      clearTimeout(searchTimer);
    });

    function showHome() {
      stopPolling();
      view.open = null;
      view.lastSeq = 0;
      body.replaceChildren();

      const feedMap = new Map(); // key -> лот; список строится заново и сортируется по времени выставления
      let dealsRaw = [];
      const lotTs = (l) => l.startTime || l.seenAt || 0;
      const typeOk = (l) => !state.feedTypes.size || state.feedTypes.has(typeOf(l.cat));
      const open = (l) => () => openItem(l.itemId, l.region);

      const feedList = h('div', { class: 'card lots feed', 'aria-live': 'polite' });
      const dealsBox = h('div', { class: 'deals' });
      const hint = h('p', { class: 'sub' });
      const typeBar = h('div', { class: 'filters', role: 'group', 'aria-label': t('Тип предметов') });

      const feedEmpty = () =>
        state.feedTypes.size && feedMap.size
          ? h('div', { class: 'empty' }, h('strong', {}, t('Нет лотов выбранных типов')), t('За последние 15 минут таких лотов не нашлось. Попробуйте другой тип или «Все».'))
          : h('div', { class: 'empty' }, h('strong', {}, t('Лента пока пуста')),
              view.status && view.status.mode === 'live' ? t('Сканер просматривает аукцион (') + Math.round((view.status.progress || 0) * 100) + t('% круга). Он работает, пока эта страница открыта; новые лоты появятся здесь по мере обнаружения.') : t('Сканер запускается, подождите несколько секунд.'));
      const dealsEmpty = h('div', { class: 'card empty', style: { gridColumn: '1 / -1' } }, h('strong', {}, t('Подходящих лотов пока нет')), t('Для сравнения нужна история продаж того же качества и заточки. Лоты появятся по мере сканирования, пока страница открыта.'));

      function renderFeed(fresh = new Set()) {
        const cutoff = Date.now() - FEED_MAX_AGE;
        for (const [k, l] of feedMap) if (lotTs(l) < cutoff) feedMap.delete(k);
        const list = [...feedMap.values()].filter((l) => !state.hidden.has(l.itemId) && typeOk(l)).sort((a, b) => lotTs(b) - lotTs(a)).slice(0, 80);
        const top = feedList.scrollTop;
        if (!list.length) feedList.replaceChildren(feedEmpty());
        else feedList.replaceChildren(...list.map((l) => lotRow(l, { onOpen: open(l), fresh: fresh.has(l.key) })));
        feedList.scrollTop = top;
        const cyc = view.status && view.status.lastCycleSec ? Math.round(view.status.lastCycleSec / 60) : 0;
        hint.textContent = t('Лоты не старше 15 минут, свежие сверху') + (cyc ? t('. Полный обход каталога: ≈ ') + cyc + t(' мин') : '');
      }
      function drawDeals() {
        const items = dealsRaw.filter((l) => !state.hidden.has(l.itemId) && typeOk(l)).slice(0, 6);
        dealsBox.replaceChildren(...(items.length ? items.map((l) => dealCard(l, open(l))) : [dealsEmpty]));
      }
      function drawTypeBar() {
        const chip = (id, label, on) =>
          h('button', {
            class: 'chip', type: 'button', 'aria-pressed': String(on),
            onclick: () => {
              if (id === 'all') state.feedTypes.clear();
              else if (state.feedTypes.has(id)) state.feedTypes.delete(id);
              else state.feedTypes.add(id);
              drawTypeBar();
              renderFeed();
              drawDeals();
            }
          }, label);
        typeBar.replaceChildren(h('span', { class: 'filter-label' }, t('Тип')), chip('all', t('Все'), !state.feedTypes.size), ...FEED_TYPES.map(([id, label]) => chip(id, t(label), state.feedTypes.has(id))));
      }

      const regionBar = regionSeg(view.region, (v) => {
        view.region = state.region = v;
        showHome();
      });

      body.append(
        h('section', { class: 'section' },
          h('div', { class: 'section-head' }, h('h2', { class: 'section-title' }, h('span', { class: 'live-dot' }), t('Новые лоты')), regionBar),
          typeBar, hint, feedList),
        h('section', { class: 'section' },
          h('div', { class: 'section-head' }, h('h2', { class: 'section-title' }, t('Выгодные лоты')), h('span', { class: 'sub' }, t('Ниже медианы продаж того же качества и той же заточки'))),
          dealsBox)
      );
      drawTypeBar();
      renderFeed();
      drawDeals();

      async function loadFeed(first) {
        if (document.hidden) return;
        try {
          const r = await api('/auction/feed?region=' + view.region + '&after=' + view.lastSeq + '&limit=' + (first ? 300 : 100));
          view.lastSeq = Math.max(view.lastSeq, r.seq);
          const fresh = new Set();
          for (const l of r.items) {
            if (feedMap.has(l.key)) continue;
            feedMap.set(l.key, l);
            if (!first) fresh.add(l.key);
          }
          renderFeed(fresh);
        } catch (_) {}
      }
      async function loadDeals() {
        if (document.hidden) return;
        try {
          dealsRaw = (await api('/auction/deals?region=' + view.region + '&limit=24')).items;
          drawDeals();
        } catch (_) {}
      }
      loadFeed(true);
      loadDeals();
      feedTimer = setInterval(() => loadFeed(false), 10000);
      dealsTimer = setInterval(loadDeals, 20000);
      ageTimer = setInterval(() => renderFeed(), 30000); // убираем лоты старше 15 минут и обновляем «N мин назад»
      // Пока лента пустая — чаще проверяем, чтобы подхватить первые лоты.
      const warm = setInterval(() => {
        if (feedMap.size) clearInterval(warm);
        else {
          loadFeed(true);
          loadDeals();
        }
      }, 2500);
      onLeave(() => clearInterval(warm));
      // Когда вкладка снова становится видимой, сразу обновляем данные, не дожидаясь следующего тика.
      const onShow = () => {
        if (document.hidden || view.open) return;
        loadFeed(false);
        loadDeals();
        refreshStatus();
      };
      document.addEventListener('visibilitychange', onShow);
      onLeave(() => document.removeEventListener('visibilitychange', onShow));
    }

    function dealCard(l, onOpen) {
      return h(
        'button',
        { class: 'deal', type: 'button', onclick: onOpen },
        h('div', { class: 'deal-top' }, thumb(l.icon, l.name), h('div', { style: { minWidth: 0 } }, h('span', { class: 'nm' }, l.name), h('div', { class: 'lot-name' }, h('span', { class: 'tag region' }, l.region.toUpperCase()), qualityBits(l), l.amount > 1 ? h('span', { class: 'tag' }, '×' + formatMoney(l.amount)) : null)), h('div', { class: 'deal-off num' }, '−' + Math.round(l.deal.discount * 100) + '%')),
        h(
          'div',
          { class: 'deal-bottom' },
          h('div', {}, h('div', { class: 'deal-price num' }, rub(l.buyoutPrice)), h('div', { class: 'deal-note num' }, t('медиана ') + rub(l.deal.median) + (l.amount > 1 ? t(' за шт.') : '')), basisLabel(l.deal.basis) ? h('div', { class: 'deal-basis num' }, t('для «') + basisLabel(l.deal.basis) + '», ' + l.deal.samples + t(' прод.')) : null),
          h('div', { class: 'deal-note', style: { textAlign: 'right' } }, t('выгода ') + formatShort(l.deal.savings) + ' ₽', h('br'), ago(l.startTime))
        )
      );
    }

    /* --- страница предмета --- */
    function openItem(id, region) {
      stopPolling();
      view.open = { id, region };
      body.replaceChildren();
      const holder = h('div', { class: 'page' });
      body.append(holder);

      async function load(initial) {
        if (document.hidden && !initial) return;
        try {
          const d = await api('/auction/item/' + encodeURIComponent(id) + '?region=' + region);
          if (!view.open || view.open.id !== id || view.open.region !== region) return;
          holder.replaceChildren(...itemPanel(d));
        } catch (ex) {
          if (initial) holder.replaceChildren(backButton(), h('div', { class: 'toast-err' }, ex.message));
        }
      }
      const backButton = () => h('button', { class: 'btn ghost small', type: 'button', onclick: showHome, style: { justifySelf: 'start' } }, icon('back'), t('К ленте'));

      // Выбранные фильтры живут вне itemPanel: страница перерисовывается каждые 20 секунд.
      const sel = { mod: 'all', qlt: 'all', ptn: 'all' };
      async function toggleHide() {
        const hid = state.hidden.has(id);
        try {
          await api('/hidden/' + encodeURIComponent(id), { method: hid ? 'DELETE' : 'PUT', body: hid ? undefined : {} });
          if (hid) state.hidden.delete(id);
          else state.hidden.add(id);
          rerender();
        } catch (_) {}
      }
      // Модули: сначала по названию, затем по качеству, заточке и цене.
      const modOrder = (a, b) => String(a.mod || '').localeCompare(String(b.mod || ''), 'ru') || (a.qlt ?? -1) - (b.qlt ?? -1) || (a.ptn ?? 0) - (b.ptn ?? 0) || (a.buyoutPrice > 0 ? a.unit : Infinity) - (b.buyoutPrice > 0 ? b.unit : Infinity);
      let lastData = null;
      const rerender = () => lastData && holder.replaceChildren(...itemPanel(lastData));
      const medianOf = (arr) => {
        const a = arr.slice().sort((x, y) => x - y);
        const n = a.length;
        return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : 0;
      };

      function itemPanel(d) {
        lastData = d;
        const s = d.stats;
        const modsPresent = d.mods || [];
        const isMod = Boolean(d.isModule && modsPresent.length);
        if (sel.mod !== 'all' && !modsPresent.includes(sel.mod)) sel.mod = 'all';
        const modOk = (m) => !isMod || sel.mod === 'all' || (m || null) === sel.mod;
        const qltsPresent = [...new Set([...d.groups.filter((g) => modOk(g[4])).map((g) => g[0]), ...d.lots.filter((l) => modOk(l.mod)).map((l) => l.qlt)].filter((v) => v !== null && v !== undefined))].sort((x, y) => x - y);
        if (sel.qlt !== 'all' && !qltsPresent.includes(sel.qlt)) sel.qlt = 'all';
        const ptnsPresent = [...new Set([...d.groups.filter((g) => modOk(g[4]) && g[0] === sel.qlt).map((g) => g[1]), ...d.lots.filter((l) => modOk(l.mod) && l.qlt === sel.qlt).map((l) => l.ptn ?? 0)])].filter((v) => v !== null).sort((x, y) => x - y);
        if (sel.ptn !== 'all' && !ptnsPresent.includes(sel.ptn)) sel.ptn = 'all';
        const filtered = sel.qlt !== 'all';

        const match = (q, p, m) => modOk(m) && (sel.qlt === 'all' || q === sel.qlt) && (sel.ptn === 'all' || (p ?? 0) === sel.ptn);
        const lots = d.lots.filter((l) => match(l.qlt, l.ptn, l.mod));
        if (isMod) lots.sort(modOrder);
        const lotsWithBuyout = lots.filter((l) => l.buyoutPrice > 0);
        const minNow = lotsWithBuyout.length ? Math.min(...lotsWithBuyout.map((l) => l.unit)) : 0;

        // Медиана выбранной группы: у предметов с качеством она считается только по продажам того же качества и заточки.
        let medVal = null;
        let medNote = '';
        if (isMod && sel.mod === 'all') medNote = t('выберите модуль');
        else if (!d.hasQuality) {
          if (isMod) {
            const g = d.groups.find((x) => x[4] === sel.mod);
            if (g) {
              medVal = g[2];
              medNote = g[3] + t(' продаж');
            } else medNote = t('нет продаж');
          } else if (s) {
            medVal = s.median;
            medNote = s.samples + t(' продаж');
          }
        } else if (!filtered) medNote = t('выберите качество');
        else if (sel.ptn !== 'all') {
          const g = d.groups.find((x) => x[0] === sel.qlt && x[1] === sel.ptn && modOk(x[4]) && (!isMod || x[4] === sel.mod));
          if (g) {
            medVal = g[2];
            medNote = g[3] + t(' продаж');
          } else medNote = t('нет продаж такой заточки');
        } else {
          const pts = d.history.filter((p) => p[2] === sel.qlt && modOk(p[4]));
          if (pts.length) {
            medVal = medianOf(pts.map((p) => p[1]));
            medNote = t('любая заточка, выберите точную');
          } else medNote = t('нет продаж');
        }

        const nodes = [
          backButton(),
          h(
            'div',
            { class: 'item-head' },
            thumb(d.item.icon, d.item.name, 'lg'),
            h('h2', {}, d.item.name),
            h(
              'div',
              { style: { marginLeft: 'auto', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' } },
              h('button', { class: 'btn ghost small', type: 'button', onclick: toggleHide, title: t('Скрытый предмет не показывается в новых и выгодных лотах, но находится поиском') }, icon(state.hidden.has(id) ? 'eye' : 'eyeoff'), state.hidden.has(id) ? t('Вернуть в ленту') : t('Скрыть из ленты')),
              regionSeg(region, (v) => openItem(id, v), { all: false })
            )
          )
        ];

        if (isMod) {
          const mchip = (value, label) =>
            h(
              'button',
              {
                class: 'chip',
                type: 'button',
                'aria-pressed': String(sel.mod === value),
                onclick: () => {
                  sel.mod = value;
                  sel.qlt = 'all';
                  sel.ptn = 'all';
                  rerender();
                }
              },
              label
            );
          nodes.push(h('div', { class: 'filters', role: 'group', 'aria-label': t('Модуль') }, h('span', { class: 'filter-label' }, t('Модуль')), mchip('all', t('Все')), modsPresent.map((m) => mchip(m, '«' + m + '»'))));
        }

        if (qltsPresent.length) {
          const chip = (value, label, color) =>
            h(
              'button',
              {
                class: 'chip',
                type: 'button',
                'aria-pressed': String(sel.qlt === value),
                onclick: () => {
                  sel.qlt = value;
                  sel.ptn = 'all';
                  rerender();
                }
              },
              color ? h('i', { class: 'dot', style: { color } }) : null,
              label
            );
          const bar = h('div', { class: 'filters', role: 'group', 'aria-label': t('Качество') }, chip('all', t('Любое')), qltsPresent.map((q) => chip(q, QLT[q] ? t(QLT[q][0]) : t('Качество ') + q, QLT[q] && QLT[q][1])));
          if (filtered) {
            const pick = h(
              'select',
              {
                class: 'select',
                'aria-label': t('Заточка'),
                onchange: (e) => {
                  sel.ptn = e.target.value === 'all' ? 'all' : Number(e.target.value);
                  rerender();
                }
              },
              h('option', { value: 'all' }, t('Любая заточка')),
              ptnsPresent.map((p) => h('option', { value: String(p) }, '+' + p))
            );
            pick.value = String(sel.ptn);
            bar.append(pick);
          }
          nodes.push(bar);
        }

        nodes.push(
          h(
            'div',
            { class: 'stats' },
            h('div', { class: 'card stat' }, h('span', { class: 'k' }, t('Медиана продаж')), h('span', { class: 'v num' }, medVal ? rub(medVal) : '—'), medNote ? h('span', { class: 's' }, medNote) : null),
            h('div', { class: 'card stat' }, h('span', { class: 'k' }, t('Дешевле всего сейчас')), h('span', { class: 'v num' }, minNow ? rub(minNow) : '—'), filtered ? h('span', { class: 's' }, t('с этим качеством') + (sel.ptn !== 'all' ? t(' и заточкой') : '')) : null),
            h('div', { class: 'card stat' }, h('span', { class: 'k' }, t('Лотов на аукционе')), h('span', { class: 'v num' }, formatMoney(d.total)), filtered ? h('span', { class: 's' }, lots.length + t(' по фильтру')) : null)
          )
        );

        // График: для предметов с качеством только по выбранной группе, иначе цены разных качеств перемешаются.
        const chartPts = d.history.filter((p) => (isMod ? sel.mod !== 'all' && modOk(p[4]) && (!d.hasQuality || (filtered && match(p[2], p[3], p[4]))) : d.hasQuality ? filtered && match(p[2], p[3], p[4]) : true)).map((p) => [p[0], p[1]]);
        if (chartPts.length > 2) nodes.push(sparkline(chartPts, { samples: chartPts.length }));

        nodes.push(
          h(
            'section',
            { class: 'section' },
            h('h2', { class: 'section-title' }, isMod ? t('Лоты по модулям: название, затем качество') : t('Лоты, сначала дешёвые')),
            lots.length
              ? h('div', { class: 'card lots' }, lots.slice(0, 60).map((l) => lotRow(l, { showName: false })))
              : h('div', { class: 'card empty' }, h('strong', {}, filtered ? t('Нет лотов с такими параметрами') : t('Сейчас лотов нет')), filtered ? t('Среди самых дешёвых лотов нет такого качества и заточки. Попробуйте другое.') : t('Предмет никто не продаёт в этом регионе.'))
          )
        );
        return nodes;
      }

      holder.append(backButton(), h('div', { class: 'card empty' }, t('Загружаю…')));
      load(true);
      const pollTimer = setInterval(() => load(false), 20000);
      onLeave(() => clearInterval(pollTimer));
    }

    showHome();
  }

  function sparkline(points, stats) {
    const W = 320;
    const H = 100;
    const vals = points.map((p) => p[1]);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = max - min || 1;
    const x = (i) => (i / (points.length - 1)) * W;
    const y = (v) => H - 6 - ((v - min) / span) * (H - 16);
    const line = points.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join(' ');
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', t('График цен последних продаж'));
    svg.innerHTML =
      '<defs><linearGradient id="sl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" data-c="--acid-1"/><stop offset="1" data-c="--acid-2"/></linearGradient>' +
      '<linearGradient id="sf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" data-c="--acid-1" stop-opacity=".22"/><stop offset="1" data-c="--acid-1" stop-opacity="0"/></linearGradient></defs>' +
      `<path d="${line} L${W} ${H} L0 ${H} Z" fill="url(#sf)"/>` +
      `<path d="${line}" fill="none" stroke="url(#sl)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
    svg.querySelectorAll('stop[data-c]').forEach((el) => el.style.setProperty('stop-color', 'var(' + el.getAttribute('data-c') + ')'));
    const first = points[0][0];
    const last = points[points.length - 1][0];
    const days = Math.max(1, Math.round((last - first) / 86400000));
    return h('div', { class: 'card chart' }, h('div', { class: 'chart-foot' }, h('span', {}, t('Цена за штуку в проданных лотах')), h('span', { class: 'num' }, formatShort(min) + ' – ' + formatShort(max) + ' ₽')), svg, h('div', { class: 'chart-foot' }, h('span', {}, t('за ') + days + t(' дн.')), h('span', {}, stats ? stats.samples + t(' продаж в выборке') : '')));
  }

  /* ===================== вкладка 2: бухгалтер ===================== */

  /** Калькулятор для «Бухгалтера»: выражение, клавиатура, деление поровну на N человек. onUse(число) подставляет сумму в форму. */
  function buildCalculator(onUse) {
    const expr = h('input', { class: 'input num', id: 'calc-expr', inputmode: 'text', autocomplete: 'off', placeholder: '1.5кк − 250к + 3 000', 'aria-label': t('Выражение') });
    const people = h('input', { class: 'input num', id: 'calc-people', type: 'number', inputmode: 'numeric', min: '1', max: '1000', value: '2' });
    const total = h('div', { class: 'calc-total num', 'aria-live': 'polite' }, '—');
    const split = h('div', { class: 'calc-split hidden' });
    let result = null;

    function drawSplit() {
      split.replaceChildren();
      if (result === null) return split.classList.add('hidden');
      split.classList.remove('hidden');
      const n = Math.floor(Number(people.value));
      if (!(n >= 1 && n <= 1000)) return split.append(h('div', { class: 'hint err' }, t('Количество человек: от 1 до 1000')));
      const sign = result < 0 ? -1 : 1;
      const each = Math.floor(Math.abs(result) / n);
      const rest = Math.abs(result) - each * n;
      split.append(
        h('div', { class: 'sub' }, t('Поровну, человек: ') + n),
        h('div', { class: 'calc-each num' }, rub(sign * each), ' ', h('small', { class: 'sub' }, t('каждому'))),
        rest ? h('div', { class: 'sub num' }, t('Остаток: ') + rub(rest) + t(' (не делится нацело)')) : null,
        h('div', { class: 'calc-actions' },
          Math.abs(result) > 0 ? h('button', { class: 'btn ghost small', type: 'button', onclick: () => onUse(Math.abs(result)) }, t('Общую сумму в поле')) : null,
          each > 0 && n > 1 ? h('button', { class: 'btn ghost small', type: 'button', onclick: () => onUse(each) }, t('Долю в поле')) : null)
      );
    }
    function update() {
      let v = null;
      let bad = false;
      try { v = calcExpr(expr.value); } catch (_) { bad = true; }
      if (!bad && v !== null && (!Number.isFinite(v) || Math.abs(v) > 1e15)) bad = true;
      result = bad || v === null ? null : Math.round(v);
      total.classList.toggle('err', bad);
      total.textContent = bad ? t('Не понял выражение') : result === null ? '—' : rub(result);
      drawSplit();
    }
    function press(k) {
      if (k === 'C') expr.value = '';
      else if (k === '⌫') expr.value = expr.value.slice(0, -1);
      else if (k === '=') { if (result !== null) expr.value = String(result); }
      else expr.value += k;
      update();
      expr.focus();
    }
    const KEYS = [['C', 'op'], ['(', 'op'], [')', 'op'], ['⌫', 'op'], ['7'], ['8'], ['9'], ['÷', 'op'], ['4'], ['5'], ['6'], ['×', 'op'], ['1'], ['2'], ['3'], ['−', 'op'], ['0'], ['к'], ['кк'], ['+', 'op'], ['.'], ['000'], ['=', 'eq']];
    const keys = h('div', { class: 'calc-keys' }, KEYS.map(([k, cls]) => h('button', { class: 'calc-key' + (cls ? ' ' + cls : ''), type: 'button', onclick: () => press(k) }, k)));

    expr.addEventListener('input', update);
    people.addEventListener('input', drawSplit);
    expr.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); press('='); } });

    return h('section', { class: 'card calc hidden', 'aria-label': t('Калькулятор') },
      h('div', { class: 'calc-top' },
        h('div', { class: 'field' }, h('label', { for: 'calc-expr' }, t('Выражение')), expr),
        h('div', { class: 'field' }, h('label', { for: 'calc-people' }, t('Человек')), people)),
      h('div', { class: 'calc-body' }, keys, h('div', { style: { display: 'grid', gap: '12px', alignContent: 'start' } }, h('div', {}, h('div', { class: 'sub' }, t('Результат')), total), split)),
      h('div', { class: 'hint' }, t('Поддерживаются + − × ÷, скобки и суффиксы к, кк, ккк')));
  }

  function viewLedger(root) {
    let data = null;
    let type = 'income';
    let editingStart = false;
    let summary = null;
    let shown = 60;
    let dayTimer = null;
    let drawer = null;

    const page = h('div', { class: 'page' });
    root.append(page);

    const amount = h('input', { class: 'input num', id: 'amount', inputmode: 'text', autocomplete: 'off', placeholder: t('10к, 1.5кк, 10000…'), 'aria-describedby': 'amount-hint' });
    const note = h('input', { class: 'input', id: 'note', autocomplete: 'off', maxlength: 120, placeholder: t('За что? (необязательно)') });
    const hint = h('div', { class: 'hint', id: 'amount-hint', 'aria-live': 'polite' }, t('Можно писать 10к, 10 000, 1,5кк, 2 млн'));
    const submit = h('button', { class: 'btn', type: 'submit' }, icon('plus'), t('Добавить доход'));
    const formErr = h('div', { class: 'toast-err hidden', role: 'alert' });

    const seg = h('div', { class: 'seg expense', role: 'group', 'aria-label': t('Тип операции') });
    const bInc = h('button', { type: 'button', class: 'is-income', 'aria-pressed': 'true', onclick: () => setType('income') }, t('Доход'));
    const bExp = h('button', { type: 'button', class: 'is-expense', 'aria-pressed': 'false', onclick: () => setType('expense') }, t('Расход'));
    seg.append(bInc, bExp);
    function setType(next) {
      type = next;
      bInc.setAttribute('aria-pressed', String(next === 'income'));
      bExp.setAttribute('aria-pressed', String(next === 'expense'));
      submit.replaceChildren(icon('plus'), next === 'income' ? t('Добавить доход') : t('Добавить расход'));
    }

    amount.addEventListener('input', () => {
      const v = amount.value.trim();
      formErr.classList.add('hidden');
      if (!v) {
        hint.className = 'hint';
        hint.textContent = t('Можно писать 10к, 10 000, 1,5кк, 2 млн');
        return;
      }
      const r = parseMoney(v);
      if (r.ok) {
        hint.className = 'hint ok num';
        hint.textContent = '= ' + rub(r.value);
      } else {
        hint.className = 'hint err';
        hint.textContent = t(r.error);
      }
    });

    const form = h(
      'form',
      {
        class: 'card entry-form',
        onsubmit: async (e) => {
          e.preventDefault();
          const r = parseMoney(amount.value);
          if (!r.ok || r.value === 0) {
            hint.className = 'hint err';
            hint.textContent = r.ok ? t('Сумма должна быть больше нуля') : t(r.error);
            amount.focus();
            return;
          }
          submit.disabled = true;
          try {
            await api('/ledger/entries', { method: 'POST', body: { type, amount: amount.value, note: note.value } });
            amount.value = '';
            note.value = '';
            hint.className = 'hint';
            hint.textContent = type === 'income' ? t('Доход добавлен') : t('Расход добавлен');
            summary = null;
            await load();
            amount.focus();
          } catch (ex) {
            formErr.textContent = ex.message;
            formErr.classList.remove('hidden');
          } finally {
            submit.disabled = false;
          }
        }
      },
      h('div', { class: 'entry-grid' }, h('div', { class: 'field' }, h('label', { for: 'amount' }, t('Сумма')), amount), h('div', { class: 'field' }, h('label', { for: 'note' }, t('Комментарий')), note)),
      hint,
      formErr,
      h('div', { class: 'entry-actions' }, seg, h('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } }, h('button', { class: 'btn ghost', type: 'button', onclick: showSummary }, icon('bolt'), t('Итог дня')), submit))
    );

    const balanceBox = h('div', { class: 'card balance-card' });
    const summaryBox = h('div');
    const historyBox = h('div', { class: 'section' });
    const archiveBtn = h('button', { class: 'btn ghost small', type: 'button', onclick: () => openArchive() }, icon('clock'), t('Архив'));
    const calcBox = buildCalculator((v) => {
      amount.value = String(v);
      amount.dispatchEvent(new Event('input'));
      amount.focus();
    });
    const calcBtn = h('button', { class: 'btn ghost small', type: 'button', onclick: () => {
      calcBox.classList.toggle('hidden');
      if (!calcBox.classList.contains('hidden')) calcBox.querySelector('#calc-expr').focus();
    } }, icon('calc'), t('Калькулятор'));
    const chartBox = h('section', { class: 'section' });
    page.append(h('div', { class: 'page-head' }, h('h1', { class: 'page-title' }, t('Бухгалтер')), h('div', { style: { display: 'flex', gap: '8px' } }, calcBtn, archiveBtn)), balanceBox, form, calcBox, chartBox, summaryBox, historyBox);

    async function load() {
      try {
        data = await api('/ledger?limit=500');
        draw();
        drawChart();
        // В 00:00 по UTC+3 день закрывается: список очищается, операции уходят в архив.
        clearTimeout(dayTimer);
        dayTimer = setTimeout(() => {
          summary = null;
          load();
          loadChart();
          if (drawer) showDays();
        }, Math.max(1000, data.day.to - Date.now() + 1500));
      } catch (ex) {
        balanceBox.replaceChildren(h('div', { class: 'toast-err' }, ex.message));
      }
    }

    function drawBalance() {
      const neg = data.balance < 0;
      const startBlock = editingStart
        ? (() => {
            const inp = h('input', { class: 'input num', value: String(data.start), 'aria-label': t('Стартовый баланс'), autocomplete: 'off' });
            const err = h('span', { class: 'hint err' });
            const save = async () => {
              const r = parseMoney(inp.value);
              if (!r.ok) {
                err.textContent = t(r.error);
                return;
              }
              try {
                await api('/ledger/start', { method: 'PUT', body: { value: inp.value } });
                editingStart = false;
                summary = null;
                await load();
              } catch (ex) {
                err.textContent = ex.message;
              }
            };
            inp.addEventListener('keydown', (e) => {
              if (e.key === 'Enter') save();
              if (e.key === 'Escape') {
                editingStart = false;
                draw();
              }
            });
            setTimeout(() => {
              inp.focus();
              inp.select();
            }, 0);
            return h('div', { class: 'mini' }, h('span', { class: 'k' }, t('Стартовый баланс')), h('div', { class: 'start-edit' }, inp, h('button', { class: 'btn small', type: 'button', onclick: save }, t('Сохранить')), h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('Отмена'), onclick: () => ((editingStart = false), draw()) }, icon('close'))), err);
          })()
        : h('div', { class: 'mini' }, h('span', { class: 'k' }, t('Стартовый баланс')), h('div', { class: 'start-edit' }, h('span', { class: 'v num' }, rub(data.start)), h('button', { class: 'btn ghost small', type: 'button', onclick: () => ((editingStart = true), draw()) }, data.entries.length || data.start ? t('Изменить') : t('Указать'))));

      balanceBox.replaceChildren(
        h('div', {}, h('div', { class: 'balance-label' }, t('Баланс сейчас')), h('div', { class: 'balance num' + (neg ? ' neg' : ''), 'aria-live': 'polite' }, formatMoney(data.balance), h('small', {}, '₽'))),
        h('div', { class: 'balance-row' }, startBlock, h('div', { class: 'mini' }, h('span', { class: 'k' }, t('Доходы сегодня')), h('span', { class: 'v pos num' }, '+' + formatMoney(data.day.income))), h('div', { class: 'mini' }, h('span', { class: 'k' }, t('Расходы сегодня')), h('span', { class: 'v neg num' }, '−' + formatMoney(data.day.expense))))
      );
    }

    function drawHistory() {
      historyBox.replaceChildren();
      const closeAt = clock(data.day.to);
      historyBox.append(h('div', { class: 'section-head' }, h('h2', { class: 'section-title' }, t('Операции за сегодня')), h('span', { class: 'sub' }, t('День закрывается в 00:00 по UTC+3 (у вас в ') + closeAt + t('), после этого операции уходят в архив'))));
      if (!data.entries.length) {
        historyBox.append(h('div', { class: 'card empty' }, h('strong', {}, t('Сегодня операций нет')), t('Введите сумму выше и нажмите «Добавить доход» или «Добавить расход». Прошлые дни лежат в архиве.')));
        return;
      }
      const card = h('div', { class: 'card' });
      card.append(h('div', { class: 'day-label' }, t('Сегодня, ') + fmtDay(data.day.from)));
      for (const e of data.entries.slice(0, shown)) {
        const inc = e.type === 'income';
        card.append(
          h(
            'div',
            { class: 'entry' },
            h('div', { class: 'sign' + (inc ? '' : ' out') }, inc ? '+' : '−'),
            h('div', { class: 'entry-note' }, e.note || (inc ? t('Доход') : t('Расход'))),
            h('div', { class: 'entry-time num' }, clock(e.ts)),
            h('div', { class: 'entry-sum num ' + (inc ? 'pos' : 'neg') }, (inc ? '+' : '−') + formatMoney(e.amount)),
            deleteButton(async () => {
              try {
                await api('/ledger/entries/' + e.id, { method: 'DELETE' });
                summary = null;
                await load();
              } catch (_) {}
            })
          )
        );
      }
      historyBox.append(card);
      if (data.entries.length > shown) {
        historyBox.append(
          h(
            'button',
            {
              class: 'btn ghost small',
              type: 'button',
              style: { justifySelf: 'center' },
              onclick: () => {
                shown += 60;
                drawHistory();
              }
            },
            t('Показать ещё')
          )
        );
      }
    }

    function drawSummary() {
      summaryBox.replaceChildren();
      if (!summary) return;
      const s = summary;
      const verdictText = s.verdict === 'plus' ? t('День в плюсе') : s.verdict === 'minus' ? t('День в минусе') : t('День в нуле');
      const parts = [];
      if (!s.incomeCount && !s.expenseCount) {
        parts.push(h('span', {}, t('Сегодня операций ещё не было.')));
      } else {
        parts.push(h('span', {}, t('Заработано '), h('b', { class: 'num' }, rub(s.earned)), s.incomeCount ? ` (${s.incomeCount} ${plural(s.incomeCount, t('операция'), t('операции'), t('операций'))})` : '', t(', потрачено '), h('b', { class: 'num' }, rub(s.spent)), s.expenseCount ? ` (${s.expenseCount} ${plural(s.expenseCount, t('операция'), t('операции'), t('операций'))})` : '', '. '));
        if (s.topIncome) parts.push(h('span', {}, t('Крупнейший доход: '), h('b', { class: 'num' }, rub(s.topIncome.amount)), s.topIncome.note ? ' (' + s.topIncome.note + ')' : '', '. '));
        if (s.topExpense) parts.push(h('span', {}, t('Крупнейший расход: '), h('b', { class: 'num' }, rub(s.topExpense.amount)), s.topExpense.note ? ' (' + s.topExpense.note + ')' : '', '.'));
      }
      summaryBox.append(
        h(
          'section',
          { class: 'summary' + (s.verdict === 'minus' ? ' minus' : ''), 'aria-label': t('Итог дня') },
          h('div', { class: 'summary-head' }, h('div', {}, h('div', { class: 'sub' }, t('Итог за сегодня, ') + fmtDay(s.from)), h('div', { class: 'summary-verdict num' }, verdictText + ': ' + formatSigned(s.net) + ' ₽')), h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('Закрыть итог'), onclick: () => ((summary = null), drawSummary()) }, icon('close'))),
          h(
            'div',
            { class: 'summary-grid' },
            h('div', { class: 'mini' }, h('span', { class: 'k' }, t('Заработано')), h('span', { class: 'v pos num' }, '+' + formatMoney(s.earned))),
            h('div', { class: 'mini' }, h('span', { class: 'k' }, t('Убытки')), h('span', { class: 'v neg num' }, '−' + formatMoney(s.spent))),
            h('div', { class: 'mini' }, h('span', { class: 'k' }, t('Баланс утром')), h('span', { class: 'v num' }, rub(s.balanceStart))),
            h('div', { class: 'mini' }, h('span', { class: 'k' }, t('Баланс сейчас')), h('span', { class: 'v num ' + (s.balanceEnd >= 0 ? 'pos' : 'neg') }, rub(s.balanceEnd)))
          ),
          h('p', { class: 'summary-text' }, parts)
        )
      );
      summaryBox.firstChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    async function showSummary() {
      try {
        summary = await api('/ledger/summary'); // границы дня задаёт сервер: 00:00 по UTC+3
        drawSummary();
      } catch (ex) {
        formErr.textContent = ex.message;
        formErr.classList.remove('hidden');
      }
    }

    /* --- график баланса по архиву --- */
    let archiveDays = null; // от старых к новым
    let chartRange = 30;
    const DAY = 86400000;

    async function loadChart() {
      try {
        archiveDays = (await api('/ledger/archive')).days.slice().reverse(); // сервер отдаёт новые сверху
      } catch (_) {
        archiveDays = [];
      }
      drawChart();
    }

    function drawChart() {
      if (!data || archiveDays === null) return;
      chartBox.replaceChildren(
        h('div', { class: 'section-head' },
          h('h2', { class: 'section-title' }, t('История баланса')),
          h('div', { class: 'seg', role: 'group', 'aria-label': t('Период') },
            [[7, t('7 дн.')], [30, t('30 дн.')], [90, t('90 дн.')], [0, t('Всё')]].map(([d, label]) =>
              h('button', { type: 'button', 'aria-pressed': String(chartRange === d), onclick: () => { chartRange = d; drawChart(); } }, label))))
      );
      if (!archiveDays.length) {
        chartBox.append(h('div', { class: 'card empty' }, h('strong', {}, t('Графика пока нет')), t('Он построится по архиву после первого закрытого дня (00:00 по UTC+3).')));
        return;
      }
      const all = [[archiveDays[0].day, data.start]];
      for (const d of archiveDays) all.push([d.day + DAY, d.balanceEnd]);
      all.push([Date.now(), data.balance]);

      const from = chartRange ? Date.now() - chartRange * DAY : 0;
      let pts = all.filter((p) => p[0] >= from);
      const prev = all.filter((p) => p[0] < from).pop();
      if (chartRange && prev) pts.unshift([from, prev[1]]);
      if (pts.length < 2) pts = all;

      const W = 640, H = 200, PL = 10, PR = 10, PT = 14, PB = 14;
      const vals = pts.map((p) => p[1]);
      let min = Math.min(...vals);
      let max = Math.max(...vals);
      const lo = min, hi = max;
      if (min === max) { min -= 1; max += 1; }
      const t0 = pts[0][0], t1 = pts[pts.length - 1][0];
      const x = (ts) => PL + ((ts - t0) / (t1 - t0 || 1)) * (W - PL - PR);
      const y = (v) => PT + (1 - (v - min) / (max - min)) * (H - PT - PB);
      const line = pts.map((p, i) => (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join(' ');
      const zero = min < 0 && max > 0 ? `<line x1="${PL}" x2="${W - PR}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}" style="stroke:var(--line-strong)" stroke-dasharray="4 4"/>` : '';
      const dots = pts.length <= 45 ? pts.map((p) => `<circle cx="${x(p[0]).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="3.5" style="fill:var(--acid-1)"><title>${fmtDay(p[0])}: ${rub(p[1])}</title></circle>`).join('') : '';

      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', t('График баланса'));
      svg.innerHTML =
        '<defs><linearGradient id="bl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--acid-1)"/><stop offset="1" style="stop-color:var(--acid-2)"/></linearGradient>' +
        '<linearGradient id="bf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--acid-1)" stop-opacity=".2"/><stop offset="1" style="stop-color:var(--acid-1)" stop-opacity="0"/></linearGradient></defs>' +
        zero +
        `<path d="${line} L${x(t1).toFixed(1)} ${H} L${x(t0).toFixed(1)} ${H} Z" fill="url(#bf)"/>` +
        `<path d="${line}" fill="none" stroke="url(#bl)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>` +
        dots;

      const delta = vals[vals.length - 1] - vals[0];
      const mini = (k, v, cls) => h('div', { class: 'mini' }, h('span', { class: 'k' }, k), h('span', { class: 'v num ' + (cls || '') }, v));
      chartBox.append(
        h('div', { class: 'card bal-chart' },
          h('div', { class: 'bal-stats' }, mini(t('За период'), formatSigned(delta) + ' ₽', delta > 0 ? 'pos' : delta < 0 ? 'neg' : ''), mini(t('Минимум'), rub(lo)), mini(t('Максимум'), rub(hi))),
          svg,
          h('div', { class: 'chart-foot' }, h('span', {}, fmtDay(t0)), h('span', {}, fmtDay(t1))))
      );
    }


    function draw() {
      drawBalance();
      drawHistory();
      if (summary) showSummary();
    }

    /* --- архив: панель слева, как история в браузере --- */
    function entryRow(e) {
      const inc = e.type === 'income';
      return h('div', { class: 'entry' }, h('div', { class: 'sign' + (inc ? '' : ' out') }, inc ? '+' : '−'), h('div', { class: 'entry-note' }, e.note || (inc ? t('Доход') : t('Расход'))), h('div', { class: 'entry-time num' }, clock(e.ts)), h('div', { class: 'entry-sum num ' + (inc ? 'pos' : 'neg') }, (inc ? '+' : '−') + formatMoney(e.amount)));
    }

    function closeArchive() {
      if (!drawer) return;
      document.removeEventListener('keydown', drawer.onKey);
      drawer.root.classList.remove('open');
      const gone = drawer.root;
      drawer = null;
      setTimeout(() => gone.remove(), 260);
      archiveBtn.focus();
    }

    async function showDays() {
      if (!drawer) return;
      const { body, title } = drawer;
      title.textContent = t('Архив');
      body.replaceChildren(h('div', { class: 'sub' }, t('Загружаю…')));
      try {
        const r = await api('/ledger/archive');
        if (!drawer) return;
        body.replaceChildren(h('p', { class: 'sub drawer-note' }, t('Дни закрываются в 00:00 по UTC+3. Операции в архиве можно только смотреть.')));
        if (!r.days.length) {
          body.append(h('div', { class: 'card empty' }, h('strong', {}, t('Архив пока пуст')), t('Сегодняшние операции попадут сюда после 00:00 по UTC+3.')));
          return;
        }
        for (const d of r.days) {
          body.append(
            h(
              'button',
              { class: 'day-row', type: 'button', onclick: () => showDay(d) },
              h('div', {}, h('div', { class: 'day-date' }, fmtDay(d.day)), h('div', { class: 'sub' }, d.count + ' ' + plural(d.count, t('операция'), t('операции'), t('операций')))),
              h('div', { class: 'day-net num ' + (d.net > 0 ? 'pos' : d.net < 0 ? 'neg' : '') }, formatSigned(d.net) + ' ₽'),
              icon('chev')
            )
          );
        }
      } catch (ex) {
        body.replaceChildren(h('div', { class: 'toast-err' }, ex.message));
      }
    }

    async function showDay(d) {
      if (!drawer) return;
      const { body, title } = drawer;
      title.textContent = fmtDay(d.day);
      const back = h('button', { class: 'btn ghost small', type: 'button', style: { justifySelf: 'start' }, onclick: showDays }, icon('back'), t('Все дни'));
      body.replaceChildren(back, h('div', { class: 'sub' }, t('Загружаю…')));
      try {
        const r = await api('/ledger/archive/' + d.day);
        if (!drawer) return;
        const grid = h(
          'div',
          { class: 'summary-grid drawer-grid' },
          h('div', { class: 'mini' }, h('span', { class: 'k' }, t('Заработано')), h('span', { class: 'v pos num' }, '+' + formatMoney(r.earned))),
          h('div', { class: 'mini' }, h('span', { class: 'k' }, t('Убытки')), h('span', { class: 'v neg num' }, '−' + formatMoney(r.spent))),
          h('div', { class: 'mini' }, h('span', { class: 'k' }, t('Итог дня')), h('span', { class: 'v num ' + (r.net >= 0 ? 'pos' : 'neg') }, formatSigned(r.net) + ' ₽')),
          h('div', { class: 'mini' }, h('span', { class: 'k' }, t('Баланс на конец дня')), h('span', { class: 'v num ' + (d.balanceEnd >= 0 ? 'pos' : 'neg') }, rub(d.balanceEnd)))
        );
        const list = h('div', { class: 'card' });
        for (const e of r.entries) list.append(entryRow(e));
        if (!r.entries.length) list.append(h('div', { class: 'empty' }, t('В этот день операций не было.')));
        body.replaceChildren(back, grid, list);
      } catch (ex) {
        body.replaceChildren(back, h('div', { class: 'toast-err' }, ex.message));
      }
    }

    function openArchive() {
      if (drawer) return;
      const body = h('div', { class: 'drawer-body' });
      const title = h('h2', { class: 'drawer-title' }, t('Архив'));
      const panel = h('aside', { class: 'drawer', role: 'dialog', 'aria-label': t('Архив операций') }, h('div', { class: 'drawer-head' }, title, h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('Закрыть архив'), onclick: closeArchive }, icon('close'))), body);
      const root = h('div', { class: 'drawer-root' }, h('div', { class: 'scrim', onclick: closeArchive }), panel);
      const onKey = (e) => {
        if (e.key === 'Escape') closeArchive();
      };
      document.addEventListener('keydown', onKey);
      document.body.append(root);
      requestAnimationFrame(() => root.classList.add('open'));
      drawer = { root, body, title, onKey };
      showDays();
    }

    const onVisible = () => {
      if (!document.hidden && data && Date.now() >= data.day.to) {
        summary = null;
        load();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    onLeave(() => {
      clearTimeout(dayTimer);
      document.removeEventListener('visibilitychange', onVisible);
      if (drawer) {
        document.removeEventListener('keydown', drawer.onKey);
        drawer.root.remove();
        drawer = null;
      }
    });

    balanceBox.append(h('div', { class: 'sub' }, t('Загружаю…')));
    load();
    loadChart();
  }

  /* ===================== аккаунт ===================== */

  function viewAccount(root) {
    const page = h('div', { class: 'page' });
    root.append(page);
    page.append(h('div', { class: 'page-head' }, h('h1', { class: 'page-title' }, t('Аккаунт'))));
    const card = h('div', { class: 'card account-card' }, h('div', { class: 'sub' }, t('Загружаю…')));
    const hiddenBox = h('section', { class: 'section' });
    const securityBox = h('section', { class: 'section' });
    page.append(card, securityBox, hiddenBox);

    function leaveSession() {
      state.user = null;
      runCleanups();
      location.hash = '';
      renderAuth();
    }

    /** Безопасность: смена пароля, выход на всех устройствах, удаление аккаунта. */
    function drawSecurity() {
      const fld = (id, label, input) => h('div', { class: 'field' }, h('label', { for: id }, t(label)), input);
      const pw = (id, ac) => h('input', { class: 'input', id, type: 'password', autocomplete: ac, maxlength: 128 });
      const cur = pw('pw-cur', 'current-password');
      const nw = pw('pw-new', 'new-password');
      const nw2 = pw('pw-new2', 'new-password');
      const msg = h('div', { class: 'hint', 'aria-live': 'polite' });
      const say = (cls, text) => {
        msg.className = 'hint' + (cls ? ' ' + cls : '');
        msg.textContent = text;
      };
      const save = h('button', { class: 'btn', type: 'submit' }, t('Сменить пароль'));
      const form = h(
        'form',
        {
          class: 'sec-form',
          onsubmit: async (e) => {
            e.preventDefault();
            say('', '');
            if (nw.value.length < 10) return say('err', t('Пароль должен быть не короче 10 символов'));
            if (nw.value !== nw2.value) return say('err', t('Пароли не совпадают'));
            save.disabled = true;
            try {
              await api('/account/password', { method: 'POST', body: { current: cur.value, next: nw.value } });
              cur.value = nw.value = nw2.value = '';
              say('ok', t('Пароль изменён. Остальные сессии закрыты.'));
            } catch (ex) {
              say('err', ex.message);
            } finally {
              save.disabled = false;
            }
          }
        },
        h('div', { class: 'acc-sub-title' }, t('Смена пароля')),
        fld('pw-cur', 'Текущий пароль', cur),
        fld('pw-new', 'Новый пароль', nw),
        fld('pw-new2', 'Повторите новый пароль', nw2),
        msg,
        save
      );

      const out = h(
        'button',
        {
          class: 'btn ghost small',
          type: 'button',
          onclick: async () => {
            try {
              await api('/account/logout-all', { method: 'POST', body: {} });
              leaveSession();
            } catch (_) {}
          }
        },
        icon('logout'),
        t('Выйти на всех устройствах')
      );

      const delPw = h('input', { class: 'input', id: 'del-pw', type: 'password', autocomplete: 'current-password', maxlength: 128, placeholder: t('Пароль для подтверждения'), 'aria-label': t('Пароль для подтверждения') });
      const delMsg = h('div', { class: 'hint err', 'aria-live': 'polite' });
      let armed = null;
      const delBtn = h(
        'button',
        {
          class: 'btn danger small',
          type: 'button',
          onclick: async () => {
            delMsg.textContent = '';
            if (!delPw.value) return void (delMsg.textContent = t('Введите пароль'));
            if (!armed) {
              delBtn.textContent = t('Точно удалить аккаунт?');
              armed = setTimeout(() => {
                armed = null;
                delBtn.textContent = t('Удалить аккаунт');
              }, 4000);
              return;
            }
            clearTimeout(armed);
            armed = null;
            try {
              await api('/account', { method: 'DELETE', body: { password: delPw.value } });
              leaveSession();
            } catch (ex) {
              delMsg.textContent = ex.message;
              delBtn.textContent = t('Удалить аккаунт');
            }
          }
        },
        t('Удалить аккаунт')
      );

      securityBox.replaceChildren(
        h('div', { class: 'section-head' }, h('h2', { class: 'section-title' }, t('Безопасность'))),
        h(
          'div',
          { class: 'card account-card' },
          form,
          h('div', { class: 'acc-sub' }, h('div', {}, h('div', { class: 'acc-sub-title' }, t('Сессии')), h('div', { class: 'sub' }, t('Закроет вход на всех устройствах, включая это'))), out),
          h('div', { class: 'sec-form', style: { paddingTop: '18px', borderTop: '1px solid var(--line)' } }, h('div', { class: 'acc-sub-title' }, t('Удалить аккаунт')), h('div', { class: 'sub' }, t('Удаление необратимо: аккаунт, записи бухгалтера и заметки будут стёрты.')), delPw, delMsg, h('div', {}, delBtn))
        )
      );
    }
    drawSecurity();

    function row(k, v) {
      return h('div', { class: 'acc-row' }, h('span', { class: 'k' }, k), h('span', { class: 'v' }, v));
    }

    (async () => {
      try {
        const a = await api('/account');
        card.replaceChildren(
          h('div', { class: 'acc-head' }, h('div', { class: 'avatar', 'aria-hidden': 'true' }, String(a.nick).charAt(0).toUpperCase()), h('div', {}, h('div', { class: 'acc-nick' }, a.nick), h('div', { class: 'sub' }, t('Ваш аккаунт')))),
          h('div', { class: 'acc-rows' }, row(t('Ник'), a.nick), row(t('Последний вход'), a.lastLogin ? fmtDateTime(a.lastLogin) : '—'), row(t('Регистрация'), a.createdAt ? fmtDateTime(a.createdAt) : '—')),
          h('div', { class: 'acc-sub' }, h('div', {}, h('div', { class: 'acc-sub-title' }, t('Платная подписка')), h('div', { class: 'sub' }, t('Дополнительные возможности появятся позже'))), h('button', { class: 'btn', type: 'button', disabled: true, title: t('Пока недоступно') }, icon('lock'), t('Оформить подписку')))
        );
      } catch (ex) {
        card.replaceChildren(h('div', { class: 'toast-err' }, ex.message));
      }
    })();

    async function drawHidden() {
      const items = await loadHidden();
      hiddenBox.replaceChildren(h('div', { class: 'section-head' }, h('h2', { class: 'section-title' }, t('Скрытые предметы')), h('span', { class: 'sub' }, t('Не показываются в новых и выгодных лотах, но находятся поиском'))));
      if (!items.length) {
        hiddenBox.append(h('div', { class: 'card empty' }, h('strong', {}, t('Список пуст')), t('Откройте предмет через поиск и нажмите «Скрыть из ленты», если он вам не нужен.')));
        return;
      }
      const list = h('div', { class: 'card lots' });
      for (const it of items) {
        list.append(
          h(
            'div',
            { class: 'lot hidden-item' },
            thumb(it.icon, it.name),
            h('div', { class: 'lot-main' }, h('div', { class: 'lot-name' }, h('span', { class: 'nm' }, it.name))),
            h(
              'button',
              {
                class: 'btn ghost small',
                type: 'button',
                onclick: async () => {
                  try {
                    await api('/hidden/' + encodeURIComponent(it.id), { method: 'DELETE' });
                    state.hidden.delete(it.id);
                    drawHidden();
                  } catch (_) {}
                }
              },
              icon('eye'),
              t('Вернуть')
            )
          )
        );
      }
      hiddenBox.append(list);
    }
    drawHidden();
  }

  const plural = (n, a, b, c) => {
    if (window.I18N.lang === 'en') return Number(n) === 1 ? a : b;
    const m10 = n % 10;
    const m100 = n % 100;
    return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c;
  };

  /* ===================== вкладка 3: заметки ===================== */

  const noteTitle = (t) => (String(t).split('\n').find((l) => l.trim()) || '').trim();
  function notePreview(t) {
    const lines = String(t).split('\n').map((l) => l.trim()).filter(Boolean);
    return lines.slice(1).join(' ');
  }
  function noteDate(ts) {
    const d = dayLabel(ts);
    return d === t('Сегодня') ? t('Сегодня ') + clock(ts) : d === t('Вчера') ? t('Вчера') : new Date(ts).getDate() + ' ' + months()[new Date(ts).getMonth()].slice(0, 3) + '.';
  }

  function viewNotes(root) {
    const list = h('div', { class: 'card', style: { overflow: 'hidden' } });
    const addBtn = h(
      'button',
      {
        class: 'btn',
        type: 'button',
        onclick: async () => {
          addBtn.disabled = true;
          try {
            const r = await api('/notes', { method: 'POST', body: { text: '' } });
            location.hash = '#/notes/' + r.note.id;
          } catch (ex) {
            list.replaceChildren(h('div', { class: 'toast-err' }, ex.message));
            addBtn.disabled = false;
          }
        }
      },
      icon('plus'),
      t('Новая заметка')
    );
    const count = h('p', { class: 'sub' });
    root.append(h('div', { class: 'page' }, h('div', { class: 'page-head' }, h('div', {}, h('h1', { class: 'page-title' }, t('Заметки')), count), addBtn), list));

    async function load() {
      try {
        const { notes } = await api('/notes');
        count.textContent = notes.length ? notes.length + ' ' + plural(notes.length, t('заметка'), t('заметки'), t('заметок')) : '';
        list.replaceChildren();
        if (!notes.length) {
          list.append(h('div', { class: 'empty' }, h('strong', {}, t('Заметок пока нет')), t('Например: «Цена на Душу скоро вырастет — докупить заранее».')));
          return;
        }
        for (const n of notes) {
          list.append(
            h(
              'div',
              { style: { position: 'relative' } },
              h(
                'button',
                { class: 'note-row', type: 'button', onclick: () => (location.hash = '#/notes/' + n.id) },
                h('div', { style: { minWidth: 0 } }, h('div', { class: 'note-title' }, noteTitle(n.text) || t('Пустая заметка')), h('div', { class: 'note-meta' }, h('span', {}, noteDate(n.updatedAt)), notePreview(n.text) || t('Нет дополнительного текста'))),
                h('div', { class: 'note-actions', style: { width: '40px' } }, icon('chev', 'chev'))
              ),
              h(
                'div',
                { style: { position: 'absolute', right: '40px', top: '50%', transform: 'translateY(-50%)' } },
                deleteButton(async () => {
                  try {
                    await api('/notes/' + n.id, { method: 'DELETE' });
                    await load();
                  } catch (_) {}
                }, { label: t('Удалить заметку') })
              )
            )
          );
        }
      } catch (ex) {
        list.replaceChildren(h('div', { class: 'toast-err' }, ex.message));
      }
    }
    load();
  }

  function viewNote(root, id) {
    const area = h('textarea', { class: 'note-area', placeholder: t('Первая строка станет заголовком. Пишите что угодно.'), 'aria-label': t('Текст заметки'), spellcheck: 'true' });
    const saveState = h('span', { class: 'save-state', 'aria-live': 'polite' });
    const dateEl = h('div', { class: 'note-date' });
    let loaded = false;
    let dirty = false;
    let saving = Promise.resolve();
    let timer = null;
    let gone = false;

    function fit() {
      area.style.height = 'auto';
      area.style.height = Math.max(area.scrollHeight, window.innerHeight * 0.55) + 'px';
    }
    function save() {
      clearTimeout(timer);
      if (!loaded || !dirty || gone) return saving;
      dirty = false;
      saveState.textContent = t('Сохраняю…');
      const text = area.value;
      saving = saving
        .then(() => api('/notes/' + id, { method: 'PUT', body: { text } }))
        .then(() => {
          saveState.textContent = t('Сохранено');
        })
        .catch(() => {
          dirty = true;
          saveState.textContent = t('Не удалось сохранить');
        });
      return saving;
    }
    area.addEventListener('input', () => {
      dirty = true;
      saveState.textContent = '';
      fit();
      clearTimeout(timer);
      timer = setTimeout(save, 700);
    });

    async function leave() {
      await save();
      // Пустая заметка при выходе удаляется, как в заметках iOS.
      if (loaded && !gone && !area.value.trim()) {
        gone = true;
        try {
          await api('/notes/' + id, { method: 'DELETE' });
        } catch (_) {}
      }
      location.hash = '#/notes';
    }
    const back = h('button', { class: 'back', type: 'button', onclick: leave }, icon('back'), t('Заметки'));
    const del = deleteButton(async () => {
      gone = true;
      clearTimeout(timer);
      try {
        await api('/notes/' + id, { method: 'DELETE' });
      } catch (_) {}
      location.hash = '#/notes';
    }, { label: t('Удалить заметку') });

    root.append(h('div', { class: 'note-view' }, h('div', { class: 'note-bar' }, back, dateEl, h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'flex-end' } }, saveState, del)), area));

    onLeave(() => {
      clearTimeout(timer);
      // Уходим по другой ссылке (вкладка, «назад») — сохраняем то, что успели набрать.
      if (loaded && dirty && !gone) {
        const text = area.value;
        api('/notes/' + id, { method: 'PUT', body: { text } }).catch(() => {});
      }
    });

    (async () => {
      try {
        const { note } = await api('/notes/' + id);
        area.value = note.text;
        const d = new Date(note.updatedAt);
        dateEl.textContent = d.getDate() + ' ' + months()[d.getMonth()] + ' ' + d.getFullYear() + ', ' + clock(note.updatedAt);
        loaded = true;
        fit();
        if (!note.text) area.focus();
      } catch (ex) {
        root.replaceChildren(h('div', { class: 'page' }, h('button', { class: 'btn ghost small', type: 'button', style: { justifySelf: 'start' }, onclick: () => (location.hash = '#/notes') }, icon('back'), t('К заметкам')), h('div', { class: 'toast-err' }, ex.status === 404 ? t('Эта заметка уже удалена.') : ex.message)));
      }
    })();
  }

  /* ===================== старт ===================== */

  (async function boot() {
    try {
      const cfg = await fetch('/api/config').then((r) => r.json());
      state.regions = cfg.regions;
      state.demo = cfg.demo;
      const me = await api('/auth/me');
      if (me.user) {
        state.user = me.user;
        await loadHidden();
        route();
        maybeShowGuide();
      } else renderAuth();
    } catch (_) {
      $app.replaceChildren(h('div', { class: 'auth-wrap' }, h('div', { class: 'card empty' }, h('strong', {}, t('Сервер не отвечает')), t('Проверьте, что BugalterSZ запущен, и обновите страницу.'))), siteFooter());
    }
  })();
})();
