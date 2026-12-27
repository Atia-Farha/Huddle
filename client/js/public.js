/* Huddle Public & Auth Page Logic */
document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    const main = document.getElementById('main');
    if (!main) return;

    if (page === 'home') {
        const pub = state.events.filter((e) => e.visibility === 'Public' && e.status === 'Published');
        document.getElementById('upcoming-grid').innerHTML = pub.slice(0, 6).map(eventCard).join('');
    }

    if (page === 'discover') {
        let filter = { q: '', category: param('category') || 'All', format: 'All' };
        const qEl = document.getElementById('disc-q');
        const fmtEl = document.getElementById('disc-fmt');
        const catsEl = document.getElementById('disc-cats');
        const gridEl = document.getElementById('disc-grid');
        const countEl = document.getElementById('disc-count');

        const draw = () => {
            const pub = state.events.filter((e) => e.visibility === 'Public' && e.status === 'Published');
            const q = filter.q.trim().toLowerCase();
            const list = pub.filter((e) => {
                const org = state.users.find((u) => u.id === e.organizerId)?.name || '';
                return (!q || [e.title, e.description, e.category, e.location, org].join(' ').toLowerCase().includes(q)) && (filter.category === 'All' || e.category === filter.category) && (filter.format === 'All' || e.format === filter.format);
            });
            countEl.textContent = `${list.length} event${list.length === 1 ? '' : 's'}`;
            catsEl.innerHTML = ['All', ...CATEGORIES].map((c) => `<button type="button" class="pill ${filter.category === c ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
            gridEl.innerHTML = list.length ? list.map(eventCard).join('') : `<div class="panel stack-sm" style="grid-column:1/-1;text-align:center;padding:48px 24px"><h3>No matching events</h3><p class="muted">Try another search or category.</p></div>`;
        };

        qEl.addEventListener('input', () => {
            filter.q = qEl.value;
            draw();
        });
        fmtEl.addEventListener('change', () => {
            filter.format = fmtEl.value;
            draw();
        });
        catsEl.addEventListener('click', (e) => {
            const b = e.target.closest('[data-cat]');
            if (b) {
                filter.category = b.dataset.cat;
                draw();
            }
        });
        draw();
    }

    if (page === 'event') {
        const ev = state.events.find((e) => e.id === param('id'));
        if (!ev) {
            main.innerHTML = `<div class="container panel"><h2>Event not found</h2><a href="discover.html" class="btn" style="margin-top:12px">Back to Discover</a></div>`;
            return;
        }
        const org = state.users.find((u) => u.id === ev.organizerId);
        const rs = getRegState(ev);
        const left = seatsLeft(ev);
        const isOwner = currentUser()?.id === ev.organizerId;
        const url = location.href;

        main.innerHTML = `
      <div class="container stack-md">
        ${ev.status === 'Cancelled' ? `<div class="notice notice-danger">${icon('alert')} <div><strong>Event Cancelled.</strong> ${esc(rs.reason)}</div></div>` : ''}
        ${!rs.open && ev.status !== 'Cancelled' ? `<div class="notice notice-warn">${icon('alert')} <div><strong>Registration Closed.</strong> ${esc(rs.reason)}</div></div>` : ''}
        ${ev.visibility === 'Unlisted' ? `<div class="notice">${icon('alert')} <div>This event is <strong>Unlisted</strong> and only accessible via its direct link.</div></div>` : ''}

        <div class="event-cover event-cover-lg ${ev.coverUrl ? '' : esc(ev.cover)}" ${coverStyle(ev)}>
          <div class="row">
            <span class="badge" style="background:rgba(255,255,255,0.95);color:var(--ink);border:none">${esc(ev.category)}</span>
            <span class="badge" style="background:rgba(20,20,19,0.75);color:#fff;border:none">${esc(ev.format)}</span>
          </div>
        </div>

        <div class="grid-event">
          <div class="stack-md">
            <div class="stack-xs"><h1>${esc(ev.title)}</h1><p class="muted">Organized by <strong>${esc(org?.name || 'Organizer')}</strong></p></div>
            <div class="panel stack-sm"><h3>About this event</h3><p class="measure" style="white-space:pre-line">${esc(ev.description)}</p></div>
          </div>
          <aside class="panel stack-md">
            <div class="row-between">
              <span class="badge ${rs.open ? 'badge-open' : 'badge-danger'}">Registration ${esc(rs.label)}</span>
              <span class="mono muted" style="font-size:13px">${left === 'Unlimited' ? 'Unlimited seats' : `${left} of ${ev.capacity} left`}</span>
            </div>
            <div class="stack-sm" style="font-size:14px">
              <div class="row" style="align-items:flex-start">${icon('calendar')}<div><div><strong>${esc(fmtDate(ev.startDate, ev.startTime))}</strong></div><div class="muted" style="font-size:13px">Ends ${esc(fmtDate(ev.endDate, ev.endTime))} · ${esc(ev.timezone)}</div></div></div>
              ${ev.location ? `<div class="row" style="align-items:flex-start">${icon('pin')}<div><strong>Location</strong><div class="muted">${esc(ev.location)}</div></div></div>` : ''}
              ${ev.onlineLink ? `<div class="row" style="align-items:flex-start">${icon('video')}<div><strong>Online Access</strong><div><a href="${esc(ev.onlineLink)}" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline;word-break:break-all">${esc(ev.onlineLink)}</a></div></div></div>` : ''}
              ${ev.deadline ? `<div class="row" style="align-items:flex-start">${icon('users')}<div><strong>Registration Deadline</strong><div class="muted">${esc(new Date(ev.deadline).toLocaleString())}</div></div></div>` : ''}
            </div>
            <div class="stack-xs">
              ${rs.open ? `<a href="register.html?id=${ev.id}" class="btn btn-primary btn-lg btn-block">Register Now</a>` : `<button type="button" class="btn btn-lg btn-block" disabled>Registration Unavailable</button>`}
              <button type="button" class="btn btn-block" id="copy-event-url" data-url="${esc(url)}">${icon('copy', 15)} Copy Event Link</button>
              ${isOwner ? `<a href="dashboard/manage.html?id=${ev.id}" class="btn btn-ghost btn-block">Manage Event</a>` : ''}
            </div>
          </aside>
        </div>
      </div>`;
    }

    if (page === 'register') {
        const ev = state.events.find((e) => e.id === param('id'));
        if (!ev) {
            main.innerHTML = `<div class="container panel">Event not found.</div>`;
            return;
        }
        const rs = getRegState(ev);
        if (!rs.open) {
            main.innerHTML = `<div class="container container-narrow panel stack-md"><h2>Registration Closed</h2><p class="muted">${esc(rs.reason)}</p><div><a href="event.html?id=${ev.id}" class="btn">Back to Event</a></div></div>`;
            return;
        }

        document.getElementById('reg-title').textContent = `Register for ${ev.title}`;
        document.getElementById('reg-sub').textContent = `${fmtDate(ev.startDate, ev.startTime)} · Instant confirmation, no account needed.`;
        document.getElementById('reg-back').href = `event.html?id=${ev.id}`;
        document.getElementById('reg-seats').textContent = seatsLeft(ev) === 'Unlimited' ? 'Unlimited seats' : `${seatsLeft(ev)} seats remaining`;
        document.getElementById('reg-questions').innerHTML = (ev.questions || [])
            .map(
                (q) => `
      <div class="field">
        <label>${esc(q.label)} ${q.required ? '*' : '<span class="muted">(optional)</span>'}</label>
        ${q.type === 'Long text' ? `<textarea name="q_${q.id}" class="textarea" ${q.required ? 'required' : ''}></textarea>` : ''}
        ${q.type === 'Short text' ? `<input name="q_${q.id}" class="input" ${q.required ? 'required' : ''} />` : ''}
        ${q.type === 'Single choice' ? `<select name="q_${q.id}" class="select" ${q.required ? 'required' : ''}><option value="">Select an option</option>${q.options.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select>` : ''}
        ${q.type === 'Multiple choice' ? `<div class="row">${q.options.map((o) => `<label class="row" style="gap:6px;font-weight:400"><input type="checkbox" name="q_${q.id}" value="${esc(o)}"/> ${esc(o)}</label>`).join('')}</div>` : ''}
      </div>`
            )
            .join('');

        document.getElementById('reg-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const email = fd.get('email').trim().toLowerCase();
            const err = document.getElementById('reg-err');
            const cur = getRegState(ev);
            if (!cur.open) {
                err.textContent = cur.reason;
                err.style.display = 'flex';
                return;
            }
            if (activeRegs(ev.id).some((r) => r.email.toLowerCase() === email)) {
                err.textContent = 'This email is already registered for this event.';
                err.style.display = 'flex';
                return;
            }

            const answers = {};
            (ev.questions || []).forEach((q) => {
                answers[q.id] = q.type === 'Multiple choice' ? fd.getAll(`q_${q.id}`) : fd.get(`q_${q.id}`) || '';
            });
            const reg = {
                id: uid('reg'),
                eventId: ev.id,
                name: fd.get('name').trim(),
                email,
                phone: fd.get('phone').trim(),
                status: 'Confirmed',
                ticketCode: `HUD-${Math.random().toString(36).slice(2, 5).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
                registeredAt: new Date().toISOString(),
                checkedInAt: null,
                answers,
            };
            state.registrations.push(reg);
            logEmail(ev.id, email, `Registration Confirmed: ${ev.title}`);
            save();
            location.href = `ticket.html?id=${reg.id}`;
        });
    }

    if (page === 'ticket') {
        const reg = state.registrations.find((r) => r.id === param('id'));
        if (!reg) {
            main.innerHTML = `<div class="container panel">Ticket not found.</div>`;
            return;
        }
        const ev = state.events.find((e) => e.id === reg.eventId);
        main.innerHTML = `
      <div class="container">
        <div class="ticket-box">
          <div class="ticket-head stack-xs">
            <div class="row-between"><span class="badge ${reg.status === 'Cancelled' ? 'badge-cancelled' : 'badge-confirmed'}">${esc(reg.status)}</span><span class="mono muted" style="font-size:12px">${esc(reg.ticketCode)}</span></div>
            <h2 style="margin-top:6px">${esc(ev?.title || 'Event')}</h2>
            <p class="muted" style="font-size:13.5px">${ev ? esc(fmtDate(ev.startDate, ev.startTime)) : ''} · ${esc(ev?.location || ev?.format || '')}</p>
          </div>
          <div class="ticket-body">
            <div>${qrSvg(reg.ticketCode, 132)}</div>
            <div class="stack-xs" style="flex:1;min-width:200px">
              <div class="faint" style="font-size:12px">ATTENDEE</div>
              <strong>${esc(reg.name)}</strong>
              <span class="muted" style="font-size:13.5px">${esc(reg.email)}</span>
              <p class="muted" style="font-size:12.5px;margin-top:6px">Confirmation email sent to ${esc(reg.email)}.</p>
              <div class="row" style="margin-top:10px">
                <a href="event.html?id=${ev?.id}" class="btn btn-sm">Event Page</a>
                ${reg.status === 'Confirmed' ? `<a href="cancel.html?id=${reg.id}" class="btn btn-danger btn-sm">Cancel Registration</a>` : ''}
              </div>
            </div>
          </div>
        </div>
      </div>`;
    }

    if (page === 'cancel') {
        const reg = state.registrations.find((r) => r.id === param('id'));
        if (!reg) {
            main.innerHTML = `<div class="container panel">Registration not found.</div>`;
            return;
        }
        const ev = state.events.find((e) => e.id === reg.eventId);
        main.innerHTML = `
      <div class="container container-narrow panel stack-md">
        <h2>${reg.status === 'Cancelled' ? 'Registration Already Cancelled' : 'Cancel Registration'}</h2>
        <p class="muted">Ticket <span class="mono">${esc(reg.ticketCode)}</span> for <strong>${esc(ev?.title || '')}</strong> (${esc(reg.name)}).</p>
        ${
            reg.status === 'Cancelled'
                ? `<div class="notice">This registration was already cancelled.</div><div><a href="discover.html" class="btn">Browse Events</a></div>`
                : `<p>Cancelling frees your seat immediately for other attendees.</p>
             <div class="row"><button type="button" class="btn btn-danger" id="confirm-cancel">Confirm Cancellation</button><a href="ticket.html?id=${reg.id}" class="btn">Keep Ticket</a></div>`
        }
      </div>`;
        document.getElementById('confirm-cancel')?.addEventListener('click', () => {
            reg.status = 'Cancelled';
            logEmail(reg.eventId, reg.email, `Cancellation Confirmed: ${ev?.title || 'Event'}`);
            save();
            location.reload();
        });
    }

    if (page === 'login' || page === 'signup') {
        document.getElementById('demo-login')?.addEventListener('click', () => {
            state.currentUserId = 'u-1';
            save();
            location.href = '../dashboard/index.html';
        });
        document.getElementById('auth-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const email = fd.get('email').trim().toLowerCase();
            const pass = fd.get('password');
            const err = document.getElementById('auth-err');
            if (page === 'login') {
                const u = state.users.find((x) => x.email.toLowerCase() === email && x.password === pass);
                if (!u) {
                    err.textContent = 'Invalid email or password.';
                    err.style.display = 'flex';
                    return;
                }
                state.currentUserId = u.id;
                save();
                location.href = '../dashboard/index.html';
            } else {
                if (state.users.some((x) => x.email.toLowerCase() === email)) {
                    err.textContent = 'An account with this email already exists.';
                    err.style.display = 'flex';
                    return;
                }
                const u = { id: uid('u'), name: fd.get('name').trim(), email, password: pass };
                state.users.push(u);
                state.currentUserId = u.id;
                save();
                location.href = '../dashboard/index.html';
            }
        });
    }

    if (page === 'forgot') {
        document.getElementById('forgot-form').addEventListener('submit', (e) => {
            e.preventDefault();
            toast('Password reset link sent if account exists.');
            setTimeout(() => {
                location.href = 'login.html';
            }, 800);
        });
    }
});
