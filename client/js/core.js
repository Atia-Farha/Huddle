const CATEGORIES = ['Technology', 'Education', 'Business', 'Networking', 'Workshop', 'Conference', 'Community', 'Entertainment', 'Other'];
const COVERS = [
    { id: 'cover-indigo', label: 'Cobalt' },
    { id: 'cover-slate', label: 'Slate' },
    { id: 'cover-forest', label: 'Forest' },
    { id: 'cover-amber', label: 'Amber' },
    { id: 'cover-plum', label: 'Plum' },
];
const STORE_KEY = 'huddle_v1';
const BASE = /\/(auth|dashboard)\//.test(location.pathname) ? '../' : '';

if (!document.querySelector('link[href*="font-awesome"]')) {
    const fa = document.createElement('link');
    fa.rel = 'stylesheet';
    fa.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css';
    document.head.appendChild(fa);
}

const ICONS = {
    logo: 'fa-solid fa-calendar-days',
    calendar: 'fa-regular fa-calendar',
    pin: 'fa-solid fa-location-dot',
    video: 'fa-solid fa-video',
    users: 'fa-solid fa-users',
    copy: 'fa-regular fa-copy',
    plus: 'fa-solid fa-plus',
    download: 'fa-solid fa-download',
    qr: 'fa-solid fa-qrcode',
    x: 'fa-solid fa-xmark',
    alert: 'fa-solid fa-circle-exclamation',
    mail: 'fa-regular fa-envelope',
};

const icon = (name, size = 14) => `<i class="${ICONS[name] || ''}" style="font-size:${size}px"></i>`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const uid = (p = 'id') => `${p}-${Math.random().toString(36).slice(2, 8)}`;
const param = (k) => new URLSearchParams(location.search).get(k);

function seedData() {
    return {
        currentUserId: null,
        users: [
            { id: 'u-1', name: 'Alex Rivera', email: 'alex@huddle.events', password: 'password123' },
            { id: 'u-2', name: 'Maya Lin', email: 'maya@huddle.events', password: 'password123' },
        ],
        events: [
            {
                id: 'ev-1',
                organizerId: 'u-1',
                title: 'Design Systems & Raw Web Craft',
                description: 'A hands-on evening session on building fast, accessible SaaS interfaces with semantic HTML, modern CSS tokens, and zero-dependency JavaScript.',
                cover: 'cover-indigo',
                coverUrl: '',
                category: 'Technology',
                startDate: '2027-01-18',
                startTime: '18:00',
                endDate: '2027-01-18',
                endTime: '20:30',
                timezone: 'Asia/Dhaka (UTC+6)',
                format: 'In-person',
                location: 'UIU Innovation Hub, Auditorium 2B',
                onlineLink: '',
                capacity: 50,
                deadline: '2027-01-18T16:00',
                visibility: 'Public',
                status: 'Published',
                createdAt: '2026-12-20T10:00:00Z',
                questions: [
                    { id: 'q-1', label: 'What is your current role?', type: 'Single choice', required: true, options: ['Student', 'Developer', 'Designer', 'Product Manager'] },
                    { id: 'q-2', label: 'What do you hope to learn?', type: 'Short text', required: false, options: [] },
                ],
            },
            {
                id: 'ev-2',
                organizerId: 'u-1',
                title: 'Founder Office Hours: First 100 Users',
                description: 'Candid Q&A on early customer discovery, pricing experiments, and shipping an MVP without over-engineering.',
                cover: 'cover-slate',
                coverUrl: '',
                category: 'Business',
                startDate: '2027-01-24',
                startTime: '20:00',
                endDate: '2027-01-24',
                endTime: '21:30',
                timezone: 'Asia/Dhaka (UTC+6)',
                format: 'Online',
                location: '',
                onlineLink: 'https://meet.huddle.events/founder-hours',
                capacity: 120,
                deadline: '2027-01-24T19:00',
                visibility: 'Public',
                status: 'Published',
                createdAt: '2026-12-22T09:00:00Z',
                questions: [],
            },
            {
                id: 'ev-3',
                organizerId: 'u-2',
                title: 'Practical SQL & Indexing Workshop',
                description: 'Learn how query planners work, when composite indexes help, and how to diagnose slow queries on real datasets.',
                cover: 'cover-forest',
                coverUrl: '',
                category: 'Workshop',
                startDate: '2027-02-02',
                startTime: '15:00',
                endDate: '2027-02-02',
                endTime: '17:30',
                timezone: 'Asia/Dhaka (UTC+6)',
                format: 'Hybrid',
                location: 'Room 404, Engineering Block',
                onlineLink: 'https://meet.huddle.events/sql-workshop',
                capacity: 40,
                deadline: '2027-02-01T23:59',
                visibility: 'Public',
                status: 'Published',
                createdAt: '2026-12-24T14:00:00Z',
                questions: [{ id: 'q-3', label: 'Which topics interest you?', type: 'Multiple choice', required: false, options: ['B-Tree Indexes', 'Query Plans', 'Migrations'] }],
            },
            {
                id: 'ev-4',
                organizerId: 'u-1',
                title: 'Sunday Community Coffee & Code',
                description: 'Casual morning coworking for developers, designers, and students. Show what you are building and meet peers.',
                cover: 'cover-amber',
                coverUrl: '',
                category: 'Community',
                startDate: '2027-02-07',
                startTime: '10:00',
                endDate: '2027-02-07',
                endTime: '12:30',
                timezone: 'Asia/Dhaka (UTC+6)',
                format: 'In-person',
                location: 'North End Roasters, Banani',
                onlineLink: '',
                capacity: 25,
                deadline: '',
                visibility: 'Public',
                status: 'Published',
                createdAt: '2026-12-25T11:30:00Z',
                questions: [],
            },
            {
                id: 'ev-5',
                organizerId: 'u-1',
                title: 'Q1 Core Team Planning Sync',
                description: 'Internal planning session for organizers and volunteers. Accessible only via direct link.',
                cover: 'cover-plum',
                coverUrl: '',
                category: 'Networking',
                startDate: '2027-01-12',
                startTime: '19:00',
                endDate: '2027-01-12',
                endTime: '20:00',
                timezone: 'Asia/Dhaka (UTC+6)',
                format: 'Online',
                location: '',
                onlineLink: 'https://meet.huddle.events/q1-sync',
                capacity: 15,
                deadline: '',
                visibility: 'Unlisted',
                status: 'Published',
                createdAt: '2026-12-19T08:00:00Z',
                questions: [],
            },
        ],
        registrations: [
            { id: 'reg-101', eventId: 'ev-1', name: 'Nadia Karim', email: 'nadia@example.com', phone: '+880 1711-000101', status: 'Checked In', ticketCode: 'HUD-101-A9K', registeredAt: '2026-12-21T12:15:00Z', checkedInAt: '2026-12-26T09:00:00Z', answers: { 'q-1': 'Designer', 'q-2': 'Token architecture' } },
            { id: 'reg-102', eventId: 'ev-1', name: 'Tariq Hasan', email: 'tariq@example.com', phone: '+880 1812-000202', status: 'Checked In', ticketCode: 'HUD-102-B4M', registeredAt: '2026-12-22T14:20:00Z', checkedInAt: '2026-12-26T09:12:00Z', answers: { 'q-1': 'Developer', 'q-2': 'Vanilla JS routing' } },
            { id: 'reg-103', eventId: 'ev-1', name: 'Sadia Rahman', email: 'sadia@example.com', phone: '', status: 'Confirmed', ticketCode: 'HUD-103-C7P', registeredAt: '2026-12-23T09:40:00Z', checkedInAt: null, answers: { 'q-1': 'Student', 'q-2': 'Accessibility basics' } },
            { id: 'reg-104', eventId: 'ev-1', name: 'Farhan Ahmed', email: 'farhan@example.com', phone: '+880 1911-000404', status: 'Cancelled', ticketCode: 'HUD-104-D2X', registeredAt: '2026-12-23T16:10:00Z', checkedInAt: null, answers: { 'q-1': 'Product Manager', 'q-2': '' } },
            { id: 'reg-201', eventId: 'ev-2', name: 'Rafiul Islam', email: 'rafiul@example.com', phone: '', status: 'Confirmed', ticketCode: 'HUD-201-E8Q', registeredAt: '2026-12-24T18:05:00Z', checkedInAt: null, answers: {} },
        ],
        notifications: [
            { id: 'n-1', eventId: 'ev-1', to: 'sadia@example.com', subject: 'Registration Confirmed: Design Systems & Raw Web Craft', sentAt: '2026-12-23T09:40:00Z' },
            { id: 'n-2', eventId: 'ev-1', to: 'farhan@example.com', subject: 'Cancellation Confirmed: Design Systems & Raw Web Craft', sentAt: '2026-12-24T11:00:00Z' },
        ],
    };
}

let state = (() => {
    try {
        const saved = localStorage.getItem(STORE_KEY);
        return saved ? JSON.parse(saved) : seedData();
    } catch {
        return seedData();
    }
})();

const save = () => {
    try {
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {}
};
const currentUser = () => state.users.find((u) => u.id === state.currentUserId) || null;
const eventRegs = (id) => state.registrations.filter((r) => r.eventId === id);
const activeRegs = (id) => eventRegs(id).filter((r) => r.status === 'Confirmed' || r.status === 'Checked In');

function getRegState(ev) {
    if (ev.status === 'Cancelled') return { open: false, label: 'Cancelled', reason: 'This event has been cancelled by the organizer.' };
    if (ev.status === 'Completed') return { open: false, label: 'Completed', reason: 'This event has already ended.' };
    const now = new Date();
    if (new Date(`${ev.endDate}T${ev.endTime}`) < now) return { open: false, label: 'Closed', reason: 'Event has ended.' };
    if (ev.deadline && new Date(ev.deadline) < now) return { open: false, label: 'Closed', reason: 'Registration deadline has passed.' };
    if (!ev.deadline && new Date(`${ev.startDate}T${ev.startTime}`) < now) return { open: false, label: 'Closed', reason: 'Event has already started.' };
    if (ev.capacity && activeRegs(ev.id).length >= Number(ev.capacity)) return { open: false, label: 'Full', reason: 'All seats have been filled.' };
    return { open: true, label: 'Open', reason: '' };
}

function seatsLeft(ev) {
    return ev.capacity ? Math.max(0, Number(ev.capacity) - activeRegs(ev.id).length) : 'Unlimited';
}

function fmtDate(d, t) {
    if (!d) return '—';
    const dt = new Date(`${d}T${t || '00:00'}`);
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + (t ? ` ${dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : '');
}

function coverStyle(ev) {
    return ev.coverUrl ? `style="background-image:linear-gradient(to top,rgba(20,20,19,.65),rgba(20,20,19,.1)),url('${esc(ev.coverUrl)}')"` : '';
}

function eventCard(ev) {
    const rs = getRegState(ev);
    const left = seatsLeft(ev);
    return `
    <a href="${BASE}event.html?id=${ev.id}" class="event-card">
      <div class="event-cover ${ev.coverUrl ? '' : esc(ev.cover)}" ${coverStyle(ev)}>
        <span class="badge" style="background:rgba(255,255,255,0.92);color:var(--ink);border:none">${esc(ev.category)}</span>
      </div>
      <div class="event-card-body">
        <div class="row-between">
          <span class="mono faint" style="font-size:12px">${esc(fmtDate(ev.startDate, ev.startTime))}</span>
          <span class="badge ${rs.open ? 'badge-open' : 'badge-danger'}">${esc(rs.label)}</span>
        </div>
        <h3 style="font-size:1.05rem">${esc(ev.title)}</h3>
        <p class="muted" style="font-size:13.5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(ev.description)}</p>
        <div class="event-card-footer muted">
          <span class="row" style="gap:6px">${ev.format === 'Online' ? icon('video', 14) : icon('pin', 14)} ${esc(ev.format === 'Online' ? 'Online' : ev.location || ev.format)}</span>
          <span class="mono" style="font-size:12px">${left === 'Unlimited' ? 'Open seats' : `${left} left`}</span>
        </div>
      </div>
    </a>`;
}

function qrSvg(code, size = 128) {
    const n = 21;
    let hash = 0;
    for (let i = 0; i < code.length; i++) hash = ((hash << 5) - hash + code.charCodeAt(i)) | 0;
    const cells = [];
    const isF = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    const fOn = (r, c) => {
        const lr = r >= n - 7 ? r - (n - 7) : r,
            lc = c >= n - 7 ? c - (n - 7) : c;
        return lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
    };
    for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++) {
            const on = isF(r, c) ? fOn(r, c) : Math.abs(Math.sin(hash * 0.01 + r * 12.9898 + c * 78.233) * 43758.5453) % 1 > 0.48;
            if (on) cells.push(`<rect x="${c}" y="${r}" width="1" height="1"/>`);
        }
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${n} ${n}" fill="#141413" style="background:#fff;padding:6px;border:1px solid var(--border);border-radius:8px">${cells.join('')}</svg>`;
}

function toast(msg) {
    let root = document.getElementById('toast-root');
    if (!root) {
        root = document.createElement('div');
        root.id = 'toast-root';
        document.body.appendChild(root);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => el.remove(), 3200);
}

function openModal(title, bodyHtml) {
    let root = document.getElementById('modal-root');
    if (!root) {
        root = document.createElement('div');
        root.id = 'modal-root';
        document.body.appendChild(root);
    }
    root.innerHTML = `
    <div class="modal-backdrop" data-close-modal>
      <div class="modal-card stack-md">
        <div class="row-between"><h3>${esc(title)}</h3><button type="button" class="btn btn-ghost btn-sm" data-close-modal>${icon('x')}</button></div>
        ${bodyHtml}
      </div>
    </div>`;
}
const closeModal = () => {
    const r = document.getElementById('modal-root');
    if (r) r.innerHTML = '';
};

function logEmail(eventId, to, subject) {
    state.notifications.unshift({ id: uid('n'), eventId, to, subject, sentAt: new Date().toISOString() });
    save();
}

function exportCsv(ev) {
    const rows = [['Name', 'Email', 'Phone', 'Status', 'Ticket Code', 'Registered At', 'Checked In At'], ...eventRegs(ev.id).map((r) => [r.name, r.email, r.phone || '', r.status, r.ticketCode, r.registeredAt, r.checkedInAt || ''])];
    const csv = rows.map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `${ev.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-attendees.csv`;
    a.click();
    toast('Attendee CSV exported.');
}

function requireAuth() {
    if (!currentUser()) {
        location.href = `${BASE}auth/login.html`;
        return false;
    }
    return true;
}

/* Auto-mount shared chrome (Public Navbar/Footer OR Dashboard SaaS Shell) */
document.addEventListener('DOMContentLoaded', () => {
    const user = currentUser();
    const isDash = /\/dashboard\//.test(location.pathname);

    if (isDash) {
        const page = document.body.dataset.page || '';
        const main = document.getElementById('main');
        const act = (p) => (page === p ? 'active' : '');
        const shell = document.createElement('div');
        shell.className = 'dash-shell';
        shell.innerHTML = `
          <div class="dash-mobile-bar">
            <a href="${BASE}index.html" class="brand"><span class="brand-mark">${icon('logo', 15)}</span><span>Huddle</span></a>
            <button type="button" class="btn btn-sm" id="dash-menu-btn"><i class="fa-solid fa-bars"></i> Menu</button>
          </div>
          <aside class="dash-sidebar" id="dash-sidebar">
            <a href="${BASE}index.html" class="brand" style="padding:4px 8px"><span class="brand-mark">${icon('logo', 15)}</span><span>Huddle</span></a>
            <nav class="dash-nav">
              <a href="index.html" class="dash-link ${act('dashboard')}"><i class="fa-solid fa-house"></i> Overview</a>
              <a href="events.html" class="dash-link ${act('my-events')} ${act('manage')}"><i class="fa-regular fa-calendar"></i> My Events</a>
              <a href="event-form.html" class="dash-link ${act('event-form')}"><i class="fa-solid fa-plus"></i> Create Event</a>
              <a href="settings.html" class="dash-link ${act('settings')}"><i class="fa-solid fa-gear"></i> Settings</a>
            </nav>
            <div class="dash-sidebar-foot stack-sm">
              <a href="${BASE}discover.html" class="dash-link"><i class="fa-regular fa-compass"></i> Public Discover</a>
              ${user ? `<div style="padding:6px 10px"><div style="font-size:13px;font-weight:600">${esc(user.name)}</div><div class="faint truncate" style="font-size:12px">${esc(user.email)}</div></div>` : ''}
              <button type="button" class="btn btn-sm btn-block" id="logout-btn"><i class="fa-solid fa-arrow-right-from-bracket"></i> Log out</button>
            </div>
          </aside>
          <div class="dash-content"></div>`;
        if (main) {
            main.parentNode.insertBefore(shell, main);
            shell.querySelector('.dash-content').appendChild(main);
        }
        return;
    }

    const header = document.createElement('header');
    header.className = 'topbar';
    header.innerHTML = `
    <div class="container topbar-inner">
      <a href="${BASE}index.html" class="brand"><span class="brand-mark">${icon('logo', 16)}</span><span>Huddle</span></a>
      <nav class="nav-links">
        <a href="${BASE}index.html" class="nav-link">Home</a>
        <a href="${BASE}index.html#features" class="nav-link">Features</a>
        <a href="${BASE}discover.html" class="nav-link">Discover</a>
      </nav>
      <div class="row" style="gap:8px">
        ${
            user
                ? `<a href="${BASE}dashboard/index.html" class="btn btn-primary btn-sm">Dashboard</a>`
                : `<a href="${BASE}auth/login.html" class="btn btn-sm">Sign in</a>
                   <a href="${BASE}auth/signup.html" class="btn btn-primary btn-sm">Sign up</a>`
        }
      </div>
    </div>`;
    document.body.prepend(header);

    const footer = document.createElement('footer');
    footer.className = 'footer';
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="stack-xs">
            <a href="${BASE}index.html" class="brand"><span class="brand-mark">${icon('logo', 14)}</span><span>Huddle</span></a>
            <p class="muted" style="max-width:30ch;font-size:13.5px">An event management & discovery platform.</p>
          </div>
          <div class="footer-col">
            <strong>Platform</strong>
            <a href="${BASE}index.html">Home</a>
            <a href="${BASE}index.html#features">All features</a>
            <a href="${BASE}discover.html">Discover events</a>
          </div>
          <div class="footer-col">
            <strong>Account</strong>
            <a href="${BASE}auth/login.html">Sign in</a>
            <a href="${BASE}auth/signup.html">Sign up</a>
          </div>
        </div>
        <p class="footer-bottom">
          &copy; 2026 Huddle. All rights reserved.
        </p>
      </div>`;
    document.body.appendChild(footer);
});

document.addEventListener('click', (e) => {
    if (e.target.closest('#dash-menu-btn')) document.getElementById('dash-sidebar')?.classList.toggle('open');
    if (e.target.closest('[data-close-modal]') && (e.target.hasAttribute('data-close-modal') || e.target.closest('button[data-close-modal]'))) closeModal();
    if (e.target.closest('#logout-btn')) {
        state.currentUserId = null;
        save();
        location.href = `${BASE}index.html`;
    }
    const copyBtn = e.target.closest('#copy-event-url');
    if (copyBtn) {
        navigator.clipboard?.writeText(copyBtn.dataset.url);
        toast('Event link copied to clipboard.');
    }
});
