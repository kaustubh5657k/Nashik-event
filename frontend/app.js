(() => {
  const state = {
    email: localStorage.getItem('campusconnect-email') || 'student1@campus.edu',
    category: 'All',
    search: '',
    sort: 'soonest',
    view: 'discover',
    events: [],
    registrations: [],
    dataSource: 'preview',
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
  const icon = (name) => {
    const paths = {
      calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9h17"/>',
      pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.1"/>',
      people: '<path d="M16 20v-1.4a3.6 3.6 0 0 0-3.6-3.6H7.6A3.6 3.6 0 0 0 4 18.6V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM16 4.3a3.5 3.5 0 0 1 0 6.7M17.1 15h.8a3.1 3.1 0 0 1 3.1 3.1V20"/>',
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (paths[name] || '') + '</svg>';
  };
  const categoryKey = (event) => {
    const key = String(event.cover_key || event.category || '').toLowerCase();
    if (key.includes('robot')) return 'robotics';
    if (key.includes('source') || key.includes('code')) return 'opensource';
    if (key.includes('design')) return 'design';
    return 'ai';
  };
  const glyphFor = (event) => ({ ai: 'AI', robotics: '⌁', opensource: '</>', design: '◌' })[categoryKey(event)];
  const friendlyDate = (value, includeYear = false) => {
    if (!value) return 'Date to be announced';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return escapeHtml(value);
    return new Intl.DateTimeFormat('en-IN', {
      weekday: 'short', month: 'short', day: 'numeric', ...(includeYear ? { year: 'numeric' } : {}),
    }).format(date);
  };
  const friendlyTime = (value) => {
    if (!value) return 'Time to be announced';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(date);
  };
  const art = (event, extraClass = '') => {
    const key = categoryKey(event);
    return '<div class="event-art ' + key + ' ' + extraClass + '" aria-hidden="true">' +
      '<span class="art-label">CampusConnect · ' + escapeHtml(event.category || 'Campus') + '</span>' +
      '<span class="art-glyph">' + glyphFor(event) + '</span>' +
      '<span class="art-sticker">' + escapeHtml(event.organizer || 'Campus club') + '</span>' +
      '</div>';
  };

  async function request(path, options = {}) {
    const headers = new Headers(options.headers || {});
    headers.set('X-Student-Email', state.email);
    if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    const response = await fetch(path, { ...options, headers });
    if (response.status === 204) return null;
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.detail || 'Something went wrong. Please try again.');
    return body;
  }

  function setToday() {
    $('#today-date').textContent = new Intl.DateTimeFormat('en-IN', {
      weekday: 'long', month: 'short', day: 'numeric',
    }).format(new Date());
  }

  async function loadData() {
    const grid = $('#events-grid');
    grid.setAttribute('aria-busy', 'true');
    $('#load-error').hidden = true;
    try {
      const [health, profile, eventResult, registrationResult] = await Promise.all([
        request('/api/health'), request('/api/me'), request('/api/events'), request('/api/registrations'),
      ]);
      state.dataSource = health.data_source || eventResult.data_source || 'supabase';
      state.events = eventResult.items || [];
      state.registrations = registrationResult.items || [];
      $('#preview-note').hidden = state.dataSource !== 'preview';
      $('#profile-avatar').textContent = (profile.email || state.email).slice(0, 1).toUpperCase();
      render();
    } catch (error) {
      grid.innerHTML = '';
      $('#results-count').textContent = 'Events unavailable';
      $('#error-message').textContent = error.message;
      $('#load-error').hidden = false;
      $('#empty-events').hidden = true;
    } finally {
      grid.setAttribute('aria-busy', 'false');
      $('#registrations-list').setAttribute('aria-busy', 'false');
    }
  }

  function visibleEvents() {
    let items = [...state.events];
    if (state.category !== 'All') {
      items = items.filter((event) => String(event.category || '').toLowerCase() === state.category.toLowerCase());
    }
    if (state.search.trim()) {
      const needle = state.search.trim().toLowerCase();
      items = items.filter((event) => [event.title, event.category, event.description, event.location, event.organizer]
        .some((value) => String(value || '').toLowerCase().includes(needle)));
    }
    if (state.sort === 'popular') items.sort((a, b) => Number(b.registered_count || 0) - Number(a.registered_count || 0));
    else if (state.sort === 'available') items.sort((a, b) => Number(b.remaining || 0) - Number(a.remaining || 0));
    else items.sort((a, b) => new Date(a.event_date || '9999-12-31') - new Date(b.event_date || '9999-12-31'));
    return items;
  }

  function eventCard(event) {
    const id = escapeHtml(event.id);
    const key = categoryKey(event);
    const remaining = Number(event.remaining ?? 0);
    const alreadyJoined = state.registrations.some((item) => String(item.event?.id) === String(event.id));
    const soldOut = event.status !== 'open' || remaining <= 0;
    const note = soldOut ? 'Full' : remaining <= 6 ? remaining + ' spots left' : remaining + ' spots open';
    return '<article class="event-card">' + art(event) +
      '<div class="event-body"><div class="event-topline"><span class="category-tag ' + key + '">' + escapeHtml(event.category || 'Campus') + '</span>' +
      '<span class="capacity-note ' + (remaining <= 6 ? 'low' : '') + '">' + note + '</span></div>' +
      '<h3 class="event-title">' + escapeHtml(event.title) + '</h3>' +
      '<p class="event-summary">' + escapeHtml(event.description || 'Meet your campus community and try something new.') + '</p>' +
      '<div class="event-meta"><span class="meta-piece">' + icon('calendar') + '<span>' + friendlyDate(event.event_date) + '</span></span>' +
      '<span class="meta-piece">' + icon('pin') + '<span>' + escapeHtml(event.location || 'Campus location to be announced') + '</span></span></div></div>' +
      '<div class="event-footer"><button class="button-register" data-event-action="register" data-event-id="' + id + '" ' + (alreadyJoined || soldOut ? 'disabled' : '') + '>' +
      (alreadyJoined ? '✓ You’re going' : soldOut ? 'Registration closed' : 'Save my spot <span aria-hidden="true">→</span>') + '</button>' +
      '<button class="details-button" type="button" data-event-action="details" data-event-id="' + id + '" aria-label="View details for ' + escapeHtml(event.title) + '">↗</button></div></article>';
  }

  function registrationRow(item) {
    const event = item.event;
    const key = categoryKey(event);
    return '<article class="registration-row" data-event-id="' + escapeHtml(event.id) + '">' + art(event) +
      '<div class="registration-info"><h3>' + escapeHtml(event.title) + '</h3><p class="reg-meta"><span>' + friendlyDate(event.event_date, true) + ' · ' + friendlyTime(event.event_date) + '</span><span>' + escapeHtml(event.location || 'Campus') + '</span></p>' +
      '<span class="registration-status">You’re registered</span></div>' +
      '<button class="cancel-button" type="button" data-event-action="cancel" data-event-id="' + escapeHtml(event.id) + '">Cancel spot</button></article>';
  }

  function render() {
    const items = visibleEvents();
    $('#events-grid').innerHTML = items.map(eventCard).join('');
    $('#results-count').textContent = items.length + (items.length === 1 ? ' lovely thing to do' : ' lovely things to do');
    $('#empty-events').hidden = items.length > 0;
    $('#stat-events').textContent = state.events.length;
    $('#stat-seats').textContent = state.events.reduce((total, event) => total + Number(event.remaining || 0), 0);
    $('#stat-joined').textContent = state.registrations.length;
    $('#nav-count').textContent = state.registrations.length;
    $('#registrations-list').innerHTML = state.registrations.map(registrationRow).join('');
    $('#empty-registrations').hidden = state.registrations.length > 0;
  }

  function setView(view) {
    state.view = view;
    $('#discover-view').hidden = view !== 'discover';
    $('#registrations-view').hidden = view !== 'registrations';
    $$('[data-view]').forEach((button) => {
      const active = button.dataset.view === view;
      button.classList.toggle('active', active);
      if (button.classList.contains('nav-link')) button.setAttribute('aria-current', active ? 'page' : 'false');
    });
    $('#mobile-nav').hidden = true;
    $('#mobile-menu').setAttribute('aria-expanded', 'false');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toast(message, kind = 'success') {
    const item = document.createElement('div');
    item.className = 'toast' + (kind === 'error' ? ' error' : '');
    item.innerHTML = '<span aria-hidden="true">' + (kind === 'error' ? '!' : '✓') + '</span><span>' + escapeHtml(message) + '</span>';
    $('#toast-region').append(item);
    window.setTimeout(() => item.remove(), 3600);
  }

  async function registerFor(id) {
    const buttons = $$('[data-event-action="register"][data-event-id="' + CSS.escape(String(id)) + '"]');
    buttons.forEach((button) => { button.disabled = true; button.textContent = 'Saving your spot…'; });
    try {
      await request('/api/events/' + encodeURIComponent(id) + '/registrations', { method: 'POST', body: JSON.stringify({}) });
      toast('You’re on the list. See you there!');
      $('#event-dialog').close();
      await loadData();
    } catch (error) {
      toast(error.message, 'error');
      await loadData();
    }
  }

  async function cancelFor(id) {
    const button = $('[data-event-action="cancel"][data-event-id="' + CSS.escape(String(id)) + '"]');
    if (button) { button.disabled = true; button.textContent = 'Cancelling…'; }
    try {
      await request('/api/events/' + encodeURIComponent(id) + '/registrations', { method: 'DELETE' });
      toast('Your spot has been released.');
      await loadData();
    } catch (error) {
      toast(error.message, 'error');
      await loadData();
    }
  }

  function showDetails(id) {
    const event = state.events.find((item) => String(item.id) === String(id));
    if (!event) return;
    const key = categoryKey(event);
    const joined = state.registrations.some((item) => String(item.event?.id) === String(event.id));
    const canJoin = event.status === 'open' && Number(event.remaining || 0) > 0 && !joined;
    $('#dialog-content').innerHTML = '<div class="dialog-art">' + art(event) + '</div><div class="dialog-body">' +
      '<span class="category-tag ' + key + '">' + escapeHtml(event.category || 'Campus') + '</span>' +
      '<h2 id="dialog-title">' + escapeHtml(event.title) + '</h2><p>' + escapeHtml(event.description || 'Meet your campus community and try something new.') + '</p>' +
      '<div class="dialog-organizer"><span class="organizer-avatar" aria-hidden="true">✳</span><span>Hosted by <strong>' + escapeHtml(event.organizer || 'Campus club') + '</strong></span></div>' +
      '<div class="dialog-facts"><div class="dialog-fact"><span>WHEN</span><strong>' + friendlyDate(event.event_date, true) + ' · ' + friendlyTime(event.event_date) + '</strong></div>' +
      '<div class="dialog-fact"><span>WHERE</span><strong>' + escapeHtml(event.location || 'Campus location to be announced') + '</strong></div>' +
      '<div class="dialog-fact"><span>ROOM FOR</span><strong>' + Number(event.remaining || 0) + ' more people</strong></div>' +
      '<div class="dialog-fact"><span>YOU’LL MEET</span><strong>' + Number(event.registered_count || 0) + ' campus folks</strong></div></div>' +
      '<button class="button-register" data-event-action="register" data-event-id="' + escapeHtml(event.id) + '" ' + (canJoin ? '' : 'disabled') + '>' +
      (joined ? '✓ You’re registered' : canJoin ? 'Save my spot <span aria-hidden="true">→</span>' : 'Registration closed') + '</button></div>';
    $('#event-dialog').showModal();
  }

  $('#category-filters').addEventListener('click', (event) => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    state.category = button.dataset.category;
    $$('.filter-chip', $('#category-filters')).forEach((chip) => {
      const selected = chip === button;
      chip.classList.toggle('selected', selected);
      chip.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
    render();
  });
  $('#search-input').addEventListener('input', (event) => { state.search = event.target.value; render(); });
  $('#sort-select').addEventListener('change', (event) => { state.sort = event.target.value; render(); });
  $('#clear-filters').addEventListener('click', () => {
    state.category = 'All'; state.search = ''; $('#search-input').value = '';
    $$('.filter-chip', $('#category-filters')).forEach((chip) => {
      const selected = chip.dataset.category === 'All'; chip.classList.toggle('selected', selected); chip.setAttribute('aria-pressed', String(selected));
    });
    render();
  });
  $('#events-grid').addEventListener('click', (event) => {
    const button = event.target.closest('[data-event-action]');
    if (!button) return;
    if (button.dataset.eventAction === 'details') showDetails(button.dataset.eventId);
    if (button.dataset.eventAction === 'register') registerFor(button.dataset.eventId);
  });
  $('#registrations-list').addEventListener('click', (event) => {
    const button = event.target.closest('[data-event-action="cancel"]');
    if (button) cancelFor(button.dataset.eventId);
  });
  $('#dialog-content').addEventListener('click', (event) => {
    const button = event.target.closest('[data-event-action="register"]');
    if (button) registerFor(button.dataset.eventId);
  });
  $('#dialog-close').addEventListener('click', () => $('#event-dialog').close());
  $('#event-dialog').addEventListener('click', (event) => {
    if (event.target === $('#event-dialog')) $('#event-dialog').close();
  });
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-view]');
    if (button) setView(button.dataset.view);
  });
  $('#profile-select').value = state.email;
  $('#profile-select').addEventListener('change', (event) => {
    state.email = event.target.value;
    localStorage.setItem('campusconnect-email', state.email);
    loadData();
  });
  $('#retry-load').addEventListener('click', loadData);
  $('#mobile-menu').addEventListener('click', () => {
    const nav = $('#mobile-nav');
    nav.hidden = !nav.hidden;
    $('#mobile-menu').setAttribute('aria-expanded', String(!nav.hidden));
  });
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault(); $('#search-input').focus();
    }
  });

  setToday();
  loadData();
})();
