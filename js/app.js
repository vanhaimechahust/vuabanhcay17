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
    let currentJpSection = 'vocab';   // 'vocab' | 'kanji' | 'grammar' | 'reading'
    let currentJpLevelFilter = 'all';  // 'all' | 'N3' | 'N4' | 'N5'
    let currentSrsCardIndex = 0;
    let srsCardFlipped = false;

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

        container.innerHTML = `
            <div class="space-y-6">
                <!-- Header with Countdown -->
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
                    <div>
                        <h1 class="text-xl font-bold tracking-tight text-[var(--text-primary)]">Tiếng Nhật JLPT N3</h1>
                        <p class="text-xs text-[var(--text-secondary)] mt-0.5">Cấu trúc chuẩn 4 phần thi thật: 文字・語彙, 文法, 読解, 聴解</p>
                    </div>

                    <div class="flex items-center gap-2">
                        <div class="ui-badge yellow font-mono text-xs px-3 py-1.5">
                            ${nextJlpt.label}: còn ${daysToJlpt} ngày
                        </div>
                        <button id="btn-import-jp-csv" class="ui-button">
                            ${window.getIcon('upload')} <span>Nhập CSV</span>
                        </button>
                    </div>
                </div>

                <!-- 4 Sections Navigation Tabs -->
                <div class="flex items-center gap-2 border-b border-[var(--border)] pb-2">
                    <button class="jp-sec-btn ui-button ${currentJpSection === 'vocab' ? 'primary' : ''}" data-sec="vocab">
                        文字・語彙 (Từ vựng & Kanji)
                    </button>
                    <button class="jp-sec-btn ui-button ${currentJpSection === 'grammar' ? 'primary' : ''}" data-sec="grammar">
                        文法 (Ngữ pháp N3/N4)
                    </button>
                    <button class="jp-sec-btn ui-button ${currentJpSection === 'reading' ? 'primary' : ''}" data-sec="reading">
                        読解 (Đọc hiểu)
                    </button>
                    <button class="jp-sec-btn ui-button ${currentJpSection === 'listening' ? 'primary' : ''}" data-sec="listening">
                        聴解 (Nghe hiểu)
                    </button>
                </div>

                <!-- Section Content Area -->
                <div id="jp-content-area">
                    ${renderJapaneseSectionContent()}
                </div>
            </div>
        `;

        // Switch section
        document.querySelectorAll('.jp-sec-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                currentJpSection = btn.getAttribute('data-sec');
                renderJapanese(container);
            });
        });

        // CSV Import Trigger
        document.getElementById('btn-import-jp-csv')?.addEventListener('click', () => {
            openCsvImportModal();
        });

        attachJapaneseInteractiveEvents();
    }

    function renderJapaneseSectionContent() {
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

    function attachJapaneseInteractiveEvents() {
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
