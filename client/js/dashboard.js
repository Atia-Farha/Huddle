/* Huddle Organizer Dashboard Logic */
document.addEventListener('DOMContentLoaded', () => {
    if (!requireAuth()) return;
    const page = document.body.dataset.page;
    const user = currentUser();
    const main = document.getElementById('main');

    if (page === 'dashboard') {
        const mine = state.events.filter((e) => e.organizerId === user.id);
        const myIds = new Set(mine.map((e) => e.id));
        const myRegs = state.registrations.filter((r) => myIds.has(r.eventId) && r.status !== 'Cancelled');
        const checked = myRegs.filter((r) => r.status === 'Checked In').length;
        const upcoming = mine.filter((e) => e.status === 'Published');

        document.getElementById('dash-welcome').textContent = `Welcome, ${user.name}.`;
        document.getElementById('dash-kpis').innerHTML = `
      <div class="kpi-cell"><div class="kpi-label">Total Events</div><div class="kpi-val">${mine.length}</div></div>
      <div class="kpi-cell"><div class="kpi-label">Upcoming Published</div><div class="kpi-val">${upcoming.length}</div></div>
      <div class="kpi-cell"><div class="kpi-label">Active Registrations</div><div class="kpi-val">${myRegs.length}</div></div>
      <div class="kpi-cell"><div class="kpi-label">Checked In</div><div class="kpi-val">${checked}</div></div>`;
        document.getElementById('dash-upcoming').innerHTML = upcoming.length
            ? upcoming
                  .slice(0, 4)
                  .map(
                      (e) => `
      <div class="dash-list-row">
        <div><a href="manage.html?id=${e.id}"><strong>${esc(e.title)}</strong></a><div class="muted" style="font-size:12.5px">${esc(fmtDate(e.startDate, e.startTime))}</div></div>
        <span class="mono" style="font-size:12.5px">${activeRegs(e.id).length}${e.capacity ? '/' + e.capacity : ''}</span>
      </div>`
                  )
                  .join('')
            : `<p class="muted">No upcoming events yet.</p>`;
        document.getElementById('dash-regs').innerHTML = myRegs.length
            ? myRegs
                  .slice(-5)
                  .reverse()
                  .map(
                      (r) => `
      <div class="dash-list-row">
        <div><strong>${esc(r.name)}</strong><div class="muted" style="font-size:12.5px">${esc(mine.find((e) => e.id === r.eventId)?.title || '')}</div></div>
        <span class="badge ${r.status === 'Checked In' ? 'badge-checked' : 'badge-confirmed'}">${esc(r.status)}</span>
      </div>`
                  )
                  .join('')
            : `<p class="muted">No registrations yet.</p>`;
    }

    if (page === 'my-events') {
        const mine = state.events.filter((e) => e.organizerId === user.id);
        const qEl = document.getElementById('ev-search');
        const stEl = document.getElementById('ev-status');
        const tbody = document.getElementById('events-tbody');
        const drawEvents = () => {
            const q = qEl.value.trim().toLowerCase();
            const st = stEl.value;
            const list = mine.filter((e) => (!q || e.title.toLowerCase().includes(q) || e.category.toLowerCase().includes(q)) && (st === 'All' || e.status === st));
            tbody.innerHTML = list.length
                ? list
                      .map((e) => {
                          const rs = getRegState(e);
                          return `<tr>
        <td><a href="manage.html?id=${e.id}"><strong>${esc(e.title)}</strong></a><div class="muted" style="font-size:12px">${esc(e.category)} · ${esc(e.format)}</div></td>
        <td class="mono" style="font-size:12.5px">${esc(fmtDate(e.startDate, e.startTime))}</td>
        <td><span class="badge ${e.status === 'Cancelled' ? 'badge-cancelled' : 'badge-open'}">${esc(e.status)}</span></td>
        <td>${esc(e.visibility)}</td>
        <td class="num mono">${activeRegs(e.id).length}${e.capacity ? '/' + e.capacity : ''}</td>
        <td><span class="badge ${rs.open ? 'badge-open' : 'badge-danger'}">${esc(rs.label)}</span></td>
        <td class="num"><div class="row" style="justify-content:flex-end;gap:6px"><a href="manage.html?id=${e.id}" class="btn btn-sm">Manage</a><a href="../event.html?id=${e.id}" class="btn btn-ghost btn-sm">Public</a></div></td>
      </tr>`;
                      })
                      .join('')
                : `<tr><td colspan="7" class="muted" style="text-align:center;padding:32px">No matching events found.</td></tr>`;
        };
        qEl.addEventListener('input', drawEvents);
        stEl.addEventListener('change', drawEvents);
        drawEvents();
    }

    if (page === 'event-form') {
        const editId = param('id');
        const ev = editId ? state.events.find((e) => e.id === editId && e.organizerId === user.id) : null;
        if (editId && !ev) {
            main.innerHTML = `<div class="container panel">Event not found or unauthorized.</div>`;
            return;
        }

        let draftQ = ev ? JSON.parse(JSON.stringify(ev.questions || [])) : [];
        const form = document.getElementById('event-form');
        document.getElementById('form-heading').textContent = ev ? 'Edit Event' : 'Create & Publish Event';
        document.getElementById('form-submit').textContent = ev ? 'Save Changes' : 'Publish Event';
        document.getElementById('form-cancel').href = ev ? `manage.html?id=${ev.id}` : 'events.html';
        document.getElementById('ev-cat').innerHTML = CATEGORIES.map((c) => `<option ${ev?.category === c ? 'selected' : ''}>${c}</option>`).join('');
        document.getElementById('ev-cover').innerHTML = COVERS.map((c) => `<option value="${c.id}" ${ev?.cover === c.id ? 'selected' : ''}>${c.label}</option>`).join('');

        if (ev) {
            ['title', 'description', 'visibility', 'coverUrl', 'startDate', 'startTime', 'endDate', 'endTime', 'timezone', 'format', 'location', 'onlineLink', 'capacity', 'deadline'].forEach((k) => {
                if (form.elements[k]) form.elements[k].value = ev[k] ?? '';
            });
        }

        const qb = document.getElementById('q-builder');
        const drawQ = () => {
            qb.innerHTML = draftQ.length
                ? draftQ
                      .map(
                          (q, i) => `
        <div class="panel panel-tight stack-xs" data-qi="${i}">
          <div class="row" style="gap:8px">
            <input class="input q-label" placeholder="Question prompt" value="${esc(q.label)}" style="flex:1" />
            <select class="select q-type" style="width:150px">${['Short text', 'Long text', 'Single choice', 'Multiple choice'].map((t) => `<option ${q.type === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
            <label class="row" style="gap:5px;font-size:13px"><input type="checkbox" class="q-req" ${q.required ? 'checked' : ''} /> Req</label>
            <button type="button" class="btn btn-ghost btn-sm q-del">${icon('x', 14)}</button>
          </div>
          ${q.type === 'Single choice' || q.type === 'Multiple choice' ? `<input class="input q-opts" placeholder="Comma-separated options" value="${esc((q.options || []).join(', '))}" />` : ''}
        </div>`
                      )
                      .join('')
                : `<p class="muted" style="font-size:13px">No custom questions added. Default fields are Name, Email, and Phone.</p>`;
        };
        drawQ();

        document.getElementById('add-q-btn').addEventListener('click', () => {
            draftQ.push({ id: uid('q'), label: '', type: 'Short text', required: false, options: [] });
            drawQ();
        });
        qb.addEventListener('click', (e) => {
            const d = e.target.closest('.q-del');
            if (d) {
                draftQ.splice(Number(d.closest('[data-qi]').dataset.qi), 1);
                drawQ();
            }
        });
        qb.addEventListener('input', (e) => {
            const q = draftQ[Number(e.target.closest('[data-qi]').dataset.qi)];
            if (e.target.classList.contains('q-label')) q.label = e.target.value;
            if (e.target.classList.contains('q-type')) {
                q.type = e.target.value;
                drawQ();
            }
            if (e.target.classList.contains('q-req')) q.required = e.target.checked;
            if (e.target.classList.contains('q-opts'))
                q.options = e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean);
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(form);
            const err = document.getElementById('ev-err');
            const startDt = new Date(`${fd.get('startDate')}T${fd.get('startTime')}`);
            const endDt = new Date(`${fd.get('endDate')}T${fd.get('endTime')}`);
            const dl = fd.get('deadline');
            if (endDt <= startDt) {
                err.textContent = 'End date/time must be after start date/time.';
                err.style.display = 'flex';
                return;
            }
            if (dl && new Date(dl) > endDt) {
                err.textContent = 'Registration deadline cannot be after the event ends.';
                err.style.display = 'flex';
                return;
            }

            const data = {
                title: fd.get('title').trim(),
                description: fd.get('description').trim(),
                category: fd.get('category'),
                visibility: fd.get('visibility'),
                cover: fd.get('cover'),
                coverUrl: fd.get('coverUrl').trim(),
                startDate: fd.get('startDate'),
                startTime: fd.get('startTime'),
                endDate: fd.get('endDate'),
                endTime: fd.get('endTime'),
                timezone: fd.get('timezone').trim() || 'UTC',
                format: fd.get('format'),
                location: fd.get('location').trim(),
                onlineLink: fd.get('onlineLink').trim(),
                capacity: fd.get('capacity') ? Number(fd.get('capacity')) : '',
                deadline: dl,
                questions: draftQ.filter((q) => q.label.trim()),
            };
            if (ev) {
                Object.assign(ev, data);
                save();
                location.href = `manage.html?id=${ev.id}`;
            } else {
                const created = { id: uid('ev'), organizerId: user.id, status: 'Published', createdAt: new Date().toISOString(), ...data };
                state.events.unshift(created);
                save();
                location.href = `manage.html?id=${created.id}`;
            }
        });
    }

    if (page === 'manage') {
        const ev = state.events.find((e) => e.id === param('id') && e.organizerId === user.id);
        if (!ev) {
            main.innerHTML = `<div class="container panel">Event not found or access denied.</div>`;
            return;
        }
        let tab = param('tab') || 'overview';
        let filters = { q: '', status: 'All' };

        const draw = () => {
            const all = eventRegs(ev.id);
            const confirmed = all.filter((r) => r.status === 'Confirmed').length;
            const checked = all.filter((r) => r.status === 'Checked In').length;
            const cancelled = all.filter((r) => r.status === 'Cancelled').length;
            const active = confirmed + checked;
            const pct = active ? Math.round((checked / active) * 100) : 0;
            const publicUrl = new URL(`../event.html?id=${ev.id}`, location.href).href;

            let body = '';
            if (tab === 'overview') {
                const notes = state.notifications.filter((n) => n.eventId === ev.id);
                body = `
          <div class="grid-2">
            <div class="panel stack-md">
              <h3>Event Controls</h3>
              <div class="row"><a href="event-form.html?id=${ev.id}" class="btn">Edit Event Details</a><button type="button" class="btn" id="copy-event-url" data-url="${esc(publicUrl)}">${icon('copy', 14)} Copy Link</button></div>
              <div class="row" style="padding-top:12px;border-top:1px solid var(--border)">
                ${ev.status !== 'Cancelled' ? `<button type="button" class="btn btn-danger" id="cancel-ev">Cancel Event</button>` : `<span class="badge badge-cancelled">Event Cancelled</span>`}
                <button type="button" class="btn btn-ghost" id="del-ev">Delete Event</button>
              </div>
            </div>
            <div class="panel stack-sm">
              <h3>Send Announcement</h3>
              <form id="ann-form" class="stack-sm">
                <input name="subject" class="input" required placeholder="Announcement subject" />
                <textarea name="message" class="textarea" required placeholder="Message to all confirmed attendees..."></textarea>
                <button type="submit" class="btn btn-primary">${icon('mail', 15)} Send to ${active} Attendees</button>
              </form>
            </div>
          </div>
          <div class="panel stack-sm">
            <h3>Email Notification Log</h3>
            ${
                notes.length
                    ? notes
                          .slice(0, 6)
                          .map((n) => `<div class="row-between" style="padding:8px 0;border-bottom:1px solid var(--border);font-size:13.5px"><span><strong>${esc(n.subject)}</strong> <span class="muted">→ ${esc(n.to)}</span></span><span class="mono faint" style="font-size:12px">${esc(new Date(n.sentAt).toLocaleString())}</span></div>`)
                          .join('')
                    : `<p class="muted">No notifications sent yet.</p>`
            }
          </div>`;
            } else if (tab === 'attendees') {
                const q = filters.q.toLowerCase();
                const rows = all.filter((r) => (!q || r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)) && (filters.status === 'All' || r.status === filters.status));
                body = `
          <div class="row-between">
            <div class="row" style="flex:1"><input id="att-q" class="input" style="max-width:280px" type="search" placeholder="Search name or email..." value="${esc(filters.q)}" /><select id="att-st" class="select" style="width:auto">${['All', 'Confirmed', 'Checked In', 'Cancelled'].map((s) => `<option ${filters.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
            <button type="button" class="btn" id="exp-csv">${icon('download', 15)} Export CSV</button>
          </div>
          <div class="table-wrap"><table>
            <thead><tr><th>Attendee</th><th>Phone</th><th>Registered</th><th>Status</th><th>Ticket</th><th class="num">Actions</th></tr></thead>
            <tbody>${
                rows.length
                    ? rows
                          .map(
                              (r) => `<tr>
              <td><strong>${esc(r.name)}</strong><div class="muted" style="font-size:12.5px">${esc(r.email)}</div></td>
              <td class="muted">${esc(r.phone || '—')}</td>
              <td class="mono" style="font-size:12px">${esc(new Date(r.registeredAt).toLocaleDateString())}</td>
              <td><span class="badge ${r.status === 'Cancelled' ? 'badge-cancelled' : r.status === 'Checked In' ? 'badge-checked' : 'badge-confirmed'}">${esc(r.status)}</span></td>
              <td class="mono" style="font-size:12px">${esc(r.ticketCode)}</td>
              <td class="num"><div class="row" style="justify-content:flex-end;gap:6px"><button type="button" class="btn btn-sm view-reg" data-reg="${r.id}">Details</button><button type="button" class="btn btn-ghost btn-sm rem-reg" data-reg="${r.id}">Remove</button></div></td>
            </tr>`
                          )
                          .join('')
                    : `<tr><td colspan="6" class="muted" style="text-align:center;padding:28px">No matching attendees.</td></tr>`
            }</tbody>
          </table></div>`;
            } else if (tab === 'checkin') {
                const checkable = all.filter((r) => r.status !== 'Cancelled');
                body = `
          <div class="grid-2">
            <div class="panel stack-sm">
              <h3>Scan or Verify Ticket</h3>
              <form id="chk-form" class="row"><input name="code" class="input mono" style="flex:1" placeholder="HUD-103-C7P" required /><button type="submit" class="btn btn-primary">${icon('qr', 15)} Verify</button></form>
              <div id="chk-res"></div>
            </div>
            <div class="panel stack-sm">
              <h3>Live Attendance</h3>
              <div class="kpi-val">${checked} / ${active} <span class="muted" style="font-size:1rem">(${pct}%)</span></div>
              <div style="height:8px;background:var(--surface-subtle);border-radius:99px;overflow:hidden"><div style="height:100%;width:${pct}%;background:var(--success)"></div></div>
            </div>
          </div>
          <div class="table-wrap"><table>
            <thead><tr><th>Attendee</th><th>Ticket</th><th>Status</th><th class="num">Check-in</th></tr></thead>
            <tbody>${
                checkable.length
                    ? checkable
                          .map(
                              (r) => `<tr>
              <td><strong>${esc(r.name)}</strong><div class="muted" style="font-size:12.5px">${esc(r.email)}</div></td>
              <td class="mono" style="font-size:12px">${esc(r.ticketCode)}</td>
              <td><span class="badge ${r.status === 'Checked In' ? 'badge-checked' : 'badge-confirmed'}">${esc(r.status)}</span></td>
              <td class="num"><button type="button" class="btn btn-sm ${r.status === 'Checked In' ? '' : 'btn-primary'} tog-chk" data-reg="${r.id}">${r.status === 'Checked In' ? 'Undo Check-in' : 'Check In'}</button></td>
            </tr>`
                          )
                          .join('')
                    : `<tr><td colspan="4" class="muted" style="text-align:center;padding:24px">No confirmed attendees yet.</td></tr>`
            }</tbody>
          </table></div>`;
            } else {
                body = `
          <div class="panel stack-md">
            <h3>Event Performance</h3>
            <div class="kpi-strip">
              <div class="kpi-cell"><div class="kpi-label">Confirmed</div><div class="kpi-val">${active}</div></div>
              <div class="kpi-cell"><div class="kpi-label">Checked In</div><div class="kpi-val">${checked}</div></div>
              <div class="kpi-cell"><div class="kpi-label">Cancelled</div><div class="kpi-val">${cancelled}</div></div>
              <div class="kpi-cell"><div class="kpi-label">Attendance Rate</div><div class="kpi-val">${pct}%</div></div>
            </div>
            <p class="muted" style="font-size:14px">${checked} of ${active} confirmed attendees checked in at the event.</p>
          </div>`;
            }

            main.innerHTML = `
        <div class="container stack-md">
          <div class="row-between"><div><a href="events.html" class="btn btn-ghost btn-sm">Back to My Events</a><h2 style="margin-top:6px">${esc(ev.title)}</h2></div><a href="../event.html?id=${ev.id}" class="btn btn-sm">View Public Page</a></div>
          <div class="kpi-strip">
            <div class="kpi-cell"><div class="kpi-label">Total Registrations</div><div class="kpi-val">${all.length}</div></div>
            <div class="kpi-cell"><div class="kpi-label">Confirmed</div><div class="kpi-val">${active}</div></div>
            <div class="kpi-cell"><div class="kpi-label">Cancelled</div><div class="kpi-val">${cancelled}</div></div>
            <div class="kpi-cell"><div class="kpi-label">Checked In</div><div class="kpi-val">${checked}</div></div>
            <div class="kpi-cell"><div class="kpi-label">Remaining Seats</div><div class="kpi-val">${seatsLeft(ev)}</div></div>
          </div>
          <div class="tabs">${[
              ['overview', 'Overview'],
              ['attendees', 'Attendees'],
              ['checkin', 'Check-in'],
              ['stats', 'Statistics'],
          ]
              .map(([k, l]) => `<button type="button" class="tab ${tab === k ? 'active' : ''}" data-tab="${k}" style="background:none;border-top:0;border-left:0;border-right:0">${l}</button>`)
              .join('')}</div>
          ${body}
        </div>`;

            main.querySelectorAll('[data-tab]').forEach((b) =>
                b.addEventListener('click', () => {
                    tab = b.dataset.tab;
                    draw();
                })
            );
            document.getElementById('cancel-ev')?.addEventListener('click', () => {
                ev.status = 'Cancelled';
                activeRegs(ev.id).forEach((r) => logEmail(ev.id, r.email, `Event Cancelled: ${ev.title}`));
                save();
                toast('Event cancelled.');
                draw();
            });
            document.getElementById('del-ev')?.addEventListener('click', () => {
                state.events = state.events.filter((x) => x.id !== ev.id);
                state.registrations = state.registrations.filter((r) => r.eventId !== ev.id);
                save();
                location.href = 'events.html';
            });
            document.getElementById('ann-form')?.addEventListener('submit', (e) => {
                e.preventDefault();
                const sub = new FormData(e.target).get('subject');
                activeRegs(ev.id).forEach((r) => logEmail(ev.id, r.email, `Announcement: ${sub}`));
                toast('Announcement queued.');
                draw();
            });
            document.getElementById('att-q')?.addEventListener('input', (e) => {
                filters.q = e.target.value;
                draw();
                document.getElementById('att-q').focus();
            });
            document.getElementById('att-st')?.addEventListener('change', (e) => {
                filters.status = e.target.value;
                draw();
            });
            document.getElementById('exp-csv')?.addEventListener('click', () => exportCsv(ev));
            main.querySelectorAll('.view-reg').forEach((b) =>
                b.addEventListener('click', () => {
                    const r = state.registrations.find((x) => x.id === b.dataset.reg);
                    const ans = (ev.questions || []).map((q) => `<div><div class="muted" style="font-size:12.5px">${esc(q.label)}</div><div>${esc(Array.isArray(r.answers?.[q.id]) ? r.answers[q.id].join(', ') : r.answers?.[q.id] || '—')}</div></div>`).join('');
                    openModal(r.name, `<div class="stack-sm"><div class="row-between"><span class="muted">${esc(r.email)}</span><span class="mono">${esc(r.ticketCode)}</span></div><div class="row">${qrSvg(r.ticketCode, 96)}<div class="stack-xs"><div>Status: <strong>${esc(r.status)}</strong></div><div>Phone: ${esc(r.phone || '—')}</div></div></div>${ans ? `<div class="stack-xs" style="padding-top:10px;border-top:1px solid var(--border)"><strong>Custom Responses</strong>${ans}</div>` : ''}</div>`);
                })
            );
            main.querySelectorAll('.rem-reg').forEach((b) =>
                b.addEventListener('click', () => {
                    state.registrations = state.registrations.filter((r) => r.id !== b.dataset.reg);
                    save();
                    toast('Attendee removed.');
                    draw();
                })
            );
            main.querySelectorAll('.tog-chk').forEach((b) =>
                b.addEventListener('click', () => {
                    const r = state.registrations.find((x) => x.id === b.dataset.reg);
                    r.status = r.status === 'Checked In' ? 'Confirmed' : 'Checked In';
                    r.checkedInAt = r.status === 'Checked In' ? new Date().toISOString() : null;
                    save();
                    toast(r.status === 'Checked In' ? `${r.name} checked in.` : 'Check-in reversed.');
                    draw();
                })
            );
            document.getElementById('chk-form')?.addEventListener('submit', (e) => {
                e.preventDefault();
                const code = new FormData(e.target).get('code').trim().toUpperCase();
                const res = document.getElementById('chk-res');
                const r = state.registrations.find((x) => x.ticketCode === code && x.eventId === ev.id);
                if (!r) {
                    res.innerHTML = `<div class="notice notice-danger">${icon('alert')} Invalid ticket for this event.</div>`;
                    return;
                }
                if (r.status === 'Cancelled') {
                    res.innerHTML = `<div class="notice notice-danger">${icon('alert')} Ticket belongs to a cancelled registration.</div>`;
                    return;
                }
                if (r.status === 'Checked In') {
                    res.innerHTML = `<div class="notice notice-warn">${icon('alert')} ${esc(r.name)} is already checked in.</div>`;
                    return;
                }
                r.status = 'Checked In';
                r.checkedInAt = new Date().toISOString();
                save();
                toast(`${r.name} checked in!`);
                draw();
            });
        };
        draw();
    }

    if (page === 'settings') {
        const pf = document.getElementById('profile-form');
        pf.elements.name.value = user.name;
        pf.elements.email.value = user.email;
        pf.addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(pf);
            user.name = fd.get('name').trim();
            user.email = fd.get('email').trim();
            save();
            toast('Profile updated.');
        });
        document.getElementById('password-form').addEventListener('submit', (e) => {
            e.preventDefault();
            user.password = new FormData(e.target).get('password');
            save();
            toast('Password updated.');
            e.target.reset();
        });
        document.getElementById('delete-account-btn').addEventListener('click', () => {
            const owned = new Set(state.events.filter((e) => e.organizerId === user.id).map((e) => e.id));
            state.events = state.events.filter((e) => e.organizerId !== user.id);
            state.registrations = state.registrations.filter((r) => !owned.has(r.eventId));
            state.users = state.users.filter((u) => u.id !== user.id);
            state.currentUserId = null;
            save();
            location.href = '../index.html';
        });
    }
});
