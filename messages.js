window.createMessagesPanel = function createMessagesPanel(sidebar, content, config) {
    const storageKey = 'dashboard-messages-v1';
    const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
    const svg = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
    const icons = {
        search: svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>'),
        video: svg('<rect x="2.5" y="5" width="13" height="14" rx="2"/><path d="m15.5 10 5-3v10l-5-3"/>'),
        compose: svg('<path d="M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6"/><path d="m10 14 9-9 2 2-9 9-3 1z"/>'),
        chevron: svg('<path d="m6 9 6 6 6-6"/>'),
        send: svg('<path d="m3 20 18-8L3 4l2.5 7L14 12l-8.5 1z"/>')
    };
    const emptyIllustration = `<svg class="message-empty-art" viewBox="0 0 160 160" fill="none" aria-hidden="true">
        <circle cx="80" cy="80" r="59" fill="#F0F3F6"/>
        <path d="M41 49c0-8 7-15 15-15h48c8 0 15 7 15 15v49c0 8-7 15-15 15H73l-22 16 5-16c-8 0-15-7-15-15V49Z" fill="#DBE5ED"/>
        <path d="M58 68h34M58 83h27" stroke="#849BAA" stroke-width="5" stroke-linecap="round"/>
        <path d="m91 101 38-49 12 10-38 48-17 7 5-16Z" fill="#D88855"/>
        <path d="m129 52 6-8c2-3 6-3 9-1l5 4c3 2 3 6 1 9l-9 11-12-10 0-5Z" fill="#E7D9CA"/>
        <path d="m91 101-5 16 17-7-12-9Z" fill="#536A7C"/>
    </svg>`;

    const normalizeChat = (chat, index) => ({
        id: String(chat.id ?? `chat-${index}`),
        name: String(chat.name || 'Contact'),
        meeting: Boolean(chat.meeting),
        unread: Boolean(chat.unread),
        messages: Array.isArray(chat.messages) ? chat.messages.filter((message) => message && typeof message.text === 'string').map((message) => ({
            text: message.text,
            time: String(message.time || ''),
            mine: Boolean(message.mine)
        })) : []
    });

    let chats;
    try {
        const stored = JSON.parse(localStorage.getItem(storageKey));
        chats = (Array.isArray(stored) ? stored : config.initialConversations || []).filter(Boolean).map(normalizeChat);
    } catch {
        chats = (config.initialConversations || []).filter(Boolean).map(normalizeChat);
    }

    const state = {
        searchOpen: false,
        query: '',
        unreadOnly: false,
        meetingsOnly: false,
        chatsOpen: true,
        activeId: chats[0]?.id || null,
        recipient: '',
        meetingDraft: false
    };
    const activeChat = () => chats.find((chat) => chat.id === state.activeId);
    const save = () => {
        try { localStorage.setItem(storageKey, JSON.stringify(chats)); } catch { /* Navigation disponible sans stockage. */ }
    };
    const timeNow = () => new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(new Date());

    function renderSidebar() {
        const query = state.query.toLocaleLowerCase('fr');
        const visible = chats.filter((chat) =>
            (!state.unreadOnly || chat.unread) &&
            (!state.meetingsOnly || chat.meeting) &&
            chat.name.toLocaleLowerCase('fr').includes(query)
        );
        sidebar.innerHTML = `<div class="conversation-header">
            <h2>${escapeHtml(config.title)}</h2>
            <div class="conversation-actions">
                <button type="button" data-conv-action="search" aria-label="Rechercher" title="Rechercher">${icons.search}</button>
                <button type="button" data-conv-action="meeting" aria-label="Nouvelle réunion" title="Nouvelle réunion">${icons.video}</button>
                <button type="button" data-conv-action="compose" aria-label="Nouveau message" title="Nouveau message">${icons.compose}</button>
            </div>
        </div>
        ${state.searchOpen ? `<label class="conversation-search">${icons.search}<input type="search" aria-label="Rechercher dans les conversations" placeholder="Rechercher" value="${escapeHtml(state.query)}"></label>` : ''}
        <div class="conversation-filterbar">
            <button type="button" data-conv-action="unread" class="conversation-chip ${state.unreadOnly ? 'active' : ''}" aria-pressed="${state.unreadOnly}">${escapeHtml(config.labels.unread)}</button>
            <button type="button" data-conv-action="meetings" class="conversation-chip ${state.meetingsOnly ? 'active' : ''}" aria-pressed="${state.meetingsOnly}" aria-label="Conversations de réunion" title="Conversations de réunion">${escapeHtml(config.labels.meetings)}</button>
        </div>
        <section class="conversation-group">
            <button type="button" class="conversation-group-title" data-conv-action="chats" aria-expanded="${state.chatsOpen}">${icons.chevron}<span>${escapeHtml(config.labels.group)}</span></button>
            <div class="conversation-list-wrap ${state.chatsOpen ? '' : 'collapsed'}" ${state.chatsOpen ? '' : 'inert aria-hidden="true"'}><div class="conversation-list">
                ${visible.length ? visible.map((chat) => `<button type="button" class="conversation-entry ${state.activeId === chat.id ? 'selected' : ''}" data-conv-action="select" data-id="${escapeHtml(chat.id)}" ${state.activeId === chat.id ? 'aria-current="true"' : ''}><span class="entry-avatar">${escapeHtml(chat.name.slice(0, 2).toUpperCase())}</span><span class="entry-name">${escapeHtml(chat.name)}</span>${chat.meeting ? '<small>Réunion</small>' : ''}</button>`).join('') : `<p class="conversation-empty">${escapeHtml(config.labels.empty)}</p>`}
            </div></div>
        </section>
        <footer class="conversation-footer"><div class="favorite-person"><span class="self-avatar">${escapeHtml(config.account.initials)}${config.account.online ? '<span class="presence-dot" aria-label="En ligne"></span>' : ''}</span><span>${escapeHtml(config.account.name)}</span></div></footer>`;
    }

    function renderThread() {
        const chat = activeChat();
        content.classList.add('messages-content');
        content.innerHTML = `<div class="message-thread-header">
            <span>À :</span>
            ${chat ? `<strong>${escapeHtml(chat.name)}</strong>${chat.meeting ? '<span class="thread-kind">Réunion</span>' : ''}` : `<input id="message-recipient" name="recipient" form="message-composer" type="text" placeholder="Nom ou adresse e-mail" value="${escapeHtml(state.recipient)}" maxlength="100" aria-label="Destinataire" required>`}
        </div>
        <div class="message-thread-feed" role="log" aria-label="Messages de la conversation">
            ${chat?.messages.length ? chat.messages.map((message) => `<div class="message-bubble ${message.mine ? 'mine' : 'received'}"><span>${escapeHtml(message.text)}</span><time>${escapeHtml(message.time)}</time></div>`).join('') : `<div class="message-empty-state">${emptyIllustration}<h2>Vous démarrez une nouvelle conversation</h2><p>Tapez votre premier message ci-dessous.</p></div>`}
        </div>
        <div class="message-composer-wrap"><form class="message-composer" id="message-composer">
            <svg class="message-notch-shape" viewBox="0 0 1000 96" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 28 C46 28 22 0 64 0 H936 C978 0 954 28 1000 28 V96 H0 Z" fill="white"/>
                <path d="M0 28 C46 28 22 0 64 0 H936 C978 0 954 28 1000 28" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/>
            </svg>
            <label class="sr-only" for="message-text">Votre message</label><textarea id="message-text" name="text" rows="1" maxlength="5000" placeholder="Écrire un message…" required></textarea><button type="submit" aria-label="Envoyer le message" title="Envoyer le message">${icons.send}</button>
        </form></div>`;
        const feed = content.querySelector('.message-thread-feed');
        feed.scrollTop = feed.scrollHeight;
    }

    function render() {
        renderSidebar();
        renderThread();
    }

    sidebar.addEventListener('click', (event) => {
        const button = event.target.closest('[data-conv-action]');
        if (!button) return;
        const action = button.dataset.convAction;
        if (action === 'chats') {
            state.chatsOpen = !state.chatsOpen;
            button.setAttribute('aria-expanded', String(state.chatsOpen));
            const list = sidebar.querySelector('.conversation-list-wrap');
            list.classList.toggle('collapsed', !state.chatsOpen);
            list.toggleAttribute('inert', !state.chatsOpen);
            if (state.chatsOpen) list.removeAttribute('aria-hidden');
            else list.setAttribute('aria-hidden', 'true');
            return;
        }
        if (action === 'search') { state.searchOpen = !state.searchOpen; state.query = ''; }
        if (action === 'unread') state.unreadOnly = !state.unreadOnly;
        if (action === 'meetings') state.meetingsOnly = !state.meetingsOnly;
        if (action === 'compose' || action === 'meeting') {
            state.activeId = null;
            state.recipient = '';
            state.meetingDraft = action === 'meeting';
        }
        if (action === 'select') {
            state.activeId = button.dataset.id;
            const chat = activeChat();
            if (chat) { chat.unread = false; save(); }
        }
        render();
        if (action === 'search' && state.searchOpen) sidebar.querySelector('.conversation-search input').focus();
        if (action === 'compose' || action === 'meeting') content.querySelector('#message-recipient').focus();
    });

    sidebar.addEventListener('input', (event) => {
        if (!event.target.matches('.conversation-search input')) return;
        const position = event.target.selectionStart;
        state.query = event.target.value;
        renderSidebar();
        const search = sidebar.querySelector('.conversation-search input');
        search.focus();
        search.setSelectionRange(position, position);
    });

    content.addEventListener('input', (event) => {
        if (event.target.id === 'message-recipient') state.recipient = event.target.value;
    });

    content.addEventListener('keydown', (event) => {
        if (event.target.id === 'message-text' && event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
            event.preventDefault();
            event.target.form.requestSubmit();
        }
    });

    content.addEventListener('submit', (event) => {
        if (event.target.id !== 'message-composer') return;
        event.preventDefault();
        const text = event.target.elements.text.value.trim();
        if (!text) return;
        let chat = activeChat();
        if (!chat) {
            const recipient = event.target.elements.recipient.value.trim();
            if (!recipient) return;
            chat = { id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: recipient, meeting: state.meetingDraft, unread: false, messages: [] };
            chats.unshift(chat);
            state.activeId = chat.id;
            state.recipient = '';
            state.unreadOnly = false;
            state.meetingsOnly = false;
            state.chatsOpen = true;
        }
        chat.messages.push({ text, time: timeNow(), mine: true });
        save();
        render();
        content.querySelector('#message-text').focus();
    });

    return { render };
};
