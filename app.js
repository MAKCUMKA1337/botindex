'use strict';
(() => {
  const $ = (selector) => document.querySelector(selector);
  const stage = $('#stage'),
    modal = $('#modal');
  const isDemo = typeof window.lotusPreview === 'function';
  const tg = window.Telegram?.WebApp;
  const inTelegram = !!tg?.initData;
  const dev = !inTelegram && new URLSearchParams(location.search).get('dev');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const fmt = (n, d = 6) => String(+Number(n).toFixed(d));
  const money = (v) => (Math.abs(v) >= 1e6 ? fmt(v / 1e6, 2) + 'M' : Number(v).toFixed(2));
  const percent = (n) => (n > 0 && n < 0.000001 ? '<0.0001%' : fmt(n * 100, 4) + '%');
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, reduced ? 0 : ms));
  const pct = (n) => Math.min(100, Math.max(0, n));
  const stamp = (s) =>
    new Date(s + (/Z|[+-]\d\d:\d\d$/.test(s) ? '' : 'Z')).toLocaleString('ru-RU', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  const paths = {
    fire: 'M12 2c2 6-5 7-3 12-3-1-3-3-3-4C-2 24 23 27 20 12c-1-4-4-8-8-10Z',
    x: 'M5 5l14 14M5 19L19 5',
    down: 'M5 9l7 7 7-7',
    back: 'm14 6-6 6 6 6',
    right: 'm9 6 6 6-6 6',
    dots: 'M12 4v.4M12 12v.4M12 20v.4',
    plus: 'M10 4a2 2 0 0 1 4 0v6h6a2 2 0 0 1 0 4h-6v6a2 2 0 0 1-4 0v-6H4a2 2 0 0 1 0-4h6z',
    chat: 'M4 2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H8l-5 4V4a2 2 0 0 1 1-2ZM19 8h1a2 2 0 0 1 2 2v12l-5-4h-6a2 2 0 0 1-2-2v-1',
    home: 'M3 21V6l2-2h3V2h8v2h3l2 2v15z M8 11h8M12 7v11',
    bolt: 'M13 2 3 14h8l-1 8 11-13h-9z',
    shop: 'M2 10 12 2l10 8-3 1v10h-4v-6a3 3 0 1 0-6 0v6H5V11z M3 14v7m18-7v7M12 6h.01',
    clan: 'M3 3l9 2 9-2v10q0 5-9 9-9-4-9-9zM6 10h12l-2 4-4-2-4 2z',
    profile: 'M3 10h18M5 10l2-6q5-3 10 0l2 6M5 13l1 4 6 5 6-5 1-4M7 14h3m4 0h3',
    win: 'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 6 7m10-7h4q0 7-6 7M12 15v5m-5 1h10',
    wallet: 'M20 7V4H5a2 2 0 0 0 0 4h16v13H5a2 2 0 0 1-2-2V6m18 6h-5v5h5',
    history: 'M4 9a9 9 0 1 1 0 7M4 4v6h6m2-3v6l3 2',
    gift: 'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C0 8 7-4 12 8 17-4 24 8 12 8',
    shield: 'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
    user: 'M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0M4 21v-2a8 6 0 0 1 16 0v2',
    copy: 'M8 8h13v13H8zM3 16V3h13',
    case: 'M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5m-10 5v10',
    wheel: 'M12 2a10 10 0 1 0 .01 0M12 2v20M2 12h20M5 5l14 14M5 19 19 5',
    play: 'M8 4 21 12 8 20z',
    menu: 'M3 5h18M3 12h18M3 19h18',
  };
  const icon = (k) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" ${k === 'dots' ? 'style="stroke-width:3.5"' : ''}><path d="${paths[k] || paths.right}"/></svg>`;
  const sprite = (k) => `<i aria-hidden="true" class="sprite ${k}"></i>`;
  const ton = '<i aria-hidden="true" class="ton"></i>';
  const nav = [
    ['chat', 'chat', 'Чат'],
    ['home', 'home', 'Лотус'],
    ['upgrade', 'bolt', 'Апгрейд'],
    ['cases', 'shop', 'Магазин'],
    ['clan', 'clan', 'Клан'],
    ['profile', 'profile', 'Профиль'],
  ];
  const games = {
    case: ['Case$', 'chest', '#00fcee'],
    crypt: ['Crypt', 'temple', '#00dc62'],
    olymp: ['Olymp', 'mage', '#ac829f'],
    dice: ['Dice', '🎲', '#118fea'],
    wheel: ['Roulette', '🎡', '#bd601a'],
    upgrade: ['Upgrade', 'gem', '#7038ce'],
    pvp: ['PVP', 'swords', '#8743eb'],
    raid: ['Raid', 'dragon', '#f62244'],
  };
  const nameOf = (k) => ({ case: 'Кейсы', wheel: 'Рулетка', upgrade: 'Апгрейд' })[k] || games[k]?.[0] || k;
  const row = (dest, ic, title) =>
    `<button class="action" data-go="${dest}">${icon(ic)}${esc(title)}${icon('right')}</button>`;
  const head = (title) =>
    `<div class="titlebar"><button class="back" data-do="back" aria-label="Назад">${icon('back')}</button><h1>${esc(title)}</h1></div>`;
  const btn = (act, title, cls = 'primary', more = '') =>
    `<button class="${cls}" data-do="${act}" ${more}>${title}</button>`;
  const goBtn = (dest, title, cls = 'secondary') =>
    `<button class="${cls}" data-go="${dest}">${title}</button>`;
  const hero = (title, desc, art = 'lotus', cls = '') =>
    `<div class="hero with-art ${cls}"><h2>${esc(title)}</h2><p>${esc(desc)}</p>${sprite(art)}</div>`;
  const bar = (v, id = '') =>
    `<div class="track"><span ${id ? 'id="' + id + '"' : ''} style="width:${pct(v)}%"></span></div>`;
  const stampBlock = (label, value) => `<div><small>${label}</small><b>${esc(value)}</b></div>`;
  const result = '<output class="result" id="result" aria-live="polite"></output>';
  const choices = (options, selected = 0, key = 'pick') =>
    `<div class="choices">${options.map((o, i) => `<button data-do="${key}" data-index="${i}" aria-pressed="${i === selected}" class="choice ${i === selected ? 'selected' : ''}">${o}</button>`).join('')}</div>`;
  function chip(key) {
    const [label, art, tint] = games[key];
    return `<button class="recent-item" data-go="${key === 'case' ? 'cases' : key}"><i style="--tint:${tint}">${/^[a-z]/.test(art) ? sprite(art) : art}</i>${label}</button>`;
  }
  function safeUrl(value) {
    try {
      const u = new URL(value);
      return u.protocol === 'https:' && u.pathname !== '/' && u.hostname === 't.me' ? u.href : '';
    } catch {
      return '';
    }
  }
  function link(k, title) {
    const url = safeUrl(info.links[k]);
    return url
      ? `<a href="${esc(url)}" class="secondary" target="_blank" rel="noopener noreferrer">${esc(title)}</a>`
      : '';
  }
  function api(p, body) {
    if (isDemo) return window.lotusPreview(p, body);
    const headers = { 'X-Init-Data': tg?.initData || '' };
    if (dev && /^\d+$/.test(dev)) headers['X-Dev-User'] = dev;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const ctl = new AbortController(),
      timeout = setTimeout(() => ctl.abort(), 20000);
    return fetch(((window.LOTUS_API_BASE || 'https://ahead-agriculture-span-starts.trycloudflare.com/api').replace(/\/+$/, '')) + p, {
      cache: 'no-store',
      signal: ctl.signal,
      method: body === undefined ? 'GET' : 'POST',
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
      .then(async (r) => {
        const data = await r.json().catch(() => null);
        if (r.status === 401) throw Error(data?.detail || 'Откройте приложение из Telegram');
        if (!r.ok || !data)
          throw Error(
            typeof data?.detail === 'string'
              ? data.detail
              : r.status === 422
                ? 'Проверьте введённые данные'
                : 'Сервер временно недоступен',
          );
        return data;
      })
      .catch((e) => {
        if (e.name === 'AbortError' || e instanceof TypeError)
          throw Error(
            body
              ? 'Ответ не получен. Перед повтором проверьте историю.'
              : 'Нет связи с сервером. Попробуйте ещё раз.',
          );
        throw e;
      })
      .finally(() => clearTimeout(timeout));
  }
  let me,
    info,
    cases,
    levels,
    wheel,
    route = 'home',
    history = [],
    recent = [],
    activeCase,
    token = 0,
    busy = false,
    poll,
    noticeTimer,
    turn = 0;
  let duel,
    raid,
    clan,
    raidReady = 0,
    selected = 0;
  function setHeader() {
    $('#balance').textContent = money(me.balance);
    $('.money').title = fmt(me.balance) + ' TON';
    $('#points').textContent = info.points >= 10000 ? fmt(info.points / 1000, 1) + 'k' : info.points;
    $('#badge').textContent = isDemo ? 'ДЕМО' : info.dev ? 'ТЕСТ' : '';
  }
  function notify(text, ok = false) {
    clearTimeout(noticeTimer);
    const el = modal.open ? $('#modal-note') : $('#notice');
    if (!el) return;
    el.classList.toggle('ok', ok);
    el.textContent = text;
    noticeTimer = setTimeout(() => (el.textContent = ''), 3600);
  }
  function effect(ok) {
    if (inTelegram && tg.isVersionAtLeast('6.1'))
      tg.HapticFeedback?.notificationOccurred(ok ? 'success' : 'warning');
  }
  function syncBack() {
    if (inTelegram && tg.isVersionAtLeast('6.1'))
      modal.open || history.length ? tg.BackButton.show() : tg.BackButton.hide();
  }
  function sheet(title, body) {
    $('#sheet').innerHTML =
      `<div class="cap line"><h2 id="sheet-title">${esc(title)}</h2><button aria-label="Закрыть окно" class="iconbtn" data-do="dismiss">${icon('x')}</button></div><div class="stack">${body}</div><div role="status" id="modal-note"></div>`;
    $('#notice').textContent = '';
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    syncBack();
  }
  function dismiss() {
    if (modal.open) {
      modal.close();
      $('#sheet').replaceChildren();
    }
    syncBack();
  }
  function back() {
    if (busy) return;
    if (modal.open) {
      dismiss();
      return;
    }
    if (history.length) {
      go(history.pop(), false);
      return;
    }
    if (inTelegram) {
      tg.close();
      return;
    }
    $('#closed').hidden = false;
  }
  function showMenu() {
    sheet(
      'Меню',
      [
        row('profile', 'profile', 'Профиль'),
        row('wallet', 'wallet', 'Баланс'),
        row('history', 'history', 'История игр'),
        row('deposits', 'wallet', 'История пополнений'),
        row('fair', 'shield', 'Честная игра'),
        row('chat', 'chat', 'Общение и поддержка'),
      ].join(''),
    );
  }
  function remember(k) {
    if (!games[k]) return;
    recent = [k, ...recent.filter((g) => g !== k)].slice(0, 6);
    try {
      localStorage.setItem('lotus.recent.' + me.id, JSON.stringify(recent));
    } catch {}
  }
  function leadersCard(r, i) {
    if (i === 0 && isDemo && r?.name === 'freaked0out')
      return '<button class="best demo-record" data-do="leaders" aria-label="Икс дня"></button>';
    return `<button class="best" data-do="leaders"><span class="face">${sprite(i ? 'fox' : 'mage')}</span>
 <span class="who"><span>${esc(r?.name || 'Нет игр')}</span><small>${r ? esc(nameOf(r.game)) : 'За сегодня'}</small></span>
 <span class="day"><small>${icon(i ? 'win' : 'bolt')}${i ? 'ЗАНОС ДНЯ' : 'ИКС ДНЯ'}</small><b class="${i ? '' : 'gold'}">${r ? (i ? '+' + fmt(r.net, 3) + ton : 'x' + fmt(r.mult, 2)) : '—'}</b></span></button>`;
  }
  function home() {
    const chips = [...new Set([...recent, ...info.recent, ...Object.keys(games)])].filter((k) =>
      Object.hasOwn(games, k),
    );
    return `<section class="home">
 <button class="banner cup" data-do="cup" aria-label="Кубок Лотоса. Турнир завершён"></button>
 <div class="leaders">${info.leaders.map(leadersCard).join('')}</div>
 <div class="duo">
  <button class="tile pvp" data-go="pvp" aria-label="PVP без комиссии"></button>
  <button class="tile raid" data-go="raid" aria-label="RAID до пяти игроков"></button>
 </div>
 <button class="banner reward" data-go="levels" aria-label="Кэшбэк и бонусы за уровень"></button>
 <div class="recent"><div class="section-head"><h2>Недавнее</h2><button class="circle" data-go="games" aria-label="Все игры">${icon('right')}</button></div>
 <div class="scroll-x">${chips.map(chip).join('')}</div></div>
 <button class="banner cases-banner" data-go="cases" aria-label="Кейсы Lotus, ${cases.length}">${cases.length === 15 ? '' : `<span class="case-number">КЕЙСОВ · ${cases.length}</span>`}</button>
 ${row('wheel', 'wheel', 'Рулетка') + row('games', 'play', 'Все игры') + row('profile', 'profile', 'Мой профиль')}
 </section>`;
  }
  function day(cup) {
    const items = info.leaders
      .map(
        (v, i) =>
          `<div class="panel stack small"><h3>${i ? 'Занос дня' : 'Икс дня'}</h3>${v ? `<div class="line"><span>${esc(v.name)} · ${esc(nameOf(v.game))}</span><b class="gold">${i ? '+' + fmt(v.net) + ' TON' : '×' + fmt(v.mult)}</b></div>` : '<p class="muted">За сегодня ещё нет результатов.</p>'}</div>`,
      )
      .join('');
    sheet(
      cup ? 'Кубок Лотоса' : 'Рекорды дня',
      (cup ? '<div class="banner cup"></div><p>Турнир завершён. Регистрация закрыта.</p>' : '') +
        items +
        '<p class="muted">Отдельный рейтинг за сегодня по UTC. Учитываются множитель и чистый выигрыш в играх с ненулевой ставкой.</p>',
    );
  }
  function allGames() {
    return (
      head('Все игры') +
      `<div class="stack">${row('cases', 'case', 'Кейсы Lotus') + row('upgrade', 'bolt', 'Апгрейд') + row('wheel', 'wheel', 'Рулетка')}<h3>За лотосы · без ставок</h3>${row('pvp', 'clan', 'PvP · дуэль') + row('raid', 'fire', 'Raid · общая битва') + row('crypt', 'shop', 'Crypt') + row('olymp', 'win', 'Olymp') + row('dice', 'case', 'Dice')}</div>`
    );
  }
  function initChrome() {
    document.documentElement.classList.toggle('telegram', inTelegram);
    if (inTelegram) {
      tg.ready();
      tg.expand();
      if (tg.isVersionAtLeast('6.1')) {
        tg.BackButton.onClick(back);
        tg.setHeaderColor(tg.isVersionAtLeast('6.9') ? '#22212b' : 'bg_color');
      }
      if (tg.isVersionAtLeast('7.10')) tg.setBottomBarColor('#006341');
    }
    document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
    $('#dock').innerHTML = nav
      .map(
        ([key, ic, label]) =>
          `<button data-go="${key}" aria-label="${label}" class="${key === 'chat' ? 'talk' : ''}">${icon(ic)}${key === 'chat' ? '' : label}</button>`,
      )
      .join('');
    $('#snow').innerHTML = [
      [98, 64, 4],
      [4, 97, 3.4],
      [45, 120, 4.4],
      [54, 134, 3.5],
      [87, 98, 1.6],
      [0, 135, 2],
      [55, 32, 2.6],
      [94, 38, 1.6],
      [96, 103, 1.8],
      [21, 100, 2.1],
    ]
      .map(
        ([x, y, z], i) =>
          `<i class="flake" style="top:${y}cqw;left:${x}%;font-size:${z}cqw;animation-delay:-${i * 0.81}s">${z >= 3 ? '❄' : '•'}</i>`,
      )
      .join('');
  }

  async function fresh() {
    const current = await api('/me');
    const [hub, list, table, disc] = await Promise.all([
      api('/home'),
      api('/cases'),
      api('/levels'),
      api('/wheel'),
    ]);
    me = current;
    info = hub;
    cases = list;
    levels = table;
    wheel = disc;
    setHeader();
  }
  const loading = () => `<div class="loader">${sprite('lotus')}<p>Загружаем Lotus Game…</p></div>`;
  function failScreen(e) {
    stage.innerHTML = `<div class="stack">${hero('LOTUS GAME', 'Вход через бот Telegram', 'lotus')}<div class="panel stack"><p>${esc(e.message)}</p>${btn('retry', 'Повторить')}</div></div>`;
  }
  async function boot() {
    stage.innerHTML = loading();
    $('#dock').hidden = true;
    try {
      await fresh();
      try {
        const a = JSON.parse(localStorage.getItem('lotus.recent.' + me.id) || '[]');
        if (Array.isArray(a)) recent = a.filter((v) => typeof v === 'string' && Object.hasOwn(games, v));
      } catch {}
      $('#dock').hidden = false;
      await go('home', false);
      if (new URLSearchParams(location.search).get('game') === 'games') await go('games');
    } catch (e) {
      failScreen(e);
    }
  }
  function currentNav() {
    const active =
      {
        levels: 'profile',
        history: 'profile',
        deposits: 'profile',
        fair: 'profile',
        wallet: 'profile',
        wheel: 'home',
        pvp: 'home',
        raid: 'home',
        games: 'home',
        dice: 'home',
        crypt: 'home',
        olymp: 'home',
      }[route] || route;
    for (const b of document.querySelectorAll('#dock button')) {
      b.classList.toggle('current', b.dataset.go === active);
      if (b.dataset.go === active) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    }
    $('#close').innerHTML = icon(history.length ? 'back' : 'x') + (history.length ? 'Назад' : 'Закрыть');
    $('#snow').hidden = route !== 'home';
    syncBack();
  }
  async function go(target, push = true) {
    if (busy || !me) return;
    clearInterval(poll);
    dismiss();
    const rev = ++token;
    if (target === 'home') history = [];
    else if (push && route !== target) {
      history.push(route);
      if (history.length > 18) history.shift();
    }
    route = target;
    currentNav();
    window.scrollTo(0, 0);
    selected = 0;
    turn = 0;
    const data = {
      pvp: '/arcade/pvp',
      raid: '/arcade/raid',
      clan: '/clan',
      history: '/history/bets',
      deposits: '/history/deposits',
    };
    try {
      if (target === 'home') {
        stage.innerHTML = home();
        if (push && !isDemo) {
          try {
            const [h, profile] = await Promise.all([api('/home'), api('/me')]);
            if (rev === token && !busy) {
              info = h;
              me = profile;
              setHeader();
              $('.leaders').innerHTML = info.leaders.map(leadersCard).join('');
            }
          } catch (e) {
            if (rev === token) notify(e.message);
          }
        }
        return;
      }
      if (data[target]) {
        stage.innerHTML = loading();
        const response = await api(data[target]);
        if (rev !== token) return;
        if (target === 'clan') clan = response;
        if (target === 'pvp') duel = response;
        if (target === 'raid') {
          raid = response;
          raidReady = Date.now() + 1000 * (raid.cooldown || 0);
        }
        if (target === 'history' || target === 'deposits') {
          stage.innerHTML = showHistory(response, target === 'deposits');
          return;
        }
      }
      if (rev !== token) return;
      if (target === 'pvp' || target === 'raid') {
        stage.innerHTML = arenaContent();
        syncPoints(target === 'pvp' ? duel : raid);
        startPoll(rev);
        return;
      }
      if (target === 'dice' || target === 'crypt' || target === 'olymp') stage.innerHTML = soloScreen(target);
      else {
        const page = {
          cases: caseList,
          levels: rewards,
          upgrade: upgradeScreen,
          wheel: wheelScreen,
          profile: profileScreen,
          clan: clanScreen,
          chat: contacts,
          wallet: walletScreen,
          fair: fairScreen,
          games: allGames,
        }[target];
        stage.innerHTML = page();
        if (target === 'upgrade') updateChance();
      }
    } catch (e) {
      if (rev !== token) return;
      stage.innerHTML =
        head('Lotus Game') +
        `<div class="stack panel"><p>${esc(e.message)}</p>${btn('refresh', 'Повторить')}</div>`;
    }
  }
  function syncPoints(r) {
    if (r?.points != null) {
      info.points = r.points;
      setHeader();
    }
  }
  function setResult(msg, bad = false) {
    const node = $('#result');
    if (!node) return;
    node.textContent = msg;
    node.classList.toggle('bad', bad);
  }
  async function run(button, func) {
    if (busy) return;
    busy = true;

    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    try {
      await func();
    } catch (e) {
      notify(e.message);
      effect(false);
    } finally {
      busy = false;
      button.disabled = false;
      button.removeAttribute('aria-busy');
    }
  }

  function chest(i, big = false) {
    const col = [1.3, 25.9, 50, 74.4, 98.8][i % 5],
      line = [0, 46, 94][Math.floor((i % 15) / 5)];
    return `<i class="crate ${big ? 'featured' : ''}" style="background-position:${col}% ${line}%" aria-hidden="true"></i>`;
  }
  function caseList() {
    const panels = cases
      .map(
        (c, i) =>
          `<button class="card" data-do="case" data-index="${i}" style="--tint:${['#134639', '#16386a', '#621f3c'][Math.floor(i / 5) % 3]}">${chest(i)}<b>${esc(c.name)}</b><span class="price">${c.kind === 'paid' ? fmt(c.price) + ' TON' : c.kind === 'free_social' ? 'За подписку' : 'За пополнение'}</span></button>`,
      )
      .join('');
    return (
      head('Магазин') +
      `<div class="stack">${hero('Кейсы Lotus', cases.length + ' в каталоге · шансы указаны внутри', 'chest', 'market')}<div class="cards">${panels}</div>${cases.length ? '' : '<p>Нет активных кейсов</p>'}${row('wheel', 'wheel', 'Рулетка')}</div>`
    );
  }
  function caseDetails(index) {
    activeCase = cases[index];
    const c = activeCase,
      l = info.limits;
    let detail = '';
    if (c.kind === 'free_social') {
      const time = me.social_next
        ? new Date(me.social_next + 'Z').getTime() + 3600000 * l.free_cooldown_h
        : 0;
      detail = `<p class="muted">Подпишитесь на канал и чат${l.free_need_ref ? ' и пригласите друга по своей ссылке' : ''}. Интервал между открытиями — ${l.free_cooldown_h} ч.${time > Date.now() ? ' Следующий доступ ' + new Date(time).toLocaleString('ru-RU') : ''}</p><div class="two">${link('channel', 'Канал')}${link('chat', 'Чат')}</div>${l.free_need_ref ? goBtn('profile', 'Пригласить друга') : ''}`;
    }
    if (c.kind === 'free_deposit')
      detail = `<p class="muted">Один кейс за каждые ${fmt(l.deposit_unlock)} TON пополнений. Доступно ${Math.max(0, me.bonus_case_available)}.</p>${!me.bonus_case_available ? goBtn('wallet', 'К балансу') : ''}`;
    const prizes = c.prizes
      .map(
        (p, i) =>
          `<div class="prize" data-prize="${i}"><span class="muted">×${fmt(p.mult)}</span>${fmt(p.value)} TON<b>${esc(percent(p.chance))}</b></div>`,
      )
      .join('');
    sheet(
      c.name,
      `${chest(index, true)}${detail}<div class="line"><b>Возможные призы</b><span class="muted">${c.rtp ? 'RTP ' + percent(c.rtp) : 'Бесплатно'}</span></div><div class="stack small">${prizes}</div>${result}${btn('open-case', c.price ? 'Открыть за ' + fmt(c.price) + ' TON' : 'Открыть бесплатно')}`,
    );
  }
  async function updateAfterPlay(r) {
    me.balance = r.balance;
    setHeader();
    try {
      me = await api('/me');
      setHeader();
    } catch {
      notify('Обновите профиль, чтобы увидеть данные последней игры');
    }
  }
  async function openCase() {
    const c = activeCase;
    const r = await api('/cases/' + encodeURIComponent(c.slug) + '/open', {});
    remember('case');
    const rows = [...modal.querySelectorAll('.prize')];
    const finish = rows.length + r.prize_index;
    const res = $('#result');
    res.textContent = 'Открываем…';
    for (let i = reduced ? finish : 0; i <= finish; i++) {
      rows.forEach((e, k) => e.classList.toggle('selected', k === i % rows.length));
      await sleep(32 + 47 * (i / Math.max(1, finish)) ** 4);
    }
    res.textContent = 'Приз ' + fmt(r.payout) + ' TON · ×' + fmt(r.mult);
    res.scrollIntoView({ block: 'nearest' });
    effect(r.payout >= c.price);
    await updateAfterPlay(r);
    if (c.kind !== 'paid') {
      const b = modal.querySelector('[data-do="open-case"]');
      b.dataset.do = 'dismiss';
      b.textContent = 'Готово';
    }
  }
  function stakeInput() {
    const l = info.limits;
    return `<label>Ставка, TON <input inputmode="decimal" type="text" id="stake" autocomplete="off" value="${fmt(Math.min(l.max_bet, Math.max(l.min_bet, 1)))}"></label><div class="steps">${[
      0.1, 0.5, 1, 5,
    ]
      .filter((x) => x >= l.min_bet && x <= l.max_bet)
      .map((v) => btn('stake', fmt(v), 'mini', `data-value="${v}"`))
      .join('')}</div><small>Допустимо от ${fmt(l.min_bet)} до ${fmt(l.max_bet)} TON</small>`;
  }
  function numeric(sel) {
    const s = $(sel).value.trim().replace(',', '.');
    return /^(?:\d+(?:\.\d{0,6})?|\.\d{1,6})$/.test(s) ? Number(s) : NaN;
  }
  function readStake() {
    const x = numeric('#stake'),
      l = info.limits;
    if (!Number.isFinite(x) || x < l.min_bet || x > l.max_bet)
      throw Error('Ставка от ' + l.min_bet + ' до ' + l.max_bet + ' TON');
    if (x > me.balance) throw Error('Недостаточно средств на балансе');
    return x;
  }
  function upgradeScreen() {
    return (
      head('Апгрейд') +
      `<div class="stack">
 <div class="gauge"><div class="gauge-core">${sprite('gem')}<b class="large" id="chance"></b><small>Шанс успеха</small></div></div>
 <div class="panel stack">${stakeInput()}<label>Множитель от 1,2 до 100<input inputmode="decimal" id="mult" value="2"></label>
 <div class="steps">${[1.5, 2, 3, 5, 10].map((x) => btn('mult', '×' + x, 'mini', `data-value="${x}"`)).join('')}</div>
 <div class="line"><span>При успехе</span><strong class="accent" id="potential"></strong></div><small>При неудаче ставка списывается. RTP ${percent(info.limits.upgrade_rtp)}.</small></div>${result}${btn('upgrade', 'Сделать апгрейд')}${goBtn('history', 'История игр')}</div>`
    );
  }
  function updateChance() {
    const x = numeric('#mult'),
      v = numeric('#stake'),
      valid = x >= 1.2 && x <= 100;
    const p = valid ? info.limits.upgrade_rtp / x : 0;
    $('#chance').textContent = valid ? percent(p) : '—';
    $('.gauge').style.setProperty('--sweep', 100 * p + '%');
    $('#potential').textContent = valid && Number.isFinite(v) && v > 0 ? fmt(x * v) + ' TON' : '—';
  }
  async function upgrade() {
    const stake = readStake(),
      mult = numeric('#mult');
    if (!Number.isFinite(mult) || mult < 1.2 || mult > 100) throw Error('Множитель от 1,2 до 100');
    const r = await api('/upgrade', { stake, mult });
    remember('upgrade');
    $('.gauge').classList.add('hit');
    await sleep(330);
    $('.gauge').classList.remove('hit');
    setResult(
      (r.win ? 'Выплата ' + fmt(r.payout) + ' TON' : 'Апгрейд не удался') +
        ' · ставка ' +
        fmt(stake) +
        ' TON · шанс ' +
        percent(r.chance),
      !r.win,
    );
    effect(r.win);
    await updateAfterPlay(r);
  }
  const colors = ['#de426c', '#984ce4', '#4167e2', '#00a698', '#6bc855', '#f6ae3e', '#fff082'];
  function segments() {
    let start = 0;
    return wheel.segments.map(({ mult, chance }, i) => {
      const end = start + 360 * chance;
      const s = { mult, chance, start, end, color: colors[i % colors.length] };
      start = end;
      return s;
    });
  }
  function wheelScreen() {
    const ranges = segments()
      .map((s) => s.color + ' ' + s.start + 'deg ' + s.end + 'deg')
      .join(',');
    return (
      head('Рулетка') +
      `<div class="stack"><div class="wheel-wrap"><div class="pointer"></div>
 <div class="disc" style="background:conic-gradient(${ranges})"></div><div class="wheel-core">${sprite('lotus')}<b id="win-mult">LOTUS</b></div></div>
 <div class="panel stack">${stakeInput()}${btn('spin', 'Крутить рулетку')}${result}</div>
 <div class="line"><h3>Секторы</h3><small>RTP ${percent(wheel.rtp)}</small></div>
 <div class="stack small">${segments()
   .map(
     (s) =>
       `<div class="prize"><i style="color:${s.color}">●</i>×${fmt(s.mult)}<b>${esc(percent(s.chance))}</b></div>`,
   )
   .join('')}</div>
 <small>Ширина сектора соответствует шансу выпадения. Самые редкие секторы могут быть тоньше пикселя.</small></div>`
    );
  }
  async function spin() {
    const stake = readStake(),
      r = await api('/wheel', { stake });
    remember('wheel');
    const s = segments()[r.segment],
      target = (s.start + s.end) / 2;
    turn = 360 * (4 + Math.ceil(turn / 360)) - target;
    $('#win-mult').textContent = '…';
    setResult('');
    $('.disc').style.transform = 'rotate(' + turn + 'deg)';
    await sleep(1500);
    $('#win-mult').textContent = '×' + fmt(r.mult);
    document.querySelectorAll('.prize').forEach((e, i) => e.classList.toggle('selected', i === r.segment));
    setResult(
      '×' + fmt(r.mult) + ' · выплата ' + fmt(r.payout) + ' TON · ставка ' + fmt(stake) + ' TON',
      r.mult < 1,
    );
    effect(r.mult >= 1);
    await updateAfterPlay(r);
  }

  function rewards() {
    const before = levels[me.level - 1].wager,
      next = me.next_level_at;
    const block = (title, amount, kind) =>
      `<div class="panel stack"><small>${title}</small><b class="large">${fmt(amount)} TON</b>${btn('claim', 'Забрать', 'secondary', `data-kind="${kind}" ${amount > 0 ? '' : 'disabled'}`)}</div>`;
    return (
      head('Кэшбэк и бонусы') +
      `<div class="stack">
 ${hero('Уровень ' + me.level, 'Кэшбэк ' + fmt(me.cashback_pct) + '% от чистого проигрыша', 'lotus')}
 <div class="panel stack"><div class="line"><b>Оборот</b><span>${fmt(me.wagered)}${next ? ' / ' + next : ''} TON</span></div>
 ${bar(next ? ((me.wagered - before) / (next - before)) * 100 : 100)}<small>${next ? 'До следующего уровня ' + fmt(next - me.wagered) + ' TON' : 'Достигнут максимальный уровень'}</small></div>
 <div class="two">${block('Кэшбэк', me.cashback_pending, 'cashback')}${block('За уровни', me.bonus_pending, 'levels')}</div>
 <section class="panel"><h3>Награды за уровень</h3>
 ${levels.map((l) => `<div class="statline"><span class="${me.level === l.level ? 'accent' : ''}">Ур. ${l.level} <small>от ${l.wager} TON</small></span><b>${fmt(l.cashback_pct)}% · ${fmt(l.bonus)} TON</b></div>`).join('')}</section></div>`
    );
  }
  async function claim(kind) {
    const r = await api('/' + kind + '/claim', {});
    await updateAfterPlay(r);
    stage.innerHTML = rewards();
    notify('Зачислено ' + fmt(r.payout) + ' TON', true);
  }
  function copyBlock(label, value) {
    return `<div class="panel-soft stack small"><div class="line"><b>${label}</b>${btn('copy', icon('copy'), 'iconbtn', `aria-label="Скопировать" data-value="${esc(value)}"`)}</div><code>${esc(value)}</code></div>`;
  }
  async function copy(value) {
    try {
      if (!navigator.clipboard) throw Error();
      await navigator.clipboard.writeText(value);
    } catch {
      const field = document.createElement('textarea');
      field.value = value;
      (modal.open ? modal : document.body).append(field);
      field.select();
      const ok = document.execCommand('copy');
      field.remove();
      if (!ok) throw Error('Выделите и скопируйте текст вручную');
    }
    notify('Скопировано', true);
  }
  function profileScreen() {
    const invite = safeUrl(info.links.invite);
    return (
      head('Профиль') +
      `<div class="stack">${hero(me.name, 'ID ' + me.id + ' · Уровень ' + me.level, 'fox')}
 <div class="panel stats">${stampBlock('Баланс', fmt(me.balance) + ' TON')}${stampBlock('Лотосы', info.points)}${stampBlock('Оборот', fmt(me.wagered) + ' TON')}${stampBlock('Кэшбэк', fmt(me.cashback_pct) + '%')}</div>
 ${row('wallet', 'wallet', 'Баланс и пополнения') + row('levels', 'gift', 'Кэшбэк и бонусы') + row('history', 'history', 'История игр') + row('deposits', 'wallet', 'История пополнений') + row('fair', 'shield', 'Честная игра')}
 <div class="panel stack"><h3>Приглашения</h3><p class="muted">Доступно для открытия кейсов за подписку — ${me.refs_available}.</p>${invite ? copyBlock('Ссылка для друзей', invite) : '<small>Ссылка для приглашений недоступна.</small>'}</div>
 ${row('chat', 'chat', 'Чат и поддержка') + btn('refresh', 'Обновить профиль', 'secondary')}</div>`
    );
  }
  function walletScreen() {
    const d = me.deposit,
      testing = isDemo || info.dev;
    let funding = '';
    if (testing) funding = '<p>Тестовый баланс. Переводы и реальные пополнения отключены.</p>';
    else {
      if (d.wallet)
        funding = `<h3>Пополнение в TON</h3>${copyBlock('Адрес', d.wallet)}${copyBlock('Обязательный комментарий', d.comment)}<p class="muted">Без комментария сервер не сможет связать перевод с профилем. Зачисление отображается после проверки платежа.</p>`;
      if (d.gift_to) funding += copyBlock('Получатель подарков', '@' + d.gift_to.replace(/^@/, ''));
      if (!funding) funding = '<p>Пополнения пока не настроены.</p>';
    }
    return (
      head('Баланс') +
      `<div class="stack">${hero(fmt(me.balance) + ' TON', 'Лотосы · ' + info.points, 'gem', 'market')}
 <div class="panel stack">${funding}${btn('refresh', 'Обновить баланс')}</div>
 ${row('deposits', 'history', 'История пополнений') + row('levels', 'gift', 'Получить бонусы') + row('chat', 'chat', 'Связаться с поддержкой')}</div>`
    );
  }
  function showHistory(items, deposits) {
    const list = items
      .map((v) => {
        const delta = deposits ? v.amount : v.payout - v.stake;
        const title = deposits
          ? { ton: 'Перевод TON', gift: 'Подарок', test: 'Тестовое пополнение' }[v.kind] || v.kind
          : nameOf(v.game);
        return `<div class="panel stack small"><div class="line"><h3>${esc(title)}</h3><b class="${delta >= 0 ? 'accent' : 'hot'}">${delta > 0 ? '+' : ''}${fmt(delta)} TON</b></div>
  <small>${stamp(v.date)}${deposits ? '' : ' · ×' + fmt(v.mult)}</small>${
    deposits
      ? ''
      : `<div class="line"><span>Ставка ${fmt(v.stake)}</span><span>Выплата ${fmt(v.payout)} TON</span></div>
  <details><summary>Данные раунда</summary><code>${esc(v.ref || '')}\nNonce ${v.nonce}\nРезультат ${v.roll}\nСид ${esc(v.client_seed)}\nХеш ${esc(v.seed_hash)}</code></details>`
  }</div>`;
      })
      .join('');
    return (
      head(deposits ? 'Пополнения' : 'История игр') +
      `<div class="stack">${deposits ? '' : '<small>Последние раунды кейсов, апгрейда и рулетки. Итог указан за вычетом ставки.</small>'}${list || hero('Здесь пока пусто', deposits ? 'Пополнений ещё не было' : 'Результаты появятся после первой игры', 'chest')}${btn('refresh', 'Обновить', 'secondary')}</div>`
    );
  }
  function fairScreen() {
    return (
      head('Честная игра') +
      `<div class="stack">${hero('Раунд ' + me.nonce, 'Кейсы, апгрейд и рулетка', 'gem')}
 ${isDemo ? '<p>В демо результаты моделируются в браузере. Серверная проверка доступна в полной версии.</p>' : ''}
 <div class="panel stack">${copyBlock('Хеш серверного сида', me.seed_hash)}${copyBlock('Ваш текущий сид', me.client_seed)}
 <p class="muted">При смене сервер покажет прежний сид и начнёт отсчёт раундов заново. Сохраните прежнее значение для проверки истории.</p>
 <label>Новый сид<input id="seed" maxlength="32" autocomplete="off" placeholder="Пусто — случайный"></label><small>До 32 латинских букв, цифр, дефисов или подчёркиваний.</small>${btn('rotate', 'Сменить сид', 'secondary')}</div>${row('history', 'history', 'Посмотреть раунды')}</div>`
    );
  }
  async function rotate() {
    const input = $('#seed').value.trim();
    if (input && !/^[a-z0-9_-]{1,32}$/i.test(input)) throw Error('Проверьте формат сида');
    const r = await api('/fair/rotate', { client_seed: input || null });
    Object.assign(me, { seed_hash: r.new_seed_hash, client_seed: r.client_seed, nonce: 0 });
    stage.innerHTML = fairScreen();
    sheet(
      'Сид изменён',
      copyBlock('Прежний серверный сид', r.revealed_server_seed) +
        copyBlock('Прежний хеш', r.revealed_hash) +
        btn('dismiss', 'Готово'),
    );
  }
  function contacts() {
    const links =
      link('chat', 'Чат игроков') +
      link('channel', 'Канал новостей') +
      link('support', 'Написать в поддержку');
    return (
      head('Общение') +
      `<div class="stack">${hero('Lotus Game', 'Чат, новости и поддержка', 'mage')}
 ${links || '<div class="panel">' + (isDemo ? 'В демо внешние ссылки отключены.' : 'Ссылки Telegram пока не настроены.') + '</div>'}${row('clan', 'clan', 'Мой клан') + row('profile', 'profile', 'Профиль')}</div>`
    );
  }
  function clanScreen() {
    if (!clan.member)
      return (
        head('Клан') +
        `<div class="stack">${hero('Собери команду', 'Рейтинг складывается из лотосов участников', 'swords', 'versus')}
 <div class="panel stack"><label>Код приглашения${isDemo ? '<small>В демо можно ввести LOTUS123</small>' : ''}<input id="clan-code" maxlength="8" placeholder="8 символов" autocomplete="off"></label>
 ${btn('join-clan', 'Вступить в клан')}</div>
 <div class="panel stack"><label>Название нового клана<input id="clan-name" maxlength="24" placeholder="От 2 до 24 символов" autocomplete="off"></label>${btn('create-clan', 'Создать клан', 'secondary')}</div></div>`
      );
    return (
      head('Клан') +
      `<div class="stack">${hero(clan.title, clan.points + ' лотосов · ' + clan.members.length + ' из 50', 'swords', 'versus')}
 ${copyBlock('Код приглашения', clan.code)}<div class="panel"><h3>Участники</h3>
 ${clan.members.map((m) => `<div class="statline"><span>${esc(m.name)}${m.me ? ' · вы' : ''}</span><b class="accent">${m.points} 🌸</b></div>`).join('')}</div>
 ${btn('refresh', 'Обновить', 'secondary') + btn('confirm-leave', 'Выйти из клана', 'danger')}</div>`
    );
  }
  async function changeClan(action) {
    const value =
      action === 'create'
        ? $('#clan-name').value.trim()
        : action === 'join'
          ? $('#clan-code').value.trim()
          : '';
    clan = await api('/clan', { action, value });
    dismiss();
    stage.innerHTML = clanScreen();
  }

  const soloModes = {
    dice: [
      'Dice',
      'Угадайте, какая пара содержит результат броска.',
      'gem',
      ['1–2', '3–4', '5–6'],
      ['⚀', '⚂', '⚄'],
      'Бросить кубик',
    ],
    crypt: [
      'Crypt',
      'В одном из трёх сундуков спрятан кристалл.',
      'chest',
      ['Первый', 'Второй', 'Третий'],
      ['chest', 'chest', 'chest'],
      'Открыть сундук',
    ],
    olymp: [
      'Olymp',
      'Выберите символ и угадайте знак Олимпа.',
      'temple',
      ['Молния', 'Волна', 'Огонь'],
      ['⚡', '🌊', '🔥'],
      'Выбрать знак',
    ],
  };
  function soloScreen(k) {
    const [name, desc, art, labels, pics, action] = soloModes[k];
    return (
      head(name) +
      `<div class="stack">${hero(name, desc, art, 'versus')}
 <div class="panel stack"><h3>Ваш выбор</h3>
 ${choices(
   labels.map(
     (label, i) => (pics[i] === 'chest' ? sprite('chest') : `<span class="emoji">${pics[i]}</span>`) + label,
   ),
   selected,
 )}
 ${result}${btn('solo', action)}<small>Бесплатно · шанс 1 из 3 · за победу 3 лотоса. Баланс TON не меняется.</small></div>${row('games', 'play', 'Все игры')}</div>`
    );
  }
  async function playSolo() {
    const game = route,
      r = await api('/arcade/play', { game, pick: selected });
    remember(game);
    const choice = stage.querySelectorAll('.choice')[r.answer];
    choice.classList.add('hit');
    await sleep(310);
    choice.classList.remove('hit');
    const title =
      game === 'dice'
        ? 'Выпало ' + r.roll
        : game === 'crypt'
          ? 'Кристалл в сундуке №' + (r.answer + 1)
          : soloModes.olymp[3][r.answer];
    setResult(title + (r.award ? ' · +3 лотоса' : ' · попробуйте ещё раз'), !r.award);
    syncPoints(r);
    effect(r.award > 0);
  }
  const moves = ['Камень', 'Бумага', 'Ножницы'];
  function duels() {
    const d = duel;
    const resultTitle = d.result === 1 ? 'Победа' : d.result === -1 ? 'Поражение' : 'Ничья';
    let body = '';
    if (d.state === 'waiting') {
      body = `<div class="panel stack center"><h2>Ищем соперника</h2><div class="big-num accent" id="seconds">${Math.ceil(d.seconds)} с</div><p>Ваш ход · ${moves[d.pick]}</p>
  ${btn('cancel-search', 'Отменить поиск', 'secondary')}</div>`;
    } else {
      if (d.state === 'done')
        body = `<div class="panel stack small"><div class="line"><h2>${resultTitle}</h2><b class="accent">${d.practice ? 'Тренировка' : '+' + d.award + ' 🌸'}</b></div>
  <div class="stats">${stampBlock('Вы', moves[d.pick])}${stampBlock(esc(d.opponent), moves[d.rival])}</div></div>`;
      if (d.state === 'expired')
        body = '<p class="muted">Соперник не нашёлся. Можно запустить поиск снова.</p>';
      body += `<div class="panel stack"><h3>Выберите ход</h3>${choices(
        moves.map((v, i) => `<span class="emoji">${['✊', '✋', '✌️'][i]}</span>${v}`),
        selected,
      )}
  ${isDemo ? '' : btn('duel', 'Найти соперника')}${btn('practice', 'Сыграть с тренером', isDemo ? 'primary' : 'secondary')}
  <small>${isDemo ? 'В демо доступен тренер. Для поиска игроков запустите сервер.' : 'Время поиска до 2 минут.'} Тренировка без наград.</small></div>`;
    }
    return (
      head('PvP') +
      `<div class="stack">${hero('Дуэль', 'Камень, ножницы, бумага. За победу над игроком 5 лотосов.', 'swords', 'versus')}${body}<small>Без ставок и комиссии. Лотосы влияют на рейтинг клана.</small></div>`
    );
  }
  const teamList = (r) =>
    (r.team || [])
      .map((m) => `<div class="statline"><span>${esc(m.name)}</span><b>${m.damage} урона</b></div>`)
      .join('');
  function raids() {
    const r = raid,
      active = r.state === 'active';
    const msg =
      r.state === 'won'
        ? 'Дракон повержен · +' + r.award + ' 🌸'
        : r.state === 'lost'
          ? 'Время вышло'
          : 'Огненный дракон';
    return (
      head('RAID') +
      `<section class="stack">
 <div class="panel stack small center"><div class="line"><h2>${msg}</h2><span class="tag" id="seconds">${active ? Math.ceil(r.seconds) : 60} с</span></div>
 <div class="boss">${sprite('dragon')}</div>
 <div class="line"><b id="hp">${r.hp ?? r.max_hp} / ${r.max_hp} HP</b><b class="gold" id="damage">${r.hit ? '−' + r.hit + ' HP' : ''}</b></div>
 ${bar((100 * (r.hp ?? r.max_hp)) / r.max_hp, 'health')}</div>
 ${active ? btn('hit', 'Ударить') : btn('join-raid', r.state === 'idle' ? 'Начать рейд' : 'Новый рейд')}
 ${r.team ? `<div class="panel"><div class="line"><h3>Команда</h3><span class="tag" id="count">${r.team.length} / 5</span></div><div id="team">${teamList(r)}</div></div>` : ''}
 <p class="muted">До 5 игроков, один дракон и 60 секунд. Нажимайте «Ударить». Если дракон побеждён, каждый, кто нанёс урон, получит 10 лотосов. Участие бесплатно.${isDemo ? ' В демо вы играете в одиночку.' : ''}</p></section>`
    );
  }
  function arenaContent() {
    return route === 'pvp' ? duels() : raids();
  }
  function drawArena(r) {
    const prev = route === 'pvp' ? duel : raid;
    const changed = r.state !== prev.state || r.id !== prev.id;
    if (route === 'pvp') duel = r;
    else raid = r;
    syncPoints(r);
    if (changed || r.state === 'done' || !$('#seconds')) stage.innerHTML = arenaContent();
    if (r.state === 'waiting' || r.state === 'active')
      $('#seconds').textContent = Math.ceil(r.seconds) + ' с';
    if (r.state === 'active') {
      $('#team').innerHTML = teamList(r);
      $('#count').textContent = r.team.length + ' / 5';
      $('#hp').textContent = r.hp + ' / ' + r.max_hp + ' HP';
      $('#health').style.width = (100 * r.hp) / r.max_hp + '%';
      if (r.hit) {
        $('#damage').textContent = '−' + r.hit + ' HP';
        const boss = $('.boss');
        boss.classList.add('hit');
        setTimeout(() => boss.classList.remove('hit'), 330);
      }
      raidReady = Date.now() + r.cooldown * 1000;
    }
    if (r.state === 'done' || r.state === 'won' || r.state === 'lost') effect(r.award > 0);
  }
  function startPoll(rev) {
    let fetching = false;
    poll = setInterval(async () => {
      if (fetching || rev !== token || busy || document.hidden || modal.open) return;
      const prev = route === 'pvp' ? duel : raid;
      if (!['waiting', 'active'].includes(prev.state)) return;
      fetching = true;
      try {
        const next = await api('/arcade/' + route);
        if (rev === token && !busy && prev === (route === 'pvp' ? duel : raid)) drawArena(next);
      } catch (e) {
        if (rev === token) notify(e.message);
      } finally {
        fetching = false;
      }
    }, 1100);
  }
  async function battle(act) {
    const isPvp = route === 'pvp';
    const url = isPvp
      ? act === 'cancel-search'
        ? '/pvp/cancel'
        : '/pvp'
      : act === 'join-raid'
        ? '/raid/join'
        : '/raid/hit';
    if (act === 'hit' && Date.now() < raidReady) return;
    const req = url === '/pvp' ? { pick: selected, practice: act === 'practice' } : {};
    const r = await api('/arcade' + url, req);
    remember(route);
    drawArena(r);
  }
  function pick(button) {
    selected = Number(button.dataset.index);
    for (const c of button.parentElement.children) {
      c.classList.toggle('selected', c === button);
      c.setAttribute('aria-pressed', c === button);
    }
    setResult('');
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button,a');
    if (!b || b.disabled || (!me && !['retry', 'close', 'minimize', 'resume'].includes(b.dataset.do))) return;
    if (b.tagName === 'A') {
      if (inTelegram && safeUrl(b.href) && tg.isVersionAtLeast('6.1')) {
        e.preventDefault();
        tg.openTelegramLink(b.href);
      }
      return;
    }
    if (busy) return;
    const { go: dest, do: act, index, kind, value } = b.dataset;
    if (dest) {
      await go(dest);
      return;
    }
    if (act === 'retry') {
      await boot();
      return;
    }
    if (act === 'refresh') {
      delete b.dataset.ready;
      await run(b, async () => {
        await fresh();
        b.dataset.ready = 'yes';
      });
      if (b.dataset.ready) await go(route, false);
      return;
    }
    const actions = {
      back,
      close: back,
      dismiss,
      menu: showMenu,
      minimize: () => ($('#closed').hidden = false),
      resume: () => ($('#closed').hidden = true),
      points: () =>
        sheet(
          'Лотосы',
          hero(info.points + ' 🌸', 'Очки игрока и рейтинг клана') +
            '<p>Новый игрок получает 80 лотосов. За победы в PvP, RAID и мини-играх начисляются дополнительные очки. Перевести их в TON нельзя.</p>' +
            goBtn('games', 'Выбрать игру', 'primary'),
        ),
      cup: () => day(true),
      leaders: () => day(false),
      case: () => caseDetails(+index),
      pick: () => pick(b),
      stake: () => {
        $('#stake').value = value;
        if (route === 'upgrade') updateChance();
      },
      mult: () => {
        $('#mult').value = value;
        updateChance();
      },
      'confirm-leave': () =>
        sheet(
          'Выйти из клана?',
          '<p>Ваши лотосы останутся у вас. Если вы последний участник, клан будет удалён.</p>' +
            btn('leave-clan', 'Выйти', 'danger') +
            btn('dismiss', 'Отмена', 'secondary'),
        ),
    };
    if (Object.hasOwn(actions, act)) {
      actions[act]();
      return;
    }
    const jobs = {
      'open-case': openCase,
      upgrade,
      spin,
      claim: () => claim(kind),
      rotate,
      copy: () => copy(value),
      'join-clan': () => changeClan('join'),
      'create-clan': () => changeClan('create'),
      'leave-clan': () => changeClan('leave'),
      solo: playSolo,
      duel: () => battle(act),
      practice: () => battle(act),
      'join-raid': () => battle(act),
      hit: () => battle(act),
      'cancel-search': () => battle(act),
    };
    if (Object.hasOwn(jobs, act)) await run(b, jobs[act]);
  });
  document.addEventListener('input', (e) => {
    if (route === 'upgrade' && e.target.matches('#stake,#mult')) updateChance();
  });
  modal.addEventListener('cancel', (e) => {
    e.preventDefault();
    if (!busy) dismiss();
  });
  modal.addEventListener('click', (e) => {
    if (!busy && e.target === modal) dismiss();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !busy && !modal.open) {
      if (!$('#closed').hidden) $('#closed').hidden = true;
      else if (history.length) back();
    }
  });
  initChrome();
  boot();
})();
