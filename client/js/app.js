const ROOT = /\/(auth|dashboard)\//.test(location.pathname) ? '../' : '';

function notify(message) {
    let container = document.getElementById('toasts');

    if (!container) {
        container = document.createElement('div');
        container.id = 'toasts';
        document.body.appendChild(container);
    }

    const item = document.createElement('div');
    item.className = 'toast';
    item.textContent = message;
    container.appendChild(item);

    setTimeout(() => {
        item.remove();
    }, 2800);
}

function formatDate(value) {
    if (!value) {
        return '';
    }

    const parsed = new Date(value.includes('T') ? value : `${value}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(parsed);
}

function formatTime(value) {
    if (!value) {
        return '';
    }

    const [hours, minutes] = value.split(':').map(Number);
    const sample = new Date(2000, 0, 1, hours, minutes);

    return new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
    }).format(sample);
}

function mountShell(page) {
    const main = document.getElementById('main');
    if (!main) {
        return;
    }

    const active = (name) => (page === name ? 'active' : '');
    const shell = document.createElement('div');
    shell.className = 'shell';
    shell.innerHTML = `
      <div class="mobile">
        <a href="${ROOT}index.html" class="brand">
          <span class="mark"><i class="fa-solid fa-calendar-days"></i></span>
          <span>Huddle</span>
        </a>
        <button type="button" class="button ghost small" id="menu" aria-label="Menu" aria-expanded="false">
          <i class="fa-solid fa-bars"></i>
        </button>
      </div>
      <aside class="sidebar" id="sidebar">
        <a href="${ROOT}index.html" class="brand compact">
          <span class="mark"><i class="fa-solid fa-calendar-days"></i></span>
          <span>Huddle</span>
        </a>
        <nav class="menu">
          <a href="index.html" class="menuitem ${active('dashboard')}">
            <i class="fa-solid fa-house"></i> Overview
          </a>
          <a href="events.html" class="menuitem ${active('events')} ${active('manage')}">
            <i class="fa-regular fa-calendar"></i> My Events
          </a>
          <a href="event-form.html" class="menuitem ${active('event-form')}">
            <i class="fa-solid fa-plus"></i> Create Event
          </a>
          <a href="settings.html" class="menuitem ${active('settings')}">
            <i class="fa-solid fa-gear"></i> Settings
          </a>
        </nav>
        <div class="sidebar-footer stack tiny">
          <a href="${ROOT}discover.html" class="menuitem">
            <i class="fa-regular fa-compass"></i> Public Discover
          </a>
          <a href="${ROOT}index.html" class="button small full">
            <i class="fa-solid fa-arrow-right-from-bracket"></i> Log out
          </a>
        </div>
      </aside>
      <div class="workspace"></div>`;

    main.parentNode.insertBefore(shell, main);
    shell.querySelector('.workspace').appendChild(main);
}

function mountChrome() {
    const header = document.createElement('header');
    header.className = 'header';
    header.innerHTML = `
      <div class="container header-inner">
        <a href="${ROOT}index.html" class="brand">
          <span class="mark"><i class="fa-solid fa-calendar-days"></i></span>
          <span>Huddle</span>
        </a>
        <nav class="navigation">
          <a href="${ROOT}index.html">Home</a>
          <a href="${ROOT}index.html#features">Features</a>
          <a href="${ROOT}discover.html">Discover</a>
        </nav>
        <div class="actions row gap small">
          <a href="${ROOT}auth/login.html" class="button small">Sign in</a>
          <a href="${ROOT}auth/signup.html" class="button primary small">Sign up</a>
        </div>
        <button type="button" class="button ghost small hamburger" id="toggle" aria-label="Menu" aria-expanded="false">
          <i class="fa-solid fa-bars"></i>
        </button>
      </div>
      <div class="drawer" id="drawer" hidden>
        <nav class="menu">
          <a href="${ROOT}index.html" class="menuitem">Home</a>
          <a href="${ROOT}index.html#features" class="menuitem">Features</a>
          <a href="${ROOT}discover.html" class="menuitem">Discover</a>
        </nav>
        <div class="stack small">
          <a href="${ROOT}auth/login.html" class="button full">Sign in</a>
          <a href="${ROOT}auth/signup.html" class="button primary full">Sign up</a>
        </div>
      </div>`;
    document.body.prepend(header);

    const footer = document.createElement('footer');
    footer.className = 'footer';
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="stack tiny">
            <a href="${ROOT}index.html" class="brand">
              <span class="mark"><i class="fa-solid fa-calendar-days"></i></span>
              <span>Huddle</span>
            </a>
            <p class="muted footer-note">An event management &amp; discovery platform.</p>
          </div>
          <div class="footer-column">
            <strong>Platform</strong>
            <a href="${ROOT}index.html">Home</a>
            <a href="${ROOT}index.html#features">All features</a>
            <a href="${ROOT}discover.html">Discover events</a>
          </div>
          <div class="footer-column">
            <strong>Account</strong>
            <a href="${ROOT}auth/login.html">Sign in</a>
            <a href="${ROOT}auth/signup.html">Sign up</a>
          </div>
        </div>
        <p class="footer-bottom">&copy; 2026 Huddle. All rights reserved.</p>
      </div>`;
    document.body.appendChild(footer);
}

function createQuestion(types, data = {}) {
    const row = document.createElement('div');
    row.className = 'panel tight stack small question';

    const list = types
        .map((type) => {
            const selected = data.type === type ? 'selected' : '';
            return `<option ${selected}>${type}</option>`;
        })
        .join('');

    const isChoice = (data.type || '').includes('choice');
    const options = Array.isArray(data.options) ? data.options.join(', ') : '';

    row.innerHTML = `
      <div class="between">
        <span class="label-heading">Question</span>
        <button type="button" class="button ghost small remove" aria-label="Remove question">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="grid two">
        <div class="field">
          <label>Prompt *</label>
          <input class="input" name="question_label[]" placeholder="e.g. What is your current role?" value="${data.label || ''}" required />
        </div>
        <div class="field">
          <label>Type</label>
          <select class="select type" name="question_type[]">${list}</select>
        </div>
      </div>
      <div class="field options" ${isChoice ? '' : 'hidden'}>
        <label>Options</label>
        <input class="input" name="question_options[]" placeholder="Comma-separated, e.g. Student, Developer, Designer" value="${options}" />
      </div>
      <label class="check">
        <input type="checkbox" name="question_required[]" ${data.required ? 'checked' : ''} /> Required question
      </label>`;

    return row;
}

function setupForm(types) {
    const coverSelect = document.getElementById('cover');
    const coverLink = document.getElementById('image');
    const preview = document.getElementById('preview');
    const previewImage = document.getElementById('preview-image');

    if (coverSelect && preview) {
        const updateCover = () => {
            const link = coverLink?.value.trim();
            preview.className = `preview ${link ? '' : coverSelect.value || 'indigo'}`;

            if (previewImage) {
                previewImage.src = link || '';
                previewImage.hidden = !link;
            }
        };

        coverSelect.addEventListener('change', updateCover);
        coverLink?.addEventListener('input', updateCover);
        updateCover();
    }

    const questions = document.getElementById('questions');
    const addButton = document.getElementById('add-question');

    if (!questions || !addButton) {
        return;
    }

    addButton.addEventListener('click', () => {
        questions.appendChild(createQuestion(types));
    });

    questions.addEventListener('click', (event) => {
        const removeButton = event.target.closest('.remove');
        if (removeButton) {
            removeButton.closest('.question')?.remove();
        }
    });

    questions.addEventListener('change', (event) => {
        if (!event.target.classList.contains('type')) {
            return;
        }

        const optionsField = event.target.closest('.question')?.querySelector('.options');
        if (optionsField) {
            optionsField.hidden = !event.target.value.includes('choice');
        }
    });
}

function bindFilter(searchSelector, selectSelector, pillKey, itemSelector, selectAttribute = 'format') {
    const searchInput = document.querySelector(searchSelector);
    const filterSelect = document.querySelector(selectSelector);

    if (!searchInput) {
        return;
    }

    let selected = 'All';

    const apply = () => {
        const query = searchInput.value.trim().toLowerCase();
        const choice = filterSelect?.value || 'All';

        document.querySelectorAll(itemSelector).forEach((item) => {
            const hasText = !query || item.textContent.toLowerCase().includes(query);
            const hasPill = !pillKey || selected === 'All' || item.dataset[pillKey] === selected;
            const hasChoice = choice === 'All' || item.dataset[selectAttribute] === choice;
            item.hidden = !(hasText && hasPill && hasChoice);
        });
    };

    searchInput.addEventListener('input', apply);
    filterSelect?.addEventListener('change', apply);

    if (pillKey) {
        document.addEventListener('click', (event) => {
            const pill = event.target.closest(`[data-filter="${pillKey}"]`);
            if (!pill) {
                return;
            }

            selected = pill.dataset.value;
            pill.parentElement.querySelectorAll('.pill').forEach((node) => {
                node.classList.toggle('active', node === pill);
            });
            apply();
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const isDashboard = /\/dashboard\//.test(location.pathname);
    const page = document.body.dataset.page || '';

    if (isDashboard) {
        mountShell(page);
    } else {
        mountChrome();
    }

    bindFilter('#discover-search', '#discover-format', 'category', '#discover > .card');
    bindFilter('#events-search', '#events-format', 'status', '#events > tr');
    bindFilter('#attendee-search', '#attendee-status', null, '#attendees > tr', 'status');
});

function setDrawer(open) {
    const drawer = document.getElementById('drawer');
    const toggle = document.getElementById('toggle');
    if (!drawer || !toggle) {
        return;
    }

    drawer.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
}

document.addEventListener('click', (event) => {
    if (event.target.closest('#menu')) {
        const sidebar = document.getElementById('sidebar');
        const menu = document.getElementById('menu');
        if (sidebar && menu) {
            const open = sidebar.classList.toggle('open');
            menu.setAttribute('aria-expanded', String(open));
            menu.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
        }
    }

    if (event.target.closest('#toggle')) {
        const drawer = document.getElementById('drawer');
        setDrawer(Boolean(drawer?.hidden));
    } else if (event.target.closest('#drawer a') || !event.target.closest('.header')) {
        setDrawer(false);
    }

    const copyButton = event.target.closest('#copy');
    if (copyButton) {
        navigator.clipboard?.writeText(copyButton.dataset.url || location.href);
        notify('Event link copied.');
    }

    const tabButton = event.target.closest('[data-tab]');
    if (tabButton) {
        const target = tabButton.dataset.tab;
        tabButton.parentElement.querySelectorAll('[data-tab]').forEach((tab) => {
            tab.classList.toggle('active', tab === tabButton);
        });
        document.querySelectorAll('[data-panel]').forEach((panel) => {
            panel.hidden = panel.dataset.panel !== target;
        });
    }

    const openButton = event.target.closest('[data-open]');
    if (openButton) {
        const modal = document.getElementById(openButton.dataset.open);
        if (modal) {
            modal.hidden = false;
        }
    }

    const closeButton = event.target.closest('[data-close]');
    if (closeButton && (event.target.hasAttribute('data-close') || event.target.closest('button[data-close]'))) {
        document.querySelectorAll('.backdrop').forEach((modal) => {
            modal.hidden = true;
        });
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        setDrawer(false);
    }
});
