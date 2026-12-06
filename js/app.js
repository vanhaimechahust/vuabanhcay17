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
        document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
            document.getElementById('app-sidebar')?.classList.toggle('mobile-open');
        });

        // Sidebar collapse toggle
        document.getElementById('sidebar-collapse-btn')?.addEventListener('click', () => {
            const sidebar = document.getElementById('app-sidebar');
            sidebar?.classList.toggle('collapsed');
        });

        // Quick Command / AI Assistant shortcut button
        document.getElementById('btn-open-ai')?.addEventListener('click', () => {
            openAiModal();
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
        const validRoutes = ['dashboard', 'tasks', 'exams', 'cpp', 'japanese', 'english', 'pomodoro', 'settings'];
        currentRoute = validRoutes.includes(hash) ? hash : 'dashboard';

        // Fullscreen mode for Luyện thi JLPT (#japanese)
        document.body.classList.toggle('jlpt-fullscreen-mode', currentRoute === 'japanese');

        // Update active sidebar link
        document.querySelectorAll('.sidebar-item').forEach(el => {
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
        const clockEl = document.getElementById('header-clock');
        if (!clockEl) return;
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const ss = String(now.getSeconds()).padStart(2, '0');
        clockEl.textContent = `${hh}:${mm}:${ss}`;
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

        container.innerHTML = `
            <div class="space-y-6">
                <!-- Welcome header -->
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
                    <div>
                        <h1 class="text-xl font-bold tracking-tight text-[var(--text-primary)]">Bàn Làm Việc</h1>
                        <p class="text-xs text-[var(--text-secondary)] mt-0.5">
                            ${data.user.name} • ${data.user.major} • ${data.user.university}
                        </p>
                    </div>
                    <div class="flex items-center gap-2">
                        <button id="btn-quick-task" class="ui-button primary">
                            ${window.getIcon('plus')} <span>Thêm Task Mới</span>
                        </button>
                    </div>
                </div>

                <!-- Overdue alert banner if any -->
                ${overdueTasks.length > 0 ? `
                    <div class="p-3.5 rounded-[var(--radius)] border border-red-300 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 flex items-center justify-between text-xs">
                        <div class="flex items-center gap-2">
                            ${window.getIcon('alert-triangle', 'text-red-600')}
                            <span class="font-medium">Bạn có <strong>${overdueTasks.length} tác vụ quá hạn</strong> cần hoàn thiện ngay!</span>
                        </div>
                        <a href="#tasks" class="underline font-semibold hover:text-red-800">Xem ngay →</a>
                    </div>
                ` : ''}

                <!-- Metric Cards Grid -->
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div class="ui-card p-4">
                        <div class="flex items-center justify-between text-[var(--text-muted)] text-xs">
                            <span>Việc hôm nay</span>
                            ${window.getIcon('check-square')}
                        </div>
                        <div class="mt-2 text-2xl font-bold font-mono text-[var(--text-primary)]">
                            ${todayTasks.length}
                        </div>
                        <div class="text-[11px] text-[var(--text-muted)] mt-1">
                            ${completedTasks.length} việc đã xong
                        </div>
                    </div>

                    <div class="ui-card p-4">
                        <div class="flex items-center justify-between text-[var(--text-muted)] text-xs">
                            <span>Thi Bách Khoa gần nhất</span>
                            ${window.getIcon('graduation-cap')}
                        </div>
                        <div class="mt-2 text-2xl font-bold font-mono text-red-600 dark:text-red-400">
                            ${daysToExam} ngày
                        </div>
                        <div class="text-[11px] text-[var(--text-muted)] mt-1 truncate" title="${nextExam?.subject || ''}">
                            ${nextExam?.subject || 'Chưa có lịch'}
                        </div>
                    </div>

                    <div class="ui-card p-4">
                        <div class="flex items-center justify-between text-[var(--text-muted)] text-xs">
                            <span>Kỳ thi JLPT N3</span>
                            ${window.getIcon('languages')}
                        </div>
                        <div class="mt-2 text-2xl font-bold font-mono text-[var(--accent-text)]">
                            ${daysToJlpt} ngày
                        </div>
                        <div class="text-[11px] text-[var(--text-muted)] mt-1">
                            ${nextJlpt.label}
                        </div>
                    </div>

                    <div class="ui-card p-4">
                        <div class="flex items-center justify-between text-[var(--text-muted)] text-xs">
                            <span>Chuỗi học tập (Streak)</span>
                            ${window.getIcon('flame', 'text-amber-500')}
                        </div>
                        <div class="mt-2 text-2xl font-bold font-mono text-amber-500">
                            7 ngày
                        </div>
                        <div class="text-[11px] text-[var(--text-muted)] mt-1">
                            Giữ phong độ rất tốt!
                        </div>
                    </div>
                </div>

                <!-- Two columns: Agenda Today & Weekly Study Hours -->
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <!-- Left: Today's Tasks -->
                    <div class="ui-card lg:col-span-2 space-y-4">
                        <div class="flex items-center justify-between border-b border-[var(--border)] pb-3">
                            <div class="flex items-center gap-2">
                                <h3 class="font-bold text-sm text-[var(--text-primary)]">Tác Vụ Cần Xử Lý</h3>
                                <span class="ui-badge">${data.tasks.filter(t => t.status !== 'done').length}</span>
                            </div>
                            <a href="#tasks" class="text-xs text-[var(--accent-text)] font-medium hover:underline">Xem tất cả →</a>
                        </div>

                        <div class="space-y-2">
                            ${renderTaskListSnippet(data.tasks.slice(0, 6))}
                        </div>
                    </div>

                    <!-- Right: Quick Pomodoro & Weekly Stats -->
                    <div class="space-y-6">
                        <!-- Quick Pomodoro Launcher -->
                        <div class="ui-card p-5 space-y-3">
                            <div class="flex items-center justify-between">
                                <h3 class="font-bold text-sm text-[var(--text-primary)]">Phiên Tập Trung</h3>
                                ${window.getIcon('timer', 'text-[var(--accent)]')}
                            </div>
                            <p class="text-xs text-[var(--text-secondary)]">Bắt đầu 1 phiên Pomodoro 25 phút để làm đồ án hoặc ôn thi.</p>
                            <a href="#pomodoro" class="ui-button w-full primary">
                                <span>Mở Đồng Hồ Pomodoro</span>
                            </a>
                        </div>

                        <!-- Weekly Study Hours Chart (Clean Minimal SVG) -->
                        <div class="ui-card p-5 space-y-3">
                            <div class="flex items-center justify-between">
                                <h3 class="font-bold text-sm text-[var(--text-primary)]">Giờ Học Tuần Này</h3>
                                <span class="text-xs font-mono text-[var(--text-muted)]">24.5 giờ</span>
                            </div>
                            <!-- Bar Chart SVG -->
                            <div class="pt-2">
                                <div class="flex items-end justify-between gap-2 h-28 px-1">
                                    ${[
                                        { day: 'T2', val: 3.5 },
                                        { day: 'T3', val: 4.2 },
                                        { day: 'T4', val: 2.8 },
                                        { day: 'T5', val: 5.0 },
                                        { day: 'T6', val: 4.0 },
                                        { day: 'T7', val: 3.0 },
                                        { day: 'CN', val: 2.0 }
                                    ].map(item => `
                                        <div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                                            <div class="w-full bg-[var(--bg-subtle)] hover:bg-[var(--accent)] rounded-[var(--radius-sm)] transition-colors"
                                                 style="height: ${(item.val / 6) * 100}%;" title="${item.day}: ${item.val}h"></div>
                                            <span class="text-[10px] text-[var(--text-muted)] font-mono">${item.day}</span>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('btn-quick-task')?.addEventListener('click', () => {
            openTaskModal();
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
                        <p class="text-xs text-[var(--text-secondary)] mt-0.5">Theo dõi đồ án Cơ điện tử, bài tập C++ và lịch ôn tập</p>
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
                        <p class="text-xs text-[var(--text-secondary)] mt-0.5">Đếm ngược ngày thi các môn Giải tích, Đại số, Triết học, Pháp luật & Đồ án</p>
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
                    <p class="text-xs text-[var(--text-secondary)] mt-0.5">Kiến thức trọng tâm: Con trỏ, OOP vi điều khiển, ngắt Timer & thuật toán PID</p>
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
        const nextJlpt = window.SRSEngine.getNextJLPTDate();
        const now = new Date();
        const daysToJlpt = Math.ceil((nextJlpt.date - now) / (1000 * 60 * 60 * 24));

        const sectionTitles = {
            alphabet: 'Học bảng chữ cái — Hiragana & Katakana (46+25 chữ)',
            vocab: '文字・語彙 (Từ vựng & Kanji)',
            grammar: '文法 (Ngữ pháp N3 / N4)',
            reading: '読解 (Đọc hiểu N3)',
            listening: '聴解 (Nghe hiểu N3)'
        };

        container.innerHTML = `
            <div class="jlpt-workspace">
                <!-- Dedicated JLPT Left Sidebar (replaces main app sidebar) -->
                <aside id="jlpt-sidebar" class="jlpt-sidebar ${jlptSidebarCollapsed ? 'collapsed' : ''}">
                    <div class="p-4 border-b border-[var(--border)] flex items-center justify-between">
                        <div class="flex items-center gap-2.5 min-w-0">
                            <div class="w-7 h-7 rounded-[var(--radius)] bg-indigo-600 text-white flex items-center justify-center font-bold font-jp text-sm shrink-0">
                                あ
                            </div>
                            <div class="user-meta min-w-0">
                                <h2 class="text-xs font-bold text-[var(--text-primary)] truncate">Luyện thi JLPT</h2>
                                <p class="text-[10px] text-[var(--text-muted)] truncate">Không gian tập trung</p>
                            </div>
                        </div>
                        <button id="jlpt-sidebar-collapse-btn" class="ui-button-icon hidden md:inline-flex border-0 text-[var(--text-muted)] hover:text-[var(--text-primary)]" title="Thu gọn / Mở rộng">
                            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m11 17-5-5 5-5M18 17l-5-5 5-5"/></svg>
                        </button>
                    </div>

                    <nav class="flex-1 overflow-y-auto py-3 space-y-4">
                        <div class="px-2">
                            <a href="#dashboard" class="sidebar-item" title="Quay lại HUST Hub">
                                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
                                <span class="sidebar-label">Quay lại HUST Hub</span>
                            </a>
                        </div>

                        <div>
                            <div class="sidebar-section-title">Học bảng chữ cái</div>
                            <button type="button" class="jp-sec-btn sidebar-item w-full text-left ${currentJpSection === 'alphabet' ? 'active' : ''}" data-sec="alphabet">
                                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/></svg>
                                <span class="sidebar-label">Bảng chữ cái & Viết tay</span>
                            </button>
                        </div>

                        <div>
                            <div class="sidebar-section-title">Luyện thi JLPT N3 / N4</div>
                            <button type="button" class="jp-sec-btn sidebar-item w-full text-left ${currentJpSection === 'vocab' ? 'active' : ''}" data-sec="vocab">
                                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/></svg>
                                <span class="sidebar-label">文字・語彙 (Từ vựng)</span>
                            </button>
                            <button type="button" class="jp-sec-btn sidebar-item w-full text-left ${currentJpSection === 'grammar' ? 'active' : ''}" data-sec="grammar">
                                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
                                <span class="sidebar-label">文法 (Ngữ pháp)</span>
                            </button>
                            <button type="button" class="jp-sec-btn sidebar-item w-full text-left ${currentJpSection === 'reading' ? 'active' : ''}" data-sec="reading">
                                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                                <span class="sidebar-label">読解 (Đọc hiểu)</span>
                            </button>
                            <button type="button" class="jp-sec-btn sidebar-item w-full text-left ${currentJpSection === 'listening' ? 'active' : ''}" data-sec="listening">
                                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>
                                <span class="sidebar-label">聴解 (Nghe hiểu)</span>
                            </button>
                        </div>
                    </nav>

                    <div class="p-3 border-t border-[var(--border)] space-y-2">
                        <button id="btn-jlpt-open-ai" type="button" class="ui-button w-full justify-between text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                            <span class="flex items-center gap-2">
                                ${window.getIcon('sparkles')}
                                <span class="sidebar-label">Trợ lý AI</span>
                            </span>
                            <span class="sidebar-badge font-mono text-[10px] bg-[var(--bg-subtle)] px-1.5 py-0.5 rounded border border-[var(--border)]">Ctrl+K</span>
                        </button>
                    </div>
                </aside>

                <!-- Main Fullscreen JLPT Content -->
                <div class="jlpt-main-wrapper">
                    <header class="jlpt-topbar">
                        <div class="flex items-center gap-3 min-w-0">
                            <button id="jlpt-mobile-menu-btn" type="button" class="ui-button-icon md:hidden" title="Mở menu JLPT">
                                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" x2="21" y1="12" y2="12"/><line x1="3" x2="21" y1="6" y2="6"/><line x1="3" x2="21" y1="18" y2="18"/></svg>
                            </button>
                            <div class="min-w-0">
                                <h1 class="text-sm font-bold text-[var(--text-primary)] truncate">${sectionTitles[currentJpSection] || 'Luyện thi JLPT'}</h1>
                            </div>
                        </div>

                        <div class="flex items-center gap-2 shrink-0">
                            <div class="ui-badge yellow font-mono text-xs px-2.5 py-1 hidden sm:inline-flex">
                                ${nextJlpt.label}: còn ${daysToJlpt} ngày
                            </div>
                            <button id="btn-import-jp-csv" type="button" class="ui-button text-xs">
                                ${window.getIcon('upload')} <span class="hidden sm:inline">Nhập CSV</span>
                            </button>
                            <a href="#dashboard" class="ui-button text-xs">
                                <span>← HUST Hub</span>
                            </a>
                        </div>
                    </header>

                    <div class="jlpt-main">
                        <div id="jp-content-area" class="max-w-5xl mx-auto">
                            ${renderJapaneseSectionContent()}
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Sidebar collapse toggle
        document.getElementById('jlpt-sidebar-collapse-btn')?.addEventListener('click', () => {
            jlptSidebarCollapsed = !jlptSidebarCollapsed;
            document.getElementById('jlpt-sidebar')?.classList.toggle('collapsed', jlptSidebarCollapsed);
            if (currentJpSection === 'alphabet') {
                setTimeout(() => window.dispatchEvent(new Event('resize')), 200);
            }
        });

        // Mobile JLPT sidebar toggle
        document.getElementById('jlpt-mobile-menu-btn')?.addEventListener('click', () => {
            document.getElementById('jlpt-sidebar')?.classList.toggle('mobile-open');
        });

        // Switch section
        document.querySelectorAll('.jp-sec-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                currentJpSection = btn.getAttribute('data-sec');
                document.getElementById('jlpt-sidebar')?.classList.remove('mobile-open');
                renderJapanese(container);
            });
        });

        // CSV Import Trigger
        document.getElementById('btn-import-jp-csv')?.addEventListener('click', () => {
            openCsvImportModal();
        });

        // AI Trigger
        document.getElementById('btn-jlpt-open-ai')?.addEventListener('click', () => {
            openAiModal();
        });

        attachJapaneseInteractiveEvents();
    }

    function renderHiraganaAlphabetSection() {
        const rows = window.JAPANESE_ALPHABET_ROWS || [];
        const activeCharCount = rows
            .filter(r => hiraganaState.selectedRows.includes(r.id))
            .reduce((sum, r) => sum + r.chars.length, 0);

        return `
            <div class="space-y-4 select-none">
                <!-- Header / Mode & Score -->
                <div class="ui-card flex flex-wrap items-center justify-between gap-3">
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold font-jp text-lg shrink-0">
                            ${hiraganaState.script === 'katakana' ? 'ア' : 'あ'}
                        </div>
                        <div>
                            <h2 class="font-bold text-sm sm:text-base text-[var(--text-primary)]">Luyện Viết Bảng Chữ Cái (Hiragana & Katakana)</h2>
                            <p class="text-xs text-[var(--text-muted)]">Chọn các hàng muốn học — hệ thống tự chế Romaji để bạn viết & học thuộc</p>
                        </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                        <button id="hiragana-toggle-chart-btn" type="button" class="ui-button text-xs ${hiraganaState.showChart ? 'primary' : ''}">
                            ${hiraganaState.showChart ? 'Ẩn bảng chữ cái' : 'Xem bảng chữ cái'}
                        </button>
                        <select id="hiragana-mode-select" class="ui-select w-auto text-xs font-medium">
                            <option value="custom" ${hiraganaState.mode === 'custom' ? 'selected' : ''}>Tự chọn hàng (Hệ thống tự chế Romaji)</option>
                            <option value="mixed" ${hiraganaState.mode === 'mixed' ? 'selected' : ''}>Tổng hợp từ & cụm từ (44 chữ)</option>
                            <option value="confusing" ${hiraganaState.mode === 'confusing' ? 'selected' : ''}>Đặc trị chữ dễ nhầm (ぬ/ね/れ/め/る/ろ)</option>
                            <option value="single" ${hiraganaState.mode === 'single' ? 'selected' : ''}>Luyện từng chữ đơn (mẫu)</option>
                        </select>
                        <div class="ui-badge blue font-mono text-xs px-3 py-1.5">
                            Điểm: <span id="hiragana-score-display">${hiraganaState.score}</span>/<span id="hiragana-total-attempted">${hiraganaState.attempted}</span>
                        </div>
                    </div>
                </div>

                <!-- Collapsible Full Alphabet Reference Chart -->
                ${hiraganaState.showChart ? `
                    <section class="ui-card space-y-3">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <h3 class="font-bold text-xs sm:text-sm text-[var(--text-primary)]">
                                Bảng Tra Cứu Toàn Bộ (${hiraganaState.script === 'katakana' ? 'Katakana ア' : 'Hiragana あ'}) — Bấm vào chữ để nghe phát âm
                            </h3>
                            <span class="text-[11px] text-[var(--text-muted)]">46 chữ cơ bản + 25 âm đục</span>
                        </div>
                        <div class="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                            ${rows.map(r => `
                                <div class="flex flex-wrap items-center gap-1.5 pb-1.5 border-b border-[var(--border)] last:border-b-0">
                                    <span class="text-[11px] font-semibold text-[var(--text-muted)] w-24 shrink-0">${r.shortLabel}</span>
                                    <div class="flex flex-wrap gap-1.5">
                                        ${r.chars.map(c => {
                                            const ch = hiraganaState.script === 'katakana' ? c.kata : c.hira;
                                            return `
                                                <button type="button" data-speak-kana="${ch}" class="chart-kana-btn px-2.5 py-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] hover:border-[var(--accent)] hover:bg-[var(--accent-subtle)] transition text-center min-w-[46px] cursor-pointer" title="${c.hint}">
                                                    <div class="font-jp font-bold text-base text-[var(--text-primary)]">${ch}</div>
                                                    <div class="font-mono text-[10px] text-[var(--text-muted)]">${c.romaji}</div>
                                                </button>
                                            `;
                                        }).join('')}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </section>
                ` : ''}

                <!-- Row Selector & Auto-Generator Card (Mode: custom) -->
                ${hiraganaState.mode === 'custom' ? `
                    <section class="ui-card space-y-3">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="flex flex-wrap items-center gap-2">
                                <span class="text-xs font-bold text-[var(--text-primary)]">Chọn hàng muốn học</span>
                                <span class="ui-badge font-mono text-[11px]">${activeCharCount} chữ đang chọn</span>
                            </div>
                            <div class="flex flex-wrap items-center gap-1.5">
                                <select id="alphabet-script-select" class="ui-select w-auto text-xs font-medium">
                                    <option value="hiragana" ${hiraganaState.script === 'hiragana' ? 'selected' : ''}>Bảng Hiragana (あ)</option>
                                    <option value="katakana" ${hiraganaState.script === 'katakana' ? 'selected' : ''}>Bảng Katakana (ア)</option>
                                </select>
                                <select id="alphabet-pattern-select" class="ui-select w-auto text-xs font-medium">
                                    <option value="mixed" ${hiraganaState.genPattern === 'mixed' ? 'selected' : ''}>Tự chế 1–3 chữ</option>
                                    <option value="single" ${hiraganaState.genPattern === 'single' ? 'selected' : ''}>Chỉ 1 chữ đơn</option>
                                    <option value="combo2" ${hiraganaState.genPattern === 'combo2' ? 'selected' : ''}>Ghép 2 chữ</option>
                                    <option value="combo3" ${hiraganaState.genPattern === 'combo3' ? 'selected' : ''}>Ghép 3 chữ</option>
                                </select>
                            </div>
                        </div>

                        <!-- Row Toggle Pills -->
                        <div class="flex flex-wrap gap-1.5">
                            ${rows.map(r => {
                                const isSel = hiraganaState.selectedRows.includes(r.id);
                                return `
                                    <button type="button" data-row-id="${r.id}" class="alphabet-row-pill ui-button text-xs ${isSel ? 'primary' : ''}">
                                        ${r.shortLabel}
                                    </button>
                                `;
                            }).join('')}
                        </div>

                        <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border)]">
                            <div class="flex flex-wrap items-center gap-1.5">
                                <button id="alphabet-select-5-btn" type="button" class="ui-button text-xs">5 hàng đầu</button>
                                <button id="alphabet-select-basic-btn" type="button" class="ui-button text-xs">46 chữ cơ bản</button>
                                <button id="alphabet-select-all-btn" type="button" class="ui-button text-xs">Tất cả (+ Âm đục)</button>
                            </div>
                            <button id="alphabet-generate-btn" type="button" class="ui-button primary text-xs font-semibold">
                                Tạo đề tự động (20 câu)
                            </button>
                        </div>
                    </section>
                ` : ''}

                <!-- Prompt Card -->
                <section class="ui-card space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <span id="hiragana-question-counter" class="text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                            Câu 1 / 20
                        </span>
                        <div class="flex items-center gap-2">
                            <button id="hiragana-speak-btn" type="button" class="ui-button text-xs">
                                <svg class="w-4 h-4 text-[var(--accent)]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14"/>
                                </svg>
                                Nghe phát âm
                            </button>
                            <button id="hiragana-hint-btn" type="button" class="ui-button text-xs">
                                Gợi ý nét
                            </button>
                        </div>
                    </div>

                    <div class="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                        <div>
                            <p class="text-xs text-[var(--text-muted)] mb-1">Viết sang Hiragana chuỗi Romaji sau:</p>
                            <div id="hiragana-romaji-prompt" class="text-2xl sm:text-4xl font-bold tracking-wide text-[var(--text-primary)]">
                                ...
                            </div>
                        </div>
                        <div id="hiragana-meaning-tag" class="text-xs sm:text-sm text-[var(--text-secondary)] italic">
                        </div>
                    </div>

                    <div id="hiragana-hint-box" class="hidden p-3 rounded-[var(--radius)] bg-[var(--warning-subtle)] border border-[var(--warning)] text-xs sm:text-sm text-[var(--warning)]">
                    </div>
                </section>

                <!-- Drawing Canvas Card -->
                <section class="ui-card flex flex-col gap-3">
                    <!-- GoodNotes-style Pen Toolbar + Popover -->
                    <div class="pen-toolbar-wrapper flex flex-wrap items-center justify-between gap-2">
                        <div class="flex flex-wrap items-center gap-1.5">
                            <!-- Pen Button + Settings Popover Toggle -->
                            <div class="inline-flex items-center rounded-[var(--radius)] border border-[var(--border)] overflow-hidden">
                                <button id="hiragana-pen-btn" type="button" class="ui-button primary border-0 rounded-none text-xs gap-1.5" title="Bút viết">
                                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg>
                                    <span id="hiragana-pen-label">Fountain Pen</span>
                                </button>
                                <button id="hiragana-pen-popover-btn" type="button" class="ui-button primary border-0 border-l border-white/20 rounded-none px-1.5 text-xs" title="Tùy chỉnh đầu bút">
                                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
                                </button>
                            </div>

                            <!-- Eraser Button -->
                            <button id="hiragana-eraser-btn" type="button" class="ui-button text-xs" title="Tẩy">
                                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>
                                <span>Tẩy</span>
                            </button>

                            <div class="h-5 w-px bg-[var(--border)] mx-0.5"></div>

                            <!-- 3 Quick Stroke Width Presets -->
                            <div class="inline-flex items-center gap-0.5" title="Độ dày nét">
                                <button type="button" data-width="2.5" class="pen-preset-btn ${hiraganaState.baseWidth === 2.5 ? 'active' : ''}" title="Nét mảnh">
                                    <span class="block w-4 h-[1.5px] bg-[var(--text-primary)] rounded-full"></span>
                                </button>
                                <button type="button" data-width="4.5" class="pen-preset-btn ${hiraganaState.baseWidth === 4.5 ? 'active' : ''}" title="Nét vừa">
                                    <span class="block w-4 h-[3px] bg-[var(--text-primary)] rounded-full"></span>
                                </button>
                                <button type="button" data-width="7.5" class="pen-preset-btn ${hiraganaState.baseWidth === 7.5 ? 'active' : ''}" title="Nét đậm">
                                    <span class="block w-4 h-[5px] bg-[var(--text-primary)] rounded-full"></span>
                                </button>
                            </div>

                            <div class="h-5 w-px bg-[var(--border)] mx-0.5"></div>

                            <!-- Pen Color Swatches -->
                            <div class="inline-flex items-center gap-1.5">
                                <button type="button" data-color="#0f172a" class="hiragana-color-swatch w-5 h-5 rounded-full bg-slate-900 ${hiraganaState.penColor === '#0f172a' ? 'ring-2 ring-offset-2 ring-indigo-500' : ''}" title="Đen / Trắng (Dark)"></button>
                                <button type="button" data-color="#dc2626" class="hiragana-color-swatch w-5 h-5 rounded-full bg-red-600 ${hiraganaState.penColor === '#dc2626' ? 'ring-2 ring-offset-2 ring-indigo-500' : ''}" title="Đỏ"></button>
                                <button type="button" data-color="#2563eb" class="hiragana-color-swatch w-5 h-5 rounded-full bg-blue-600 ${hiraganaState.penColor === '#2563eb' ? 'ring-2 ring-offset-2 ring-indigo-500' : ''}" title="Xanh dương"></button>
                                <button type="button" data-color="#16a34a" class="hiragana-color-swatch w-5 h-5 rounded-full bg-green-600 ${hiraganaState.penColor === '#16a34a' ? 'ring-2 ring-offset-2 ring-indigo-500' : ''}" title="Xanh lá"></button>
                                <button type="button" data-color="#f472b6" class="hiragana-color-swatch w-5 h-5 rounded-full bg-pink-400 ${hiraganaState.penColor === '#f472b6' ? 'ring-2 ring-offset-2 ring-indigo-500' : ''}" title="Hồng"></button>
                            </div>
                        </div>

                        <div class="flex items-center gap-1.5">
                            <button id="hiragana-undo-btn" type="button" class="ui-button text-xs">
                                Hoàn tác
                            </button>
                            <button id="hiragana-clear-btn" type="button" class="ui-button danger text-xs">
                                Xóa hết bảng
                            </button>
                        </div>

                        <!-- Pen Settings Popover (GoodNotes Style) -->
                        <div id="hiragana-pen-popover" class="pen-popover hidden space-y-3">
                            <div class="flex items-center justify-between">
                                <span id="pen-popover-title" class="text-xs font-bold text-[var(--text-primary)]">Fountain Pen</span>
                                <button id="pen-popover-close" type="button" class="ui-button-icon border-0 w-6 h-6 text-[var(--text-muted)]">
                                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
                                </button>
                            </div>

                            <!-- Live Stroke Preview -->
                            <div class="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] p-2 flex items-center justify-center">
                                <canvas id="pen-preview-canvas" width="260" height="54" class="block"></canvas>
                            </div>

                            <!-- 3 Pen Types -->
                            <div class="grid grid-cols-3 gap-2">
                                <button type="button" data-pen-type="fountain" class="pen-type-card ${hiraganaState.penType === 'fountain' ? 'active' : ''}">
                                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg>
                                    <span>Fountain Pen</span>
                                </button>
                                <button type="button" data-pen-type="ball" class="pen-type-card ${hiraganaState.penType === 'ball' ? 'active' : ''}">
                                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                                    <span>Ball Pen</span>
                                </button>
                                <button type="button" data-pen-type="brush" class="pen-type-card ${hiraganaState.penType === 'brush' ? 'active' : ''}">
                                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/></svg>
                                    <span>Brush Pen</span>
                                </button>
                            </div>

                            <!-- Sliders -->
                            <div class="space-y-2.5 pt-1 border-t border-[var(--border)]">
                                <div>
                                    <div class="flex justify-between text-[11px] mb-1">
                                        <span class="text-[var(--text-muted)] font-medium uppercase tracking-wider">Tip Sharpness</span>
                                        <span id="pen-sharpness-val" class="font-semibold text-[var(--text-primary)]">Sharp</span>
                                    </div>
                                    <input id="pen-sharpness-slider" type="range" min="0" max="4" step="1" value="${hiraganaState.tipSharpness}" class="w-full accent-blue-600 cursor-pointer">
                                </div>

                                <div>
                                    <div class="flex justify-between text-[11px] mb-1">
                                        <span class="text-[var(--text-muted)] font-medium uppercase tracking-wider">Pressure Sensitivity</span>
                                        <span id="pen-pressure-val" class="font-semibold text-[var(--text-primary)]">Max</span>
                                    </div>
                                    <input id="pen-pressure-slider" type="range" min="0" max="4" step="1" value="${hiraganaState.pressureSensitivity}" class="w-full accent-blue-600 cursor-pointer">
                                </div>

                                <div>
                                    <div class="flex justify-between text-[11px] mb-1">
                                        <span class="text-[var(--text-muted)] font-medium uppercase tracking-wider">Stroke Stabilization</span>
                                        <span id="pen-stabilization-val" class="font-semibold text-[var(--text-primary)]">${hiraganaState.stabilization}%</span>
                                    </div>
                                    <input id="pen-stabilization-slider" type="range" min="0" max="100" step="5" value="${hiraganaState.stabilization}" class="w-full accent-blue-600 cursor-pointer">
                                </div>
                            </div>

                            <!-- Settings -->
                            <div class="pt-2 border-t border-[var(--border)] space-y-2">
                                <div class="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Settings</div>
                                <label class="flex items-center justify-between text-xs text-[var(--text-primary)] cursor-pointer">
                                    <span>Draw and Hold (Giữ để thẳng nét)</span>
                                    <input id="pen-draw-hold-toggle" type="checkbox" ${hiraganaState.drawAndHold ? 'checked' : ''} class="w-4 h-4 accent-blue-600 rounded cursor-pointer">
                                </label>
                            </div>
                        </div>
                    </div>

                    <!-- Per-Character Writing Boxes (Mỗi chữ 1 ô kẻ chữ) -->
                    <div id="hiragana-cells-container" class="kana-cells-container">
                        <!-- Dynamically rendered character boxes -->
                    </div>

                    <div id="hiragana-action-bar" class="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <button id="hiragana-check-btn" type="button" class="ui-button primary w-full py-2.5 h-auto text-sm font-semibold">
                            Kiểm tra đáp án
                        </button>
                    </div>

                    <div id="hiragana-result-panel" class="hidden rounded-[var(--radius-md)] border border-[var(--success)] bg-[var(--success-subtle)] p-4 flex flex-col gap-3">
                        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <span class="text-xs font-semibold uppercase tracking-wider text-[var(--success)]">Đáp án chuẩn Hiragana:</span>
                                <div id="hiragana-correct-answer" class="font-jp text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mt-1 tracking-wider">
                                </div>
                            </div>
                            <label class="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-primary)] cursor-pointer bg-[var(--bg-surface)] px-3 py-2 rounded-[var(--radius)] border border-[var(--border)]">
                                <input id="hiragana-toggle-ghost" type="checkbox" checked class="rounded text-indigo-600 focus:ring-indigo-500" />
                                Hiện chữ mẫu mờ đè lên nét viết để so sánh
                            </label>
                        </div>

                        <div id="hiragana-breakdown-text" class="text-xs sm:text-sm text-[var(--text-secondary)] bg-[var(--bg-surface)] p-2.5 rounded-[var(--radius)] border border-[var(--border)]">
                        </div>

                        <div class="flex flex-wrap items-center gap-2 pt-1">
                            <span class="text-xs font-semibold text-[var(--text-secondary)] mr-1">Đối chiếu nét của bạn:</span>
                            <button id="hiragana-mark-correct-btn" type="button" class="py-2 px-4 rounded-[var(--radius)] bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition cursor-pointer">
                                ✓ Viết đúng rồi (Qua câu tiếp)
                            </button>
                            <button id="hiragana-mark-wrong-btn" type="button" class="py-2 px-4 rounded-[var(--radius)] bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold transition cursor-pointer">
                                ✗ Viết nhầm (Lưu ôn lại)
                            </button>
                        </div>
                    </div>
                </section>

                <!-- Summary Panel -->
                <section id="hiragana-summary-panel" class="hidden ui-card flex flex-col gap-4">
                    <div class="flex items-center justify-between">
                        <h2 class="text-lg font-bold text-[var(--text-primary)]">Hoàn thành lượt thi viết!</h2>
                        <span id="hiragana-final-badge" class="ui-badge blue font-mono text-xs px-3 py-1"></span>
                    </div>
                    <p id="hiragana-summary-text" class="text-sm text-[var(--text-secondary)]"></p>
                    <div id="hiragana-mistakes-list" class="flex flex-col gap-2"></div>
                    <div class="flex flex-wrap gap-2 pt-2">
                        <button id="hiragana-retry-mistakes-btn" type="button" class="hidden py-2 px-4 rounded-[var(--radius)] bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition cursor-pointer">
                            Viết lại các câu bị nhầm
                        </button>
                        <button id="hiragana-new-round-btn" type="button" class="ui-button primary text-sm font-semibold">
                            Tạo đề viết mới (20 câu)
                        </button>
                    </div>
                </section>
            </div>
        `;
    }

    function renderJapaneseSectionContent() {
        if (currentJpSection === 'alphabet') {
            return renderHiraganaAlphabetSection();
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
        const cellsContainer = document.getElementById('hiragana-cells-container');
        if (!cellsContainer) return;

        let cellCanvases = []; // [{ canvas, ctx, cellIndex }]

        const PEN_NAMES = {
            fountain: 'Fountain Pen',
            ball: 'Ball Pen',
            brush: 'Brush Pen'
        };
        const SHARPNESS_LABELS = ['Soft', 'Smooth', 'Balanced', 'Crisp', 'Sharp'];
        const PRESSURE_LABELS = ['Off', 'Low', 'Medium', 'High', 'Max'];

        function getActiveInkColor() {
            const isDark = document.documentElement.classList.contains('dark');
            return (hiraganaState.penColor === '#0f172a' && isDark) ? '#f8fafc' : hiraganaState.penColor;
        }

        function computeSegmentWidth(speed, pressure, pointerType) {
            const base = hiraganaState.baseWidth;
            const pFactor = hiraganaState.pressureSensitivity / 4; // 0..1
            const sharpFactor = hiraganaState.tipSharpness / 4;    // 0..1

            if (hiraganaState.penType === 'ball') {
                return base * (0.92 + 0.16 * pFactor * (pressure - 0.5));
            }

            // Apple Pencil (pointerType === 'pen') can report very small pressure (0.01-0.08) on light touch
            let effectivePressure;
            if (pointerType === 'pen' && pressure > 0) {
                effectivePressure = Math.pow(Math.min(1, Math.max(0.22, pressure)), 0.72);
            } else if (pressure !== 0.5 && pressure > 0) {
                effectivePressure = Math.max(0.22, pressure);
            } else {
                const speedNorm = Math.min(1, speed / 1.4);
                effectivePressure = Math.max(0.28, 1 - speedNorm * 0.65);
            }

            if (hiraganaState.penType === 'fountain') {
                const minW = base * (0.58 - 0.22 * sharpFactor);
                const maxW = base * (1.15 + 0.35 * pFactor);
                return minW + (maxW - minW) * effectivePressure;
            }

            // Brush pen: widest dynamic range
            const minW = base * (0.35 - 0.12 * sharpFactor);
            const maxW = base * (1.35 + 0.75 * pFactor);
            return minW + (maxW - minW) * effectivePressure;
        }

        function renderPenPreview() {
            const preview = document.getElementById('pen-preview-canvas');
            if (!preview) return;
            const pCtx = preview.getContext('2d');
            pCtx.clearRect(0, 0, preview.width, preview.height);

            const ink = getActiveInkColor();
            pCtx.fillStyle = ink;
            pCtx.strokeStyle = ink;
            pCtx.lineCap = 'round';
            pCtx.lineJoin = 'round';

            const steps = 60;
            let prevX = 24;
            let prevY = 36;
            for (let i = 1; i <= steps; i++) {
                const t = i / steps;
                const x = 24 + t * (preview.width - 48);
                const y = 32 - Math.sin(t * Math.PI * 1.6) * 14;
                // Simulated pressure envelope along curve
                const simPressure = 0.25 + 0.75 * Math.sin(t * Math.PI);
                const w = Math.max(1.2, computeSegmentWidth(0.5, simPressure));

                pCtx.beginPath();
                pCtx.moveTo(prevX, prevY);
                pCtx.lineTo(x, y);
                pCtx.lineWidth = w;
                pCtx.stroke();

                prevX = x;
                prevY = y;
            }
        }

        function resizeAllCells() {
            const dpr = window.devicePixelRatio || 1;
            cellCanvases.forEach(item => {
                const { canvas, ctx } = item;
                const rect = canvas.getBoundingClientRect();
                if (rect.width === 0 || rect.height === 0) return;

                let tempCanvas = null;
                if (canvas.width > 0 && canvas.height > 0) {
                    tempCanvas = document.createElement('canvas');
                    tempCanvas.width = canvas.width;
                    tempCanvas.height = canvas.height;
                    tempCanvas.getContext('2d').drawImage(canvas, 0, 0);
                }

                canvas.width = Math.round(rect.width * dpr);
                canvas.height = Math.round(rect.height * dpr);
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.scale(dpr, dpr);
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';

                if (tempCanvas) {
                    ctx.drawImage(tempCanvas, 0, 0, rect.width, rect.height);
                }
            });
        }

        function captureSnapshot(canvas) {
            const snap = document.createElement('canvas');
            snap.width = canvas.width;
            snap.height = canvas.height;
            if (canvas.width > 0 && canvas.height > 0) {
                snap.getContext('2d').drawImage(canvas, 0, 0);
            }
            return snap;
        }

        function restoreSnapshot(canvas, ctx, snap) {
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (snap) ctx.drawImage(snap, 0, 0);
            ctx.restore();
        }

        function bindCellCanvasEvents(canvas, ctx, cellIndex) {
            let isDrawing = false;
            let activePointerId = null;
            let lastPt = null;
            let smoothPt = null;
            let strokeStartPt = null;
            let preStrokeSnapshot = null;
            let holdTimer = null;

            function getPos(e) {
                const rect = canvas.getBoundingClientRect();
                return {
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                    t: performance.now(),
                    pressure: typeof e.pressure === 'number' && e.pressure > 0 ? e.pressure : 0.5,
                    pointerType: e.pointerType || 'mouse'
                };
            }

            function drawSegment(p1, p2) {
                const dt = Math.max(1, p2.t - p1.t);
                const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
                const speed = dist / dt;

                if (hiraganaState.tool === 'eraser') {
                    ctx.globalCompositeOperation = 'destination-out';
                    ctx.lineWidth = 22;
                } else {
                    ctx.globalCompositeOperation = 'source-over';
                    ctx.strokeStyle = getActiveInkColor();
                    ctx.lineWidth = Math.max(1.2, computeSegmentWidth(speed, p2.pressure, p2.pointerType));
                }

                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
            }

            function resetHoldTimer(currentPt) {
                if (holdTimer) clearTimeout(holdTimer);
                if (!hiraganaState.drawAndHold || hiraganaState.tool === 'eraser') return;

                holdTimer = setTimeout(() => {
                    if (!isDrawing || !strokeStartPt || !preStrokeSnapshot) return;
                    const dist = Math.hypot(currentPt.x - strokeStartPt.x, currentPt.y - strokeStartPt.y);
                    if (dist < 18) return;

                    // Snap stroke to a clean straight line
                    restoreSnapshot(canvas, ctx, preStrokeSnapshot);
                    ctx.globalCompositeOperation = 'source-over';
                    ctx.strokeStyle = getActiveInkColor();
                    ctx.lineWidth = hiraganaState.baseWidth;
                    ctx.lineCap = 'round';
                    ctx.beginPath();
                    ctx.moveTo(strokeStartPt.x, strokeStartPt.y);
                    ctx.lineTo(currentPt.x, currentPt.y);
                    ctx.stroke();
                }, 420);
            }

            // Prevent iPadOS Safari Scribble / scroll / text selection from intercepting Apple Pencil
            canvas.addEventListener('touchstart', (e) => { e.preventDefault(); }, { passive: false });
            canvas.addEventListener('touchmove', (e) => { e.preventDefault(); }, { passive: false });

            canvas.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                if (isDrawing) return;
                activePointerId = e.pointerId;
                try { canvas.setPointerCapture(e.pointerId); } catch (_) {}

                isDrawing = true;
                preStrokeSnapshot = captureSnapshot(canvas);

                if (hiraganaState.history.length > 35) hiraganaState.history.shift();
                hiraganaState.history.push({ cellIndex, snapshot: preStrokeSnapshot });

                const pt = getPos(e);
                lastPt = pt;
                smoothPt = { ...pt };
                strokeStartPt = { ...pt };

                drawSegment(pt, { ...pt, x: pt.x + 0.1, y: pt.y + 0.1 });
                resetHoldTimer(pt);
            });

            canvas.addEventListener('pointermove', (e) => {
                if (!isDrawing || (activePointerId !== null && e.pointerId !== activePointerId)) return;
                e.preventDefault();

                const events = (typeof e.getCoalescedEvents === 'function') ? e.getCoalescedEvents() : [e];
                const list = events.length > 0 ? events : [e];

                for (const ev of list) {
                    const raw = getPos(ev);
                    const dt = Math.max(1, raw.t - smoothPt.t);
                    // Time-normalized smoothing so 240Hz Apple Pencil and 60Hz touch feel identical
                    const baseAlpha = 1 - (hiraganaState.stabilization / 100) * 0.78;
                    const alpha = Math.min(1, 1 - Math.pow(1 - baseAlpha, dt / 16.67));

                    smoothPt = {
                        x: smoothPt.x + (raw.x - smoothPt.x) * alpha,
                        y: smoothPt.y + (raw.y - smoothPt.y) * alpha,
                        t: raw.t,
                        pressure: raw.pressure,
                        pointerType: raw.pointerType
                    };

                    if (Math.hypot(smoothPt.x - lastPt.x, smoothPt.y - lastPt.y) >= 0.4) {
                        drawSegment(lastPt, smoothPt);
                        lastPt = smoothPt;
                    }
                }
                resetHoldTimer(smoothPt);
            });

            function finishStroke(e) {
                if (!isDrawing || (activePointerId !== null && e.pointerId !== activePointerId)) return;
                e.preventDefault();
                isDrawing = false;
                activePointerId = null;
                try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
                if (holdTimer) clearTimeout(holdTimer);
                holdTimer = null;
            }

            canvas.addEventListener('pointerup', finishStroke);
            canvas.addEventListener('pointercancel', finishStroke);
        }

        function buildCharacterCells(kanaString) {
            cellsContainer.innerHTML = '';
            cellCanvases = [];
            hiraganaState.history = [];

            const tokens = kanaString.split(/(\s+|・)/).filter(t => t && !/^\s+$/.test(t));
            let globalCharIdx = 0;

            tokens.forEach(token => {
                if (token === '・') {
                    const dot = document.createElement('div');
                    dot.className = 'text-xl font-bold text-[var(--text-muted)] px-1 select-none';
                    dot.textContent = '・';
                    cellsContainer.appendChild(dot);
                    return;
                }

                const wordGroup = document.createElement('div');
                wordGroup.className = 'kana-word-group';

                for (const ch of token) {
                    const cellIdx = globalCharIdx++;
                    const cell = document.createElement('div');
                    cell.className = 'kana-cell';

                    const idxBadge = document.createElement('span');
                    idxBadge.className = 'kana-cell-index';
                    idxBadge.textContent = String(cellIdx + 1);

                    const ghost = document.createElement('div');
                    ghost.className = 'kana-cell-ghost hidden';
                    ghost.textContent = ch;

                    const canvas = document.createElement('canvas');
                    canvas.className = 'kana-cell-canvas';

                    cell.appendChild(idxBadge);
                    cell.appendChild(ghost);
                    cell.appendChild(canvas);
                    wordGroup.appendChild(cell);

                    const ctx = canvas.getContext('2d');
                    cellCanvases.push({ canvas, ctx, cellIndex: cellIdx });
                    bindCellCanvasEvents(canvas, ctx, cellIdx);
                }

                cellsContainer.appendChild(wordGroup);
            });

            resizeAllCells();
        }

        function clearAllCells() {
            cellCanvases.forEach(({ canvas, ctx }) => {
                ctx.save();
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.restore();
            });
            hiraganaState.history = [];
        }

        function speakKana(text) {
            if (!('speechSynthesis' in window)) return;
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(text.replace(/・/g, ' '));
            utter.lang = 'ja-JP';
            utter.rate = 0.85;
            window.speechSynthesis.speak(utter);
        }

        function shuffle(arr) {
            const copy = [...arr];
            for (let i = copy.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [copy[i], copy[j]] = [copy[j], copy[i]];
            }
            return copy;
        }

        function updateScoreUI() {
            const scoreEl = document.getElementById('hiragana-score-display');
            const totalEl = document.getElementById('hiragana-total-attempted');
            if (scoreEl) scoreEl.textContent = hiraganaState.score;
            if (totalEl) totalEl.textContent = hiraganaState.attempted;
        }

        function showSummary() {
            document.getElementById('hiragana-result-panel')?.classList.add('hidden');
            document.getElementById('hiragana-action-bar')?.classList.add('hidden');
            document.querySelectorAll('.kana-cell-ghost').forEach(g => g.classList.add('hidden'));

            const panel = document.getElementById('hiragana-summary-panel');
            panel?.classList.remove('hidden');

            const total = hiraganaState.deck.length || 1;
            const pct = Math.round((hiraganaState.score / total) * 100);
            const badge = document.getElementById('hiragana-final-badge');
            if (badge) badge.textContent = `${hiraganaState.score}/${total} (${pct}%)`;

            const summaryText = document.getElementById('hiragana-summary-text');
            if (summaryText) {
                summaryText.textContent = hiraganaState.mistakes.length === 0
                    ? 'Xuất sắc! Bạn đã viết chuẩn xác toàn bộ đề mà không nhầm nét nào.'
                    : `Bạn viết đúng ${hiraganaState.score} câu và còn ${hiraganaState.mistakes.length} câu bị nhầm nét dưới đây:`;
            }

            const list = document.getElementById('hiragana-mistakes-list');
            if (list) {
                list.innerHTML = '';
                hiraganaState.mistakes.forEach(m => {
                    const item = document.createElement('div');
                    item.className = 'p-3 rounded-[var(--radius)] bg-[var(--danger-subtle)] border border-[var(--danger)] flex flex-wrap items-center justify-between gap-2';
                    item.innerHTML = `
                        <div>
                            <span class="font-bold text-sm text-[var(--text-primary)]">${m.romaji}</span>
                            <span class="mx-2 text-[var(--text-muted)]">→</span>
                            <span class="font-jp font-bold text-lg text-[var(--danger)]">${m.kana}</span>
                        </div>
                        <span class="text-xs text-[var(--text-secondary)]">${m.hint}</span>
                    `;
                    list.appendChild(item);
                });
            }

            const retryBtn = document.getElementById('hiragana-retry-mistakes-btn');
            if (retryBtn) {
                retryBtn.classList.toggle('hidden', hiraganaState.mistakes.length === 0);
            }
        }

        function loadQuestion() {
            if (hiraganaState.index >= hiraganaState.deck.length) {
                showSummary();
                return;
            }
            const q = hiraganaState.deck[hiraganaState.index];
            document.getElementById('hiragana-question-counter').textContent = `Câu ${hiraganaState.index + 1} / ${hiraganaState.deck.length}`;
            document.getElementById('hiragana-romaji-prompt').textContent = q.romaji;
            document.getElementById('hiragana-meaning-tag').textContent = `(${q.meaning})`;
            document.getElementById('hiragana-hint-box').textContent = `Mẹo phân biệt nét: ${q.hint}`;
            document.getElementById('hiragana-hint-box').classList.add('hidden');

            document.getElementById('hiragana-result-panel').classList.add('hidden');
            document.getElementById('hiragana-action-bar').classList.remove('hidden');

            buildCharacterCells(q.kana);
        }

        function startRound(customDeck = null) {
            const banks = window.HIRAGANA_QUESTION_BANKS;
            const modeSelect = document.getElementById('hiragana-mode-select');
            if (modeSelect) hiraganaState.mode = modeSelect.value;

            if (customDeck) {
                hiraganaState.deck = shuffle(customDeck);
            } else if (hiraganaState.mode === 'custom' && typeof window.generateAlphabetDeck === 'function') {
                if (hiraganaState.selectedRows.length === 0) {
                    hiraganaState.selectedRows = ['a'];
                }
                hiraganaState.deck = window.generateAlphabetDeck({
                    script: hiraganaState.script,
                    selectedRows: hiraganaState.selectedRows,
                    lengthMode: hiraganaState.genPattern,
                    count: 20
                });
            } else if (banks) {
                hiraganaState.deck = shuffle(banks[hiraganaState.mode] || banks.mixed);
            }

            hiraganaState.index = 0;
            hiraganaState.score = 0;
            hiraganaState.attempted = 0;
            hiraganaState.mistakes = [];
            updateScoreUI();
            document.getElementById('hiragana-summary-panel')?.classList.add('hidden');
            loadQuestion();
        }

        if (!hiraganaResizeBound) {
            window.addEventListener('resize', () => {
                if (document.getElementById('hiragana-cells-container')) {
                    resizeAllCells();
                }
            });
            hiraganaResizeBound = true;
        }

        // Pen Toolbar & Popover Events
        const penBtn = document.getElementById('hiragana-pen-btn');
        const penPopoverBtn = document.getElementById('hiragana-pen-popover-btn');
        const eraserBtn = document.getElementById('hiragana-eraser-btn');
        const popover = document.getElementById('hiragana-pen-popover');
        const penTypeLabel = document.getElementById('hiragana-pen-label');
        const penPopoverTitle = document.getElementById('pen-popover-title');

        function syncPenUI() {
            const name = PEN_NAMES[hiraganaState.penType] || 'Fountain Pen';
            if (penTypeLabel) penTypeLabel.textContent = name;
            if (penPopoverTitle) penPopoverTitle.textContent = name;
            const sharpVal = document.getElementById('pen-sharpness-val');
            const pressVal = document.getElementById('pen-pressure-val');
            const stabVal = document.getElementById('pen-stabilization-val');
            if (sharpVal) sharpVal.textContent = SHARPNESS_LABELS[hiraganaState.tipSharpness];
            if (pressVal) pressVal.textContent = PRESSURE_LABELS[hiraganaState.pressureSensitivity];
            if (stabVal) stabVal.textContent = `${hiraganaState.stabilization}%`;
            renderPenPreview();
        }

        function setToolPen() {
            hiraganaState.tool = 'pen';
            if (penBtn) penBtn.className = 'ui-button primary border-0 rounded-none text-xs gap-1.5';
            if (penPopoverBtn) penPopoverBtn.className = 'ui-button primary border-0 border-l border-white/20 rounded-none px-1.5 text-xs';
            if (eraserBtn) eraserBtn.className = 'ui-button text-xs';
        }

        penBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            if (hiraganaState.tool === 'pen') {
                popover?.classList.toggle('hidden');
                if (!popover?.classList.contains('hidden')) renderPenPreview();
            } else {
                setToolPen();
            }
        });

        penPopoverBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            setToolPen();
            popover?.classList.toggle('hidden');
            if (!popover?.classList.contains('hidden')) renderPenPreview();
        });

        document.getElementById('pen-popover-close')?.addEventListener('click', () => {
            popover?.classList.add('hidden');
        });

        document.addEventListener('click', (e) => {
            if (popover && !popover.classList.contains('hidden')) {
                if (!popover.contains(e.target) && !penBtn?.contains(e.target) && !penPopoverBtn?.contains(e.target)) {
                    popover.classList.add('hidden');
                }
            }
        });

        eraserBtn?.addEventListener('click', () => {
            hiraganaState.tool = 'eraser';
            eraserBtn.className = 'ui-button primary text-xs';
            if (penBtn) penBtn.className = 'ui-button border-0 rounded-none text-xs gap-1.5';
            if (penPopoverBtn) penPopoverBtn.className = 'ui-button border-0 border-l border-[var(--border)] rounded-none px-1.5 text-xs';
            popover?.classList.add('hidden');
        });

        document.querySelectorAll('.pen-type-card').forEach(card => {
            card.addEventListener('click', () => {
                hiraganaState.penType = card.getAttribute('data-pen-type');
                document.querySelectorAll('.pen-type-card').forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                syncPenUI();
            });
        });

        document.querySelectorAll('.pen-preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                hiraganaState.baseWidth = parseFloat(btn.dataset.width);
                document.querySelectorAll('.pen-preset-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderPenPreview();
            });
        });

        document.querySelectorAll('.hiragana-color-swatch').forEach(btn => {
            btn.addEventListener('click', () => {
                setToolPen();
                hiraganaState.penColor = btn.dataset.color;
                document.querySelectorAll('.hiragana-color-swatch').forEach(b => b.classList.remove('ring-2', 'ring-offset-2', 'ring-indigo-500'));
                btn.classList.add('ring-2', 'ring-offset-2', 'ring-indigo-500');
                renderPenPreview();
            });
        });

        document.getElementById('pen-sharpness-slider')?.addEventListener('input', (e) => {
            hiraganaState.tipSharpness = parseInt(e.target.value, 10);
            syncPenUI();
        });

        document.getElementById('pen-pressure-slider')?.addEventListener('input', (e) => {
            hiraganaState.pressureSensitivity = parseInt(e.target.value, 10);
            syncPenUI();
        });

        document.getElementById('pen-stabilization-slider')?.addEventListener('input', (e) => {
            hiraganaState.stabilization = parseInt(e.target.value, 10);
            syncPenUI();
        });

        document.getElementById('pen-draw-hold-toggle')?.addEventListener('change', (e) => {
            hiraganaState.drawAndHold = e.target.checked;
        });

        document.getElementById('hiragana-undo-btn')?.addEventListener('click', () => {
            if (hiraganaState.history.length > 0) {
                const last = hiraganaState.history.pop();
                const target = cellCanvases[last.cellIndex];
                if (target) restoreSnapshot(target.canvas, target.ctx, last.snapshot);
            }
        });

        document.getElementById('hiragana-clear-btn')?.addEventListener('click', clearAllCells);

        document.getElementById('hiragana-speak-btn')?.addEventListener('click', () => {
            const q = hiraganaState.deck[hiraganaState.index];
            if (q) speakKana(q.kana);
        });

        document.getElementById('hiragana-hint-btn')?.addEventListener('click', () => {
            document.getElementById('hiragana-hint-box')?.classList.toggle('hidden');
        });

        document.getElementById('hiragana-check-btn')?.addEventListener('click', () => {
            const q = hiraganaState.deck[hiraganaState.index];
            if (!q) return;
            document.getElementById('hiragana-correct-answer').textContent = q.kana;
            document.getElementById('hiragana-breakdown-text').textContent = `Ghi nhớ: ${q.hint}`;
            document.getElementById('hiragana-action-bar').classList.add('hidden');
            document.getElementById('hiragana-result-panel').classList.remove('hidden');

            const showGhost = document.getElementById('hiragana-toggle-ghost')?.checked;
            document.querySelectorAll('.kana-cell-ghost').forEach(g => g.classList.toggle('hidden', !showGhost));
            speakKana(q.kana);
        });

        document.getElementById('hiragana-toggle-ghost')?.addEventListener('change', (e) => {
            document.querySelectorAll('.kana-cell-ghost').forEach(g => g.classList.toggle('hidden', !e.target.checked));
        });

        document.getElementById('hiragana-mark-correct-btn')?.addEventListener('click', () => {
            hiraganaState.score++;
            hiraganaState.attempted++;
            updateScoreUI();
            hiraganaState.index++;
            loadQuestion();
        });

        document.getElementById('hiragana-mark-wrong-btn')?.addEventListener('click', () => {
            const q = hiraganaState.deck[hiraganaState.index];
            if (q) hiraganaState.mistakes.push(q);
            hiraganaState.attempted++;
            updateScoreUI();
            hiraganaState.index++;
            loadQuestion();
        });

        document.getElementById('hiragana-retry-mistakes-btn')?.addEventListener('click', () => {
            if (hiraganaState.mistakes.length > 0) startRound([...hiraganaState.mistakes]);
        });

        document.getElementById('hiragana-new-round-btn')?.addEventListener('click', () => startRound());

        document.getElementById('hiragana-mode-select')?.addEventListener('change', (e) => {
            hiraganaState.mode = e.target.value;
            hiraganaState.deck = [];
            renderCurrentView();
        });

        // Alphabet Chart & Row Selection Controls
        document.getElementById('hiragana-toggle-chart-btn')?.addEventListener('click', () => {
            hiraganaState.showChart = !hiraganaState.showChart;
            renderCurrentView();
        });

        document.querySelectorAll('.chart-kana-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const k = btn.getAttribute('data-speak-kana');
                if (k) speakKana(k);
            });
        });

        document.getElementById('alphabet-script-select')?.addEventListener('change', (e) => {
            hiraganaState.script = e.target.value;
            hiraganaState.deck = [];
            renderCurrentView();
        });

        document.getElementById('alphabet-pattern-select')?.addEventListener('change', (e) => {
            hiraganaState.genPattern = e.target.value;
            startRound();
        });

        document.querySelectorAll('.alphabet-row-pill').forEach(pill => {
            pill.addEventListener('click', () => {
                const rowId = pill.getAttribute('data-row-id');
                if (!rowId) return;
                const idx = hiraganaState.selectedRows.indexOf(rowId);
                if (idx >= 0) {
                    if (hiraganaState.selectedRows.length === 1) {
                        showToast('Cần chọn ít nhất 1 hàng chữ cái!', true);
                        return;
                    }
                    hiraganaState.selectedRows.splice(idx, 1);
                } else {
                    hiraganaState.selectedRows.push(rowId);
                }
                hiraganaState.deck = [];
                renderCurrentView();
            });
        });

        document.getElementById('alphabet-select-5-btn')?.addEventListener('click', () => {
            hiraganaState.selectedRows = ['a', 'ka', 'sa', 'ta', 'na'];
            hiraganaState.deck = [];
            renderCurrentView();
        });

        document.getElementById('alphabet-select-basic-btn')?.addEventListener('click', () => {
            hiraganaState.selectedRows = ['a', 'ka', 'sa', 'ta', 'na', 'ha', 'ma', 'ya', 'ra', 'wa'];
            hiraganaState.deck = [];
            renderCurrentView();
        });

        document.getElementById('alphabet-select-all-btn')?.addEventListener('click', () => {
            hiraganaState.selectedRows = (window.JAPANESE_ALPHABET_ROWS || []).map(r => r.id);
            hiraganaState.deck = [];
            renderCurrentView();
        });

        document.getElementById('alphabet-generate-btn')?.addEventListener('click', () => {
            startRound();
            showToast('Đã tạo bộ đề Romaji mới theo các hàng đã chọn!');
        });

        syncPenUI();
        if (hiraganaState.deck.length === 0) {
            startRound();
        } else {
            updateScoreUI();
            loadQuestion();
        }
    }

    function attachJapaneseInteractiveEvents() {
        if (currentJpSection === 'alphabet') {
            initHiraganaPractice();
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
                        <p class="text-xs text-[var(--text-secondary)] mt-0.5">Thuật ngữ Cơ điện tử, đọc tài liệu Datasheet & Chuẩn đầu ra Bách Khoa (650+)</p>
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
                    <p class="text-xs text-[var(--text-secondary)] mt-0.5">Tập trung 25 phút giải quyết đồ án và nhiệm vụ không phân tâm</p>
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
            <div class="space-y-6 max-w-2xl">
                <div class="pb-3 border-b border-[var(--border)]">
                    <h1 class="text-xl font-bold tracking-tight text-[var(--text-primary)]">Cài Đặt Hệ Thống</h1>
                    <p class="text-xs text-[var(--text-secondary)] mt-0.5">Tùy biến giao diện, quản lý API key AI và sao lưu dữ liệu</p>
                </div>

                <!-- Theme settings -->
                <div class="ui-card space-y-3">
                    <h3 class="font-bold text-sm text-[var(--text-primary)]">Giao Diện & Màu Sắc</h3>
                    <div class="grid grid-cols-3 gap-2">
                        <button class="theme-choice-btn ui-button ${data.settings.theme === 'system' ? 'primary' : ''} text-xs" data-theme="system">Hệ thống</button>
                        <button class="theme-choice-btn ui-button ${data.settings.theme === 'light' ? 'primary' : ''} text-xs" data-theme="light">Sáng (Light)</button>
                        <button class="theme-choice-btn ui-button ${data.settings.theme === 'dark' ? 'primary' : ''} text-xs" data-theme="dark">Tối (Dark)</button>
                    </div>
                </div>

                <!-- AI API Key Settings -->
                <div class="ui-card space-y-3">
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

                <!-- Backup & Restore -->
                <div class="ui-card space-y-3">
                    <h3 class="font-bold text-sm text-[var(--text-primary)]">Sao Lưu & Phục Hồi Dữ Liệu</h3>
                    <p class="text-xs text-[var(--text-secondary)]">Xuất toàn bộ task, lịch thi và tiến độ học tập ra file JSON để lưu trữ.</p>
                    <div class="flex items-center gap-3">
                        <button id="btn-export-backup" class="ui-button">
                            ${window.getIcon('download')} <span>Xuất file JSON</span>
                        </button>
                        <label class="ui-button cursor-pointer">
                            ${window.getIcon('upload')} <span>Nhập file JSON</span>
                            <input id="input-import-backup" type="file" accept=".json" class="hidden">
                        </label>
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
