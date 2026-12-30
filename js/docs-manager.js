/**
 * Personal Documents File Manager (Tài liệu cá nhân)
 * - Left: Collapsible & resizable File Manager Tree (VHai LaTeX Studio inspired)
 * - Right: Code Viewer/Editor & Google Drive PDF Viewer
 * - Admin-only editing: Requires Google OAuth sign-in
 * - Theme: Sage Green primary matching HUST Study Hub
 */
(function () {
    'use strict';

    const DOCS_STORAGE_KEY = 'HUST_PERSONAL_DOCS_V1';

    const DEFAULT_DOCS_DATA = {
        folders: [
            { id: 'fld_cpp', name: 'C++ & Nhúng (STM32)', parentId: null, expanded: true },
            { id: 'fld_stm32', name: 'Driver & PWM', parentId: 'fld_cpp', expanded: true },
            { id: 'fld_latex', name: 'LaTeX & Toán Bách Khoa', parentId: null, expanded: true },
            { id: 'fld_pdf', name: 'Tài liệu PDF (Google Drive)', parentId: null, expanded: true }
        ],
        files: [
            {
                id: 'doc_1',
                folderId: 'fld_stm32',
                name: 'STM32_PWM_Motor.cpp',
                type: 'code',
                language: 'cpp',
                content:
`#include "stm32f1xx_hal.h"

// Cấu hình PWM điều khiển tốc độ động cơ DC qua Timer 2
void Motor_SetSpeed(TIM_HandleTypeDef *htim, uint32_t channel, uint16_t dutyPercent) {
    if (dutyPercent > 100) dutyPercent = 100;
    uint32_t arr = __HAL_TIM_GET_AUTORELOAD(htim);
    uint32_t ccr = (arr * dutyPercent) / 100U;
    __HAL_TIM_SET_COMPARE(htim, channel, ccr);
}

int main(void) {
    HAL_Init();
    // Khởi tạo xung PWM tần số 20kHz cho mạch cầu H
    // HAL_TIM_PWM_Start(&htim2, TIM_CHANNEL_1);
    while (1) {
        // Vòng lặp điều khiển chính
    }
}`,
                driveUrl: '',
                description: 'Hàm mẫu điều chế độ rộng xung PWM trên STM32F103',
                updatedAt: '2026-12-07'
            },
            {
                id: 'doc_2',
                folderId: 'fld_latex',
                name: 'Form_chung.tex',
                type: 'code',
                language: 'latex',
                content:
`\\documentclass[12pt,a4paper,twoside]{article}
\\usepackage[utf8]{inputenc}
\\usepackage[T5]{fontenc}
\\usepackage[vietnamese]{babel}
\\usepackage{amsmath,amssymb}
\\usepackage{geometry}
\\geometry{top=2cm,bottom=2cm,left=2cm,right=2cm}

\\begin{document}
\\section*{Báo cáo Kỹ thuật Cơ điện tử - HUST}
Nội dung tài liệu nghiên cứu và công thức tính toán động học Robot.
\\end{document}`,
                driveUrl: '',
                description: 'Template LaTeX tiếng Việt chuẩn Bách Khoa',
                updatedAt: '2026-12-07'
            },
            {
                id: 'doc_3',
                folderId: 'fld_pdf',
                name: 'Huong_dan_su_dung_PDF_Drive.pdf',
                type: 'pdf',
                language: 'pdf',
                content: '',
                driveUrl: 'https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/view',
                description: 'Tài liệu PDF nhúng trực tiếp từ Google Drive (Admin có thể thay bằng link Drive của mình)',
                updatedAt: '2026-12-07'
            }
        ],
        selectedFileId: 'doc_1'
    };

    let state = loadDocsState();
    let sidebarOpen = true;
    let sidebarWidth = 340;
    let searchQuery = '';
    let isEditingCode = false;
    let clockIntervalId = null;
    let hostCallbacks = {
        showToast: (msg) => console.log(msg),
        startGoogleOAuth: () => {}
    };

    function loadDocsState() {
        try {
            const raw = localStorage.getItem(DOCS_STORAGE_KEY);
            if (!raw) return structuredClone(DEFAULT_DOCS_DATA);
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed.folders) || !Array.isArray(parsed.files)) {
                return structuredClone(DEFAULT_DOCS_DATA);
            }
            return parsed;
        } catch {
            return structuredClone(DEFAULT_DOCS_DATA);
        }
    }

    function saveDocsState() {
        try {
            localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(state));
        } catch (err) {
            console.error('Failed to save personal docs:', err);
        }
    }

    function getAuthUser() {
        try {
            return JSON.parse(localStorage.getItem('HUST_AUTH_USER') || 'null');
        } catch {
            return null;
        }
    }

    function isAdminUser() {
        const user = getAuthUser();
        return Boolean(user && user.provider === 'Google' && user.email);
    }

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function parseDriveEmbedUrl(url) {
        const raw = String(url || '').trim();
        if (!raw) return '';
        // Match /file/d/<ID>/ or /d/<ID>/ or ?id=<ID>
        const fileIdMatch =
            raw.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
            raw.match(/\/d\/([a-zA-Z0-9_-]+)/) ||
            raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
        if (fileIdMatch && fileIdMatch[1]) {
            return `https://drive.google.com/file/d/${fileIdMatch[1]}/preview`;
        }
        return raw;
    }

    function getFolderPath(folderId) {
        const parts = [];
        let cur = state.folders.find(f => f.id === folderId);
        let guard = 0;
        while (cur && guard < 12) {
            parts.unshift(cur.name);
            cur = cur.parentId ? state.folders.find(f => f.id === cur.parentId) : null;
            guard++;
        }
        return parts;
    }

    function countFilesInFolderRecursive(folderId) {
        const direct = state.files.filter(f => f.folderId === folderId).length;
        const children = state.folders.filter(f => f.parentId === folderId);
        return direct + children.reduce((sum, ch) => sum + countFilesInFolderRecursive(ch.id), 0);
    }

    function getSelectedFile() {
        let file = state.files.find(f => f.id === state.selectedFileId);
        if (!file && state.files.length > 0) {
            file = state.files[0];
            state.selectedFileId = file.id;
        }
        return file || null;
    }

    function formatBytes(str) {
        const bytes = new Blob([str || '']).size;
        if (bytes < 1024) return `${bytes} B`;
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    function renderTreeBranch(parentId, depth, admin) {
        const q = searchQuery.trim().toLowerCase();
        const folders = state.folders.filter(f => (f.parentId || null) === parentId);
        const files = state.files.filter(f => (f.folderId || null) === parentId);

        let html = '';

        for (const folder of folders) {
            const totalCount = countFilesInFolderRecursive(folder.id);
            const childHtml = renderTreeBranch(folder.id, depth + 1, admin);
            const matchesSelf = !q || folder.name.toLowerCase().includes(q);

            if (q && !matchesSelf && !childHtml) continue;

            const isExpanded = q ? true : folder.expanded !== false;
            const indent = depth * 14;

            html += `
                <div class="docs-tree-group" data-folder-id="${escapeHtml(folder.id)}">
                    <div class="docs-tree-row docs-folder-row" style="padding-left: ${10 + indent}px;" data-toggle-folder="${escapeHtml(folder.id)}">
                        <span class="docs-chevron ${isExpanded ? 'open' : ''}">
                            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m9 18 6-6-6-6"/></svg>
                        </span>
                        <span class="docs-folder-icon">
                            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                        </span>
                        <span class="docs-row-label">${escapeHtml(folder.name)}</span>
                        <span class="docs-count-pill">${totalCount}</span>
                        ${admin ? `
                            <span class="docs-row-actions">
                                <button type="button" class="docs-mini-btn" data-add-file-in="${escapeHtml(folder.id)}" title="Thêm tệp vào thư mục này">
                                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>
                                </button>
                                <button type="button" class="docs-mini-btn danger" data-delete-folder="${escapeHtml(folder.id)}" title="Xóa thư mục">
                                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                                </button>
                            </span>
                        ` : ''}
                    </div>
                    <div class="docs-tree-children ${isExpanded ? '' : 'hidden'}">
                        ${childHtml}
                    </div>
                </div>
            `;
        }

        for (const file of files) {
            if (q && !file.name.toLowerCase().includes(q) && !(file.description || '').toLowerCase().includes(q)) {
                continue;
            }
            const isSelected = state.selectedFileId === file.id;
            const indent = depth * 14;
            const isPdf = file.type === 'pdf';

            html += `
                <div class="docs-tree-row docs-file-row ${isSelected ? 'active' : ''}" style="padding-left: ${26 + indent}px;" data-select-file="${escapeHtml(file.id)}">
                    <span class="docs-file-badge ${isPdf ? 'pdf' : 'code'}">${isPdf ? 'PDF' : 'CODE'}</span>
                    <span class="docs-row-label">${escapeHtml(file.name)}</span>
                    ${admin ? `
                        <span class="docs-row-actions">
                            <button type="button" class="docs-mini-btn" data-edit-file-meta="${escapeHtml(file.id)}" title="Sửa thông tin tệp">
                                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                            </button>
                            <button type="button" class="docs-mini-btn danger" data-delete-file="${escapeHtml(file.id)}" title="Xóa tệp">
                                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                            </button>
                        </span>
                    ` : ''}
                </div>
            `;
        }

        return html;
    }

    function renderViewerContent(file, admin) {
        if (!file) {
            return `
                <div class="docs-empty-state">
                    <div class="docs-empty-icon">
                        <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                    </div>
                    <h3>Chưa chọn tài liệu</h3>
                    <p>Hãy chọn một tệp Code hoặc PDF Google Drive ở cây thư mục bên trái để xem.</p>
                </div>
            `;
        }

        if (file.type === 'pdf') {
            const embedUrl = parseDriveEmbedUrl(file.driveUrl);
            return `
                <div class="docs-pdf-container">
                    ${file.description ? `<div class="docs-file-note">${escapeHtml(file.description)}</div>` : ''}
                    ${embedUrl ? `
                        <iframe
                            src="${escapeHtml(embedUrl)}"
                            class="docs-pdf-iframe"
                            allow="autoplay"
                            loading="lazy"
                            title="${escapeHtml(file.name)}">
                        </iframe>
                    ` : `
                        <div class="docs-empty-state">
                            <p>Chưa có đường dẫn Google Drive PDF cho tệp này.</p>
                        </div>
                    `}
                </div>
            `;
        }

        // Code / Text file
        if (isEditingCode && admin) {
            return `
                <div class="docs-code-editor-wrap">
                    <textarea id="docs-code-editor-textarea" class="docs-code-textarea" spellcheck="false">${escapeHtml(file.content || '')}</textarea>
                </div>
            `;
        }

        const lines = (file.content || '').split('\n');
        const lineNums = lines.map((_, i) => `<span>${i + 1}</span>`).join('');
        return `
            <div class="docs-code-viewer-wrap">
                ${file.description ? `<div class="docs-file-note">${escapeHtml(file.description)}</div>` : ''}
                <div class="docs-code-scroll">
                    <div class="docs-line-numbers" aria-hidden="true">${lineNums}</div>
                    <pre class="docs-code-pre"><code>${escapeHtml(file.content || '')}</code></pre>
                </div>
            </div>
        `;
    }

    function render(container, callbacks) {
        if (callbacks) {
            hostCallbacks = { ...hostCallbacks, ...callbacks };
        }

        const admin = isAdminUser();
        const user = getAuthUser();
        const selectedFile = getSelectedFile();
        const folderPath = selectedFile ? getFolderPath(selectedFile.folderId) : [];
        const lineCount = selectedFile && selectedFile.type === 'code'
            ? (selectedFile.content || '').split('\n').length
            : 0;

        container.innerHTML = `
            <div class="docs-workspace ${sidebarOpen ? '' : 'sidebar-collapsed'}">
                <!-- SLEEK TOP ACTION BAR (MY TSA + Sage Green Theme) -->
                <header class="docs-topbar">
                    <div class="docs-topbar-left">
                        <button id="docs-hamburger-btn" type="button" class="docs-hamburger-btn" title="Đóng / Mở thanh thư mục">
                            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" x2="21" y1="6" y2="6"/><line x1="3" x2="21" y1="12" y2="12"/><line x1="3" x2="21" y1="18" y2="18"/></svg>
                        </button>
                        <div class="docs-brand">
                            <div class="docs-brand-badge">
                                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                            </div>
                            <div class="min-w-0">
                                <div class="docs-brand-title">Tài liệu cá nhân</div>
                                <div class="docs-breadcrumb">
                                    ${selectedFile
                                        ? `${folderPath.map(escapeHtml).join(' / ')}${folderPath.length ? ' / ' : ''}<strong>${escapeHtml(selectedFile.name)}</strong>${selectedFile.type === 'code' ? ` • ${formatBytes(selectedFile.content)} • ${lineCount} dòng` : ' • PDF Drive'}`
                                        : 'Kho lưu trữ Code & PDF Google Drive'}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="docs-topbar-actions">
                        ${selectedFile && selectedFile.type === 'code' ? `
                            ${admin ? (isEditingCode ? `
                                <button id="docs-btn-save-code" type="button" class="docs-action-btn sage">
                                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6 9 17l-5-5"/></svg>
                                    <span>Lưu code</span>
                                </button>
                                <button id="docs-btn-cancel-code" type="button" class="docs-action-btn">
                                    <span>Hủy</span>
                                </button>
                            ` : `
                                <button id="docs-btn-edit-code" type="button" class="docs-action-btn primary">
                                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                                    <span>Sửa code</span>
                                </button>
                            `) : ''}
                            <button id="docs-btn-copy-code" type="button" class="docs-action-btn sage">
                                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                                <span class="hidden sm:inline">Copy Code</span>
                            </button>
                        ` : ''}

                        ${selectedFile && selectedFile.type === 'pdf' ? `
                            ${admin ? `
                                <button id="docs-btn-edit-pdf" type="button" class="docs-action-btn primary">
                                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                                    <span>Sửa link PDF</span>
                                </button>
                            ` : ''}
                            <a href="${escapeHtml(selectedFile.driveUrl || '#')}" target="_blank" rel="noopener noreferrer" class="docs-action-btn sage">
                                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
                                <span class="hidden sm:inline">Mở Drive</span>
                            </a>
                        ` : ''}

                        ${admin ? `
                            <span class="docs-role-pill admin" title="Đã đăng nhập Google: ${escapeHtml(user.email)}">
                                <span class="docs-status-dot"></span>
                                <span class="hidden md:inline">Admin: ${escapeHtml(user.name)}</span>
                                <span class="md:hidden">Admin</span>
                            </span>
                        ` : `
                            <button id="docs-btn-google-admin" type="button" class="docs-role-pill guest" title="Đăng nhập Google để có quyền thêm/sửa/xóa tài liệu">
                                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                                <span>Khách (Chỉ xem) • Đăng nhập Google</span>
                            </button>
                        `}

                        <a href="#dashboard" class="docs-action-btn">
                            <span>← HUST Hub</span>
                        </a>
                    </div>
                </header>

                <!-- SPLIT BODY: LEFT FILE MANAGER TREE + RIGHT CONTENT -->
                <div class="docs-split-body">
                    <aside id="docs-tree-sidebar" class="docs-tree-sidebar" style="width: ${sidebarOpen ? `${sidebarWidth}px` : '0px'};">
                        <!-- Mascot + Analog Clock (level with head) + Digital Clock -->
                        <div class="docs-sidebar-hero">
                            <div class="docs-mascot-wrap">
                                <img src="assets/mascot-chibi.png" alt="Văn Hải Mascot" class="docs-mascot-img" />
                            </div>
                            <div class="docs-clock-stack">
                                <svg id="docs-analog-clock" class="docs-analog-clock" viewBox="0 0 64 64" aria-label="Đồng hồ kim">
                                    <circle cx="32" cy="32" r="29" class="docs-clock-face" />
                                    <circle cx="32" cy="7" r="1.4" class="docs-clock-tick" />
                                    <circle cx="57" cy="32" r="1.4" class="docs-clock-tick" />
                                    <circle cx="32" cy="57" r="1.4" class="docs-clock-tick" />
                                    <circle cx="7" cy="32" r="1.4" class="docs-clock-tick" />
                                    <line id="docs-clock-hour" x1="32" y1="32" x2="32" y2="17" class="docs-hand-hour" />
                                    <line id="docs-clock-min" x1="32" y1="32" x2="32" y2="12" class="docs-hand-min" />
                                    <line id="docs-clock-sec" x1="32" y1="36" x2="32" y2="10" class="docs-hand-sec" />
                                    <circle cx="32" cy="32" r="2.4" class="docs-clock-center" />
                                </svg>
                                <div id="docs-digital-clock" class="docs-digital-clock">00 : 00</div>
                                <div id="docs-digital-date" class="docs-digital-date">--/--/----</div>
                            </div>
                        </div>

                        <div class="docs-tree-toolbar">
                            <div class="docs-search-box">
                                <svg class="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                                <input id="docs-tree-search" type="text" value="${escapeHtml(searchQuery)}" placeholder="Tìm thư mục hoặc tệp..." />
                            </div>
                            ${admin ? `
                                <div class="docs-admin-bar">
                                    <button id="docs-btn-new-folder" type="button" class="docs-admin-btn">
                                        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>
                                        <span>Thư mục</span>
                                    </button>
                                    <button id="docs-btn-new-file" type="button" class="docs-admin-btn sage">
                                        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>
                                        <span>Thêm tài liệu</span>
                                    </button>
                                </div>
                            ` : ''}
                        </div>

                        <div id="docs-tree-list" class="docs-tree-list">
                            ${renderTreeBranch(null, 0, admin) || '<div class="p-4 text-xs text-[var(--text-muted)] text-center">Không tìm thấy tài liệu phù hợp.</div>'}
                        </div>

                        <div class="docs-sidebar-footer">
                            <a href="#dashboard" class="docs-home-btn">
                                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                                <span>Trang chủ</span>
                            </a>
                        </div>
                    </aside>

                    <div id="docs-splitter" class="docs-splitter" title="Kéo để thay đổi độ rộng">
                        <div class="docs-splitter-handle"></div>
                    </div>

                    <section class="docs-main-pane">
                        ${renderViewerContent(selectedFile, admin)}
                    </section>
                </div>

                <!-- ADMIN ADD / EDIT MODAL -->
                <div id="docs-item-modal" class="ui-modal-overlay">
                    <div class="ui-modal" style="max-width: 540px;">
                        <div class="ui-modal-header">
                            <h3 id="docs-modal-title" class="font-bold text-sm text-[var(--text-primary)]">Thêm tài liệu</h3>
                            <button type="button" id="docs-modal-close" class="ui-button-icon border-0">
                                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
                            </button>
                        </div>
                        <form id="docs-modal-form">
                            <div id="docs-modal-body" class="ui-modal-body space-y-3"></div>
                            <div class="ui-modal-footer">
                                <button type="button" id="docs-modal-cancel" class="ui-button">Hủy</button>
                                <button type="submit" class="ui-button primary" style="background-color: var(--sage-primary); border-color: var(--sage-primary);">Lưu</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;

        bindEvents(container, admin, selectedFile);
        startClockLoop();
    }

    function updateClocks() {
        const digitalEl = document.getElementById('docs-digital-clock');
        const dateEl = document.getElementById('docs-digital-date');
        const hourHand = document.getElementById('docs-clock-hour');
        const minHand = document.getElementById('docs-clock-min');
        const secHand = document.getElementById('docs-clock-sec');

        if (!digitalEl || !hourHand || !minHand || !secHand) {
            if (clockIntervalId) {
                clearInterval(clockIntervalId);
                clockIntervalId = null;
            }
            return;
        }

        const now = new Date();
        const h = now.getHours();
        const m = now.getMinutes();
        const s = now.getSeconds();

        digitalEl.textContent = `${String(h).padStart(2, '0')} : ${String(m).padStart(2, '0')}`;
        if (dateEl) {
            const dd = String(now.getDate()).padStart(2, '0');
            const mo = String(now.getMonth() + 1).padStart(2, '0');
            const yyyy = now.getFullYear();
            dateEl.textContent = `${dd}/${mo}/${yyyy}`;
        }

        const secDeg = s * 6;
        const minDeg = m * 6 + s * 0.1;
        const hourDeg = ((h % 12) * 30) + (m * 0.5);

        hourHand.setAttribute('transform', `rotate(${hourDeg} 32 32)`);
        minHand.setAttribute('transform', `rotate(${minDeg} 32 32)`);
        secHand.setAttribute('transform', `rotate(${secDeg} 32 32)`);
    }

    function startClockLoop() {
        if (clockIntervalId) {
            clearInterval(clockIntervalId);
        }
        updateClocks();
        clockIntervalId = setInterval(updateClocks, 1000);
    }

    function bindEvents(container, admin, selectedFile) {
        // 3-bar hamburger slide toggle
        document.getElementById('docs-hamburger-btn')?.addEventListener('click', () => {
            sidebarOpen = !sidebarOpen;
            const ws = container.querySelector('.docs-workspace');
            const sb = document.getElementById('docs-tree-sidebar');
            if (ws) ws.classList.toggle('sidebar-collapsed', !sidebarOpen);
            if (sb) sb.style.width = sidebarOpen ? `${sidebarWidth}px` : '0px';
        });

        // Search filter
        const searchInput = document.getElementById('docs-tree-search');
        searchInput?.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            const list = document.getElementById('docs-tree-list');
            if (list) {
                list.innerHTML = renderTreeBranch(null, 0, admin) || '<div class="p-4 text-xs text-[var(--text-muted)] text-center">Không tìm thấy tài liệu phù hợp.</div>';
                bindTreeRowEvents(container, admin);
            }
        });

        bindTreeRowEvents(container, admin);

        // Resizable splitter
        const splitter = document.getElementById('docs-splitter');
        const sidebarEl = document.getElementById('docs-tree-sidebar');
        if (splitter && sidebarEl) {
            let dragging = false;
            splitter.addEventListener('mousedown', (e) => {
                if (!sidebarOpen) return;
                dragging = true;
                e.preventDefault();
                document.body.style.cursor = 'col-resize';
            });
            window.addEventListener('mousemove', (e) => {
                if (!dragging) return;
                const nextW = Math.min(540, Math.max(240, e.clientX));
                sidebarWidth = nextW;
                sidebarEl.style.width = `${nextW}px`;
            });
            window.addEventListener('mouseup', () => {
                if (dragging) {
                    dragging = false;
                    document.body.style.cursor = '';
                }
            });
        }

        // Copy code
        document.getElementById('docs-btn-copy-code')?.addEventListener('click', async () => {
            if (!selectedFile) return;
            try {
                await navigator.clipboard.writeText(selectedFile.content || '');
                hostCallbacks.showToast('Đã copy toàn bộ code vào Clipboard!');
            } catch {
                hostCallbacks.showToast('Không thể copy tự động, hãy bôi đen code để copy.', true);
            }
        });

        // Google login trigger for non-admin
        document.getElementById('docs-btn-google-admin')?.addEventListener('click', () => {
            hostCallbacks.startGoogleOAuth();
        });

        if (!admin) return;

        // Admin: Edit Code inline
        document.getElementById('docs-btn-edit-code')?.addEventListener('click', () => {
            isEditingCode = true;
            render(container);
        });

        document.getElementById('docs-btn-cancel-code')?.addEventListener('click', () => {
            isEditingCode = false;
            render(container);
        });

        document.getElementById('docs-btn-save-code')?.addEventListener('click', () => {
            const ta = document.getElementById('docs-code-editor-textarea');
            if (ta && selectedFile) {
                selectedFile.content = ta.value;
                selectedFile.updatedAt = new Date().toISOString().slice(0, 10);
                saveDocsState();
                isEditingCode = false;
                hostCallbacks.showToast('Đã lưu thay đổi code!');
                render(container);
            }
        });

        // Admin: Edit PDF metadata/link
        document.getElementById('docs-btn-edit-pdf')?.addEventListener('click', () => {
            if (selectedFile) openFileModal(container, selectedFile, null);
        });

        // Admin: New folder / New file
        document.getElementById('docs-btn-new-folder')?.addEventListener('click', () => {
            openFolderModal(container);
        });

        document.getElementById('docs-btn-new-file')?.addEventListener('click', () => {
            openFileModal(container, null, state.folders[0]?.id || null);
        });
    }

    function bindTreeRowEvents(container, admin) {
        // Toggle folder
        container.querySelectorAll('[data-toggle-folder]').forEach(row => {
            row.addEventListener('click', (e) => {
                if (e.target.closest('button')) return;
                const folderId = row.getAttribute('data-toggle-folder');
                const folder = state.folders.find(f => f.id === folderId);
                if (folder) {
                    folder.expanded = folder.expanded === false;
                    saveDocsState();
                    render(container);
                }
            });
        });

        // Select file
        container.querySelectorAll('[data-select-file]').forEach(row => {
            row.addEventListener('click', (e) => {
                if (e.target.closest('button')) return;
                state.selectedFileId = row.getAttribute('data-select-file');
                isEditingCode = false;
                saveDocsState();
                if (window.innerWidth < 768) {
                    sidebarOpen = false;
                }
                render(container);
            });
        });

        if (!admin) return;

        // Add file inside folder
        container.querySelectorAll('[data-add-file-in]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                openFileModal(container, null, btn.getAttribute('data-add-file-in'));
            });
        });

        // Edit file metadata
        container.querySelectorAll('[data-edit-file-meta]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const file = state.files.find(f => f.id === btn.getAttribute('data-edit-file-meta'));
                if (file) openFileModal(container, file, null);
            });
        });

        // Delete file
        container.querySelectorAll('[data-delete-file]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const fileId = btn.getAttribute('data-delete-file');
                const file = state.files.find(f => f.id === fileId);
                if (!file || !confirm(`Xóa tài liệu "${file.name}"?`)) return;
                state.files = state.files.filter(f => f.id !== fileId);
                if (state.selectedFileId === fileId) {
                    state.selectedFileId = state.files[0]?.id || null;
                }
                saveDocsState();
                hostCallbacks.showToast('Đã xóa tài liệu.');
                render(container);
            });
        });

        // Delete folder
        container.querySelectorAll('[data-delete-folder]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const folderId = btn.getAttribute('data-delete-folder');
                const folder = state.folders.find(f => f.id === folderId);
                if (!folder || !confirm(`Xóa thư mục "${folder.name}" và toàn bộ tệp bên trong?`)) return;

                const toRemove = new Set([folderId]);
                let added = true;
                while (added) {
                    added = false;
                    for (const f of state.folders) {
                        if (f.parentId && toRemove.has(f.parentId) && !toRemove.has(f.id)) {
                            toRemove.add(f.id);
                            added = true;
                        }
                    }
                }
                state.folders = state.folders.filter(f => !toRemove.has(f.id));
                state.files = state.files.filter(f => !toRemove.has(f.folderId));
                if (!state.files.some(f => f.id === state.selectedFileId)) {
                    state.selectedFileId = state.files[0]?.id || null;
                }
                saveDocsState();
                hostCallbacks.showToast('Đã xóa thư mục.');
                render(container);
            });
        });
    }

    function openFolderModal(container) {
        const modal = document.getElementById('docs-item-modal');
        const title = document.getElementById('docs-modal-title');
        const body = document.getElementById('docs-modal-body');
        const form = document.getElementById('docs-modal-form');
        if (!modal || !title || !body || !form) return;

        title.textContent = 'Tạo thư mục mới';
        body.innerHTML = `
            <div>
                <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Tên thư mục</label>
                <input id="docs-fld-name" type="text" required placeholder="Vd: Đề thi Giải tích 3" class="ui-input" />
            </div>
            <div>
                <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Thư mục cha (tuỳ chọn)</label>
                <select id="docs-fld-parent" class="ui-select">
                    <option value="">-- Thư mục gốc --</option>
                    ${state.folders.map(f => `<option value="${escapeHtml(f.id)}">${escapeHtml(getFolderPath(f.id).join(' / '))}</option>`).join('')}
                </select>
            </div>
        `;

        modal.classList.add('open');
        setTimeout(() => document.getElementById('docs-fld-name')?.focus(), 50);

        const closeModal = () => modal.classList.remove('open');
        document.getElementById('docs-modal-close').onclick = closeModal;
        document.getElementById('docs-modal-cancel').onclick = closeModal;

        form.onsubmit = (e) => {
            e.preventDefault();
            const name = document.getElementById('docs-fld-name')?.value.trim();
            const parentId = document.getElementById('docs-fld-parent')?.value || null;
            if (!name) return;
            state.folders.push({
                id: 'fld_' + Date.now(),
                name,
                parentId,
                expanded: true
            });
            saveDocsState();
            closeModal();
            hostCallbacks.showToast(`Đã tạo thư mục "${name}"`);
            render(container);
        };
    }

    function openFileModal(container, existingFile, defaultFolderId) {
        const modal = document.getElementById('docs-item-modal');
        const title = document.getElementById('docs-modal-title');
        const body = document.getElementById('docs-modal-body');
        const form = document.getElementById('docs-modal-form');
        if (!modal || !title || !body || !form) return;

        const isEdit = Boolean(existingFile);
        const curType = existingFile?.type || 'code';
        const curFolderId = existingFile?.folderId || defaultFolderId || '';

        title.textContent = isEdit ? 'Cập nhật tài liệu' : 'Thêm tài liệu mới';
        body.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Tên tệp</label>
                    <input id="docs-file-name" type="text" required value="${escapeHtml(existingFile?.name || '')}" placeholder="Vd: Bai_tap.cpp hoặc Giao_trinh.pdf" class="ui-input" />
                </div>
                <div>
                    <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Loại tài liệu</label>
                    <select id="docs-file-type" class="ui-select">
                        <option value="code" ${curType === 'code' ? 'selected' : ''}>Code / Văn bản (.cpp, .tex...)</option>
                        <option value="pdf" ${curType === 'pdf' ? 'selected' : ''}>PDF Google Drive</option>
                    </select>
                </div>
            </div>
            <div>
                <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Thư mục</label>
                <select id="docs-file-folder" class="ui-select">
                    <option value="">-- Ngoài cùng --</option>
                    ${state.folders.map(f => `<option value="${escapeHtml(f.id)}" ${f.id === curFolderId ? 'selected' : ''}>${escapeHtml(getFolderPath(f.id).join(' / '))}</option>`).join('')}
                </select>
            </div>
            <div id="docs-field-drive" class="${curType === 'pdf' ? '' : 'hidden'}">
                <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Link Google Drive PDF</label>
                <input id="docs-file-drive" type="url" value="${escapeHtml(existingFile?.driveUrl || '')}" placeholder="https://drive.google.com/file/d/.../view" class="ui-input font-mono text-xs" />
                <p class="text-[11px] text-[var(--text-muted)] mt-1">Hỗ trợ link chia sẻ Google Drive (tự động chuyển sang chế độ xem nhúng /preview).</p>
            </div>
            <div id="docs-field-code" class="${curType === 'code' ? '' : 'hidden'}">
                <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Nội dung Code</label>
                <textarea id="docs-file-content" rows="7" class="ui-textarea font-mono text-xs" placeholder="Dán code C++, LaTeX, Python hoặc ghi chú...">${escapeHtml(existingFile?.content || '')}</textarea>
            </div>
            <div>
                <label class="block text-xs font-medium text-[var(--text-secondary)] mb-1">Mô tả ngắn (tuỳ chọn)</label>
                <input id="docs-file-desc" type="text" value="${escapeHtml(existingFile?.description || '')}" placeholder="Ghi chú về tài liệu..." class="ui-input" />
            </div>
        `;

        const typeSelect = document.getElementById('docs-file-type');
        typeSelect?.addEventListener('change', () => {
            const isPdf = typeSelect.value === 'pdf';
            document.getElementById('docs-field-drive')?.classList.toggle('hidden', !isPdf);
            document.getElementById('docs-field-code')?.classList.toggle('hidden', isPdf);
        });

        modal.classList.add('open');
        setTimeout(() => document.getElementById('docs-file-name')?.focus(), 50);

        const closeModal = () => modal.classList.remove('open');
        document.getElementById('docs-modal-close').onclick = closeModal;
        document.getElementById('docs-modal-cancel').onclick = closeModal;

        form.onsubmit = (e) => {
            e.preventDefault();
            const name = document.getElementById('docs-file-name')?.value.trim();
            const type = document.getElementById('docs-file-type')?.value || 'code';
            const folderId = document.getElementById('docs-file-folder')?.value || null;
            const driveUrl = document.getElementById('docs-file-drive')?.value.trim() || '';
            const content = document.getElementById('docs-file-content')?.value || '';
            const description = document.getElementById('docs-file-desc')?.value.trim() || '';

            if (!name) return;
            if (type === 'pdf' && !driveUrl) {
                hostCallbacks.showToast('Vui lòng nhập link Google Drive PDF.', true);
                return;
            }

            const today = new Date().toISOString().slice(0, 10);
            if (isEdit) {
                existingFile.name = name;
                existingFile.type = type;
                existingFile.folderId = folderId;
                existingFile.driveUrl = driveUrl;
                existingFile.content = content;
                existingFile.description = description;
                existingFile.updatedAt = today;
                state.selectedFileId = existingFile.id;
            } else {
                const newDoc = {
                    id: 'doc_' + Date.now(),
                    folderId,
                    name,
                    type,
                    language: type === 'pdf' ? 'pdf' : 'text',
                    content,
                    driveUrl,
                    description,
                    updatedAt: today
                };
                state.files.push(newDoc);
                state.selectedFileId = newDoc.id;
            }

            if (folderId) {
                const f = state.folders.find(fl => fl.id === folderId);
                if (f) f.expanded = true;
            }
            saveDocsState();
            closeModal();
            hostCallbacks.showToast(isEdit ? 'Đã cập nhật tài liệu!' : 'Đã thêm tài liệu mới!');
            render(container);
        };
    }

    window.PersonalDocsManager = {
        render,
        isAdminUser
    };
})();
