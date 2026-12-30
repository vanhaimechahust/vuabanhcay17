/**
 * Main Application Controller
 * High-performance, Minimalist SPA (Linear/Notion Architecture)
 */

(function () {
    'use strict';

    // Application state
    let currentRoute = 'dashboard';
    let currentTaskFilter = 'all';
    let currentTaskViewMode = 'list'; // 'list' | 'kanban'
    let currentJpSection = 'vocab';   // 'alphabet' | 'vocab' | 'grammar' | 'reading' | 'listening'
    let currentJpLevelFilter = 'all';  // 'all' | 'N3' | 'N4' | 'N5'
    let currentSrsCardIndex = 0;
    let srsCardFlipped = false;
    let jlptSidebarCollapsed = false;

    // Hiragana / Katakana Alphabet Practice State
    let hiraganaState = {
        mode: 'custom',          // 'custom' | 'mixed' | 'confusing' | 'single'
        script: 'hiragana',      // 'hiragana' | 'katakana'
        selectedRows: ['a', 'ka', 'sa', 'ta', 'na'],
        genPattern: 'mixed',     // 'mixed' | 'single' | 'combo2' | 'combo3'
        showChart: false,
        deck: [],
        index: 0,
        score: 0,
        attempted: 0,
        mistakes: [],
        tool: 'pen',
        penType: 'fountain',     // 'fountain' | 'ball' | 'brush'
        penColor: '#0f172a',
        baseWidth: 4.5,          // 2.5 | 4.5 | 7.5
        tipSharpness: 4,         // 0..4
        pressureSensitivity: 4,  // 0..4
        stabilization: 20,       // 0..100
        drawAndHold: true,
        history: []              // [{ cellIndex, imageData }]
    };
    let hiraganaResizeBound = false;

    // Pomodoro runtime
    let pomoInterval = null;
    let pomoTimeRemaining = 25 * 60;
    let pomoTotalDuration = 25 * 60;
    let isPomoRunning = false;
    let pomoMode = 'work'; // 'work' | 'break' | 'long_break'

    /* -------------------------------------------------------------
       INITIALIZATION & ROUTING
       ------------------------------------------------------------- */
    function init() {
        initTheme();
        initLandingPage();
        initNavigation();
        initShortcuts();
        handleHashChange();
        window.addEventListener('hashchange', handleHashChange);

        // Listen for store updates
        window.appStore.subscribe(() => {
            renderCurrentView();
        });

        // Periodic clock & countdowns
        setInterval(updateClock, 1000);
        updateClock();
    }

    function initLandingPage() {
        const landing = document.getElementById('landing-screen');
        const hexCanvas = document.getElementById('landing-hex-canvas');
        const studySwitch = document.getElementById('study-mode-switch');
        const backBtn = document.getElementById('btn-back-landing');
        if (!landing || !hexCanvas || !studySwitch) return;

        const ctx = hexCanvas.getContext('2d');
        let hexItems = [];
        let hexRafId = null;
        let sprites = null;

        function createHexSprite(isSage, isDark) {
            const w = 160;
            const h = 180;
            const pad = 22;
            const off = document.createElement('canvas');
            off.width = w + pad * 2;
            off.height = h + pad * 2;
            const oCtx = off.getContext('2d');

            const cx = off.width / 2;
            const cy = off.height / 2;
            const rx = w / 2;
            const ry = h / 2;

            function traceHex() {
                oCtx.beginPath();
                oCtx.moveTo(cx, cy - ry);
                oCtx.lineTo(cx + rx, cy - ry * 0.5);
                oCtx.lineTo(cx + rx, cy + ry * 0.5);
                oCtx.lineTo(cx, cy + ry);
                oCtx.lineTo(cx - rx, cy + ry * 0.5);
                oCtx.lineTo(cx - rx, cy - ry * 0.5);
                oCtx.closePath();
            }

            // Pre-bake 3D directional shadow ONCE
            oCtx.save();
            oCtx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(30, 41, 30, 0.26)';
            oCtx.shadowBlur = 14;
            oCtx.shadowOffsetX = -6;
            oCtx.shadowOffsetY = 9;
            traceHex();
            oCtx.fillStyle = isSage ? '#789575' : '#E5E8CE';
            oCtx.fill();
            oCtx.restore();

            // Crisp gradient fill
            const grad = oCtx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
            if (isDark) {
                if (isSage) {
                    grad.addColorStop(0, '#526a50');
                    grad.addColorStop(1, '#3d513b');
                } else {
                    grad.addColorStop(0, '#2d352a');
                    grad.addColorStop(1, '#20261e');
                }
            } else {
                if (isSage) {
                    grad.addColorStop(0, '#86a383');
                    grad.addColorStop(1, '#789575');
                } else {
                    grad.addColorStop(0, '#f0f2de');
                    grad.addColorStop(1, '#E5E8CE');
                }
            }
            traceHex();
            oCtx.fillStyle = grad;
            oCtx.fill();

            return off;
        }

        function buildHexGrid() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            hexCanvas.width = Math.round(vw * dpr);
            hexCanvas.height = Math.round(vh * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const isDark = document.documentElement.classList.contains('dark');
            sprites = {
                sage: createHexSprite(true, isDark),
                cream: createHexSprite(false, isDark)
            };

            const hexW = 160;
            const hexH = 180;
            const gap = 10;
            const stepX = hexW + gap;
            const stepY = hexH * 0.75 + gap;
            const cols = Math.ceil(vw / stepX) + 2;
            const rows = Math.ceil(vh / stepY) + 2;

            hexItems = [];
            for (let r = -1; r < rows; r++) {
                const offsetX = (Math.abs(r) % 2 === 1) ? stepX / 2 : 0;
                for (let c = -1; c < cols; c++) {
                    hexItems.push({
                        x: c * stepX + offsetX - 22,
                        y: r * stepY - 22,
                        isSage: ((r + c) & 1) === 0,
                        phase: r * 0.65 + c * 0.8
                    });
                }
            }
        }

        function renderHexFrame(now) {
            if (landing.classList.contains('hidden')) {
                hexRafId = null;
                return;
            }
            const t = now * 0.0016;
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

            for (let i = 0; i < hexItems.length; i++) {
                const item = hexItems[i];
                const bob = Math.sin(t + item.phase) * 7;
                const sprite = item.isSage ? sprites.sage : sprites.cream;
                ctx.drawImage(sprite, item.x + bob * 0.35, item.y + bob);
            }

            hexRafId = requestAnimationFrame(renderHexFrame);
        }

        // Colorful HTML/CSS/JS animated typing inside oversized macOS window (no comments)
        const codeEl = document.getElementById('landing-terminal-code');
        const codeTokens = [
            ['tok-tag', '<!doctype html>\n'],
            ['tok-tag', '<html '], ['tok-attr', 'lang'], ['tok-str', '="vi"'], ['tok-tag', '>\n'],
            ['tok-tag', '  <head>\n'],
            ['tok-tag', '    <meta '], ['tok-attr', 'charset'], ['tok-str', '="UTF-8"'], ['tok-tag', ' />\n'],
            ['tok-tag', '    <meta '], ['tok-attr', 'name'], ['tok-str', '="viewport"'], ['tok-attr', ' content'], ['tok-str', '="width=device-width, initial-scale=1.0"'], ['tok-tag', ' />\n'],
            ['tok-tag', '    <title>'], ['', 'HUST Mechatronics Study Hub'], ['tok-tag', '</title>\n'],
            ['tok-tag', '    <style>\n'],
            ['tok-kw', '      :root '], ['', '{\n'],
            ['tok-prop', '        --sage: '], ['tok-val', '#789575'], ['', ';\n'],
            ['tok-prop', '        --cream: '], ['tok-val', '#E5E8CE'], ['', ';\n'],
            ['tok-prop', '        --accent: '], ['tok-val', '#2563eb'], ['', ';\n'],
            ['tok-prop', '        --bg-dark: '], ['tok-val', '#141518'], ['', ';\n'],
            ['tok-prop', '        --radius: '], ['tok-val', '14px'], ['', ';\n'],
            ['', '      }\n'],
            ['tok-kw', '      .study-hub '], ['', '{\n'],
            ['tok-prop', '        display: '], ['tok-val', 'grid'], ['', ';\n'],
            ['tok-prop', '        gap: '], ['tok-val', '24px'], ['', ';\n'],
            ['tok-prop', '        background: '], ['tok-fn', 'linear-gradient'], ['', '('], ['tok-val', '135deg'], ['', ', '], ['tok-fn', 'var'], ['', '('], ['tok-prop', '--sage'], ['', '), '], ['tok-fn', 'var'], ['', '('], ['tok-prop', '--cream'], ['', '));\n'],
            ['', '      }\n'],
            ['tok-tag', '    </style>\n'],
            ['tok-tag', '  </head>\n'],
            ['tok-tag', '  <body>\n'],
            ['tok-tag', '    <section '], ['tok-attr', 'id'], ['tok-str', '="hub"'], ['tok-attr', ' data-cohort'], ['tok-str', '="K67"'], ['tok-tag', '>\n'],
            ['tok-tag', '      <h1>'], ['', 'HUST Mechatronics Hub'], ['tok-tag', '</h1>\n'],
            ['tok-tag', '      <module '], ['tok-attr', 'name'], ['tok-str', '="cpp-stm32"'], ['tok-attr', ' active'], ['tok-str', '="true"'], ['tok-tag', ' />\n'],
            ['tok-tag', '      <module '], ['tok-attr', 'name'], ['tok-str', '="jlpt-n3"'], ['tok-attr', ' srs'], ['tok-str', '="enabled"'], ['tok-tag', ' />\n'],
            ['tok-tag', '    </section>\n'],
            ['tok-tag', '    <script>\n'],
            ['tok-kw', '      const '], ['', 'hub = '], ['tok-fn', 'initStudyMode'], ['', '({\n'],
            ['tok-prop', '        user: '], ['tok-str', '"Nguyen Van Hai"'], ['', ',\n'],
            ['tok-prop', '        focus: '], ['tok-val', 'true'], ['', ',\n'],
            ['tok-prop', '        pomodoro: '], ['tok-val', '25'], ['', '\n'],
            ['', '      });\n'],
            ['tok-tag', '    </script>\n'],
            ['tok-tag', '  </body>\n'],
            ['tok-tag', '</html>']
        ];

        function escapeHtml(s) {
            return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }

        let typeTimer = null;
        function startTerminalTyping() {
            if (!codeEl) return;
            if (typeTimer) clearTimeout(typeTimer);
            const totalChars = codeTokens.reduce((acc, [, text]) => acc + text.length, 0);
            let charPos = 0;

            function renderUpTo(limit) {
                let rem = limit;
                let html = '';
                for (let i = 0; i < codeTokens.length && rem > 0; i++) {
                    const [cls, text] = codeTokens[i];
                    const take = Math.min(rem, text.length);
                    const chunk = escapeHtml(text.slice(0, take));
                    html += cls ? `<span class="${cls}">${chunk}</span>` : chunk;
                    rem -= take;
                }
                return html;
            }

            function tick() {
                if (landing.classList.contains('hidden')) return;
                charPos++;
                codeEl.innerHTML = `${renderUpTo(charPos)}<span class="mac-cursor"></span>`;
                codeEl.scrollTop = codeEl.scrollHeight;
                if (charPos < totalChars) {
                    typeTimer = setTimeout(tick, 14);
                } else {
                    typeTimer = setTimeout(() => {
                        charPos = 0;
                        tick();
                    }, 3000);
                }
            }
            tick();
        }

        // Google Search / URL Bar in macOS Window Header
        const macAddressForm = document.getElementById('mac-address-form');
        const macSearchInput = document.getElementById('mac-search-input');
        macAddressForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            const q = macSearchInput?.value.trim();
            if (!q) return;
            const url = /^https?:\/\//i.test(q)
                ? q
                : `https://www.google.com/search?q=${encodeURIComponent(q)}`;
            window.open(url, '_blank', 'noopener,noreferrer');
        });

        // Google & GitHub OAuth Quick Connect
        // Dán Google OAuth Client ID của bạn vào đây nếu muốn dùng cố định cho mọi trình duyệt:
        const DEFAULT_GOOGLE_CLIENT_ID = '1039922452408-l6q6m177r7vovtgcau6sh5685h8smdr1.apps.googleusercontent.com';
        const googleBtn = document.getElementById('btn-auth-google');
        const githubBtn = document.getElementById('btn-auth-github');
        const googleModal = document.getElementById('google-client-modal');
        const googleClientInput = document.getElementById('google-client-id-input');

        function getGoogleClientId() {
            return (localStorage.getItem('HUST_GOOGLE_CLIENT_ID') || DEFAULT_GOOGLE_CLIENT_ID).trim();
        }

        function updateAuthUI() {
            let user = null;
            try {
                user = JSON.parse(localStorage.getItem('HUST_AUTH_USER') || 'null');
            } catch {
                user = null;
            }
            if (user && user.name) {
                if (googleBtn) {
                    const label = googleBtn.querySelector('span');
                    if (label) label.textContent = user.name;
                    googleBtn.title = `Đã đăng nhập: ${user.email || user.name} (Nhấn để đổi tài khoản)`;
                }
                const avatarEl = document.getElementById('sidebar-google-avatar');
                const iconEl = document.getElementById('sidebar-google-icon');
                const nameEl = document.getElementById('sidebar-google-name');
                const emailEl = document.getElementById('sidebar-google-email');
                if (nameEl) nameEl.textContent = user.name;
                if (emailEl) emailEl.textContent = user.email || 'Đã kết nối Google';
                if (avatarEl && user.picture) {
                    avatarEl.src = user.picture;
                    avatarEl.classList.remove('hidden');
                    iconEl?.classList.add('hidden');
                }
            }
        }

        function startGoogleOAuth() {
            if (window.location.protocol === 'file:') {
                showToast('Đăng nhập Google không chạy qua file:// — hãy mở https://vanhaimechahust.github.io/vuabanhcay17/ hoặc http://localhost.');
                return;
            }
            const clientId = getGoogleClientId();
            if (!clientId) {
                if (googleClientInput) googleClientInput.value = '';
                googleModal?.classList.add('open');
                setTimeout(() => googleClientInput?.focus(), 60);
                return;
            }

            if (!window.google?.accounts?.oauth2) {
                showToast('Đang tải Google Sign-In, vui lòng thử lại sau vài giây...');
                return;
            }

            try {
                const tokenClient = window.google.accounts.oauth2.initTokenClient({
                    client_id: clientId,
                    scope: 'openid email profile',
                    callback: async (tokenResponse) => {
                        if (tokenResponse.error || !tokenResponse.access_token) {
                            showToast('Đăng nhập Google chưa hoàn tất.');
                            return;
                        }
                        try {
                            const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                                headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
                            });
                            if (!res.ok) throw new Error('Failed to fetch Google userinfo');
                            const profile = await res.json();
                            const user = {
                                provider: 'Google',
                                name: profile.name || profile.email || 'Google User',
                                email: profile.email || '',
                                picture: profile.picture || ''
                            };
                            localStorage.setItem('HUST_AUTH_USER', JSON.stringify(user));
                            localStorage.setItem('HUST_AUTH_PROVIDER', user.email || 'Google');
                            updateAuthUI();
                            if (currentRoute === 'documents') {
                                renderCurrentView();
                            }
                            showToast(`Xin chào ${user.name}! Đang vào chế độ học...`);
                            studySwitch.click();
                        } catch {
                            showToast('Không thể lấy thông tin tài khoản Google.');
                        }
                    }
                });
                tokenClient.requestAccessToken({ prompt: 'select_account' });
            } catch {
                showToast('Client ID Google không hợp lệ hoặc chưa được cấu hình đúng origin.');
                googleModal?.classList.add('open');
            }
        }

        document.getElementById('btn-save-google-client')?.addEventListener('click', () => {
            const val = googleClientInput?.value.trim() || '';
            if (!val || !val.includes('.apps.googleusercontent.com')) {
                showToast('Vui lòng nhập đúng Google Client ID (...apps.googleusercontent.com).');
                return;
            }
            localStorage.setItem('HUST_GOOGLE_CLIENT_ID', val);
            googleModal?.classList.remove('open');
            startGoogleOAuth();
        });

        function handleOAuthLogin(provider) {
            localStorage.setItem('HUST_AUTH_PROVIDER', provider);
            showToast(`Đã đăng nhập bằng ${provider}!`);
        }

        updateAuthUI();
        googleBtn?.addEventListener('click', startGoogleOAuth);
        document.getElementById('btn-sidebar-google')?.addEventListener('click', startGoogleOAuth);
        githubBtn?.addEventListener('click', () => {
            handleOAuthLogin('GitHub');
            window.open('https://github.com/vanhaimechahust', '_blank', 'noopener,noreferrer');
        });

        document.getElementById('landing-login-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('landing-login-email')?.value.trim();
            if (email) {
                localStorage.setItem('HUST_AUTH_PROVIDER', email);
                showToast(`Xin chào ${email}! Đang vào chế độ học...`);
                studySwitch.click();
            }
        });

        function showLanding() {
            studySwitch.classList.remove('is-on');
            studySwitch.setAttribute('aria-checked', 'false');
            landing.classList.remove('is-exiting', 'hidden');
            landing.setAttribute('aria-hidden', 'false');
            buildHexGrid();
            if (hexRafId) cancelAnimationFrame(hexRafId);
            hexRafId = requestAnimationFrame(renderHexFrame);
            startTerminalTyping();
        }

        const initialHash = window.location.hash.replace('#', '');
        if (!initialHash || initialHash === 'landing') {
            showLanding();
        }

        studySwitch.addEventListener('click', () => {
            if (studySwitch.classList.contains('is-on')) return;
            studySwitch.classList.add('is-on');
            studySwitch.setAttribute('aria-checked', 'true');

            document.body.classList.remove('is-entering-hub');
            void document.body.offsetWidth;
            document.body.classList.add('is-entering-hub');

            landing.classList.remove('is-exiting');
            void landing.offsetWidth;
            landing.classList.add('is-exiting');

            setTimeout(() => {
                landing.classList.add('hidden');
                landing.classList.remove('is-exiting');
                document.body.classList.remove('is-entering-hub');
                landing.setAttribute('aria-hidden', 'true');
                if (hexRafId) {
                    cancelAnimationFrame(hexRafId);
                    hexRafId = null;
                }
                if (!window.location.hash || window.location.hash === '#landing') {
                    window.location.hash = '#dashboard';
                }
            }, 1150);
        });

        backBtn?.addEventListener('click', () => {
            window.location.hash = '#landing';
            showLanding();
        });

        window.addEventListener('resize', () => {
            if (!landing.classList.contains('hidden')) {
                buildHexGrid();
            }
        });
    }

    function initTheme() {
        const theme = window.appStore.data.settings.theme;
        applyTheme(theme);
    }

    function applyTheme(theme) {
        const root = document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else if (theme === 'light') {
            root.classList.remove('dark');
        } else {
            // System
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (prefersDark) root.classList.add('dark');
            else root.classList.remove('dark');
        }
    }

    function initNavigation() {
        // Sidebar links
        document.querySelectorAll('.sidebar-item').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href && href.startsWith('#')) {
                    // Mobile sidebar auto-close
                    document.getElementById('app-sidebar')?.classList.remove('mobile-open');
                }
            });
        });

        // Mobile menu toggle
        document.getElementById('mobile-menu-btn')?.addEventListener('click', (e) => {
            e.stopPropagation();
            document.getElementById('app-sidebar')?.classList.toggle('mobile-open');
        });

        // Close mobile sidebar when clicking inside main content
        document.querySelector('.app-main')?.addEventListener('click', () => {
            document.getElementById('app-sidebar')?.classList.remove('mobile-open');
        });

        // Sidebar collapse toggle (with persistence & CSS Grid sync)
        const sidebar = document.getElementById('app-sidebar');
        const appLayout = document.querySelector('.app-layout');
        const collapseBtn = document.getElementById('sidebar-collapse-btn');

        const applySidebarCollapsed = (isCollapsed) => {
            if (!sidebar) return;
            sidebar.classList.toggle('collapsed', isCollapsed);
            appLayout?.classList.toggle('sidebar-is-collapsed', isCollapsed);
            if (collapseBtn) {
                collapseBtn.setAttribute('aria-expanded', String(!isCollapsed));
            }
        };

        try {
            if (localStorage.getItem('hust_sidebar_collapsed') === '1') {
                applySidebarCollapsed(true);
            }
        } catch (err) {
            // Ignore storage errors
        }

        collapseBtn?.addEventListener('click', () => {
            const nextCollapsed = !sidebar?.classList.contains('collapsed');
            applySidebarCollapsed(nextCollapsed);
            try {
                localStorage.setItem('hust_sidebar_collapsed', nextCollapsed ? '1' : '0');
            } catch (err) {
                // Ignore storage errors
            }
        });

        // Quick Command / AI Assistant shortcut button
        document.getElementById('btn-open-ai')?.addEventListener('click', () => {
            openAiModal();
        });

        // Topbar theme toggle button
        document.getElementById('topbar-theme-btn')?.addEventListener('click', () => {
            const isDark = document.documentElement.classList.contains('dark');
            const nextTheme = isDark ? 'light' : 'dark';
            if (window.appStore?.data?.settings) {
                window.appStore.data.settings.theme = nextTheme;
                window.appStore.save?.();
            }
            applyTheme(nextTheme);
        });
    }

    function initShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+K or Cmd+K
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                openAiModal();
            }
            // Escape to close modals
            if (e.key === 'Escape') {
                closeAllModals();
            }
        });
    }

    function handleHashChange() {
        const hash = window.location.hash.replace('#', '') || 'dashboard';
        const validRoutes = ['dashboard', 'tasks', 'exams', 'cpp', 'japanese', 'english', 'documents', 'pomodoro', 'settings'];
        currentRoute = validRoutes.includes(hash) ? hash : 'dashboard';

        // Fullscreen mode for Luyện thi JLPT (#japanese) & Tài liệu cá nhân (#documents)
        document.body.classList.toggle('jlpt-fullscreen-mode', currentRoute === 'japanese' || currentRoute === 'documents');

        // Update topbar route title
        const routeTitles = {
            dashboard: 'Bàn Làm Việc',
            tasks: 'Công Việc & Đồ Án',
            exams: 'Lịch Thi Bách Khoa',
            cpp: 'C++ & Nhúng',
            japanese: 'Luyện Thi JLPT',
            english: 'Tiếng Anh Kỹ Thuật',
            documents: 'Tài Liệu Cá Nhân',
            pomodoro: 'Pomodoro Tập Trung',
            settings: 'Cài Đặt Hệ Thống'
        };
        const titleEl = document.getElementById('topbar-route-title');
        if (titleEl) {
            titleEl.textContent = routeTitles[currentRoute] || 'Bàn Làm Việc';
        }

        // Update active sidebar link & topbar tabs
        document.querySelectorAll('.sidebar-item, .fb-top-tab').forEach(el => {
            if (el.getAttribute('data-route') === currentRoute) {
                el.classList.add('active');
            } else {
                el.classList.remove('active');
            }
        });

        renderCurrentView();
    }

    function renderCurrentView() {
        const container = document.getElementById('view-container');
        if (!container) return;

        switch (currentRoute) {
            case 'dashboard':
                renderDashboard(container);
                break;
            case 'tasks':
                renderTasks(container);
                break;
            case 'exams':
                renderExams(container);
                break;
            case 'cpp':
                renderCpp(container);
                break;
            case 'japanese':
                renderJapanese(container);
                break;
            case 'english':
                renderEnglish(container);
                break;
            case 'documents':
                window.PersonalDocsManager?.render(container, { showToast, startGoogleOAuth: () => document.getElementById('btn-sidebar-google')?.click() });
                break;
            case 'pomodoro':
                renderPomodoro(container);
                break;
            case 'settings':
                renderSettings(container);
                break;
            default:
                renderDashboard(container);
        }
    }

    /* -------------------------------------------------------------
       TOAST UTILITY
       ------------------------------------------------------------- */
    let toastTimeout;
    function showToast(message, isError = false) {
        const toast = document.getElementById('app-toast');
        const msgEl = document.getElementById('toast-msg');
        if (!toast || !msgEl) return;

        msgEl.textContent = message;
        toast.className = `ui-toast visible ${isError ? 'border-red-500' : ''}`;
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('visible');
        }, 2600);
    }

    function updateClock() {
        const now = new Date();
        const h = now.getHours();
        const m = now.getMinutes();
        const s = now.getSeconds();
        const hh = String(h).padStart(2, '0');
        const mm = String(m).padStart(2, '0');
        const ss = String(s).padStart(2, '0');

        const clockEl = document.getElementById('header-clock');
        if (clockEl) {
            clockEl.textContent = `${hh}:${mm}:${ss}`;
        }

        const appDigital = document.getElementById('app-digital-clock');
        const appDate = document.getElementById('app-digital-date');
        const hourHand = document.getElementById('app-clock-hour');
        const minHand = document.getElementById('app-clock-min');
        const secHand = document.getElementById('app-clock-sec');

        if (appDigital) {
            appDigital.textContent = `${hh} : ${mm}`;
        }
        if (appDate) {
            const dd = String(now.getDate()).padStart(2, '0');
            const mo = String(now.getMonth() + 1).padStart(2, '0');
            const yyyy = now.getFullYear();
            appDate.textContent = `${dd}/${mo}/${yyyy}`;
        }
        if (hourHand && minHand && secHand) {
            const secDeg = s * 6;
            const minDeg = m * 6 + s * 0.1;
            const hourDeg = ((h % 12) * 30) + (m * 0.5);
            hourHand.setAttribute('transform', `rotate(${hourDeg} 32 32)`);
            minHand.setAttribute('transform', `rotate(${minDeg} 32 32)`);
            secHand.setAttribute('transform', `rotate(${secDeg} 32 32)`);
        }
    }

    /* -------------------------------------------------------------
       1. VIEW: DASHBOARD
       ------------------------------------------------------------- */
    function renderDashboard(container) {
        const data = window.appStore.data;
        const now = new Date();
        const todayStr = now.toISOString().slice(0, 10);

        // Stats calculation
        const todayTasks = data.tasks.filter(t => t.deadline === todayStr);
        const overdueTasks = data.tasks.filter(t => t.deadline < todayStr && t.status !== 'done');
        const completedTasks = data.tasks.filter(t => t.status === 'done');

        // Closest Exam
        const sortedExams = [...data.exams].sort((a, b) => new Date(a.examDate) - new Date(b.examDate));
        const nextExam = sortedExams.find(e => new Date(e.examDate) > now) || sortedExams[0];
        let daysToExam = 0;
        if (nextExam) {
            daysToExam = Math.ceil((new Date(nextExam.examDate) - now) / (1000 * 60 * 60 * 24));
        }

        // JLPT Countdown
        const nextJlpt = window.SRSEngine.getNextJLPTDate();
        const daysToJlpt = Math.ceil((nextJlpt.date - now) / (1000 * 60 * 60 * 24));

        const totalTasksCount = data.tasks.length;
        const doneRate = totalTasksCount > 0 ? Math.round((completedTasks.length / totalTasksCount) * 100) : 0;

        container.innerHTML = `
            <div class="fb-feed-layout">
                <!-- CENTER FEED -->
                <div class="space-y-4 min-w-0">
                    <!-- Facebook-style Composer Card -->
                    <div class="fb-card p-3 space-y-2.5">
                        <div class="flex items-center gap-2.5">
                            <img src="assets/mascot-chibi.png" alt="Avatar" class="w-10 h-10 rounded-full object-cover border border-[var(--border)] shrink-0" />
                            <button id="btn-quick-task" type="button" class="fb-composer-pill">
                                Hải ơi, hôm nay bạn cần hoàn thành việc gì?
                            </button>
                        </div>
                        <div class="h-px bg-[var(--border-subtle)]"></div>
                        <div class="grid grid-cols-3 gap-1">
                            <button id="btn-quick-task-action" type="button" class="flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer">
                                <span class="text-rose-500">${window.getIcon('plus')}</span>
                                <span>Thêm Task</span>
                            </button>
                            <a href="#pomodoro" class="flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors">
                                <span class="text-emerald-500">${window.getIcon('timer')}</span>
                                <span>Pomodoro 25p</span>
                            </a>
                            <button id="btn-feed-ai" type="button" class="flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer">
                                <span class="text-amber-500">${window.getIcon('bot')}</span>
                                <span>Hỏi Trợ lý AI</span>
                            </button>
                        </div>
                    </div>

                    <!-- Facebook-style Stories Row (with real images from assets/) -->
                    <div class="fb-stories-row">
                        <!-- Story 1: Create Task -->
                        <button id="btn-story-create" type="button" class="fb-story-card text-left">
                            <div class="flex-1 overflow-hidden w-full">
                                <img src="assets/mascot-chibi.png" alt="Tạo task" class="fb-story-img" />
                            </div>
                            <div class="fb-story-create-footer">
                                <span class="fb-story-plus">
                                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                                </span>
                                <span>Tạo Task</span>
                            </div>
                        </button>

                        <!-- Story 2: Thi Bách Khoa -->
                        <a href="#exams" class="fb-story-card">
                            <img src="assets/art-1.webp" alt="Lịch thi Bách Khoa" class="fb-story-img" />
                            <div class="fb-story-overlay">
                                <div class="fb-story-avatar">
                                    <img src="assets/mascot-chibi.png" alt="" class="w-full h-full object-cover" />
                                </div>
                                <div class="text-white leading-tight">
                                    <div class="text-xs font-bold drop-shadow">${daysToExam} ngày</div>
                                    <div class="text-[11px] opacity-90 truncate">${nextExam?.subject || 'Thi Bách Khoa'}</div>
                                </div>
                            </div>
                        </a>

                        <!-- Story 3: JLPT N3 -->
                        <a href="#japanese" class="fb-story-card">
                            <img src="assets/art-2.jpg" alt="Luyện thi JLPT" class="fb-story-img" />
                            <div class="fb-story-overlay">
                                <div class="fb-story-avatar">
                                    <img src="assets/profile-card.png" alt="" class="w-full h-full object-cover" />
                                </div>
                                <div class="text-white leading-tight">
                                    <div class="text-xs font-bold drop-shadow">${daysToJlpt} ngày</div>
                                    <div class="text-[11px] opacity-90 truncate">${nextJlpt.label}</div>
                                </div>
                            </div>
                        </a>

                        <!-- Story 4: Streak -->
                        <a href="#tasks" class="fb-story-card">
                            <img src="assets/art-3.jpg" alt="Chuỗi học tập" class="fb-story-img" />
                            <div class="fb-story-overlay">
                                <div class="fb-story-avatar">
                                    <img src="assets/mascot-chibi.png" alt="" class="w-full h-full object-cover" />
                                </div>
                                <div class="text-white leading-tight">
                                    <div class="text-xs font-bold drop-shadow">7 ngày</div>
                                    <div class="text-[11px] opacity-90 truncate">Chuỗi học tập</div>
                                </div>
                            </div>
                        </a>

                        <!-- Story 5: Weekly Study -->
                        <a href="#pomodoro" class="fb-story-card">
                            <img src="assets/art-4.avif" alt="Giờ học tuần" class="fb-story-img" />
                            <div class="fb-story-overlay">
                                <div class="fb-story-avatar">
                                    <img src="assets/profile-card.png" alt="" class="w-full h-full object-cover" />
                                </div>
                                <div class="text-white leading-tight">
                                    <div class="text-xs font-bold drop-shadow">24.5 giờ</div>
                                    <div class="text-[11px] opacity-90 truncate">Học tuần này</div>
                                </div>
                            </div>
                        </a>
                    </div>

                    <!-- Overdue alert post (if any) -->
                    ${overdueTasks.length > 0 ? `
                        <div class="fb-card px-4 py-3 border-l-4 border-l-rose-500 flex items-center justify-between text-xs">
                            <div class="flex items-center gap-2 text-rose-500 font-medium">
                                ${window.getIcon('alert-triangle')}
                                <span>Bạn có <strong>${overdueTasks.length} tác vụ quá hạn</strong> cần hoàn thiện ngay!</span>
                            </div>
                            <a href="#tasks" class="text-[var(--accent-text)] font-semibold hover:underline">Xem ngay →</a>
                        </div>
                    ` : ''}

                    <!-- Feed Post: Tác vụ cần xử lý -->
                    <div class="fb-card p-4 space-y-3">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-2.5">
                                <img src="assets/mascot-chibi.png" alt="Avatar" class="w-9 h-9 rounded-full object-cover border border-[var(--border)]" />
                                <div>
                                    <div class="text-sm font-semibold text-[var(--text-primary)]">Tác vụ cần xử lý</div>
                                    <div class="text-[11px] text-[var(--text-muted)]">${todayTasks.length} việc hôm nay · ${data.tasks.filter(t => t.status !== 'done').length} việc đang mở</div>
                                </div>
                            </div>
                            <a href="#tasks" class="text-xs text-[var(--accent-text)] font-semibold hover:underline">Xem tất cả</a>
                        </div>

                        <div class="space-y-1.5">
                            ${renderTaskListSnippet(data.tasks.slice(0, 7))}
                        </div>
                    </div>
                </div>

                <!-- RIGHT SIDEBAR -->
                <aside class="space-y-4 min-w-0">
                    <!-- Quick Pomodoro Card -->
                    <div class="fb-card p-4 space-y-3">
                        <div class="flex items-center justify-between">
                            <span class="text-sm font-semibold text-[var(--text-secondary)]">Phiên tập trung</span>
                            ${window.getIcon('timer', 'text-[var(--accent)]')}
                        </div>
                        <p class="text-xs text-[var(--text-muted)]">Bắt đầu phiên Pomodoro 25 phút để tập trung làm đồ án hoặc ôn thi.</p>
                        <a href="#pomodoro" class="ui-button primary w-full">
                            <span>Mở Đồng Hồ Pomodoro</span>
                        </a>
                    </div>

                    <!-- Progress & Weekly Study -->
                    <div class="fb-card p-4 space-y-3">
                        <div class="flex items-center justify-between">
                            <span class="text-sm font-semibold text-[var(--text-secondary)]">Tiến độ & Giờ học</span>
                            <span class="text-xs font-mono text-[var(--text-muted)]">${completedTasks.length}/${totalTasksCount} (${doneRate}%)</span>
                        </div>
                        <div class="w-full h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                            <div class="h-full bg-[var(--accent)] transition-all duration-300" style="width: ${doneRate}%;"></div>
                        </div>
                        <div class="pt-2">
                            <div class="flex items-end justify-between gap-1.5 h-24">
                                ${[
                                    { day: 'T2', val: 3.5 },
                                    { day: 'T3', val: 4.2 },
                                    { day: 'T4', val: 2.8 },
                                    { day: 'T5', val: 5.0 },
                                    { day: 'T6', val: 4.0 },
                                    { day: 'T7', val: 3.0 },
                                    { day: 'CN', val: 2.0 }
                                ].map(item => `
                                    <div class="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                                        <div class="w-full bg-[var(--bg-subtle)] hover:bg-[var(--accent)] rounded-[4px] transition-colors"
                                             style="height: ${(item.val / 6) * 100}%;" title="${item.day}: ${item.val}h"></div>
                                        <span class="text-[10px] text-[var(--text-muted)] font-mono">${item.day}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        `;

        ['btn-quick-task', 'btn-quick-task-action', 'btn-story-create'].forEach(id => {
            document.getElementById(id)?.addEventListener('click', () => {
                openTaskModal();
            });
        });

        document.getElementById('btn-feed-ai')?.addEventListener('click', () => {
            openAiModal();
        });

        attachTaskSnippetEvents();
    }

    function renderTaskListSnippet(tasks) {
        if (!tasks || tasks.length === 0) {
            return `<div class="text-xs text-[var(--text-muted)] text-center py-6">Không có tác vụ nào!</div>`;
        }

        return tasks.map(task => {
            const isDone = task.status === 'done';
            const subjectBadge = getSubjectBadge(task.subject);

            return `
                <div class="flex items-center justify-between gap-3 p-2.5 rounded-[var(--radius)] border border-[var(--border)] hover:bg-[var(--bg-hover)] transition-colors">
                    <div class="flex items-center gap-3 min-w-0">
                        <button type="button" class="btn-toggle-task w-4 h-4 rounded border ${isDone ? 'bg-[var(--accent)] border-[var(--accent)] text-white' : 'border-[var(--border)]'} flex items-center justify-center cursor-pointer shrink-0" data-id="${task.id}">
                            ${isDone ? window.getIcon('check', 'w-3 h-3') : ''}
                        </button>
                        <span class="text-xs font-medium truncate ${isDone ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}">
                            ${task.title}
                        </span>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        ${subjectBadge}
                        <span class="text-[11px] font-mono text-[var(--text-muted)]">${task.deadline || ''}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    function attachTaskSnippetEvents() {
        document.querySelectorAll('.btn-toggle-task').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const task = window.appStore.data.tasks.find(t => t.id === id);
                if (task) {
                    const newStatus = task.status === 'done' ? 'todo' : 'done';
                    window.appStore.updateTask(id, { status: newStatus });
                    showToast(newStatus === 'done' ? 'Đã hoàn thành tác vụ!' : 'Đã mở lại tác vụ');
                }
            });
        });
    }

    function getSubjectBadge(subject) {
        switch (subject) {
            case 'codientu':
                return `<span class="ui-badge red">Cơ Điện Tử</span>`;
            case 'cpp':
                return `<span class="ui-badge blue">C++ / Nhúng</span>`;
            case 'japanese':
                return `<span class="ui-badge yellow">Tiếng Nhật N3</span>`;
            case 'english':
                return `<span class="ui-badge green">Tiếng Anh</span>`;
            case 'daicuong':
                return `<span class="ui-badge">Đại Cương</span>`;
            default:
                return `<span class="ui-badge">${subject || 'Khác'}</span>`;
        }
    }

    /* -------------------------------------------------------------
       2. VIEW: TASKS (LIST & KANBAN)
       ------------------------------------------------------------- */
    function renderTasks(container) {
        const data = window.appStore.data;
        const filteredTasks = data.tasks.filter(t => currentTaskFilter === 'all' || t.subject === currentTaskFilter);

        container.innerHTML = `
            <div class="space-y-5">
                <!-- Header & Controls -->
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
                    <div>
                        <h1 class="text-xl font-bold tracking-tight text-[var(--text-primary)]">Quản Lý Tác Vụ & Đồ Án</h1>
                    </div>

                    <div class="flex items-center gap-2">
                        <!-- View mode switch -->
                        <div class="flex items-center border border-[var(--border)] rounded-[var(--radius)] p-0.5 bg-[var(--bg-subtle)]">
                            <button id="btn-view-list" class="ui-button-icon border-0 ${currentTaskViewMode === 'list' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : ''}" title="Danh sách">
                                ${window.getIcon('list')}
                            </button>
                            <button id="btn-view-kanban" class="ui-button-icon border-0 ${currentTaskViewMode === 'kanban' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : ''}" title="Bảng Kanban">
                                ${window.getIcon('columns')}
                            </button>
                        </div>

                        <button id="btn-add-task-main" class="ui-button primary">
                            ${window.getIcon('plus')} <span>Thêm Task</span>
                        </button>
                    </div>
                </div>

                <!-- Filters row -->
                <div class="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                    ${[
                        { id: 'all', label: 'Tất cả' },
                        { id: 'codientu', label: 'Cơ điện tử' },
                        { id: 'cpp', label: 'C++ & Nhúng' },
                        { id: 'japanese', label: 'Tiếng Nhật N3' },
                        { id: 'english', label: 'Tiếng Anh' },
                        { id: 'daicuong', label: 'Đại Cương' }
                    ].map(f => `
                        <button class="task-filter-pill ui-button ${currentTaskFilter === f.id ? 'primary' : ''} text-xs" data-filter="${f.id}">
                            ${f.label}
                        </button>
                    `).join('')}
                </div>

                <!-- Main Content Area (List or Kanban) -->
                <div id="tasks-content-area">
                    ${currentTaskViewMode === 'list' ? renderTasksListView(filteredTasks) : renderTasksKanbanView(filteredTasks)}
                </div>
            </div>
        `;

        // Filter events
        document.querySelectorAll('.task-filter-pill').forEach(btn => {
            btn.addEventListener('click', () => {
                currentTaskFilter = btn.getAttribute('data-filter');
                renderTasks(container);
            });
        });

        // View toggle events
        document.getElementById('btn-view-list')?.addEventListener('click', () => {
            currentTaskViewMode = 'list';
            renderTasks(container);
        });

        document.getElementById('btn-view-kanban')?.addEventListener('click', () => {
            currentTaskViewMode = 'kanban';
            renderTasks(container);
        });

        document.getElementById('btn-add-task-main')?.addEventListener('click', () => {
            openTaskModal();
        });

        attachTaskActionEvents();
    }

    function renderTasksListView(tasks) {
        if (tasks.length === 0) {
            return `<div class="ui-card text-center py-12 text-xs text-[var(--text-muted)]">Chưa có tác vụ nào trong mục này.</div>`;
        }

        return `
            <div class="ui-card p-0 overflow-hidden">
                <table class="w-full text-left text-xs border-collapse">
                    <thead>
                        <tr class="border-b border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-muted)] font-medium">
                            <th class="py-2.5 px-3 w-8"></th>
                            <th class="py-2.5 px-3">Tác vụ</th>
                            <th class="py-2.5 px-3">Môn học</th>
                            <th class="py-2.5 px-3">Hạn chót</th>
                            <th class="py-2.5 px-3">Ưu tiên</th>
                            <th class="py-2.5 px-3 w-16 text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-[var(--border)] text-[var(--text-primary)]">
                        ${tasks.map(t => {
                            const isDone = t.status === 'done';
                            const prioBadge = t.priority === 'high' ? '<span class="ui-badge red">Gấp</span>' : (t.priority === 'medium' ? '<span class="ui-badge yellow">Vừa</span>' : '<span class="ui-badge">Thấp</span>');

                            return `
                                <tr class="hover:bg-[var(--bg-hover)] transition-colors">
                                    <td class="py-3 px-3">
                                        <button type="button" class="btn-toggle-task w-4 h-4 rounded border ${isDone ? 'bg-[var(--accent)] border-[var(--accent)] text-white' : 'border-[var(--border)]'} flex items-center justify-center cursor-pointer" data-id="${t.id}">
                                            ${isDone ? window.getIcon('check', 'w-3 h-3') : ''}
                                        </button>
                                    </td>
                                    <td class="py-3 px-3 font-medium ${isDone ? 'line-through text-[var(--text-muted)]' : ''}">
                                        ${t.title}
                                        ${t.notes ? `<p class="text-[11px] text-[var(--text-muted)] mt-0.5 font-normal">${t.notes}</p>` : ''}
                                    </td>
                                    <td class="py-3 px-3">${getSubjectBadge(t.subject)}</td>
                                    <td class="py-3 px-3 font-mono text-[var(--text-muted)]">${t.deadline || '-'}</td>
                                    <td class="py-3 px-3">${prioBadge}</td>
                                    <td class="py-3 px-3 text-right">
                                        <button class="btn-del-task text-[var(--text-muted)] hover:text-red-600 transition-colors cursor-pointer" data-id="${t.id}">
                                            ${window.getIcon('trash-2', 'w-3.5 h-3.5')}
                                        </button>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    function renderTasksKanbanView(tasks) {
        const columns = [
            { id: 'todo', label: 'Cần Làm' },
            { id: 'in_progress', label: 'Đang Làm' },
            { id: 'review', label: 'Cần Kiểm Tra' },
            { id: 'done', label: 'Hoàn Thành' }
        ];

        return `
            <div class="kanban-grid">
                ${columns.map(col => {
                    const colTasks = tasks.filter(t => t.status === col.id);
                    return `
                        <div class="kanban-column" data-status="${col.id}">
                            <div class="kanban-header">
                                <span class="font-semibold text-xs text-[var(--text-primary)]">${col.label}</span>
                                <span class="ui-badge">${colTasks.length}</span>
                            </div>
                            <div class="kanban-cards">
                                ${colTasks.map(t => `
                                    <div class="kanban-card space-y-2" data-id="${t.id}">
                                        <div class="flex items-center justify-between">
                                            ${getSubjectBadge(t.subject)}
                                            <span class="text-[10px] font-mono text-[var(--text-muted)]">${t.deadline || ''}</span>
                                        </div>
                                        <h4 class="text-xs font-medium text-[var(--text-primary)] leading-snug">${t.title}</h4>
                                        <div class="flex items-center justify-between pt-1 border-t border-[var(--border)]">
                                            <span class="text-[10px] text-[var(--text-muted)] font-mono">${t.priority}</span>
                                            <button class="btn-del-task text-[var(--text-muted)] hover:text-red-500 cursor-pointer" data-id="${t.id}">
                                                ${window.getIcon('trash-2', 'w-3.5 h-3.5')}
                                            </button>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    function attachTaskActionEvents() {
        attachTaskSnippetEvents();

        document.querySelectorAll('.btn-del-task').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                if (confirm('Bạn có chắc chắn muốn xóa tác vụ này?')) {
                    window.appStore.deleteTask(id);
                    showToast('Đã xóa tác vụ');
                }
            });
        });
    }

    /* -------------------------------------------------------------
       3. VIEW: EXAMS (LỊCH THI BÁCH KHOA)
       ------------------------------------------------------------- */
    function renderExams(container) {
        const data = window.appStore.data;
        const now = new Date();

        container.innerHTML = `
            <div class="space-y-6">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
                    <div>
                        <h1 class="text-xl font-bold tracking-tight text-[var(--text-primary)]">Lịch Thi Đại Học Bách Khoa</h1>
                    </div>

                    <button id="btn-add-exam" class="ui-button primary">
                        ${window.getIcon('plus')} <span>Thêm Môn Thi</span>
                    </button>
                </div>

                <!-- Exams Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    ${data.exams.map(exam => {
                        const examDate = new Date(exam.examDate);
                        const diffMs = examDate - now;
                        const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
                        const isPast = diffMs < 0;

                        return `
                            <div class="ui-card flex flex-col justify-between space-y-4 ${daysLeft <= 3 && !isPast ? 'border-red-400' : ''}">
                                <div>
                                    <div class="flex items-center justify-between">
                                        <span class="ui-badge ${isPast ? '' : (daysLeft <= 3 ? 'red' : 'blue')}">
                                            ${exam.credits} Tín chỉ
                                        </span>
                                        <span class="text-xs font-bold text-[var(--text-muted)]">Mục tiêu: ${exam.targetGrade}</span>
                                    </div>
                                    <h3 class="font-bold text-sm text-[var(--text-primary)] mt-2">${exam.subject}</h3>
                                    <p class="text-xs text-[var(--text-secondary)] mt-1 flex items-center gap-1.5">
                                        ${window.getIcon('calendar-days', 'w-3.5 h-3.5')}
                                        <span>${exam.examDate.replace('T', ' ')} (Phòng: ${exam.room})</span>
                                    </p>
                                    ${exam.notes ? `<p class="text-[11px] text-[var(--text-muted)] mt-2 italic">${exam.notes}</p>` : ''}
                                </div>

                                <div class="pt-3 border-t border-[var(--border)] flex items-center justify-between">
                                    <div>
                                        <span class="text-xs text-[var(--text-muted)]">Còn lại:</span>
                                        <span class="ml-1 text-base font-bold font-mono ${daysLeft <= 3 ? 'text-red-600' : 'text-[var(--text-primary)]'}">
                                            ${isPast ? 'Đã thi xong' : `${daysLeft} ngày`}
                                        </span>
                                    </div>
                                    <button class="btn-del-exam text-[var(--text-muted)] hover:text-red-500 cursor-pointer" data-id="${exam.id}">
                                        ${window.getIcon('trash-2', 'w-3.5 h-3.5')}
                                    </button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;

        document.getElementById('btn-add-exam')?.addEventListener('click', () => {
            openExamModal();
        });

        document.querySelectorAll('.btn-del-exam').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                if (confirm('Xóa môn thi này khỏi danh sách?')) {
                    window.appStore.deleteExam(id);
                    showToast('Đã xóa môn thi');
                }
            });
        });
    }

    /* -------------------------------------------------------------
       4. VIEW: C++ & EMBEDDED
       ------------------------------------------------------------- */
    function renderCpp(container) {
        const data = window.appStore.data;

        container.innerHTML = `
            <div class="space-y-6">
                <div class="pb-3 border-b border-[var(--border)]">
                    <h1 class="text-xl font-bold tracking-tight text-[var(--text-primary)]">Lập Trình C++ & Hệ Thống Nhúng</h1>
                </div>

                <!-- Checklist chủ đề C++ -->
                <div class="ui-card space-y-3">
                    <div class="flex items-center justify-between border-b border-[var(--border)] pb-2">
                        <h3 class="font-bold text-sm text-[var(--text-primary)]">Checklist Kỹ Năng C++ Cơ Điện Tử</h3>
                        <span class="text-xs font-mono text-[var(--text-muted)]">
                            ${data.cppTopics.filter(t => t.done).length} / ${data.cppTopics.length} hoàn thành
                        </span>
                    </div>

                    <div class="space-y-2">
                        ${data.cppTopics.map(topic => `
                            <label class="flex items-center gap-3 p-2 rounded-[var(--radius)] hover:bg-[var(--bg-hover)] cursor-pointer text-xs">
                                <input type="checkbox" class="cpp-topic-cb rounded border-[var(--border)]" data-id="${topic.id}" ${topic.done ? 'checked' : ''}>
                                <span class="${topic.done ? 'line-through text-[var(--text-muted)]' : 'font-medium text-[var(--text-primary)]'}">
                                    ${topic.title}
                                </span>
                            </label>
                        `).join('')}
                    </div>
                </div>

                <!-- Sổ tay ghi chú Code C++ -->
                <div class="ui-card space-y-3">
                    <div class="flex items-center justify-between">
                        <h3 class="font-bold text-sm text-[var(--text-primary)]">Sổ Tay Ghi Chú C++ & Thanh Ghi STM32</h3>
                        <button id="btn-save-cpp-note" class="ui-button primary">
                            ${window.getIcon('download')} <span>Lưu Ghi Chú</span>
                        </button>
                    </div>
                    <textarea id="cpp-note-input" class="ui-textarea font-mono text-xs" rows="8">${data.cppNotes}</textarea>
                </div>
            </div>
        `;

        document.querySelectorAll('.cpp-topic-cb').forEach(cb => {
            cb.addEventListener('change', () => {
                const id = cb.getAttribute('data-id');
                const topic = data.cppTopics.find(t => t.id === id);
                if (topic) {
                    topic.done = cb.checked;
                    window.appStore.save();
                }
            });
        });

        document.getElementById('btn-save-cpp-note')?.addEventListener('click', () => {
            const val = document.getElementById('cpp-note-input').value;
            window.appStore.data.cppNotes = val;
            window.appStore.save();
            showToast('Đã lưu sổ tay code C++!');
        });
    }

    /* -------------------------------------------------------------
       5. VIEW: JAPANESE JLPT N3 (CHÍNH XÁC, 4 PHẦN THI THẬT)
       ------------------------------------------------------------- */
    function renderJapanese(container) {
        if (window.JapaneseUI) {
            window.JapaneseUI.render(container, {
                onOpenCsv: () => openCsvImportModal(),
                onOpenAi: () => openAiModal()
            });
        }
    }

    function renderHiraganaAlphabetSection() {
        return `
            <div class="kana-practice-wrap space-y-5">
                <div class="kana-bento-grid">
                    <!-- Left Column: Kana Row Selection & Reference -->
                    <div class="space-y-4">
                        <section class="ui-card space-y-4">
                            <div class="flex items-start justify-between gap-3">
                                <div>
                                    <h2 class="text-base font-bold text-[var(--text-primary)]">Luyện gõ Kana</h2>
                                    <p class="text-xs text-[var(--text-muted)] mt-0.5">
                                        Chọn hàng ở Katakana, Hiragana hoặc cả hai. Hệ thống sẽ trộn chung các hàng đã chọn.
                                    </p>
                                </div>
                                <span class="ui-badge text-[10px] shrink-0">Romaji</span>
                            </div>

                            <div class="space-y-2.5 pt-2 border-t border-[var(--border)]">
                                <div class="flex items-center justify-between gap-2">
                                    <h3 class="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Katakana</h3>
                                    <div class="flex items-center gap-1.5">
                                        <button type="button" class="kana-mini-btn ui-button text-xs py-1 px-2.5 h-auto" data-s="k" data-a="all">Chọn hết</button>
                                        <button type="button" class="kana-mini-btn ui-button text-xs py-1 px-2.5 h-auto" data-s="k" data-a="none">Bỏ hết</button>
                                    </div>
                                </div>
                                <div class="flex flex-wrap gap-2" id="kana-rows-k" role="group" aria-label="Hàng Katakana"></div>
                            </div>

                            <div class="space-y-2.5 pt-3 border-t border-[var(--border)]">
                                <div class="flex items-center justify-between gap-2">
                                    <h3 class="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Hiragana</h3>
                                    <div class="flex items-center gap-1.5">
                                        <button type="button" class="kana-mini-btn ui-button text-xs py-1 px-2.5 h-auto" data-s="h" data-a="all">Chọn hết</button>
                                        <button type="button" class="kana-mini-btn ui-button text-xs py-1 px-2.5 h-auto" data-s="h" data-a="none">Bỏ hết</button>
                                    </div>
                                </div>
                                <div class="flex flex-wrap gap-2" id="kana-rows-h" role="group" aria-label="Hàng Hiragana"></div>
                            </div>

                            <div class="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[var(--border)]">
                                <div class="flex items-center gap-2">
                                    <label for="kana-len" class="text-xs font-medium text-[var(--text-muted)]">Độ dài</label>
                                    <select id="kana-len" class="ui-select w-auto text-xs font-medium">
                                        <option value="3">3</option>
                                        <option value="4" selected>4</option>
                                        <option value="5">5</option>
                                        <option value="6">6</option>
                                    </select>
                                    <button type="button" class="ui-button primary text-xs font-semibold" id="kana-new-btn">Tạo từ mới</button>
                                </div>
                                <span id="kana-count" class="text-xs text-[var(--text-muted)]"></span>
                            </div>
                        </section>

                        <details class="ui-card">
                            <summary class="cursor-pointer text-sm font-semibold text-[var(--accent-text)] select-none">Xem bảng chữ cái đầy đủ</summary>
                            <div class="kana-table-wrap" id="kana-tbls"></div>
                        </details>
                    </div>

                    <!-- Right Column: Interactive Typing Card -->
                    <section class="ui-card text-center space-y-3 py-8 px-5 flex flex-col justify-center min-h-[340px]">
                        <div class="flex items-center justify-between text-xs text-[var(--text-muted)] pb-2 border-b border-[var(--border)]">
                            <span class="font-semibold text-[var(--text-secondary)]">Kiểm tra phản xạ gõ</span>
                            <span class="font-mono px-2.5 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)]" id="kana-score">Đúng 0 / 0</span>
                        </div>
                        <div id="kana-word" class="kana-word-display py-2" lang="ja">—</div>
                        <div id="kana-box" class="kana-desktop-box" tabindex="0" role="textbox" aria-label="Romaji">
                            <span id="kana-typed"></span><span class="kana-caret" id="kana-caret"></span><span id="kana-typed2"></span>
                        </div>
                        <input id="kana-ans" class="kana-mobile-input" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Gõ romaji, ví dụ: mayumo" aria-label="Romaji">
                        <div class="text-xs text-[var(--text-muted)] pt-1">
                            Bấm vào ô rồi gõ. Ô này không nhận bộ gõ tiếng Việt nên sẽ không bị thêm dấu.
                        </div>
                        <div id="kana-msg" class="min-h-[1.5rem] text-sm font-semibold pt-1" aria-live="polite"></div>
                        <div class="pt-1">
                            <button type="button" class="ui-button primary text-xs font-semibold px-6 py-2" id="kana-check-btn">Kiểm tra (Enter)</button>
                        </div>
                    </section>
                </div>
            </div>
        `;
    }

    function renderJapaneseSectionContent() {
        if (currentJpSection === 'alphabet') {
            return renderHiraganaAlphabetSection();
        }
        if (currentJpSection === 'reflex') {
            return window.HiraganaReflexQuiz ? window.HiraganaReflexQuiz.renderHtml() : '';
        }

        if (currentJpSection === 'vocab') {
            const vocab = window.JLPT_VOCAB_DATA;
            const currentItem = vocab[currentSrsCardIndex % vocab.length];

            return `
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <!-- Left: Anki-style SRS Flashcard -->
                    <div class="ui-card lg:col-span-1 space-y-4">
                        <div class="flex items-center justify-between">
                            <h3 class="font-bold text-sm text-[var(--text-primary)]">Thẻ Ôn Tập SRS (Anki)</h3>
                            <span class="text-xs font-mono text-[var(--text-muted)]">
                                ${currentSrsCardIndex + 1} / ${vocab.length}
                            </span>
                        </div>

                        <!-- Card 3D Flip -->
                        <div id="jp-flashcard" class="flashcard-box">
                            <div class="flashcard-inner ${srsCardFlipped ? 'flipped' : ''}">
                                <div class="flashcard-front">
                                    <span class="ui-badge mb-2">${currentItem.level}</span>
                                    <h2 class="text-3xl font-bold font-jp text-[var(--text-primary)] mb-1">${currentItem.word}</h2>
                                    <p class="text-xs font-jp text-[var(--text-muted)]">${currentItem.reading}</p>
                                    <span class="text-[11px] text-[var(--text-muted)] mt-4">Bấm để lật xem nghĩa</span>
                                </div>
                                <div class="flashcard-back">
                                    <span class="ui-badge green mb-2">Định Nghĩa</span>
                                    <h4 class="text-base font-bold text-[var(--text-primary)] mb-1">${currentItem.meaning}</h4>
                                    <p class="text-xs text-[var(--text-secondary)] italic mt-2 font-jp px-3 text-center">"${currentItem.example}"</p>
                                    <p class="text-[11px] text-[var(--text-muted)] mt-1">(${currentItem.exampleVi})</p>
                                </div>
                            </div>
                        </div>

                        <!-- SRS Grade Rating Buttons -->
                        <div class="grid grid-cols-4 gap-1.5 pt-2">
                            <button class="srs-grade-btn ui-button text-xs red" data-grade="0">Lại (1m)</button>
                            <button class="srs-grade-btn ui-button text-xs" data-grade="1">Khó (1d)</button>
                            <button class="srs-grade-btn ui-button text-xs primary" data-grade="2">Tốt (3d)</button>
                            <button class="srs-grade-btn ui-button text-xs green" data-grade="3">Dễ (7d)</button>
                        </div>
                    </div>

                    <!-- Right: Curated Vocabulary Table -->
                    <div class="ui-card lg:col-span-2 space-y-4">
                        <div class="flex items-center justify-between border-b border-[var(--border)] pb-2">
                            <h3 class="font-bold text-sm text-[var(--text-primary)]">Từ Vựng Chuyên Ngành Chuẩn (Shin Kanzen / Soumatome)</h3>
                            <span class="text-xs text-[var(--text-muted)] font-mono">${vocab.length} từ</span>
                        </div>

                        <div class="overflow-x-auto max-h-[380px]">
                            <table class="w-full text-left text-xs border-collapse">
                                <thead>
                                    <tr class="border-b border-[var(--border)] text-[var(--text-muted)] font-medium">
                                        <th class="py-2 px-2">Từ vựng</th>
                                        <th class="py-2 px-2">Cách đọc</th>
                                        <th class="py-2 px-2">Cấp độ</th>
                                        <th class="py-2 px-2">Ý nghĩa</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-[var(--border)] font-jp">
                                    ${vocab.map(v => `
                                        <tr class="hover:bg-[var(--bg-hover)]">
                                            <td class="py-2.5 px-2 font-bold text-[var(--text-primary)]">${v.word}</td>
                                            <td class="py-2.5 px-2 text-[var(--text-secondary)]">${v.reading}</td>
                                            <td class="py-2.5 px-2"><span class="ui-badge">${v.level}</span></td>
                                            <td class="py-2.5 px-2 font-sans text-[var(--text-primary)]">${v.meaning}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
        }

        if (currentJpSection === 'grammar') {
            const grammar = window.JLPT_GRAMMAR_DATA;
            return `
                <div class="space-y-4">
                    <div class="flex items-center justify-between">
                        <h3 class="font-bold text-sm text-[var(--text-primary)]">Kho Mẫu Ngữ Pháp N3 / N4 Chuẩn</h3>
                        <span class="text-xs text-[var(--text-muted)] font-mono">${grammar.length} mẫu</span>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        ${grammar.map(g => `
                            <div class="ui-card space-y-2">
                                <div class="flex items-center justify-between">
                                    <h4 class="font-bold text-sm font-jp text-[var(--accent-text)]">${g.title}</h4>
                                    <span class="ui-badge">${g.level}</span>
                                </div>
                                <div class="text-xs font-mono text-[var(--text-muted)] bg-[var(--bg-subtle)] p-2 rounded-[var(--radius)]">
                                    ${g.structure}
                                </div>
                                <p class="text-xs font-medium text-[var(--text-primary)]">${g.meaning}</p>
                                <div class="text-[11px] text-[var(--text-secondary)] italic border-l-2 border-[var(--border)] pl-2.5 font-jp">
                                    <p>${g.example}</p>
                                    <p class="font-sans not-italic text-[var(--text-muted)] mt-0.5">${g.exampleVi}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        if (currentJpSection === 'reading') {
            return `
                <div class="ui-card space-y-4">
                    <h3 class="font-bold text-sm text-[var(--text-primary)]">読解 (Đọc Hiểu Đoạn Văn Ngắn N3)</h3>
                    <div class="p-4 rounded-[var(--radius)] bg-[var(--bg-subtle)] font-jp text-sm leading-relaxed text-[var(--text-primary)] space-y-3">
                        <p>現代の製造業において、産業用ロボットの導入は急速に進んでいる。特に、自動車産業や電子機器製造では、人間が行うには危険な作業や高精度が求められる作業をロボットが担っている。</p>
                        <p>しかし、ロボットの導入には高額な初期費用がかかるだけでなく、システムの保守やプログラミングを行える技術者の育成が不可欠である。単に機械を設置するだけでなく、現場の作業員との協調作業をどのように進めるかが、今後の大きな課題となっている。</p>
                    </div>
                    <div class="text-xs text-[var(--text-secondary)] space-y-1">
                        <p class="font-bold text-[var(--text-primary)]">Câu hỏi tư duy:</p>
                        <p>1. ロボット導入における最大の課題は何ですか？ (Chi phí ban đầu, đào tạo kỹ sư và phối hợp giữa người & robot).</p>
                    </div>
                </div>
            `;
        }

        if (currentJpSection === 'listening') {
            return `
                <div class="ui-card space-y-4">
                    <h3 class="font-bold text-sm text-[var(--text-primary)]">聴解 (Chiến Thuật Nghe Hiểu JLPT N3)</h3>
                    <div class="space-y-3 text-xs text-[var(--text-secondary)]">
                        <div class="p-3 border border-[var(--border)] rounded-[var(--radius)]">
                            <span class="font-bold text-[var(--text-primary)]">1. Mondai 1 (課題理解 - Nắm bắt nhiệm vụ):</span>
                            <p class="mt-1">Nghe kỹ câu hỏi đầu tiên (Người nữ/nam sẽ làm gì TIẾP THEO ngay sau cuộc nói chuyện? -> Chú ý các từ nối: まず, これから, それから).</p>
                        </div>
                        <div class="p-3 border border-[var(--border)] rounded-[var(--radius)]">
                            <span class="font-bold text-[var(--text-primary)]">2. Mondai 4 (即時応答 - Phản xạ tức thì):</span>
                            <p class="mt-1">Không có hình và không có chữ in. Phản xạ đáp lại lời mời, xin lỗi, nhờ vả (Kính ngữ & thể khiêm nhường).</p>
                        </div>
                    </div>
                </div>
            `;
        }

        return '';
    }

    function initHiraganaPractice() {
        const wordEl = document.getElementById("kana-word");
        if (!wordEl) return;

        const ROWS = [
            ["a", "アイウエオ", "a i u e o"],
            ["ka", "カキクケコ", "ka ki ku ke ko"],
            ["sa", "サシスセソ", "sa shi su se so"],
            ["ta", "タチツテト", "ta chi tsu te to"],
            ["na", "ナニヌネノ", "na ni nu ne no"],
            ["ha", "ハヒフヘホ", "ha hi fu he ho"],
            ["ma", "マミムメモ", "ma mi mu me mo"],
            ["ya", "ヤユヨ", "ya yu yo"],
            ["ra", "ラリルレロ", "ra ri ru re ro"],
            ["wa", "ワヲン", "wa wo n"]
        ];

        const $ = id => document.getElementById(id);
        const toH = c => String.fromCharCode(c.charCodeAt(0) - 0x60);
        const pairs = (id, s) => {
            const r = ROWS.find(x => x[0] === id);
            const rom = r[2].split(" ");
            return [...r[1]].map((c, i) => [s === "h" ? toH(c) : c, rom[i]]);
        };

        if (!window.__kanaTypingState) {
            window.__kanaTypingState = {
                sel: new Set(["k:ma", "k:ya"]),
                current: [],
                right: 0,
                total: 0,
                len: "4"
            };
        }
        const st = window.__kanaTypingState;

        const ans = $("kana-ans");
        const box = $("kana-box");
        const typedEl = $("kana-typed");
        const typed2 = $("kana-typed2");
        const caretEl = $("kana-caret");
        const lenSelect = $("kana-len");
        const touch = matchMedia("(pointer:coarse)").matches;

        let buf = "";
        let pos = 0;
        let selAll = false;

        if (lenSelect) lenSelect.value = st.len;
        if (touch) { box.hidden = true; } else { ans.hidden = true; }

        const TONE = { "\u0301": "s", "\u0300": "f", "\u0309": "r", "\u0303": "x", "\u0323": "j" };
        function deViet(str) {
            let out = "";
            for (const ch of str.normalize("NFC").toLowerCase()) {
                if (ch === "đ") { out += "dd"; continue; }
                const d = ch.normalize("NFD"), base = d[0], marks = [...d.slice(1)];
                if (!marks.length) { out += ch; continue; }
                const prev = out.slice(-1), prevVowel = !prev || "aeiou".includes(prev);
                if (marks.includes("\u031B") && base === "u" && prevVowel) { out += "w"; }
                else {
                    out += base;
                    if (marks.includes("\u0302")) out += base;
                    if (marks.includes("\u0306") || marks.includes("\u031B")) out += "w";
                }
                marks.forEach(m => { if (TONE[m]) out += TONE[m]; });
            }
            return out;
        }
        function fix() { const n = deViet(ans.value); if (n !== ans.value) ans.value = n; }
        function getTyped() { return touch ? deViet(ans.value).toLowerCase() : buf; }

        function renderBox() {
            if (selAll) {
                typedEl.textContent = buf;
                typedEl.className = "kana-sel-all";
                typed2.textContent = "";
                caretEl.hidden = true;
            } else {
                typedEl.className = "";
                typedEl.textContent = buf.slice(0, pos);
                typed2.textContent = buf.slice(pos);
                caretEl.hidden = false;
            }
        }

        function setTyped(v) {
            if (touch) ans.value = v;
            else { buf = v; pos = v.length; selAll = false; renderBox(); }
        }

        function focusAns() { (touch ? ans : box).focus(); }

        function renderRows() {
            ["k", "h"].forEach(s => {
                const container = $("kana-rows-" + s);
                if (!container) return;
                container.innerHTML = "";
                ROWS.forEach(r => {
                    const key = s + ":" + r[0];
                    const b = document.createElement("button");
                    b.type = "button";
                    b.className = "kana-row-btn";
                    b.setAttribute("aria-pressed", st.sel.has(key));
                    b.innerHTML = pairs(r[0], s)[0][0] + "<small>" + r[0] + "</small>";
                    b.onclick = () => {
                        st.sel.has(key) ? st.sel.delete(key) : st.sel.add(key);
                        renderRows();
                    };
                    container.appendChild(b);
                });
            });
            const nk = [...st.sel].filter(x => x[0] === "k").length;
            const nh = st.sel.size - nk;
            $("kana-count").textContent = "Đã chọn: " + nk + " hàng Kata, " + nh + " hàng Hira";
        }

        function renderTables() {
            const tbls = $("kana-tbls");
            if (!tbls) return;
            tbls.innerHTML = "";
            [["k", "Katakana"], ["h", "Hiragana"]].forEach(([s, name]) => {
                const t = document.createElement("table");
                t.className = "kana-ref-table";
                const cap = document.createElement("caption");
                cap.textContent = name;
                cap.style.fontWeight = "600";
                cap.style.textAlign = "left";
                cap.style.marginBottom = "6px";
                t.appendChild(cap);
                ROWS.forEach(r => {
                    const tr = document.createElement("tr");
                    const th = document.createElement("th");
                    th.textContent = r[0];
                    tr.appendChild(th);
                    pairs(r[0], s).forEach(([c, ro]) => {
                        const td = document.createElement("td");
                        td.innerHTML = '<span class="k">' + c + '</span><span class="r">' + ro + '</span>';
                        tr.appendChild(td);
                    });
                    t.appendChild(tr);
                });
                tbls.appendChild(t);
            });
        }

        function newWord() {
            const pool = [];
            st.sel.forEach(key => {
                const [s, id] = key.split(":");
                pairs(id, s).forEach(p => pool.push(p));
            });
            if (!pool.length) {
                wordEl.textContent = "—";
                $("kana-msg").textContent = "Hãy chọn ít nhất một hàng.";
                $("kana-msg").className = "min-h-[1.5rem] text-sm font-semibold pt-1 text-rose-500";
                st.current = [];
                return;
            }
            const n = parseInt(lenSelect.value, 10);
            st.len = lenSelect.value;
            st.current = [];
            for (let i = 0; i < n; i++) {
                let p, t = 0;
                do {
                    p = pool[Math.floor(Math.random() * pool.length)];
                    t++;
                } while (pool.length > 1 && st.current.length && st.current[st.current.length - 1][0] === p[0] && t < 10);
                st.current.push(p);
            }
            wordEl.textContent = st.current.map(p => p[0]).join("");
            setTyped("");
            $("kana-msg").textContent = "";
            $("kana-msg").className = "min-h-[1.5rem] text-sm font-semibold pt-1";
            focusAns();
        }

        function check() {
            if (!st.current.length) return;
            const typed = getTyped().replace(/[^a-z]/g, "");
            if (!typed) return;
            const want = st.current.map(p => p[1]).join("");
            st.total++;
            if (typed === want) {
                st.right++;
                $("kana-msg").textContent = "Đúng rồi: " + st.current.map(p => p[1]).join(" ");
                $("kana-msg").className = "min-h-[1.5rem] text-sm font-semibold pt-1 text-emerald-500";
                $("kana-score").textContent = "Đúng " + st.right + " / " + st.total;
                setTimeout(() => { if (document.getElementById("kana-word")) newWord(); }, 700);
            } else {
                $("kana-msg").textContent = "Chưa đúng. Đáp án: " + st.current.map(p => p[1]).join(" ");
                $("kana-msg").className = "min-h-[1.5rem] text-sm font-semibold pt-1 text-rose-500";
                $("kana-score").textContent = "Đúng " + st.right + " / " + st.total;
            }
        }

        document.querySelectorAll(".kana-mini-btn").forEach(b => b.onclick = () => {
            const s = b.dataset.s;
            ROWS.forEach(r => b.dataset.a === "all" ? st.sel.add(s + ":" + r[0]) : st.sel.delete(s + ":" + r[0]));
            renderRows();
        });

        box.addEventListener("keydown", e => {
            if ((e.ctrlKey || e.metaKey) && e.code === "KeyA") { e.preventDefault(); if (buf) { selAll = true; renderBox(); } return; }
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            const k = e.key;
            const clear = () => { buf = ""; pos = 0; selAll = false; };
            if (k === "Enter") { e.preventDefault(); check(); return; }
            if (k === "ArrowLeft") { e.preventDefault(); pos = selAll ? 0 : Math.max(0, pos - 1); selAll = false; renderBox(); return; }
            if (k === "ArrowRight") { e.preventDefault(); pos = selAll ? buf.length : Math.min(buf.length, pos + 1); selAll = false; renderBox(); return; }
            if (k === "Home") { e.preventDefault(); pos = 0; selAll = false; renderBox(); return; }
            if (k === "End") { e.preventDefault(); pos = buf.length; selAll = false; renderBox(); return; }
            if (k === "Backspace") { e.preventDefault(); if (selAll) clear(); else if (pos > 0) { buf = buf.slice(0, pos - 1) + buf.slice(pos); pos--; } renderBox(); return; }
            if (k === "Delete") { e.preventDefault(); if (selAll) clear(); else buf = buf.slice(0, pos) + buf.slice(pos + 1); renderBox(); return; }
            if (k === " ") { e.preventDefault(); return; }
            const c = /^Key[A-Z]$/.test(e.code) ? e.code.slice(3).toLowerCase() : (/^[a-zA-Z]$/.test(k) ? k.toLowerCase() : "");
            if (c) { e.preventDefault(); if (selAll) clear(); buf = buf.slice(0, pos) + c + buf.slice(pos); pos++; renderBox(); }
        });

        box.addEventListener("click", () => box.focus());
        ans.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); check(); } });
        ans.addEventListener("input", () => { if (!ans.isComposing) fix(); });
        ans.addEventListener("compositionend", fix);

        $("kana-new-btn").onclick = newWord;
        lenSelect.onchange = newWord;
        $("kana-check-btn").onclick = check;
        $("kana-score").textContent = "Đúng " + st.right + " / " + st.total;

        renderRows();
        renderTables();
        if (st.current.length > 0) {
            wordEl.textContent = st.current.map(p => p[0]).join("");
            setTyped("");
        } else {
            newWord();
        }
    }

    function attachJapaneseInteractiveEvents() {
        if (currentJpSection === 'alphabet') {
            initHiraganaPractice();
            return;
        }
        if (currentJpSection === 'reflex') {
            window.HiraganaReflexQuiz?.attachEvents();
            return;
        }

        const card = document.getElementById('jp-flashcard');
        card?.addEventListener('click', () => {
            srsCardFlipped = !srsCardFlipped;
            const inner = card.querySelector('.flashcard-inner');
            inner?.classList.toggle('flipped', srsCardFlipped);
        });

        document.querySelectorAll('.srs-grade-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const grade = parseInt(btn.getAttribute('data-grade'), 10);
                const vocab = window.JLPT_VOCAB_DATA;
                const currentItem = vocab[currentSrsCardIndex % vocab.length];

                // Calculate SRS
                const prev = window.appStore.data.japaneseProgress.srs[currentItem.word];
                const updated = window.SRSEngine.calculateNextReview(grade, prev);
                window.appStore.data.japaneseProgress.srs[currentItem.word] = updated;
                window.appStore.save();

                // Next card
                srsCardFlipped = false;
                currentSrsCardIndex = (currentSrsCardIndex + 1) % vocab.length;
                renderCurrentView();
            });
        });
    }

    /* -------------------------------------------------------------
       6. VIEW: ENGLISH
       ------------------------------------------------------------- */
    function renderEnglish(container) {
        const data = window.appStore.data;

        container.innerHTML = `
            <div class="space-y-6">
                <div class="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                    <div>
                        <h1 class="text-xl font-bold tracking-tight text-[var(--text-primary)]">Tiếng Anh Chuyên Ngành & TOEIC</h1>
                    </div>
                    <span class="ui-badge green text-xs font-mono">Mục tiêu: 650+ TOEIC</span>
                </div>

                <div class="ui-card space-y-4">
                    <h3 class="font-bold text-sm text-[var(--text-primary)]">Thuật Ngữ Kỹ Thuật Bách Khoa</h3>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                        ${data.englishProgress.customWords.map(w => `
                            <div class="p-3 border border-[var(--border)] rounded-[var(--radius)] space-y-1">
                                <span class="text-xs font-bold text-[var(--accent-text)]">${w.word}</span>
                                <p class="text-xs text-[var(--text-primary)] font-medium">${w.meaning}</p>
                                <span class="ui-badge">${w.category}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    /* -------------------------------------------------------------
       7. VIEW: POMODORO
       ------------------------------------------------------------- */
    function renderPomodoro(container) {
        const data = window.appStore.data;
        const mins = String(Math.floor(pomoTimeRemaining / 60)).padStart(2, '0');
        const secs = String(pomoTimeRemaining % 60).padStart(2, '0');

        container.innerHTML = `
            <div class="space-y-6 max-w-2xl mx-auto text-center">
                <div class="pb-3 border-b border-[var(--border)]">
                    <h1 class="text-xl font-bold tracking-tight text-[var(--text-primary)]">Đồng Hồ Pomodoro</h1>
                </div>

                <!-- Timer Card -->
                <div class="ui-card p-8 space-y-6">
                    <div class="flex items-center justify-center gap-2">
                        <button class="pomo-mode-btn ui-button ${pomoMode === 'work' ? 'primary' : ''} text-xs" data-mode="work">Làm việc (25m)</button>
                        <button class="pomo-mode-btn ui-button ${pomoMode === 'break' ? 'primary' : ''} text-xs" data-mode="break">Nghỉ ngắn (5m)</button>
                        <button class="pomo-mode-btn ui-button ${pomoMode === 'long_break' ? 'primary' : ''} text-xs" data-mode="long_break">Nghỉ dài (15m)</button>
                    </div>

                    <!-- Digital Counter -->
                    <div id="pomo-display" class="text-6xl font-black font-mono tracking-tight text-[var(--text-primary)]">
                        ${mins}:${secs}
                    </div>

                    <!-- Task Link Selector -->
                    <div class="max-w-xs mx-auto text-left">
                        <label class="block text-[11px] text-[var(--text-muted)] mb-1">Gắn phiên này vào task:</label>
                        <select id="pomo-task-select" class="ui-select text-xs">
                            <option value="">-- Không gắn task --</option>
                            ${data.tasks.filter(t => t.status !== 'done').map(t => `
                                <option value="${t.id}">${t.title}</option>
                            `).join('')}
                        </select>
                    </div>

                    <!-- Controls -->
                    <div class="flex items-center justify-center gap-3">
                        <button id="pomo-start-btn" class="ui-button primary w-28">
                            ${isPomoRunning ? 'Tạm dừng' : 'Bắt đầu'}
                        </button>
                        <button id="pomo-reset-btn" class="ui-button">
                            Đặt lại
                        </button>
                    </div>
                </div>

                <!-- Today Pomodoro Logs -->
                <div class="ui-card p-4 text-left space-y-3">
                    <h3 class="font-bold text-sm text-[var(--text-primary)]">Lịch Sử Phiên Hôm Nay</h3>
                    <div class="space-y-1.5 text-xs text-[var(--text-secondary)]">
                        ${data.pomodoro.history.slice(-4).map(h => `
                            <div class="flex items-center justify-between p-2 rounded-[var(--radius)] bg-[var(--bg-subtle)]">
                                <span>Phiên ${h.minutes} phút • ${h.subject || 'Học tập'}</span>
                                <span class="font-mono text-[var(--text-muted)]">${h.date}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        document.querySelectorAll('.pomo-mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.getAttribute('data-mode');
                setPomoMode(mode);
                renderPomodoro(container);
            });
        });

        document.getElementById('pomo-start-btn')?.addEventListener('click', () => {
            togglePomoTimer();
            renderPomodoro(container);
        });

        document.getElementById('pomo-reset-btn')?.addEventListener('click', () => {
            resetPomoTimer();
            renderPomodoro(container);
        });
    }

    function setPomoMode(mode) {
        clearInterval(pomoInterval);
        isPomoRunning = false;
        pomoMode = mode;
        if (mode === 'work') pomoTimeRemaining = 25 * 60;
        else if (mode === 'break') pomoTimeRemaining = 5 * 60;
        else if (mode === 'long_break') pomoTimeRemaining = 15 * 60;
        pomoTotalDuration = pomoTimeRemaining;
    }

    function togglePomoTimer() {
        if (isPomoRunning) {
            clearInterval(pomoInterval);
            isPomoRunning = false;
        } else {
            isPomoRunning = true;
            pomoInterval = setInterval(() => {
                if (pomoTimeRemaining > 0) {
                    pomoTimeRemaining--;
                    const display = document.getElementById('pomo-display');
                    if (display) {
                        const m = String(Math.floor(pomoTimeRemaining / 60)).padStart(2, '0');
                        const s = String(pomoTimeRemaining % 60).padStart(2, '0');
                        display.textContent = `${m}:${s}`;
                    }
                } else {
                    clearInterval(pomoInterval);
                    isPomoRunning = false;
                    const selectedTaskId = document.getElementById('pomo-task-select')?.value || null;
                    window.appStore.logPomodoroSession({
                        taskId: selectedTaskId,
                        minutes: Math.round(pomoTotalDuration / 60)
                    });
                    showToast('Phiên Pomodoro hoàn tất! Hãy nghỉ ngơi chút nhé.');
                    renderCurrentView();
                }
            }, 1000);
        }
    }

    function resetPomoTimer() {
        clearInterval(pomoInterval);
        isPomoRunning = false;
        setPomoMode(pomoMode);
    }

    /* -------------------------------------------------------------
       8. VIEW: SETTINGS
       ------------------------------------------------------------- */
    function renderSettings(container) {
        const data = window.appStore.data;

        container.innerHTML = `
            <div class="space-y-6">
                <div class="pb-3 border-b border-[var(--border)]">
                    <h1 class="text-xl font-bold tracking-tight text-[var(--text-primary)]">Cài Đặt Hệ Thống</h1>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                    <!-- Theme settings -->
                    <div class="ui-card space-y-3">
                        <h3 class="font-bold text-sm text-[var(--text-primary)]">Giao Diện & Màu Sắc</h3>
                        <div class="grid grid-cols-3 gap-2">
                            <button class="theme-choice-btn ui-button ${data.settings.theme === 'system' ? 'primary' : ''} text-xs" data-theme="system">Hệ thống</button>
                            <button class="theme-choice-btn ui-button ${data.settings.theme === 'light' ? 'primary' : ''} text-xs" data-theme="light">Sáng (Light)</button>
                            <button class="theme-choice-btn ui-button ${data.settings.theme === 'dark' ? 'primary' : ''} text-xs" data-theme="dark">Tối (Dark)</button>
                        </div>
                    </div>

                    <!-- Backup & Restore -->
                    <div class="ui-card space-y-3">
                        <h3 class="font-bold text-sm text-[var(--text-primary)]">Sao Lưu & Phục Hồi Dữ Liệu</h3>
                        <p class="text-xs text-[var(--text-secondary)]">Xuất toàn bộ task, lịch thi và tiến độ học tập ra file JSON để lưu trữ.</p>
                        <div class="flex flex-wrap items-center gap-3">
                            <button id="btn-export-backup" class="ui-button">
                                ${window.getIcon('download')} <span>Xuất file JSON</span>
                            </button>
                            <label class="ui-button cursor-pointer">
                                ${window.getIcon('upload')} <span>Nhập file JSON</span>
                                <input id="input-import-backup" type="file" accept=".json" class="hidden">
                            </label>
                        </div>
                    </div>

                    <!-- AI API Key Settings -->
                    <div class="ui-card space-y-3 lg:col-span-2">
                        <div class="flex items-center justify-between">
                            <h3 class="font-bold text-sm text-[var(--text-primary)]">Trợ Lý AI & Gemini API Key</h3>
                            ${window.getIcon('bot', 'text-[var(--accent)]')}
                        </div>
                        <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
                            Nhập Google Gemini API Key để kích hoạt tính năng xếp lịch tự nhiên và phân tích thông minh.
                        </p>
                        <div class="p-3 border border-amber-300 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-400 text-xs rounded-[var(--radius)]">
                            <strong>Cảnh báo bảo mật:</strong> Khóa API chỉ được lưu trong bộ nhớ máy cục bộ của bạn (localStorage), tuyệt đối không gửi về máy chủ bên thứ ba nào. Không chia sẻ file sao lưu nếu có chứa key!
                        </div>
                        <div class="flex gap-2">
                            <input id="setting-api-key" type="password" value="${data.settings.geminiApiKey || ''}" placeholder="AIzaSy..." class="ui-input font-mono text-xs">
                            <button id="btn-save-key" class="ui-button primary shrink-0">Lưu Key</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Theme switch
        document.querySelectorAll('.theme-choice-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const t = btn.getAttribute('data-theme');
                data.settings.theme = t;
                window.appStore.save();
                applyTheme(t);
                renderSettings(container);
                showToast(`Đã đổi giao diện sang chế độ ${t}`);
            });
        });

        // Save API Key
        document.getElementById('btn-save-key')?.addEventListener('click', () => {
            const val = document.getElementById('setting-api-key').value.trim();
            data.settings.geminiApiKey = val;
            window.appStore.save();
            showToast('Đã lưu API Key an toàn trong trình duyệt!');
        });

        // Export JSON
        document.getElementById('btn-export-backup')?.addEventListener('click', () => {
            const jsonStr = window.appStore.exportBackup();
            const blob = new Blob([jsonStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `HUST_StudyHub_Backup_${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('Đã tải xuống file sao lưu!');
        });

        // Import JSON
        document.getElementById('input-import-backup')?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (event) => {
                const res = window.appStore.importBackup(event.target.result);
                if (res.success) {
                    showToast(res.message);
                    renderCurrentView();
                } else {
                    showToast(res.message, true);
                }
            };
            reader.readAsText(file);
        });
    }

    /* -------------------------------------------------------------
       MODALS: TASK / EXAM / AI / CSV IMPORT
       ------------------------------------------------------------- */
    function openTaskModal() {
        const modal = document.getElementById('task-modal');
        if (!modal) return;
        modal.classList.add('open');
    }

    function openExamModal() {
        const modal = document.getElementById('exam-modal');
        if (!modal) return;
        modal.classList.add('open');
    }

    function openAiModal() {
        const modal = document.getElementById('ai-modal');
        if (!modal) return;
        modal.classList.add('open');
        document.getElementById('ai-prompt-input')?.focus();
    }

    function openCsvImportModal() {
        const modal = document.getElementById('csv-modal');
        if (!modal) return;
        modal.classList.add('open');
    }

    function closeAllModals() {
        document.querySelectorAll('.ui-modal-overlay').forEach(m => m.classList.remove('open'));
    }

    // Modal submit handlers
    document.addEventListener('DOMContentLoaded', () => {
        // Modal close buttons
        document.querySelectorAll('.btn-close-modal').forEach(btn => {
            btn.addEventListener('click', closeAllModals);
        });

        // Task Form
        document.getElementById('modal-task-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('task-modal-title').value.trim();
            const subject = document.getElementById('task-modal-subject').value;
            const deadline = document.getElementById('task-modal-deadline').value;
            const priority = document.getElementById('task-modal-priority').value;
            const notes = document.getElementById('task-modal-notes').value.trim();

            if (title) {
                window.appStore.addTask({ title, subject, deadline, priority, notes });
                closeAllModals();
                e.target.reset();
                showToast('Đã thêm tác vụ mới!');
            }
        });

        // Exam Form
        document.getElementById('modal-exam-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const subject = document.getElementById('exam-modal-subject').value.trim();
            const examDate = document.getElementById('exam-modal-date').value;
            const room = document.getElementById('exam-modal-room').value.trim();
            const credits = parseInt(document.getElementById('exam-modal-credits').value, 10) || 3;
            const targetGrade = document.getElementById('exam-modal-target').value;
            const notes = document.getElementById('exam-modal-notes').value.trim();

            if (subject && examDate) {
                window.appStore.addExam({ subject, examDate, room, credits, targetGrade, notes });
                closeAllModals();
                e.target.reset();
                showToast('Đã thêm môn thi Bách Khoa!');
            }
        });

        // CSV Form
        document.getElementById('btn-apply-csv')?.addEventListener('click', () => {
            const raw = document.getElementById('csv-textarea').value.trim();
            if (raw) {
                const parsed = window.parseJapaneseCSV(raw);
                if (parsed.length > 0) {
                    window.JLPT_VOCAB_DATA.push(...parsed);
                    closeAllModals();
                    showToast(`Đã nhập thành công ${parsed.length} từ vựng mới!`);
                    renderCurrentView();
                } else {
                    showToast('Định dạng CSV không hợp lệ!', true);
                }
            }
        });

        // AI Prompt Submit
        document.getElementById('ai-prompt-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const input = document.getElementById('ai-prompt-input');
            const prompt = input.value.trim();
            if (!prompt) return;

            const resContainer = document.getElementById('ai-response-container');
            resContainer.innerHTML = `
                <div class="flex items-center gap-2 text-xs text-[var(--text-muted)] py-4">
                    ${window.getIcon('sparkles', 'animate-spin')} <span>Đang suy nghĩ và phân tích dữ liệu Bách Khoa...</span>
                </div>
            `;

            try {
                const result = await window.aiAssistant.processUserPrompt(prompt);
                renderAiResult(result, resContainer);
            } catch (err) {
                resContainer.innerHTML = `
                    <div class="text-xs text-red-500 py-3">Lỗi: ${err.message}</div>
                `;
            }
        });
    });

    function renderAiResult(result, container) {
        let actionPreviewHtml = '';

        if (result.actionType === 'ADD_TASK' && result.actionData) {
            actionPreviewHtml = `
                <div class="p-3 border border-[var(--border)] rounded-[var(--radius)] bg-[var(--bg-subtle)] space-y-2 mt-2">
                    <span class="ui-badge blue">Đề xuất thêm task</span>
                    <p class="font-bold text-xs text-[var(--text-primary)]">${result.actionData.title}</p>
                    <p class="text-[11px] text-[var(--text-muted)]">Hạn: ${result.actionData.deadline} | Môn: ${result.actionData.subject}</p>
                    <button id="btn-apply-ai-task" class="ui-button primary text-xs">Áp dụng</button>
                </div>
            `;
        } else if (result.actionType === 'WEEKLY_SCHEDULE' && result.actionData?.schedule) {
            actionPreviewHtml = `
                <div class="p-3 border border-[var(--border)] rounded-[var(--radius)] bg-[var(--bg-subtle)] space-y-2 mt-2">
                    <span class="ui-badge green">Lịch học tuần đề xuất</span>
                    <div class="space-y-1 text-xs">
                        ${result.actionData.schedule.map(s => `
                            <div class="flex justify-between py-1 border-b border-[var(--border)]">
                                <strong>${s.day} (${s.time}):</strong>
                                <span>${s.subject} - ${s.focus}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        container.innerHTML = `
            <div class="space-y-3 text-xs">
                <p class="text-[var(--text-primary)] font-medium">${result.summary}</p>
                ${result.warnings && result.warnings.length > 0 ? `
                    <div class="p-2 border border-amber-300 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-400 rounded-[var(--radius)]">
                        ${result.warnings.map(w => `<p>• ${w}</p>`).join('')}
                    </div>
                ` : ''}
                ${actionPreviewHtml}
            </div>
        `;

        document.getElementById('btn-apply-ai-task')?.addEventListener('click', () => {
            window.appStore.addTask(result.actionData);
            showToast('Đã áp dụng thay đổi từ AI!');
            closeAllModals();
            renderCurrentView();
        });
    }

    // Start App
    window.addEventListener('DOMContentLoaded', init);

})();
