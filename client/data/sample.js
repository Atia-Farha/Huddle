async function loadData() {
    const files = ['account', 'events', 'registrations', 'notifications', 'options'];
    const requests = files.map((name) => fetch(`${ROOT}data/${name}.json`).then((response) => response.json()));
    const [account, events, registrations, notifications, options] = await Promise.all(requests);
    return { account, events, registrations, notifications, options };
}

function statusClass(status) {
    const map = {
        Upcoming: 'open',
        Ongoing: 'open',
        Confirmed: 'confirmed',
        'Checked In': 'checked',
        Ended: 'warning',
        Cancelled: 'cancelled',
    };
    return map[status] || '';
}

function activeRegistrations(registrations, eventId) {
    return registrations.filter((item) => item.event === eventId && item.status !== 'Cancelled');
}

function renderOptions(select, values, prefix) {
    if (!select) {
        return;
    }

    const items = prefix ? [prefix, ...values] : values;
    select.innerHTML = items
        .map((item) => {
            const value = typeof item === 'object' ? item.value : item;
            const label = typeof item === 'object' ? item.label : item;
            return `<option value="${value}">${label}</option>`;
        })
        .join('');
}

function renderPills(container, values, filter) {
    if (!container) {
        return;
    }

    const items = ['All', ...values];
    container.innerHTML = items
        .map((value, index) => {
            const active = index === 0 ? 'active' : '';
            return `<button type="button" class="pill ${active}" data-filter="${filter}" data-value="${value}">${value}</button>`;
        })
        .join('');
}

function renderCard(event, registrations) {
    const count = activeRegistrations(registrations, event.id).length;
    const seats = event.capacity ? `${Math.max(event.capacity - count, 0)} seats left` : 'Unlimited';
    const place = event.location || 'Online event';
    const image = event.image ? `<img src="${event.image}" alt="${event.title}" class="cover-image" />` : '';

    return `
      <a href="event.html?id=${event.id}" class="card" data-category="${event.category}" data-format="${event.format}">
        <div class="cover ${event.image ? '' : event.cover}">
          ${image}
          <div class="row">
            <span class="badge tag">${event.category}</span>
            <span class="badge dark">${event.format}</span>
          </div>
        </div>
        <div class="card-body">
          <div class="stack tiny">
            <span class="muted small">${formatDate(event.startDate)} · ${formatTime(event.startTime)}</span>
            <h3>${event.title}</h3>
            <p class="muted small clamp">${event.description}</p>
          </div>
          <div class="card-footer">
            <span class="muted truncate">${place}</span>
            <span class="mono small">${seats}</span>
          </div>
        </div>
      </a>`;
}

function renderHome(data) {
    const container = document.getElementById('upcoming');
    if (!container) {
        return;
    }

    const items = data.events.filter((event) => event.visibility === 'Public' && event.status === 'Upcoming');
    container.innerHTML = items
        .slice(0, 3)
        .map((event) => renderCard(event, data.registrations))
        .join('');
}

function renderDiscover(data) {
    renderOptions(document.getElementById('discover-format'), data.options.formats, {
        value: 'All',
        label: 'All formats',
    });
    renderPills(document.getElementById('categories'), data.options.categories, 'category');

    const container = document.getElementById('discover');
    if (!container) {
        return;
    }

    const items = data.events.filter((event) => event.visibility === 'Public');
    container.innerHTML = items.map((event) => renderCard(event, data.registrations)).join('');
}

function renderEvent(data) {
    const parameters = new URLSearchParams(location.search);
    const event = data.events.find((item) => item.id === parameters.get('id')) || data.events[0];
    if (!event) {
        return;
    }

    const count = activeRegistrations(data.registrations, event.id).length;
    const remaining = event.capacity ? `${Math.max(event.capacity - count, 0)} of ${event.capacity} seats left` : 'Unlimited seats';

    document.getElementById('cover').className = `cover large ${event.image ? '' : event.cover}`;
    document.getElementById('category').textContent = event.category;
    document.getElementById('format').textContent = event.format;
    document.getElementById('title').textContent = event.title;
    document.getElementById('organizer').textContent = event.organizer;
    document.getElementById('description').textContent = event.description;
    document.getElementById('status').textContent = event.status === 'Upcoming' ? 'Registration Open' : event.status;
    document.getElementById('status').className = `badge ${statusClass(event.status)}`;
    document.getElementById('seats').textContent = remaining;
    document.getElementById('start').textContent = `${formatDate(event.startDate)} · ${formatTime(event.startTime)}`;
    document.getElementById('end').textContent = `Ends ${formatDate(event.endDate)} · ${formatTime(event.endTime)}`;

    const locationRow = document.getElementById('location-row');
    if (event.location) {
        locationRow.hidden = false;
        document.getElementById('location').textContent = event.location;
    } else {
        locationRow.hidden = true;
    }

    const onlineRow = document.getElementById('online-row');
    if (event.link) {
        onlineRow.hidden = false;
        const link = document.getElementById('online');
        link.href = event.link;
        link.textContent = event.link;
    }

    const deadlineRow = document.getElementById('deadline-row');
    if (event.deadline) {
        deadlineRow.hidden = false;
        document.getElementById('deadline').textContent = formatDate(event.deadline);
    }

    const registerButton = document.getElementById('register');
    registerButton.href = `register.html?id=${event.id}`;
    document.getElementById('copy').dataset.url = `${location.origin}${location.pathname}?id=${event.id}`;
}

function renderRegister(data) {
    const parameters = new URLSearchParams(location.search);
    const event = data.events.find((item) => item.id === parameters.get('id')) || data.events[0];
    if (!event) {
        return;
    }

    const count = activeRegistrations(data.registrations, event.id).length;
    const seats = event.capacity ? `${Math.max(event.capacity - count, 0)} seats left` : 'Unlimited';

    document.getElementById('back').href = `event.html?id=${event.id}`;
    document.getElementById('category').textContent = event.category;
    document.getElementById('seats').textContent = seats;
    document.getElementById('title').textContent = event.title;
    document.getElementById('summary').textContent = `${formatDate(event.startDate)} · ${formatTime(event.startTime)} · ${event.location || event.format}`;

    const section = document.getElementById('question-section');
    const list = document.getElementById('question-list');

    if (event.questions.length > 0) {
        section.hidden = false;
        list.innerHTML = event.questions
            .map((question) => {
                const required = question.required ? 'required' : '';
                const star = question.required ? ' *' : '';

                if (question.type === 'Single choice') {
                    const options = question.options.map((option) => `<option>${option}</option>`).join('');
                    return `
                  <div class="field">
                    <label>${question.label}${star}</label>
                    <select class="select" name="${question.id}" ${required}>
                      <option value="">Select an option</option>
                      ${options}
                    </select>
                  </div>`;
                }

                if (question.type === 'Long text') {
                    return `
                  <div class="field">
                    <label>${question.label}${star}</label>
                    <textarea class="textarea" name="${question.id}" ${required}></textarea>
                  </div>`;
                }

                return `
              <div class="field">
                <label>${question.label}${star}</label>
                <input class="input" name="${question.id}" ${required} />
              </div>`;
            })
            .join('');
    }

    const form = document.getElementById('register-form');
    form.addEventListener('submit', (submit) => {
        submit.preventDefault();
        const formData = new FormData(form);
        const next = new URLSearchParams({
            id: event.id,
            name: formData.get('name'),
            email: formData.get('email'),
        });
        location.href = `ticket.html?${next.toString()}`;
    });
}

function renderTicket(data) {
    const parameters = new URLSearchParams(location.search);
    const registration = data.registrations.find((item) => item.id === parameters.get('registration'));
    const event = data.events.find((item) => item.id === (registration?.event || parameters.get('id'))) || data.events[0];
    const fallback = data.registrations.find((item) => item.event === event.id) || data.registrations[0];

    const name = parameters.get('name') || registration?.name || fallback.name;
    const email = parameters.get('email') || registration?.email || fallback.email;
    const code = registration?.code || fallback.code;
    const status = registration?.status || 'Confirmed';

    document.getElementById('sent').textContent = email;
    document.getElementById('status').textContent = status;
    document.getElementById('status').className = `badge ${statusClass(status)}`;
    document.getElementById('code').textContent = code;
    document.getElementById('title').textContent = event.title;
    document.getElementById('date').textContent = `${formatDate(event.startDate)} · ${formatTime(event.startTime)}`;
    document.getElementById('place').textContent = event.location || event.format;
    document.getElementById('name').textContent = name;
    document.getElementById('format').textContent = event.format;
    document.getElementById('email').textContent = email;
    document.getElementById('event-link').href = `event.html?id=${event.id}`;

    const query = new URLSearchParams({ id: event.id, name, email, code }).toString();
    document.getElementById('cancel-link').href = `cancel.html?${query}`;
}

function renderCancel(data) {
    const parameters = new URLSearchParams(location.search);
    const event = data.events.find((item) => item.id === parameters.get('id')) || data.events[0];
    const fallback = data.registrations.find((item) => item.event === event.id) || data.registrations[0];

    const name = parameters.get('name') || fallback.name;
    const email = parameters.get('email') || fallback.email;
    const code = parameters.get('code') || fallback.code;
    const query = new URLSearchParams({ id: event.id, name, email }).toString();

    document.getElementById('back').href = `ticket.html?${query}`;
    document.getElementById('keep').href = `ticket.html?${query}`;
    document.getElementById('code').textContent = code;
    document.getElementById('title').textContent = event.title;
    document.getElementById('name').textContent = name;
    document.getElementById('date').textContent = `${formatDate(event.startDate)} · ${formatTime(event.startTime)}`;
    document.getElementById('email').textContent = email;

    document.getElementById('confirm').addEventListener('click', (click) => {
        click.preventDefault();
        notify('Registration cancelled.');
        setTimeout(() => {
            location.href = 'discover.html';
        }, 700);
    });
}

function renderMetrics(container, items) {
    if (!container) {
        return;
    }

    container.innerHTML = items
        .map(
            (item) => `
      <div class="metric">
        <div class="metric-label">${item.label}</div>
        <div class="metric-value">${item.value}</div>
        <div class="metric-note">${item.note}</div>
      </div>`
        )
        .join('');
}

function renderDashboard(data) {
    document.getElementById('welcome').textContent = `Welcome back, ${data.account.name}. Here is what is happening across your events.`;

    const upcoming = data.events.filter((item) => item.status === 'Upcoming');
    const active = data.registrations.filter((item) => item.status !== 'Cancelled');
    const checked = data.registrations.filter((item) => item.status === 'Checked In');

    renderMetrics(document.getElementById('metrics'), [
        { label: 'Total Events', value: data.events.length, note: `${upcoming.length} upcoming` },
        { label: 'Registrations', value: active.length, note: 'Active attendees' },
        { label: 'Checked In', value: checked.length, note: 'Verified at door' },
        { label: 'Notifications', value: data.notifications.length, note: 'Emails logged' },
    ]);

    document.getElementById('upcoming').innerHTML = upcoming
        .slice(0, 4)
        .map((event) => {
            const count = activeRegistrations(data.registrations, event.id).length;
            const limit = event.capacity || 'Unlimited';
            return `
          <a href="manage.html?id=${event.id}" class="item">
            <div class="stack tiny">
              <strong>${event.title}</strong>
              <span class="muted small">${formatDate(event.startDate)} · ${event.format}</span>
            </div>
            <div class="figure">
              <div class="figure-number mono">${count} / ${limit}</div>
              <span class="faint tiny">registered</span>
            </div>
          </a>`;
        })
        .join('');

    document.getElementById('recent').innerHTML = data.registrations
        .slice(0, 4)
        .map((item) => {
            const event = data.events.find((entry) => entry.id === item.event);
            return `
          <div class="item">
            <div class="stack tiny">
              <strong>${item.name}</strong>
              <span class="muted small">${event ? event.title : ''}</span>
            </div>
            <span class="badge ${statusClass(item.status)}">${item.status}</span>
          </div>`;
        })
        .join('');
}

function renderEvents(data) {
    renderOptions(document.getElementById('events-format'), data.options.formats, {
        value: 'All',
        label: 'All formats',
    });
    renderPills(document.getElementById('status-pills'), data.options.statuses, 'status');

    const body = document.getElementById('events');
    if (!body) {
        return;
    }

    body.innerHTML = data.events
        .map((event) => {
            const count = activeRegistrations(data.registrations, event.id).length;
            const capacity = event.capacity || count || 1;
            const remaining = event.capacity ? `${Math.max(event.capacity - count, 0)} left` : 'Unlimited';
            const progress = event.capacity ? `<progress class="progress" value="${count}" max="${capacity}"></progress>` : '';

            return `
          <tr data-status="${event.status}" data-format="${event.format}">
            <td>
              <div class="stack tiny">
                <strong>${event.title}</strong>
                <span class="muted small">${event.category} · ${event.format}</span>
              </div>
            </td>
            <td data-label="Date" class="small">${formatDate(event.startDate)}</td>
            <td data-label="Status"><span class="badge ${statusClass(event.status)}">${event.status}</span></td>
            <td data-label="Visibility" class="small muted">${event.visibility}</td>
            <td data-label="Registrations" class="right mono small">
              <div class="stack tiny">
                <span>${count}${event.capacity ? ` / ${event.capacity}` : ''}</span>
                ${progress}
              </div>
            </td>
            <td data-label="Availability" class="small muted">${remaining}</td>
            <td class="right">
              <div class="row end gap tiny">
                <a href="manage.html?id=${event.id}" class="button small">Manage</a>
                <a href="event-form.html?id=${event.id}" class="button ghost small">Edit</a>
                <a href="../event.html?id=${event.id}" class="button ghost small">View</a>
              </div>
            </td>
          </tr>`;
        })
        .join('');
}

function renderEditor(data) {
    renderOptions(document.getElementById('category'), data.options.categories);
    renderOptions(document.getElementById('cover'), data.options.covers);
    renderOptions(document.getElementById('format'), data.options.formats);
    setupForm(data.options.questions);

    const parameters = new URLSearchParams(location.search);
    const event = data.events.find((item) => item.id === parameters.get('id'));
    const form = document.getElementById('event-form');

    if (event) {
        document.getElementById('heading').textContent = 'Edit Event';
        document.getElementById('submit').textContent = 'Save Changes';

        ['title', 'description', 'category', 'visibility', 'cover', 'image', 'startDate', 'startTime', 'endDate', 'endTime', 'format', 'location', 'link', 'capacity', 'deadline'].forEach((name) => {
            if (form.elements[name]) {
                form.elements[name].value = event[name] ?? '';
            }
        });

        document.getElementById('cover').dispatchEvent(new Event('change'));

        const questions = document.getElementById('questions');
        event.questions.forEach((question) => {
            questions.appendChild(createQuestion(data.options.questions, question));
        });
    }

    form.addEventListener('submit', (submit) => {
        submit.preventDefault();
        notify(event ? 'Event updated.' : 'Event published.');
        setTimeout(() => {
            location.href = `manage.html?id=${event ? event.id : data.events[0].id}`;
        }, 600);
    });
}

function renderManage(data) {
    const parameters = new URLSearchParams(location.search);
    const event = data.events.find((item) => item.id === parameters.get('id')) || data.events[0];
    if (!event) {
        return;
    }

    let registrations = data.registrations.filter((item) => item.event === event.id);
    let notices = data.notifications.filter((item) => item.event === event.id);

    renderOptions(document.getElementById('attendee-status'), data.options.attendees, {
        value: 'All',
        label: 'All',
    });

    const refresh = () => {
        const active = registrations.filter((item) => item.status !== 'Cancelled');
        const checked = registrations.filter((item) => item.status === 'Checked In');
        const cancelled = registrations.filter((item) => item.status === 'Cancelled');
        const percent = active.length ? Math.round((checked.length / active.length) * 100) : 0;

        document.getElementById('title').textContent = event.title;
        document.getElementById('status').textContent = event.status;
        document.getElementById('status').className = `badge ${statusClass(event.status)}`;
        document.getElementById('meta').textContent = `${formatDate(event.startDate)} · ${formatTime(event.startTime)} · ${event.format}`;

        renderMetrics(document.getElementById('metrics'), [
            { label: 'Registered', value: active.length, note: event.capacity ? `of ${event.capacity} seats` : 'Unlimited' },
            { label: 'Checked In', value: checked.length, note: `${percent}% attendance` },
            { label: 'Cancelled', value: cancelled.length, note: 'Freed seats' },
            { label: 'Emails Sent', value: notices.length, note: 'Logged messages' },
        ]);

        document.getElementById('share').textContent = `${event.visibility} event · ${event.category}`;
        document.getElementById('details').innerHTML = `
          <div><strong>Schedule:</strong> ${formatDate(event.startDate)} · ${formatTime(event.startTime)}</div>
          <div><strong>Location:</strong> ${event.location || event.link || event.format}</div>`;

        document.getElementById('edit').href = `event-form.html?id=${event.id}`;
        document.getElementById('public').href = `../event.html?id=${event.id}`;
        document.getElementById('copy').dataset.url = `${location.origin}${location.pathname.replace('dashboard/manage.html', 'event.html')}?id=${event.id}`;

        document.getElementById('notice-count').textContent = `${notices.length} sent`;
        document.getElementById('notices').innerHTML = notices.length
            ? notices
                  .map(
                      (notice) => `
          <div class="item">
            <div class="stack tiny">
              <strong>${notice.subject}</strong>
              <span class="muted small">To: ${notice.recipient}</span>
            </div>
            <span class="faint tiny">${notice.sent}</span>
          </div>`
                  )
                  .join('')
            : '<p class="muted small">No notifications sent yet.</p>';

        document.getElementById('attendees').innerHTML = registrations
            .map(
                (person) => `
          <tr data-status="${person.status}">
            <td>
              <div class="stack tiny">
                <strong>${person.name}</strong>
                <span class="muted small">${person.email}</span>
              </div>
            </td>
            <td class="small muted">${person.phone || '—'}</td>
            <td class="small muted">${person.date}</td>
            <td><span class="badge ${statusClass(person.status)}">${person.status}</span></td>
            <td class="mono small">${person.code}</td>
            <td class="right">
              <div class="row end gap tiny">
                <button type="button" class="button ghost small" data-answers="${person.id}">Answers</button>
                <button type="button" class="button small" data-check="${person.id}">Check In</button>
              </div>
            </td>
          </tr>`
            )
            .join('');

        document.getElementById('rate').textContent = `${percent}%`;
        document.getElementById('bar').value = percent;
        document.getElementById('left').textContent = `${checked.length} of ${active.length} active attendees checked in`;

        document.getElementById('checkin').innerHTML = active
            .map(
                (person) => `
          <tr>
            <td>
              <div class="stack tiny">
                <strong>${person.name}</strong>
                <span class="muted small">${person.email}</span>
              </div>
            </td>
            <td class="mono small">${person.code}</td>
            <td><span class="badge ${statusClass(person.status)}">${person.status}</span></td>
            <td class="right">
              <button type="button" class="button small" data-check="${person.id}">
                ${person.status === 'Checked In' ? 'Checked In' : 'Check In'}
              </button>
            </td>
          </tr>`
            )
            .join('');

        document.getElementById('managers').innerHTML = event.managers.length
            ? event.managers
                  .map(
                      (email) => `
          <div class="item">
            <span class="small">${email}</span>
            <button type="button" class="button ghost small" data-remove="${email}">Remove</button>
          </div>`
                  )
                  .join('')
            : '<p class="muted small">No additional managers assigned.</p>';
    };

    refresh();

    document.getElementById('notice-form').addEventListener('submit', (submit) => {
        submit.preventDefault();
        const formData = new FormData(submit.target);
        notices.unshift({
            id: `notice-${Date.now()}`,
            event: event.id,
            recipient: `${activeRegistrations(registrations, event.id).length} registered attendees`,
            subject: formData.get('subject'),
            sent: 'Just now',
        });
        submit.target.reset();
        refresh();
        notify('Announcement sent.');
    });

    document.getElementById('checkin-form').addEventListener('submit', (submit) => {
        submit.preventDefault();
        const code = new FormData(submit.target).get('code').trim().toUpperCase();
        const match = registrations.find((item) => item.code.toUpperCase() === code);

        if (!match) {
            notify('Ticket code not found.');
            return;
        }

        match.status = 'Checked In';
        submit.target.reset();
        refresh();
        notify(`${match.name} checked in.`);
    });

    document.getElementById('manager-form').addEventListener('submit', (submit) => {
        submit.preventDefault();
        const email = new FormData(submit.target).get('email').trim();
        if (email && !event.managers.includes(email)) {
            event.managers.push(email);
        }
        submit.target.reset();
        refresh();
        notify('Collaborator added.');
    });

    document.getElementById('export').addEventListener('click', () => {
        const rows = [['Name', 'Email', 'Phone', 'Status', 'Ticket', 'Date']];
        registrations.forEach((person) => {
            rows.push([person.name, person.email, person.phone, person.status, person.code, person.date]);
        });
        const content = rows.map((row) => row.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(',')).join('\n');
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([content], { type: 'text/csv' }));
        link.download = `${event.id}-attendees.csv`;
        link.click();
    });

    document.addEventListener('click', (click) => {
        const checkButton = click.target.closest('[data-check]');
        if (checkButton) {
            const person = registrations.find((item) => item.id === checkButton.dataset.check);
            if (person) {
                person.status = 'Checked In';
                refresh();
                notify(`${person.name} checked in.`);
            }
        }

        const answersButton = click.target.closest('[data-answers]');
        if (answersButton) {
            const person = registrations.find((item) => item.id === answersButton.dataset.answers);
            if (person) {
                document.getElementById('modal-name').textContent = person.name;
                document.getElementById('modal-email').textContent = person.email;
                document.getElementById('modal-code').textContent = person.code;

                const entries = Object.entries(person.answers || {});
                document.getElementById('modal-body').innerHTML = entries.length
                    ? entries
                          .map(
                              ([question, answer]) => `
                  <div class="stack tiny">
                    <span class="faint tiny">${question}</span>
                    <span>${answer}</span>
                  </div>`
                          )
                          .join('')
                    : '<p class="muted small">No custom answers submitted.</p>';

                document.getElementById('modal').hidden = false;
            }
        }

        const removeButton = click.target.closest('[data-remove]');
        if (removeButton) {
            event.managers = event.managers.filter((email) => email !== removeButton.dataset.remove);
            refresh();
            notify('Collaborator removed.');
        }
    });

    document.getElementById('cancel-event').addEventListener('click', () => {
        event.status = 'Cancelled';
        refresh();
        notify('Event cancelled.');
    });

    document.getElementById('delete-event').addEventListener('click', () => {
        notify('Event deleted.');
        setTimeout(() => {
            location.href = 'events.html';
        }, 600);
    });
}

function renderSettings(data) {
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    nameInput.value = data.account.name;
    emailInput.value = data.account.email;

    document.getElementById('profile-form').addEventListener('submit', (submit) => {
        submit.preventDefault();
        notify('Profile updated.');
    });

    document.getElementById('password-form').addEventListener('submit', (submit) => {
        submit.preventDefault();
        const password = document.getElementById('password').value;
        const confirm = document.getElementById('confirm').value;

        if (password !== confirm) {
            notify('Passwords do not match.');
            return;
        }

        submit.target.reset();
        notify('Password updated.');
    });

    document.getElementById('delete-account').addEventListener('click', () => {
        notify('Account deleted.');
        setTimeout(() => {
            location.href = '../index.html';
        }, 600);
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    const page = document.body.dataset.page;
    const handlers = {
        home: renderHome,
        discover: renderDiscover,
        event: renderEvent,
        register: renderRegister,
        ticket: renderTicket,
        cancel: renderCancel,
        dashboard: renderDashboard,
        events: renderEvents,
        'event-form': renderEditor,
        manage: renderManage,
        settings: renderSettings,
    };

    const handler = handlers[page];
    if (!handler) {
        return;
    }

    const data = await loadData();
    handler(data);
});
