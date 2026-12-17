(() => {
    const config = window.dashboardConfig;
    const tabs = config.tabs;
    const navigation = document.getElementById('navigation');
    const sidebar = document.getElementById('section-sidebar');
    const content = document.getElementById('section-content');
    const searchbar = document.getElementById('searchbar');
    const searchInput = searchbar.querySelector('.search-input');
    const messagesPanel = window.createMessagesPanel(sidebar, content, config.messages);
    const navItems = document.createElement('div');
    const navFooter = document.createElement('div');
    navItems.className = 'nav-items';
    navFooter.className = 'nav-footer';
    navigation.append(navItems, navFooter);

    const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);

    function tabIcon(name) {
        const paths = window.dashboardIcons[name] || '<circle cx="12" cy="12" r="8"/>';
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
    }

    function showContent(details) {
        content.innerHTML = details
            ? `<div class="config-content"><h1>${escapeHtml(details.title)}</h1>${details.text ? `<p>${escapeHtml(details.text)}</p>` : ''}</div>`
            : '';
    }

    function showSimplePanel(panel) {
        sidebar.classList.add('simple-panel');
        sidebar.innerHTML = `<h2>${escapeHtml(panel.title || '')}</h2><div class="simple-panel-list">${(panel.items || []).map((item, index) => `<button type="button" data-simple-item="${index}">${escapeHtml(item.label)}</button>`).join('')}</div>`;
        sidebar.querySelectorAll('[data-simple-item]').forEach((button) => {
            button.addEventListener('click', () => {
                sidebar.querySelectorAll('[data-simple-item]').forEach((item) => item.classList.toggle('active', item === button));
                const item = panel.items[Number(button.dataset.simpleItem)];
                showContent({ title: item.label, text: item.text || '' });
            });
        });
    }

    function showTab(tab, selectedButton) {
        navigation.querySelectorAll('.nav-tab').forEach((button) => {
            const selected = button === selectedButton;
            button.classList.toggle('is-active', selected);
            button.setAttribute('aria-current', selected ? 'page' : 'false');
        });

        sidebar.className = 'section test';
        sidebar.innerHTML = '';
        content.classList.remove('messages-content');
        document.body.classList.remove('messages-active');
        showContent(tab.content);

        if (tab.panel === 'messages') {
            sidebar.classList.add('messages-panel');
            document.body.classList.add('messages-active');
            messagesPanel.render();
        } else if (tab.panel && typeof tab.panel === 'object') {
            showSimplePanel(tab.panel);
        }
    }

    tabs.forEach((tab) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'nav-tab';
        button.dataset.tab = tab.id;
        button.title = tab.label;
        button.setAttribute('aria-label', tab.label);
        button.innerHTML = `<span class="nav-tab-icon">${tabIcon(tab.icon)}</span>`;
        button.addEventListener('click', () => showTab(tab, button));
        (tab.footer ? navFooter : navItems).appendChild(button);
    });

    searchbar.addEventListener('click', () => {
        searchbar.classList.add('active');
        searchInput.focus();
    });
    document.addEventListener('click', (event) => {
        if (searchbar.contains(event.target)) return;
        searchInput.value = '';
        searchbar.classList.remove('active');
        searchInput.blur();
    });

    if (tabs.length) showTab(tabs[0], navigation.querySelector('.nav-tab'));
})();
