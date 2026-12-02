import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const PROFILE_KEY = 'campusconnect-email';
const DEFAULT_EMAIL = 'student1@campus.edu';
const CATEGORIES = [
  { value: 'All', label: 'Everything' },
  { value: 'AI', label: '✳　AI' },
  { value: 'Robotics', label: '⌁　Robotics' },
  { value: 'Open Source', label: '↗　Open source' },
  { value: 'Design', label: '◌　Design' },
];

function initialEmail() {
  try {
    return localStorage.getItem(PROFILE_KEY) || DEFAULT_EMAIL;
  } catch {
    return DEFAULT_EMAIL;
  }
}

function categoryKey(event) {
  const key = String(event.cover_key || event.category || '').toLowerCase();
  if (key.includes('robot')) return 'robotics';
  if (key.includes('source') || key.includes('code')) return 'opensource';
  if (key.includes('design')) return 'design';
  return 'ai';
}

function friendlyDate(value, includeYear = false) {
  if (!value) return 'Date to be announced';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
  }).format(date);
}

function friendlyTime(value) {
  if (!value) return 'Time to be announced';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function remainingSeats(event) {
  if (event.remaining != null) return Number(event.remaining);
  return Math.max(0, Number(event.capacity || 0) - Number(event.registered_count || 0));
}

function Icon({ name }) {
  const paths = {
    calendar: <><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9h17" /></>,
    pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.1" /></>,
    people: <><path d="M16 20v-1.4a3.6 3.6 0 0 0-3.6-3.6H7.6A3.6 3.6 0 0 0 4 18.6V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM16 4.3a3.5 3.5 0 0 1 0 6.7M17.1 15h.8a3.1 3.1 0 0 1 3.1 3.1V20" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}

function EventArt({ event, className = '' }) {
  const key = categoryKey(event);
  const glyph = { ai: 'AI', robotics: '⌁', opensource: '</>', design: '◌' }[key];
  return (
    <div className={`event-art ${key} ${className}`} aria-hidden="true">
      <span className="art-label">CampusConnect · {event.category || 'Campus'}</span>
      <span className="art-glyph">{glyph}</span>
      <span className="art-sticker">{event.organizer || 'Campus club'}</span>
    </div>
  );
}

function EventCard({ event, joined, busy, onRegister, onDetails }) {
  const key = categoryKey(event);
  const remaining = remainingSeats(event);
  const closed = event.status !== 'open' || remaining <= 0;
  const note = closed ? 'Full' : remaining <= 6 ? `${remaining} spots left` : `${remaining} spots open`;

  return (
    <article className="event-card">
      <EventArt event={event} />
      <div className="event-body">
        <div className="event-topline">
          <span className={`category-tag ${key}`}>{event.category || 'Campus'}</span>
          <span className={`capacity-note ${remaining <= 6 ? 'low' : ''}`}>{note}</span>
        </div>
        <h3 className="event-title" title={event.title}>{event.title}</h3>
        <p className="event-summary">{event.description || 'Meet your campus community and try something new.'}</p>
        <div className="event-meta">
          <span className="meta-piece"><Icon name="calendar" /><span>{friendlyDate(event.event_date)}</span></span>
          <span className="meta-piece"><Icon name="pin" /><span>{event.location || 'Campus location to be announced'}</span></span>
        </div>
      </div>
      <div className="event-footer">
        <button className="button-register" type="button" onClick={() => onRegister(event.id)} disabled={joined || closed || busy}>
          {busy ? 'Saving your spot…' : joined ? '✓ You’re going' : closed ? 'Registration closed' : <>Save my spot <span aria-hidden="true">→</span></>}
        </button>
        <button className="details-button" type="button" onClick={() => onDetails(event.id)} aria-label={`View details for ${event.title}`}>↗</button>
      </div>
    </article>
  );
}

function RegistrationRow({ item, busy, onCancel }) {
  const event = item.event;
  return (
    <article className="registration-row">
      <EventArt event={event} />
      <div className="registration-info">
        <h3>{event.title}</h3>
        <p className="reg-meta">
          <span>{friendlyDate(event.event_date, true)} · {friendlyTime(event.event_date)}</span>
          <span>{event.location || 'Campus'}</span>
        </p>
        <span className="registration-status">You’re registered</span>
      </div>
      <button className="cancel-button" type="button" onClick={() => onCancel(event.id)} disabled={busy}>
        {busy ? 'Cancelling…' : 'Cancel spot'}
      </button>
    </article>
  );
}

function EventDetails({ event, joined, busy, onRegister }) {
  const key = categoryKey(event);
  const remaining = remainingSeats(event);
  const canJoin = event.status === 'open' && remaining > 0 && !joined;
  return (
    <>
      <div className="dialog-art"><EventArt event={event} /></div>
      <div className="dialog-body">
        <span className={`category-tag ${key}`}>{event.category || 'Campus'}</span>
        <h2 id="dialog-title">{event.title}</h2>
        <p>{event.description || 'Meet your campus community and try something new.'}</p>
        <div className="dialog-organizer">
          <span className="organizer-avatar" aria-hidden="true">✳</span>
          <span>Hosted by <strong>{event.organizer || 'Campus club'}</strong></span>
        </div>
        <div className="dialog-facts">
          <div className="dialog-fact"><span>WHEN</span><strong>{friendlyDate(event.event_date, true)} · {friendlyTime(event.event_date)}</strong></div>
          <div className="dialog-fact"><span>WHERE</span><strong>{event.location || 'Campus location to be announced'}</strong></div>
          <div className="dialog-fact"><span>ROOM FOR</span><strong>{remaining} more people</strong></div>
          <div className="dialog-fact"><span>YOU’LL MEET</span><strong>{Number(event.registered_count || 0)} campus folks</strong></div>
        </div>
        <button className="button-register" type="button" onClick={() => onRegister(event.id)} disabled={!canJoin || busy}>
          {busy ? 'Saving your spot…' : joined ? '✓ You’re registered' : canJoin ? <>Save my spot <span aria-hidden="true">→</span></> : 'Registration closed'}
        </button>
      </div>
    </>
  );
}

export default function App() {
  const [email, setEmail] = useState(initialEmail);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('soonest');
  const [view, setView] = useState('discover');
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [dataSource, setDataSource] = useState('preview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyIds, setBusyIds] = useState(() => new Set());
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [toast, setToast] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchRef = useRef(null);
  const dialogRef = useRef(null);

  const request = useCallback(async (path, options = {}) => {
    const headers = new Headers(options.headers || {});
    headers.set('X-Student-Email', email);
    if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    const response = await fetch(path, { ...options, headers });
    if (response.status === 204) return null;
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.detail || 'Something went wrong. Please try again.');
    return body;
  }, [email]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [health, profile, eventResult, registrationResult] = await Promise.all([
        request('/api/health'),
        request('/api/me'),
        request('/api/events'),
        request('/api/registrations'),
      ]);
      setDataSource(health.data_source || eventResult.data_source || 'supabase');
      setEvents(eventResult.items || []);
      setRegistrations(registrationResult.items || []);
      if (profile.email && profile.email !== email) setEmail(profile.email);
    } catch (loadError) {
      setError(loadError.message || 'Check that the CampusConnect server is running, then try again.');
      setEvents([]);
      setRegistrations([]);
    } finally {
      setLoading(false);
    }
  }, [email, request]);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedEvent && !dialog.open) dialog.showModal();
    if (!selectedEvent && dialog.open) dialog.close();
  }, [selectedEvent]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const visibleEvents = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const items = events.filter((event) => {
      const inCategory = category === 'All' || String(event.category || '').toLowerCase() === category.toLowerCase();
      const inSearch = !needle || [event.title, event.category, event.description, event.location, event.organizer]
        .some((value) => String(value || '').toLowerCase().includes(needle));
      return inCategory && inSearch;
    });
    if (sort === 'popular') items.sort((a, b) => Number(b.registered_count || 0) - Number(a.registered_count || 0));
    else if (sort === 'available') items.sort((a, b) => remainingSeats(b) - remainingSeats(a));
    else items.sort((a, b) => new Date(a.event_date || '9999-12-31') - new Date(b.event_date || '9999-12-31'));
    return items;
  }, [events, category, search, sort]);

  const joinedIds = useMemo(() => new Set(registrations.map((item) => String(item.event?.id))), [registrations]);
  const openSeats = events.reduce((total, event) => total + remainingSeats(event), 0);
  const today = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', weekday: 'long', month: 'short', day: 'numeric',
  }).format(new Date());

  const changeView = (nextView) => {
    setView(nextView);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const changeEmail = (nextEmail) => {
    setEmail(nextEmail);
    try { localStorage.setItem(PROFILE_KEY, nextEmail); } catch { /* local storage can be unavailable in private browsing */ }
  };

  const showDetails = (eventId) => {
    setSelectedEvent(events.find((event) => String(event.id) === String(eventId)) || null);
  };

  const setBusy = (eventId, busy) => {
    setBusyIds((current) => {
      const next = new Set(current);
      if (busy) next.add(String(eventId));
      else next.delete(String(eventId));
      return next;
    });
  };

  const registerFor = async (eventId) => {
    setBusy(eventId, true);
    try {
      await request(`/api/events/${encodeURIComponent(eventId)}/registrations`, {
        method: 'POST', body: JSON.stringify({}),
      });
      setToast({ message: 'You’re on the list. See you there!', kind: 'success' });
      setSelectedEvent(null);
      await loadData();
    } catch (actionError) {
      setToast({ message: actionError.message, kind: 'error' });
      await loadData();
    } finally {
      setBusy(eventId, false);
    }
  };

  const cancelFor = async (eventId) => {
    setBusy(eventId, true);
    try {
      await request(`/api/events/${encodeURIComponent(eventId)}/registrations`, { method: 'DELETE' });
      setToast({ message: 'Your spot has been released.', kind: 'success' });
      await loadData();
    } catch (actionError) {
      setToast({ message: actionError.message, kind: 'error' });
      await loadData();
    } finally {
      setBusy(eventId, false);
    }
  };

  const clearFilters = () => {
    setCategory('All');
    setSearch('');
  };

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#discover" aria-label="CampusConnect home" onClick={() => changeView('discover')}>
            <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M16 4.5 27.5 11v10L16 27.5 4.5 21V11L16 4.5Z" /><path d="M10.3 16h11.4M16 10.3v11.4" /></svg></span>
            <span>campus<span className="brand-strong">connect</span></span>
          </a>
          <nav className="primary-nav" aria-label="Main navigation">
            <button className={`nav-link ${view === 'discover' ? 'active' : ''}`} type="button" onClick={() => changeView('discover')} aria-current={view === 'discover' ? 'page' : undefined}>
              <span className="nav-dot" />Discover
            </button>
            <button className={`nav-link ${view === 'registrations' ? 'active' : ''}`} type="button" onClick={() => changeView('registrations')} aria-current={view === 'registrations' ? 'page' : undefined}>
              My registrations <span className="nav-count">{registrations.length}</span>
            </button>
          </nav>
          <div className="profile-wrap">
            <span className="profile-avatar" aria-hidden="true">{email.slice(0, 1).toUpperCase()}</span>
            <label className="sr-only" htmlFor="profile-select">Preview student profile</label>
            <select id="profile-select" className="profile-select" value={email} onChange={(event) => changeEmail(event.target.value)} aria-label="Student profile">
              <option value="student1@campus.edu">student1@campus.edu</option>
              <option value="student2@campus.edu">student2@campus.edu</option>
            </select>
            <svg className="chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
          </div>
          <button className="mobile-menu" type="button" aria-label="Open navigation" aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}><span /><span /></button>
        </div>
        {mobileOpen && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            <button className={`nav-link ${view === 'discover' ? 'active' : ''}`} type="button" onClick={() => changeView('discover')}>Discover</button>
            <button className={`nav-link ${view === 'registrations' ? 'active' : ''}`} type="button" onClick={() => changeView('registrations')}>My registrations</button>
          </nav>
        )}
      </header>

      <main id="main-content" className="page-shell">
        {dataSource === 'preview' && !loading && (
          <div className="preview-note"><span className="preview-pulse" /> Preview mode <span className="preview-divider">·</span> Registrations are saved for this session</div>
        )}
        <section className="welcome-row" aria-labelledby="welcome-title">
          <div>
            <p className="eyebrow"><span className="eyebrow-sparkle" aria-hidden="true">✳</span> YOUR CAMPUS, IN GOOD COMPANY</p>
            <h1 id="welcome-title">Make this week <span>count.</span></h1>
            <p className="welcome-copy">Good things happen when you show up. Find a workshop, meet your people, and try something new.</p>
          </div>
          <div className="welcome-date" aria-label="Today's date">
            <span className="date-kicker">YOUR CAMPUS CALENDAR</span>
            <span className="date-today">{today}</span>
            <span className="date-caption">A little time well spent.</span>
            <span className="date-flower" aria-hidden="true">✳</span>
          </div>
        </section>

        <section className="quick-stats" aria-label="Campus event overview">
          <div className="stat-card stat-highlight"><span className="stat-icon violet-icon" aria-hidden="true">✦</span><div><span className="stat-number">{loading ? '—' : events.length}</span><span className="stat-label">events to explore</span></div><span className="stat-arrow" aria-hidden="true">↗</span></div>
          <div className="stat-card"><span className="stat-icon mint-icon" aria-hidden="true">⌁</span><div><span className="stat-number">{loading ? '—' : openSeats}</span><span className="stat-label">open spots waiting</span></div></div>
          <div className="stat-card"><span className="stat-icon peach-icon" aria-hidden="true">♡</span><div><span className="stat-number">{loading ? '—' : registrations.length}</span><span className="stat-label">things you’re joining</span></div></div>
        </section>

        {view === 'discover' ? (
          <section className="view-panel" aria-labelledby="events-title">
            <div className="section-heading">
              <div><p className="eyebrow section-eyebrow">PICK YOUR NEXT THING</p><h2 id="events-title">Happening on campus</h2><p className="section-copy">Little plans can lead to big ideas.</p></div>
              <div className="section-controls"><label className="sort-wrap"><span className="sr-only">Sort events</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="soonest">Soonest first</option><option value="popular">Most popular</option><option value="available">Most spots</option></select><svg className="chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></label></div>
            </div>
            <div className="filter-row">
              <label className="search-box"><Icon name="search" /><input ref={searchRef} type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search events, clubs, places…" autoComplete="off" aria-label="Search campus events" /><kbd>⌘ K</kbd></label>
              <div className="category-filters" role="group" aria-label="Filter by category">
                {CATEGORIES.map((item) => <button key={item.value} className={`filter-chip ${category === item.value ? 'selected' : ''}`} type="button" onClick={() => setCategory(item.value)} aria-pressed={category === item.value}>{item.label}</button>)}
              </div>
            </div>
            <div className="results-meta"><span>{loading ? 'Finding events…' : error ? 'Events unavailable' : `${visibleEvents.length} ${visibleEvents.length === 1 ? 'lovely thing' : 'lovely things'} to do`}</span><span className="results-note"><span className="live-dot" />Fresh from your campus</span></div>
            {error ? (
              <div className="error-state" role="alert"><span className="error-mark">!</span><div><h3>We couldn’t load the events</h3><p>{error}</p></div><button className="button-secondary" type="button" onClick={loadData}>Try again</button></div>
            ) : (
              <div className="events-grid" aria-live="polite" aria-busy={loading}>
                {visibleEvents.map((event) => <EventCard key={event.id} event={event} joined={joinedIds.has(String(event.id))} busy={busyIds.has(String(event.id))} onRegister={registerFor} onDetails={showDetails} />)}
              </div>
            )}
            {!loading && !error && visibleEvents.length === 0 && (
              <div className="empty-state"><span className="empty-illustration" aria-hidden="true">⌕</span><h3>No events found</h3><p>Try another search or clear your category filter.</p><button className="text-button" type="button" onClick={clearFilters}>Clear filters <span>→</span></button></div>
            )}
          </section>
        ) : (
          <section className="view-panel registrations-panel" aria-labelledby="registrations-title">
            <div className="section-heading registration-heading"><div><p className="eyebrow section-eyebrow">YOUR PLANS, ALL TOGETHER</p><h2 id="registrations-title">My registrations</h2><p className="section-copy">You showed up for yourself. That’s a good start.</p></div><button className="button-secondary" type="button" onClick={() => changeView('discover')}><span aria-hidden="true">←</span> Explore events</button></div>
            {error ? (
              <div className="error-state" role="alert"><span className="error-mark">!</span><div><h3>We couldn’t load your registrations</h3><p>{error}</p></div><button className="button-secondary" type="button" onClick={loadData}>Try again</button></div>
            ) : loading ? (
              <p className="section-copy" aria-live="polite">Loading your registrations…</p>
            ) : registrations.length > 0 ? (
              <div className="registrations-list" aria-live="polite" aria-busy={loading}>
                {registrations.map((item) => <RegistrationRow key={item.event.id} item={item} busy={busyIds.has(String(item.event.id))} onCancel={cancelFor} />)}
              </div>
            ) : (
              <div className="empty-state registrations-empty"><span className="empty-illustration heart-illustration" aria-hidden="true">♡</span><h3>Your next good plan is out there</h3><p>When you register for an event, it will show up here.</p><button className="button-primary" type="button" onClick={() => changeView('discover')}>Explore events <span>→</span></button></div>
            )}
          </section>
        )}

        <footer className="site-footer"><a className="footer-brand" href="#discover" onClick={() => changeView('discover')}>campus<span>connect</span></a><span>Made for the moments between classes.</span><span className="footer-orbit" aria-hidden="true">✳</span></footer>
      </main>

      <dialog className="event-dialog" ref={dialogRef} aria-labelledby="dialog-title" onClose={() => setSelectedEvent(null)} onClick={(event) => { if (event.target === event.currentTarget) setSelectedEvent(null); }}>
        <button className="dialog-close" type="button" onClick={() => setSelectedEvent(null)} aria-label="Close event details">×</button>
        {selectedEvent && <EventDetails event={selectedEvent} joined={joinedIds.has(String(selectedEvent.id))} busy={busyIds.has(String(selectedEvent.id))} onRegister={registerFor} />}
      </dialog>
      {toast && <div className={`toast-region`} role="status" aria-live="polite"><div className={`toast ${toast.kind === 'error' ? 'error' : ''}`}><span aria-hidden="true">{toast.kind === 'error' ? '!' : '✓'}</span><span>{toast.message}</span></div></div>}
    </>
  );
}
