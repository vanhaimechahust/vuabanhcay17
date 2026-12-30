/* Sơ Đồ Cây — Personal Study Mind Map (offline, zero dependencies) */
(() => {
  'use strict';

  const STORAGE_KEY = 'so_do_cay_data_v1';
  const MAX_HISTORY = 60;
  const IS_READ_ONLY =
    location.hostname.includes('github.io') &&
    !new URLSearchParams(location.search).has('edit');

  const COLORS = [
    { id: 'default', label: 'Mặc định', hex: '#9aa3b2' },
    { id: 'blue', label: 'Xanh dương', hex: '#3b63d9' },
    { id: 'green', label: 'Xanh lá', hex: '#1f9d68' },
    { id: 'amber', label: 'Cam vàng', hex: '#d9822b' },
    { id: 'rose', label: 'Đỏ hồng', hex: '#cf4a6d' },
    { id: 'purple', label: 'Tím', hex: '#7c56cf' },
    { id: 'teal', label: 'Xanh ngọc', hex: '#158fa3' }
  ];

  // Utility helpers
  const uid = () => 'n_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  const clone = (obj) => JSON.parse(JSON.stringify(obj));

  function makeNode(title, opts = {}) {
    return {
      id: opts.id || uid(),
      title: title || 'Nhánh mới',
      notes: opts.notes || '',
      link: opts.link || '',
      tag: opts.tag || '',
      color: opts.color || 'default',
      status: opts.status || 'none', // none | learning | mastered
      collapsed: !!opts.collapsed,
      children: opts.children || []
    };
  }

  function sanitizeUrl(raw) {
    const val = (raw || '').trim();
    if (!val) return '';
    try {
      const parsed = new URL(val);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
    } catch {
      return '';
    }
    return '';
  }

  function createStarterTrees() {
    const guideRoot = makeNode('Hướng dẫn dùng nhanh', {
      color: 'blue',
      status: 'mastered',
      notes: 'Đây là cây hướng dẫn mẫu. Bạn có thể sửa hoặc xóa bất cứ lúc nào.',
      children: [
        makeNode('Thao tác sơ đồ', {
          color: 'blue',
          status: 'mastered',
          tag: 'Cơ bản',
          children: [
            makeNode('Tab: thêm nhánh con', { status: 'mastered', notes: 'Chọn một ô rồi bấm Tab để tạo nhánh con ngay lập tức.' }),
            makeNode('Enter: thêm nhánh cùng cấp', { status: 'mastered', notes: 'Tạo thêm một nhánh anh em bên cạnh nhánh đang chọn.' }),
            makeNode('Nháy đúp / F2: sửa tên', { status: 'learning', notes: 'Bấm Enter để lưu, Esc để hủy.' }),
            makeNode('Kéo thả ô: đổi nhánh cha', { status: 'none', notes: 'Giữ và kéo một ô thả lên ô khác để chuyển nó sang làm nhánh con.' })
          ]
        }),
        makeNode('Tính năng học tập', {
          color: 'green',
          status: 'learning',
          tag: 'Học nhanh',
          children: [
            makeNode('Ghi chú & Mức độ nhớ', {
              color: 'green',
              status: 'learning',
              notes: 'Mỗi nhánh có ô ghi chú mặt phải để lưu định nghĩa, công thức, ví dụ và liên kết tài liệu.'
            }),
            makeNode('Flashcard tự động', {
              color: 'amber',
              status: 'none',
              tag: 'Ôn tập',
              notes: 'Bấm nút "Ôn tập" trên thanh trên cùng để biến toàn bộ cây thành thẻ lật Flashcard (Space để lật, 1/2/3 để đánh giá).'
            }),
            makeNode('Che chữ (Active Recall)', {
              color: 'purple',
              status: 'none',
              notes: 'Bật nút "Che chữ" để làm mờ các nhánh con, tự nhớ lại rồi nhấn vào từng ô để kiểm tra.'
            }),
            makeNode('Pomodoro 25/5', {
              color: 'teal',
              status: 'mastered',
              notes: 'Đồng hồ góc trên bên phải giúp giữ nhịp tập trung 25 phút học / 5 phút nghỉ.'
            })
          ]
        }),
        makeNode('Lưu & Xuất file', {
          color: 'rose',
          status: 'none',
          children: [
            makeNode('Tự động lưu trên máy', { notes: 'Dữ liệu nằm trong localStorage của trình duyệt. Bấm biểu tượng Tải xuống để sao lưu JSON định kỳ.' }),
            makeNode('Nhập nhanh từ dàn ý', { notes: 'Bấm "Nhập dàn ý" ở góc dưới bên trái để dán danh sách thụt lề và tự tạo thành sơ đồ cây.' })
          ]
        })
      ]
    });

    const calcRoot = makeNode('Giải tích I (Mẫu)', {
      color: 'blue',
      notes: 'Cây mẫu để bạn thử tính năng Flashcard và Che chữ.',
      children: [
        makeNode('Giới hạn cơ bản', {
          color: 'teal',
          status: 'learning',
          tag: 'Chương 1',
          children: [
            makeNode('lim (x→0) sin(x)/x', {
              color: 'teal',
              status: 'mastered',
              tag: 'Công thức',
              notes: 'Kết quả = 1 (khi x tính theo radian).\nÁp dụng tương đương: sin(x) ~ x khi x → 0.'
            }),
            makeNode('lim (x→∞) (1 + 1/x)^x', {
              color: 'teal',
              status: 'learning',
              tag: 'Công thức',
              notes: 'Kết quả = e ≈ 2.71828.\nTổng quát: lim (1 + u(x))^(1/u(x)) = e khi u(x) → 0.'
            }),
            makeNode('lim (x→0) (e^x − 1)/x', {
              color: 'teal',
              status: 'none',
              tag: 'Công thức',
              notes: 'Kết quả = 1.\nTương đương: e^x − 1 ~ x khi x → 0.'
            })
          ]
        }),
        makeNode('Đạo hàm', {
          color: 'amber',
          status: 'learning',
          tag: 'Chương 2',
          children: [
            makeNode('Đạo hàm sơ cấp', {
              color: 'amber',
              status: 'mastered',
              notes: '(x^n)\' = n·x^(n−1)\n(sin x)\' = cos x\n(cos x)\' = −sin x\n(e^x)\' = e^x\n(ln x)\' = 1/x  (x > 0)'
            }),
            makeNode('Quy tắc tích & thương', {
              color: 'amber',
              status: 'none',
              tag: 'Quan trọng',
              notes: 'Tích: (u·v)\' = u\'v + uv\'\nThương: (u/v)\' = (u\'v − uv\') / v²'
            }),
            makeNode('Đạo hàm hàm hợp', {
              color: 'amber',
              status: 'learning',
              notes: '[f(u(x))]\' = f\'(u) · u\'(x)'
            })
          ]
        }),
        makeNode('Tích phân', {
          color: 'green',
          status: 'none',
          tag: 'Chương 3',
          children: [
            makeNode('Nguyên hàm cơ bản', {
              color: 'green',
              status: 'none',
              notes: '∫ x^n dx = x^(n+1)/(n+1) + C  (n ≠ −1)\n∫ (1/x) dx = ln|x| + C\n∫ e^x dx = e^x + C'
            }),
            makeNode('Tích phân từng phần', {
              color: 'green',
              status: 'none',
              tag: 'Kỹ thuật',
              notes: '∫ u dv = u·v − ∫ v du\nThứ tự chọn u gợi ý: ln → đa thức → lượng giác / mũ.'
            }),
            makeNode('Công thức Newton–Leibniz', {
              color: 'green',
              status: 'mastered',
              notes: '∫[a,b] f(x) dx = F(b) − F(a), với F\'(x) = f(x).'
            })
          ]
        })
      ]
    });

    const now = Date.now();
    return [
      { id: 't_guide', name: 'Hướng dẫn dùng nhanh', layout: 'horizontal', updatedAt: now, root: guideRoot },
      { id: 't_calc', name: 'Giải tích I (Mẫu)', layout: 'horizontal', updatedAt: now - 1000, root: calcRoot }
    ];
  }

  function createDefaultState() {
    const trees = createStarterTrees();
    return {
      version: 1,
      theme: 'light',
      activeTreeId: trees[0].id,
      trees
    };
  }

  // Application State
  let state = loadState();
  let selectedNodeId = null;
  let viewMode = 'map'; // 'map' | 'outline'
  let recallMode = false;
  let revealedIds = new Set();
  let searchQuery = '';
  let statusFilter = 'all';
  let treeFilter = '';

  // Camera state (pan & zoom)
  let cam = { x: 80, y: 80, scale: 1 };

  // Layout cache for rendering and SVG/PNG export
  let lastLayout = { nodes: [], edges: [], width: 0, height: 0 };

  // Undo/Redo per session
  let undoStack = [];
  let redoStack = [];
  let inputHistoryTimer = null;

  // Dragging node / panning state
  let panState = null;
  let dragNodeState = null;
  let editingNodeId = null;
  let suppressClickNodeId = null;

  // Flashcard state
  let fcDeck = [];
  let fcIndex = 0;
  let fcFlipped = false;

  // Pomodoro state
  let pomo = {
    mode: 'focus', // 'focus' | 'break'
    running: false,
    secondsLeft: 25 * 60,
    timerId: null
  };

  // Toast timer
  let toastTimer = null;

  // DOM References
  const $ = (id) => document.getElementById(id);

  const els = {
    btnToggleSidebar: $('btnToggleSidebar'),
    btnToggleInspector: $('btnToggleInspector'),
    sidebar: $('sidebar'),
    inspector: $('inspector'),
    treeTitleInput: $('treeTitleInput'),
    btnViewMap: $('btnViewMap'),
    btnViewOutline: $('btnViewOutline'),
    btnLayoutToggle: $('btnLayoutToggle'),
    layoutLabel: $('layoutLabel'),
    btnRecallToggle: $('btnRecallToggle'),
    btnFlashcard: $('btnFlashcard'),
    btnUndo: $('btnUndo'),
    btnRedo: $('btnRedo'),
    btnExportMenu: $('btnExportMenu'),
    btnTheme: $('btnTheme'),
    themeIconSun: $('themeIconSun'),
    themeIconMoon: $('themeIconMoon'),
    btnShortcuts: $('btnShortcuts'),

    pomodoroWidget: $('pomodoroWidget'),
    btnPomoToggle: $('btnPomoToggle'),
    pomoDisplay: $('pomoDisplay'),
    btnPomoSwitch: $('btnPomoSwitch'),
    btnPomoReset: $('btnPomoReset'),

    btnNewTree: $('btnNewTree'),
    treeSearchInput: $('treeSearchInput'),
    treeList: $('treeList'),
    progressText: $('progressText'),
    progressFill: $('progressFill'),
    statsDetail: $('statsDetail'),
    btnQuickImportText: $('btnQuickImportText'),
    btnSaveStatus: $('btnSaveStatus'),

    btnAddChild: $('btnAddChild'),
    btnAddSibling: $('btnAddSibling'),
    btnDeleteNode: $('btnDeleteNode'),
    btnExpandAll: $('btnExpandAll'),
    btnCollapseLevel: $('btnCollapseLevel'),
    nodeSearchInput: $('nodeSearchInput'),
    btnClearNodeSearch: $('btnClearNodeSearch'),
    statusFilter: $('statusFilter'),

    canvasContainer: $('canvasContainer'),
    canvasWorld: $('canvasWorld'),
    edgesSvg: $('edgesSvg'),
    nodesLayer: $('nodesLayer'),
    recallBanner: $('recallBanner'),
    btnRevealAll: $('btnRevealAll'),
    btnZoomOut: $('btnZoomOut'),
    btnZoomIn: $('btnZoomIn'),
    btnFitView: $('btnFitView'),
    zoomLabel: $('zoomLabel'),

    outlineContainer: $('outlineContainer'),
    outlineContent: $('outlineContent'),

    inspectorDepthBadge: $('inspectorDepthBadge'),
    inspectorEmpty: $('inspectorEmpty'),
    inspectorForm: $('inspectorForm'),
    nodeTitleInput: $('nodeTitleInput'),
    masteryPicker: $('masteryPicker'),
    colorPicker: $('colorPicker'),
    nodeTagInput: $('nodeTagInput'),
    nodeNotesInput: $('nodeNotesInput'),
    nodeLinkInput: $('nodeLinkInput'),
    nodeLinkOpen: $('nodeLinkOpen'),
    btnMoveUp: $('btnMoveUp'),
    btnMoveDown: $('btnMoveDown'),
    btnDuplicateSubtree: $('btnDuplicateSubtree'),

    flashcardModal: $('flashcardModal'),
    fcSubtitle: $('fcSubtitle'),
    fcFilter: $('fcFilter'),
    fcShuffle: $('fcShuffle'),
    fcCounter: $('fcCounter'),
    fcEmpty: $('fcEmpty'),
    fcStage: $('fcStage'),
    fcCard: $('fcCard'),
    fcPath: $('fcPath'),
    fcFrontTitle: $('fcFrontTitle'),
    fcBackPath: $('fcBackPath'),
    fcBackTitle: $('fcBackTitle'),
    fcBackNotes: $('fcBackNotes'),
    fcChildrenHint: $('fcChildrenHint'),
    fcLink: $('fcLink'),
    fcActions: $('fcActions'),
    btnFcPrev: $('btnFcPrev'),
    btnFcNext: $('btnFcNext'),
    btnFcNone: $('btnFcNone'),
    btnFcLearning: $('btnFcLearning'),
    btnFcMastered: $('btnFcMastered'),

    exportModal: $('exportModal'),
    btnExportPNG: $('btnExportPNG'),
    btnExportSVG: $('btnExportSVG'),
    btnExportMD: $('btnExportMD'),
    btnExportJSON: $('btnExportJSON'),
    importJsonInput: $('importJsonInput'),

    textImportModal: $('textImportModal'),
    textImportArea: $('textImportArea'),
    btnConfirmTextImport: $('btnConfirmTextImport'),

    shortcutsModal: $('shortcutsModal'),
    toast: $('toast')
  };

  // Persistence
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.trees) || parsed.trees.length === 0) {
        return createDefaultState();
      }
      if (!parsed.trees.some((t) => t.id === parsed.activeTreeId)) {
        parsed.activeTreeId = parsed.trees[0].id;
      }
      return parsed;
    } catch {
      return createDefaultState();
    }
  }

  let linkedFileHandle = null;
  let fileWriteTimer = null;

  async function writeToLinkedFile() {
    if (!linkedFileHandle) return;
    try {
      const writable = await linkedFileHandle.createWritable();
      await writable.write(JSON.stringify(state, null, 2));
      await writable.close();
      const statusEl = $('linkedFileStatus');
      if (statusEl) statusEl.textContent = `Đang tự lưu: ${linkedFileHandle.name}`;
    } catch {
      const statusEl = $('linkedFileStatus');
      if (statusEl) statusEl.textContent = 'Lỗi ghi file (hãy chọn lại)';
    }
  }

  function scheduleFileWrite() {
    if (!linkedFileHandle) return;
    clearTimeout(fileWriteTimer);
    fileWriteTimer = setTimeout(writeToLinkedFile, 400);
  }

  async function linkJsonFile() {
    if (!window.showSaveFilePicker) {
      showToast('Trình duyệt này chưa hỗ trợ tự ghi file. Hãy dùng nút Sao lưu JSON.');
      return;
    }
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: 'so-do-cay-data.json',
        types: [{ description: 'JSON file', accept: { 'application/json': ['.json'] } }]
      });
      linkedFileHandle = handle;
      await writeToLinkedFile();
      showToast(`Đã liên kết tự lưu: ${handle.name}`);
    } catch {
      // user cancelled
    }
  }

  function saveState() {
    let localOk = true;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      localOk = false;
    }

    if (linkedFileHandle) {
      scheduleFileWrite();
      return;
    }

    if (els.btnSaveStatus) {
      els.btnSaveStatus.textContent = localOk ? 'Đã lưu' : 'Lỗi lưu!';
      els.btnSaveStatus.style.color = localOk ? '' : 'var(--danger)';
    }
    if (!localOk) {
      showToast('Trình duyệt không lưu được cục bộ. Hãy mở Cài đặt → Tải xuống → Chọn file tự lưu.', 3500);
    }
  }

  function showToast(msg, duration = 2200) {
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.add('hidden'), duration);
  }

  // History (Undo/Redo)
  function pushUndo() {
    undoStack.push(JSON.stringify({ trees: state.trees, activeTreeId: state.activeTreeId, selectedNodeId }));
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack = [];
    updateUndoRedoButtons();
  }

  function scheduleInputUndo() {
    if (!inputHistoryTimer) {
      pushUndo();
    }
    clearTimeout(inputHistoryTimer);
    inputHistoryTimer = setTimeout(() => {
      inputHistoryTimer = null;
    }, 600);
  }

  function performUndo() {
    if (undoStack.length === 0) return;
    redoStack.push(JSON.stringify({ trees: state.trees, activeTreeId: state.activeTreeId, selectedNodeId }));
    const snap = JSON.parse(undoStack.pop());
    state.trees = snap.trees;
    state.activeTreeId = snap.activeTreeId;
    selectedNodeId = snap.selectedNodeId;
    const tree = getActiveTree();
    if (tree && !findNode(tree.root, selectedNodeId)) {
      selectedNodeId = tree.root.id;
    }
    saveState();
    renderAll();
    updateUndoRedoButtons();
    showToast('Đã hoàn tác');
  }

  function performRedo() {
    if (redoStack.length === 0) return;
    undoStack.push(JSON.stringify({ trees: state.trees, activeTreeId: state.activeTreeId, selectedNodeId }));
    const snap = JSON.parse(redoStack.pop());
    state.trees = snap.trees;
    state.activeTreeId = snap.activeTreeId;
    selectedNodeId = snap.selectedNodeId;
    const tree = getActiveTree();
    if (tree && !findNode(tree.root, selectedNodeId)) {
      selectedNodeId = tree.root.id;
    }
    saveState();
    renderAll();
    updateUndoRedoButtons();
    showToast('Đã làm lại');
  }

  function updateUndoRedoButtons() {
    els.btnUndo.disabled = undoStack.length === 0;
    els.btnRedo.disabled = redoStack.length === 0;
  }

  // Tree Helpers
  function getActiveTree() {
    return state.trees.find((t) => t.id === state.activeTreeId) || state.trees[0];
  }

  function findNode(node, id) {
    if (!node) return null;
    if (node.id === id) return node;
    for (const ch of node.children) {
      const found = findNode(ch, id);
      if (found) return found;
    }
    return null;
  }

  function findParentAndIndex(node, targetId) {
    if (!node) return null;
    for (let i = 0; i < node.children.length; i++) {
      if (node.children[i].id === targetId) {
        return { parent: node, index: i };
      }
      const found = findParentAndIndex(node.children[i], targetId);
      if (found) return found;
    }
    return null;
  }

  function getPathToNode(root, targetId, trail = []) {
    if (!root) return null;
    const nextTrail = [...trail, root];
    if (root.id === targetId) return nextTrail;
    for (const ch of root.children) {
      const res = getPathToNode(ch, targetId, nextTrail);
      if (res) return res;
    }
    return null;
  }

  function isDescendant(possibleAncestor, targetId) {
    if (possibleAncestor.id === targetId) return true;
    return possibleAncestor.children.some((ch) => isDescendant(ch, targetId));
  }

  function countDescendants(node) {
    let total = 0;
    for (const ch of node.children) {
      total += 1 + countDescendants(ch);
    }
    return total;
  }

  function collectNodes(node, out = []) {
    if (!node) return out;
    out.push(node);
    for (const ch of node.children) collectNodes(ch, out);
    return out;
  }

  function cloneSubtreeWithNewIds(node) {
    return makeNode(node.title, {
      notes: node.notes,
      link: node.link,
      tag: node.tag,
      color: node.color,
      status: node.status,
      collapsed: node.collapsed,
      children: node.children.map(cloneSubtreeWithNewIds)
    });
  }

  function getTreeStats(root) {
    const all = collectNodes(root);
    const total = all.length;
    const mastered = all.filter((n) => n.status === 'mastered').length;
    const learning = all.filter((n) => n.status === 'learning').length;
    const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;
    return { total, mastered, learning, pct };
  }

  function expandAncestors(root, targetId) {
    const path = getPathToNode(root, targetId);
    if (!path) return;
    for (let i = 0; i < path.length - 1; i++) {
      path[i].collapsed = false;
    }
  }

  function touchTree(tree) {
    if (tree) tree.updatedAt = Date.now();
  }

  // Theme
  function applyTheme() {
    const isDark = state.theme === 'dark';
    document.body.classList.toggle('dark', isDark);
    els.themeIconSun.classList.toggle('hidden', isDark);
    els.themeIconMoon.classList.toggle('hidden', !isDark);
  }

  // Render: Color Swatches
  function initColorPicker() {
    if (!els.colorPicker) return;
    els.colorPicker.innerHTML = '';
    COLORS.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.title = c.label;
      btn.dataset.color = c.id;
      btn.style.background = c.hex;
      btn.addEventListener('click', () => {
        const tree = getActiveTree();
        const node = findNode(tree.root, selectedNodeId);
        if (!node) return;
        pushUndo();
        node.color = c.id;
        touchTree(tree);
        saveState();
        renderInspector();
        renderMainView();
      });
      els.colorPicker.appendChild(btn);
    });
  }

  // Render: All
  function renderAll() {
    applyTheme();
    const tree = getActiveTree();
    if (!tree) return;
    if (!selectedNodeId || !findNode(tree.root, selectedNodeId)) {
      selectedNodeId = tree.root.id;
    }

    if (els.treeTitleInput) els.treeTitleInput.value = tree.name;
    els.layoutLabel.textContent = tree.layout === 'vertical' ? 'Dọc' : 'Ngang';
    els.btnRecallToggle.classList.toggle('active', recallMode);
    els.canvasContainer.classList.toggle('recall-mode', recallMode);
    if (els.recallBanner) els.recallBanner.classList.toggle('hidden', !recallMode || viewMode !== 'map');
    els.btnViewMap.classList.toggle('active', viewMode === 'map');
    els.btnViewOutline.classList.toggle('active', viewMode === 'outline');
    els.canvasContainer.classList.toggle('hidden', viewMode !== 'map');
    els.outlineContainer.classList.toggle('hidden', viewMode !== 'outline');

    renderSidebar();
    renderInspector();
    renderMainView();
    updateUndoRedoButtons();
  }

  // Apple Context Menu for Tree Cards
  let activeCtxMenu = null;
  function closeTreeCtxMenu() {
    if (activeCtxMenu) {
      activeCtxMenu.remove();
      activeCtxMenu = null;
    }
  }
  window.addEventListener('click', closeTreeCtxMenu);
  window.addEventListener('contextmenu', (e) => {
    if (!e.target.closest('.tree-item')) closeTreeCtxMenu();
  });

  function openTreeCtxMenu(e, tree) {
    e.preventDefault();
    e.stopPropagation();
    closeTreeCtxMenu();

    const menu = document.createElement('div');
    menu.className = 'apple-ctx-menu';

    const makeItem = (label, onClick) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'apple-ctx-item';
      btn.textContent = label;
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        closeTreeCtxMenu();
        onClick();
      });
      return btn;
    };

    menu.appendChild(makeItem('Đổi tên', () => {
      const next = prompt('Đổi tên cây:', tree.name);
      if (next !== null && next.trim()) {
        pushUndo();
        tree.name = next.trim();
        touchTree(tree);
        saveState();
        renderSidebar();
      }
    }));

    menu.appendChild(makeItem('Nhân bản', () => duplicateTree(tree.id)));

    const sep = document.createElement('div');
    sep.className = 'apple-ctx-sep';
    menu.appendChild(sep);

    menu.appendChild(makeItem('Xóa cây', () => deleteTree(tree.id)));

    document.body.appendChild(menu);
    const mw = menu.offsetWidth || 175;
    const mh = menu.offsetHeight || 130;
    const x = Math.min(window.innerWidth - mw - 10, Math.max(10, e.clientX));
    const y = Math.min(window.innerHeight - mh - 10, Math.max(10, e.clientY));
    menu.style.left = `${x}px`;
    menu.style.top = `${y}px`;
    activeCtxMenu = menu;
  }

  function renderSidebar() {
    const activeTree = getActiveTree();
    els.treeList.innerHTML = '';

    if (IS_READ_ONLY) {
      const addBtn = $('btnNewTree');
      if (addBtn) addBtn.classList.add('hidden');
    }

    state.trees.forEach((tree, idx) => {
      const item = document.createElement('div');
      item.className = 'tree-item' + (tree.id === activeTree.id ? ' active' : '');
      item.style.transitionDelay = `${idx * 28}ms`;

      const name = document.createElement('span');
      name.className = 'tree-item-name';
      name.textContent = tree.name;

      item.appendChild(name);
      if (!IS_READ_ONLY) {
        item.addEventListener('contextmenu', (e) => openTreeCtxMenu(e, tree));
      }
      item.addEventListener('click', () => {
        if (state.activeTreeId === tree.id) return;
        state.activeTreeId = tree.id;
        selectedNodeId = tree.root.id;
        revealedIds.clear();
        saveState();
        renderAll();
        requestAnimationFrame(fitView);
      });

      els.treeList.appendChild(item);
    });
  }

  function renderInspector() {
    if (!els.inspector || !els.inspectorForm) return;
    const tree = getActiveTree();
    const node = findNode(tree.root, selectedNodeId);
    if (!node) {
      els.inspectorEmpty.classList.remove('hidden');
      els.inspectorForm.classList.add('hidden');
      els.inspectorDepthBadge.textContent = '—';
      return;
    }

    els.inspectorEmpty.classList.add('hidden');
    els.inspectorForm.classList.remove('hidden');

    const path = getPathToNode(tree.root, node.id) || [];
    const depth = Math.max(0, path.length - 1);
    const isRoot = depth === 0;
    els.inspectorDepthBadge.textContent = isRoot ? 'Nút gốc' : `Cấp ${depth}`;

    const hideContent = recallMode && !isRoot && !revealedIds.has(node.id);
    els.nodeTitleInput.disabled = hideContent;
    els.nodeNotesInput.disabled = hideContent;
    if (document.activeElement !== els.nodeTitleInput) {
      els.nodeTitleInput.value = hideContent ? '' : node.title;
      els.nodeTitleInput.placeholder = hideContent ? '(Đang che — nhấn ô để mở)' : 'Tên nhánh...';
    }
    if (document.activeElement !== els.nodeTagInput) {
      els.nodeTagInput.value = node.tag || '';
    }
    if (document.activeElement !== els.nodeNotesInput) {
      els.nodeNotesInput.value = hideContent ? '' : (node.notes || '');
      els.nodeNotesInput.placeholder = hideContent
        ? '(Ghi chú đang tạm ẩn khi bật Che chữ)'
        : 'Viết định nghĩa, công thức, ví dụ hoặc mẹo nhớ...';
    }
    if (document.activeElement !== els.nodeLinkInput) {
      els.nodeLinkInput.value = node.link || '';
    }

    const safeHref = sanitizeUrl(node.link);
    els.nodeLinkOpen.classList.toggle('hidden', !safeHref);
    if (safeHref) els.nodeLinkOpen.href = safeHref;

    els.masteryPicker.querySelectorAll('.mastery-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.status === (node.status || 'none'));
    });

    els.colorPicker.querySelectorAll('.swatch').forEach((sw) => {
      sw.classList.toggle('active', sw.dataset.color === (node.color || 'default'));
    });

    els.btnMoveUp.disabled = isRoot;
    els.btnMoveDown.disabled = isRoot;
    els.btnDuplicateSubtree.disabled = isRoot;
    els.btnDeleteNode.disabled = isRoot;
  }

  function renderMainView() {
    if (viewMode === 'map') {
      renderCanvas();
    } else {
      renderOutline();
    }
  }

  function nodeMatchesFilter(node) {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      node.title.toLowerCase().includes(q) ||
      (node.notes && node.notes.toLowerCase().includes(q)) ||
      (node.tag && node.tag.toLowerCase().includes(q));
    const matchesStatus = statusFilter === 'all' || (node.status || 'none') === statusFilter;
    return { matchesSearch, matchesStatus, hasQuery: !!q, hasStatus: statusFilter !== 'all' };
  }

  // Canvas Rendering with real DOM measurement + tidy recursive layout
  function renderCanvas() {
    const tree = getActiveTree();
    const isVertical = tree.layout === 'vertical';
    const root = tree.root;

    els.nodesLayer.innerHTML = '';
    els.edgesSvg.innerHTML = '';

    const visibleNodes = [];
    const nodeEls = new Map();
    const nodeInfo = new Map();

    // 1. Create DOM elements for all visible nodes
    function visitCreate(node, parent, depth) {
      const info = { node, parent, depth, children: [], width: 140, height: 42, x: 0, y: 0 };
      visibleNodes.push(info);
      nodeInfo.set(node.id, info);

      const el = createNodeElement(node, depth === 0, isVertical);
      el.style.left = '0px';
      el.style.top = '0px';
      els.nodesLayer.appendChild(el);
      nodeEls.set(node.id, el);

      if (!node.collapsed) {
        node.children.forEach((ch) => {
          const chInfo = visitCreate(ch, info, depth + 1);
          info.children.push(chInfo);
        });
      }
      return info;
    }

    const rootInfo = visitCreate(root, null, 0);

    // 2. Measure natural unscaled sizes (DOM offsetWidth/Height ignores ancestor scale!)
    for (const info of visibleNodes) {
      const el = nodeEls.get(info.node.id);
      info.width = Math.max(112, el.offsetWidth);
      info.height = Math.max(38, el.offsetHeight);
    }

    // 3. Recursive subtree layout — guaranteed zero overlap
    const GAP_SIBLING = isVertical ? 28 : 20;
    const GAP_LEVEL = isVertical ? 68 : 74;

    if (!isVertical) {
      // Horizontal (Left -> Right)
      function computeSubtreeHeight(info) {
        if (info.children.length === 0) {
          info.subSize = info.height;
          return info.subSize;
        }
        let sum = 0;
        info.children.forEach((ch, idx) => {
          if (idx > 0) sum += GAP_SIBLING;
          sum += computeSubtreeHeight(ch);
        });
        info.subSize = Math.max(info.height, sum);
        return info.subSize;
      }

      function assignHorizontal(info, x, yStart) {
        info.x = x;
        if (info.children.length === 0) {
          info.y = yStart + (info.subSize - info.height) / 2;
          return;
        }
        const totalChildrenH = info.children.reduce(
          (acc, ch, idx) => acc + ch.subSize + (idx > 0 ? GAP_SIBLING : 0),
          0
        );
        let curY = yStart + (info.subSize - totalChildrenH) / 2;
        const childX = x + info.width + GAP_LEVEL;
        info.children.forEach((ch) => {
          assignHorizontal(ch, childX, curY);
          curY += ch.subSize + GAP_SIBLING;
        });
        // Center parent vertically relative to first and last child centers
        const firstCenter = info.children[0].y + info.children[0].height / 2;
        const lastCh = info.children[info.children.length - 1];
        const lastCenter = lastCh.y + lastCh.height / 2;
        info.y = (firstCenter + lastCenter) / 2 - info.height / 2;
      }

      computeSubtreeHeight(rootInfo);
      assignHorizontal(rootInfo, 0, 0);
    } else {
      // Vertical (Top -> Down)
      function computeSubtreeWidth(info) {
        if (info.children.length === 0) {
          info.subSize = info.width;
          return info.subSize;
        }
        let sum = 0;
        info.children.forEach((ch, idx) => {
          if (idx > 0) sum += GAP_SIBLING;
          sum += computeSubtreeWidth(ch);
        });
        info.subSize = Math.max(info.width, sum);
        return info.subSize;
      }

      function assignVertical(info, xStart, y) {
        info.y = y;
        if (info.children.length === 0) {
          info.x = xStart + (info.subSize - info.width) / 2;
          return;
        }
        const totalChildrenW = info.children.reduce(
          (acc, ch, idx) => acc + ch.subSize + (idx > 0 ? GAP_SIBLING : 0),
          0
        );
        let curX = xStart + (info.subSize - totalChildrenW) / 2;
        const childY = y + info.height + GAP_LEVEL;
        info.children.forEach((ch) => {
          assignVertical(ch, curX, childY);
          curX += ch.subSize + GAP_SIBLING;
        });
        const firstCenter = info.children[0].x + info.children[0].width / 2;
        const lastCh = info.children[info.children.length - 1];
        const lastCenter = lastCh.x + lastCh.width / 2;
        info.x = (firstCenter + lastCenter) / 2 - info.width / 2;
      }

      computeSubtreeWidth(rootInfo);
      assignVertical(rootInfo, 0, 0);
    }

    // Normalize coordinates so minX/minY = 0
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const info of visibleNodes) {
      minX = Math.min(minX, info.x);
      minY = Math.min(minY, info.y);
      maxX = Math.max(maxX, info.x + info.width);
      maxY = Math.max(maxY, info.y + info.height);
    }
    const offsetX = minX < 0 ? -minX : 0;
    const offsetY = minY < 0 ? -minY : 0;

    // 4. Apply positions and build edges
    const edges = [];
    const selectedPathIds = new Set(
      (getPathToNode(root, selectedNodeId) || []).map((n) => n.id)
    );

    const svgNS = 'http://www.w3.org/2000/svg';
    const layoutWidth = Math.max(100, maxX + offsetX);
    const layoutHeight = Math.max(100, maxY + offsetY);
    els.edgesSvg.setAttribute('width', String(layoutWidth));
    els.edgesSvg.setAttribute('height', String(layoutHeight));

    for (const info of visibleNodes) {
      info.x += offsetX;
      info.y += offsetY;
      const el = nodeEls.get(info.node.id);
      el.style.left = `${info.x}px`;
      el.style.top = `${info.y}px`;
    }

    let x1, y1, x2, y2;
    for (const info of visibleNodes) {
      for (const ch of info.children) {
        let d;
        if (!isVertical) {
          x1 = info.x + info.width;
          y1 = info.y + info.height / 2;
          x2 = ch.x;
          y2 = ch.y + ch.height / 2;
          const cx = (x1 + x2) / 2;
          d = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
        } else {
          x1 = info.x + info.width / 2;
          y1 = info.y + info.height;
          x2 = ch.x + ch.width / 2;
          y2 = ch.y;
          const cy = (y1 + y2) / 2;
          d = `M ${x1} ${y1} C ${x1} ${cy}, ${x2} ${cy}, ${x2} ${y2}`;
        }

        const pathEl = document.createElementNS(svgNS, 'path');
        pathEl.setAttribute('d', d);
        const isHighlighted = selectedPathIds.has(info.node.id) && selectedPathIds.has(ch.node.id);
        pathEl.setAttribute('class', 'edge-path' + (isHighlighted ? ' highlight' : ''));
        els.edgesSvg.appendChild(pathEl);

        // Minimal black connector dots at branch attachment points
        const dotColor = state.theme === 'dark' ? '#e7ecf4' : '#18181b';
        const dotStart = document.createElementNS(svgNS, 'circle');
        dotStart.setAttribute('cx', String(x1));
        dotStart.setAttribute('cy', String(y1));
        dotStart.setAttribute('r', '3.5');
        dotStart.setAttribute('fill', dotColor);
        els.edgesSvg.appendChild(dotStart);

        const dotEnd = document.createElementNS(svgNS, 'circle');
        dotEnd.setAttribute('cx', String(x2));
        dotEnd.setAttribute('cy', String(y2));
        dotEnd.setAttribute('r', '3.5');
        dotEnd.setAttribute('fill', dotColor);
        els.edgesSvg.appendChild(dotEnd);

        edges.push({ d, from: info.node.id, to: ch.node.id });
      }
    }

    lastLayout = {
      nodes: visibleNodes.map((v) => ({
        id: v.node.id,
        title: v.node.title,
        tag: v.node.tag,
        color: v.node.color,
        status: v.node.status,
        isRoot: v.depth === 0,
        x: v.x,
        y: v.y,
        width: v.width,
        height: v.height
      })),
      edges,
      width: layoutWidth,
      height: layoutHeight
    };

    applyCamera();
  }

  function createNodeElement(node, isRoot, isVertical) {
    const el = document.createElement('div');
    const classes = ['tree-node'];
    if (isRoot) classes.push('root-node');
    if (node.id === selectedNodeId) classes.push('selected');
    if (node.children.length === 0) classes.push('has-no-children');
    if (recallMode && revealedIds.has(node.id)) classes.push('revealed');

    const { matchesSearch, matchesStatus, hasQuery, hasStatus } = nodeMatchesFilter(node);
    if (hasQuery && matchesSearch) classes.push('search-match');
    if ((hasQuery && !matchesSearch) || (hasStatus && !matchesStatus)) {
      classes.push('dimmed');
    }

    el.className = classes.join(' ');
    el.dataset.nodeId = node.id;
    if (node.color && node.color !== 'default') {
      el.dataset.accent = node.color;
    }

  // Floating Apple Rich-Text Toolbar (shows on text selection while editing a node)
  let richToolbarEl = null;
  let richToolbarNode = null;
  let richToolbarTitleEl = null;

  function hideRichToolbar() {
    if (richToolbarEl) {
      richToolbarEl.remove();
      richToolbarEl = null;
      richToolbarNode = null;
      richToolbarTitleEl = null;
    }
  }

  function showRichToolbar(node, titleEl) {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.toString().trim()) {
      hideRichToolbar();
      return;
    }
    const range = sel.getRangeAt(0);
    if (!titleEl.contains(range.commonAncestorContainer)) {
      hideRichToolbar();
      return;
    }

    if (!richToolbarEl) {
      const bar = document.createElement('div');
      bar.className = 'rich-toolbar';
      bar.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
      });

      const addBtn = (label, title, onClick, style = '') => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'rt-btn';
        b.title = title;
        b.textContent = label;
        if (style) b.style.cssText = style;
        b.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          onClick();
        });
        bar.appendChild(b);
      };

      const addSep = () => {
        const s = document.createElement('div');
        s.className = 'rt-sep';
        bar.appendChild(s);
      };

      addBtn('A−', 'Giảm cỡ chữ', () => {
        if (!richToolbarNode || !richToolbarTitleEl) return;
        const cur = richToolbarNode.fontSize || 13.5;
        richToolbarNode.fontSize = Math.max(10, cur - 1.5);
        richToolbarTitleEl.style.fontSize = `${richToolbarNode.fontSize}px`;
      });
      addBtn('A+', 'Tăng cỡ chữ', () => {
        if (!richToolbarNode || !richToolbarTitleEl) return;
        const cur = richToolbarNode.fontSize || 13.5;
        richToolbarNode.fontSize = Math.min(34, cur + 1.5);
        richToolbarTitleEl.style.fontSize = `${richToolbarNode.fontSize}px`;
      });

      addSep();
      addBtn('B', 'In đậm', () => document.execCommand('bold'), 'font-weight:800');
      addBtn('I', 'In nghiêng', () => document.execCommand('italic'), 'font-style:italic;font-family:Georgia,serif');
      addBtn('U', 'Gạch chân', () => document.execCommand('underline'), 'text-decoration:underline');

      addSep();
      [
        { color: '#1c1c1e', label: 'Đen' },
        { color: '#dc2626', label: 'Đỏ' },
        { color: '#2563eb', label: 'Xanh dương' },
        { color: '#16a34a', label: 'Xanh lá' },
        { color: '#d97706', label: 'Cam' }
      ].forEach((c) => {
        const d = document.createElement('button');
        d.type = 'button';
        d.className = 'rt-dot';
        d.title = `Màu chữ: ${c.label}`;
        d.style.background = c.color;
        d.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          document.execCommand('foreColor', false, c.color);
        });
        bar.appendChild(d);
      });

      const hl = document.createElement('button');
      hl.type = 'button';
      hl.className = 'rt-dot';
      hl.title = 'Tô nền vàng';
      hl.style.background = '#fef08a';
      hl.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        document.execCommand('hiliteColor', false, '#fef08a');
      });
      bar.appendChild(hl);

      document.body.appendChild(bar);
      richToolbarEl = bar;
    }

    richToolbarNode = node;
    richToolbarTitleEl = titleEl;
    const rect = range.getBoundingClientRect();
    const x = Math.min(window.innerWidth - 150, Math.max(150, rect.left + rect.width / 2));
    const y = Math.max(54, rect.top - 10);
    richToolbarEl.style.left = `${x}px`;
    richToolbarEl.style.top = `${y}px`;
  }

  let isPointerDownForSelection = false;

  function checkAndShowRichToolbar() {
    if (!editingNodeId) {
      hideRichToolbar();
      return;
    }
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.toString().trim()) {
      hideRichToolbar();
      return;
    }
    const activeTitle = document.querySelector('.tree-node .node-title[contenteditable="true"]');
    if (!activeTitle) {
      hideRichToolbar();
      return;
    }
    const range = sel.getRangeAt(0);
    if (!activeTitle.contains(range.commonAncestorContainer)) {
      hideRichToolbar();
      return;
    }
    const node = findNode(getActiveTree().root, editingNodeId);
    if (node) showRichToolbar(node, activeTitle);
  }

  document.addEventListener('pointerdown', (e) => {
    if (richToolbarEl && richToolbarEl.contains(e.target)) return;
    isPointerDownForSelection = true;
    hideRichToolbar();
  });

  document.addEventListener('pointerup', () => {
    isPointerDownForSelection = false;
    setTimeout(checkAndShowRichToolbar, 0);
  });

  document.addEventListener('selectionchange', () => {
    if (isPointerDownForSelection) return;
    checkAndShowRichToolbar();
  });

    // Inline seamless editing directly inside card (Enter = newline)
    if (editingNodeId === node.id) {
      const titleEl = document.createElement('div');
      titleEl.className = 'node-title';
      titleEl.contentEditable = 'true';
      titleEl.setAttribute('spellcheck', 'false');
      if (node.fontSize) titleEl.style.fontSize = `${node.fontSize}px`;
      if (node.html) titleEl.innerHTML = node.html;
      else titleEl.textContent = node.title;
      el.appendChild(titleEl);

      const finish = (save) => {
        if (editingNodeId !== node.id) return;
        editingNodeId = null;
        hideRichToolbar();
        if (save) {
          const textVal = titleEl.innerText.replace(/\r/g, '').trim();
          const htmlVal = titleEl.innerHTML;
          if (textVal) {
            if (textVal !== node.title || htmlVal !== (node.html || '')) {
              pushUndo();
              node.title = textVal;
              node.html = htmlVal;
              touchTree(getActiveTree());
              saveState();
            }
          }
        }
        renderAll();
      };

      titleEl.addEventListener('paste', (e) => {
        e.preventDefault();
        const raw = (e.clipboardData || window.clipboardData).getData('text/plain') || '';
        const cleaned = raw
          .replace(/\r\n/g, '\n')
          .replace(/\r/g, '\n')
          .replace(/\n{2,}/g, '\u0000')
          .replace(/\n/g, ' ')
          .replace(/[ \t]{2,}/g, ' ')
          .replace(/\u0000/g, '\n\n')
          .trim();
        document.execCommand('insertText', false, cleaned);
      });
      titleEl.addEventListener('mouseup', () => setTimeout(() => showRichToolbar(node, titleEl), 0));
      titleEl.addEventListener('keyup', () => showRichToolbar(node, titleEl));
      titleEl.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Escape') {
          e.preventDefault();
          finish(false);
        }
      });
      titleEl.addEventListener('blur', () => {
        setTimeout(() => {
          if (document.activeElement !== titleEl) finish(true);
        }, 120);
      });
      titleEl.addEventListener('pointerdown', (e) => e.stopPropagation());
      requestAnimationFrame(() => {
        titleEl.focus();
        const range = document.createRange();
        range.selectNodeContents(titleEl);
        range.collapse(false);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      });
      return el;
    }

    // Normal display
    const topRow = document.createElement('div');
    topRow.className = 'node-top-row';

    const dot = document.createElement('span');
    dot.className = 'status-dot' + (node.status && node.status !== 'none' ? ` ${node.status}` : '');
    dot.title =
      node.status === 'mastered' ? 'Đã nhớ' :
      node.status === 'learning' ? 'Đang học' : 'Chưa học';

    const title = document.createElement('span');
    title.className = 'node-title';
    if (node.fontSize) title.style.fontSize = `${node.fontSize}px`;
    if (node.html) title.innerHTML = node.html;
    else title.textContent = node.title;

    topRow.append(dot, title);
    el.appendChild(topRow);

    const hasNotes = !!(node.notes && node.notes.trim());
    const hasLink = !!sanitizeUrl(node.link);
    if (node.tag || hasNotes || hasLink) {
      const meta = document.createElement('div');
      meta.className = 'node-meta-row';
      if (node.tag) {
        const tagEl = document.createElement('span');
        tagEl.className = 'node-tag';
        tagEl.textContent = node.tag;
        meta.appendChild(tagEl);
      }
      if (hasNotes) {
        const noteIcon = document.createElement('span');
        noteIcon.className = 'node-indicator';
        noteIcon.title = 'Có ghi chú';
        noteIcon.textContent = '✎';
        meta.appendChild(noteIcon);
      }
      if (hasLink) {
        const linkIcon = document.createElement('span');
        linkIcon.className = 'node-indicator';
        linkIcon.title = 'Có liên kết';
        linkIcon.textContent = '↗';
        meta.appendChild(linkIcon);
      }
      el.appendChild(meta);
    }

    if (node.customWidth) {
      el.style.width = `${node.customWidth}px`;
      el.style.maxWidth = 'none';
    }
    if (node.customHeight) {
      el.style.minHeight = `${node.customHeight}px`;
    }

    // Subtle Apple-style corner resize handle (hidden in read-only mode)
    if (!IS_READ_ONLY && editingNodeId !== node.id) {
      const resizeHandle = document.createElement('div');
      resizeHandle.className = 'node-resize-handle';
      resizeHandle.title = 'Kéo để đổi kích cỡ thẻ (nháy đúp để tự động)';
      resizeHandle.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        const startX = e.clientX;
        const startY = e.clientY;
        const startW = el.offsetWidth;
        const startH = el.offsetHeight;
        let moved = false;

        const onMove = (ev) => {
          const dw = (ev.clientX - startX) / cam.scale;
          const dh = (ev.clientY - startY) / cam.scale;
          if (!moved && Math.hypot(dw, dh) > 2) {
            moved = true;
            pushUndo();
          }
          if (!moved) return;
          node.customWidth = Math.max(100, Math.round(startW + dw));
          node.customHeight = Math.max(40, Math.round(startH + dh));
          el.style.width = `${node.customWidth}px`;
          el.style.maxWidth = 'none';
          el.style.minHeight = `${node.customHeight}px`;
        };

        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          if (moved) {
            suppressClickNodeId = node.id;
            touchTree(getActiveTree());
            saveState();
            renderCanvas();
          }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
      resizeHandle.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        pushUndo();
        delete node.customWidth;
        delete node.customHeight;
        touchTree(getActiveTree());
        saveState();
        renderCanvas();
      });
      el.appendChild(resizeHandle);
    }

    // Interaction: click, double-click, drag to reparent
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (suppressClickNodeId === node.id) {
        suppressClickNodeId = null;
        return;
      }
      if (recallMode && !isRoot) {
        if (revealedIds.has(node.id)) {
          revealedIds.delete(node.id);
        } else {
          revealedIds.add(node.id);
        }
      }
      selectedNodeId = node.id;
      renderInspector();
      renderCanvas();
    });

    el.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      if (IS_READ_ONLY) return;
      selectedNodeId = node.id;
      if (recallMode) revealedIds.add(node.id);
      editingNodeId = node.id;
      renderCanvas();
    });

    if (!isRoot && !IS_READ_ONLY) {
      el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || editingNodeId === node.id) return;
        e.stopPropagation();
        dragNodeState = {
          nodeId: node.id,
          startX: e.clientX,
          startY: e.clientY,
          active: false,
          el,
          targetId: null
        };
      });
    }

    return el;
  }

  // Outline View Rendering
  function renderOutline() {
    const tree = getActiveTree();
    els.outlineContent.innerHTML = '';

    function buildBranch(node, depth) {
      const wrap = document.createElement('div');
      const { matchesSearch, matchesStatus, hasQuery, hasStatus } = nodeMatchesFilter(node);

      const row = document.createElement('div');
      row.className = 'outline-row' + (depth === 0 ? ' is-root' : '') + (node.id === selectedNodeId ? ' selected' : '');
      if ((hasQuery && !matchesSearch) || (hasStatus && !matchesStatus)) {
        row.style.opacity = '0.35';
      }

      const main = document.createElement('div');
      main.className = 'outline-main';

      const toggle = document.createElement('button');
      toggle.className = 'outline-toggle';
      toggle.textContent = node.children.length > 0 ? (node.collapsed ? '▸' : '▾') : '•';
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        if (node.children.length === 0) return;
        node.collapsed = !node.collapsed;
        saveState();
        renderOutline();
      });

      const dot = document.createElement('span');
      dot.className = 'status-dot' + (node.status && node.status !== 'none' ? ` ${node.status}` : '');
      dot.style.marginTop = '0';

      const title = document.createElement('span');
      title.className = 'outline-title';
      title.textContent = recallMode && depth > 0 && !revealedIds.has(node.id)
        ? '•••••••••• (nhấn để xem)'
        : node.title;

      const addBtn = document.createElement('button');
      addBtn.className = 'outline-add-btn';
      addBtn.textContent = '+ Con';
      addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedNodeId = node.id;
        addChildNode();
      });

      main.append(toggle, dot, title);
      if (node.tag) {
        const tag = document.createElement('span');
        tag.className = 'node-tag';
        tag.textContent = node.tag;
        main.appendChild(tag);
      }
      main.appendChild(addBtn);
      row.appendChild(main);

      if (node.notes && node.notes.trim() && !(recallMode && depth > 0 && !revealedIds.has(node.id))) {
        const notes = document.createElement('div');
        notes.className = 'outline-notes';
        notes.textContent = node.notes;
        row.appendChild(notes);
      }

      row.addEventListener('click', () => {
        if (recallMode && depth > 0) {
          if (revealedIds.has(node.id)) revealedIds.delete(node.id);
          else revealedIds.add(node.id);
        }
        selectedNodeId = node.id;
        renderInspector();
        renderOutline();
      });

      wrap.appendChild(row);

      if (!node.collapsed && node.children.length > 0) {
        const childrenBox = document.createElement('div');
        childrenBox.className = 'outline-children';
        node.children.forEach((ch) => childrenBox.appendChild(buildBranch(ch, depth + 1)));
        wrap.appendChild(childrenBox);
      }
      return wrap;
    }

    els.outlineContent.appendChild(buildBranch(tree.root, 0));
  }

  // Camera Pan & Zoom
  function applyCamera() {
    els.canvasWorld.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.scale})`;
    if (els.zoomLabel) els.zoomLabel.textContent = `${Math.round(cam.scale * 100)}%`;
  }

  function zoomAt(factor, clientX, clientY) {
    const rect = els.canvasContainer.getBoundingClientRect();
    const px = clientX !== undefined ? clientX - rect.left : rect.width / 2;
    const py = clientY !== undefined ? clientY - rect.top : rect.height / 2;
    const oldScale = cam.scale;
    const newScale = Math.min(2.4, Math.max(0.28, oldScale * factor));
    const ratio = newScale / oldScale;
    cam.x = px - (px - cam.x) * ratio;
    cam.y = py - (py - cam.y) * ratio;
    cam.scale = newScale;
    applyCamera();
  }

  function fitView() {
    if (viewMode !== 'map' || lastLayout.nodes.length === 0) return;
    const rect = els.canvasContainer.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const pad = 64;
    const scaleX = (rect.width - pad * 2) / lastLayout.width;
    const scaleY = (rect.height - pad * 2) / lastLayout.height;
    cam.scale = Math.min(1.15, Math.max(0.32, Math.min(scaleX, scaleY)));
    cam.x = (rect.width - lastLayout.width * cam.scale) / 2;
    cam.y = (rect.height - lastLayout.height * cam.scale) / 2;
    applyCamera();
  }

  function centerOnNode(nodeId) {
    if (viewMode !== 'map') return;
    const n = lastLayout.nodes.find((item) => item.id === nodeId);
    if (!n) return;
    const rect = els.canvasContainer.getBoundingClientRect();
    cam.x = rect.width / 2 - (n.x + n.width / 2) * cam.scale;
    cam.y = rect.height / 2 - (n.y + n.height / 2) * cam.scale;
    applyCamera();
  }

  // Tree & Node Operations
  function createNewTree() {
    const name = prompt('Nhập tên cây mới:', `Cây học tập ${state.trees.length + 1}`);
    if (name === null) return;
    const clean = name.trim() || 'Cây chưa đặt tên';
    pushUndo();
    const newTree = {
      id: 't_' + uid(),
      name: clean,
      layout: 'horizontal',
      updatedAt: Date.now(),
      root: makeNode(clean, {
        color: 'blue',
        children: [
          makeNode('Ý chính 1', { color: 'green' }),
          makeNode('Ý chính 2', { color: 'amber' })
        ]
      })
    };
    state.trees.unshift(newTree);
    state.activeTreeId = newTree.id;
    selectedNodeId = newTree.root.id;
    revealedIds.clear();
    saveState();
    renderAll();
    requestAnimationFrame(fitView);
    showToast(`Đã tạo cây "${clean}"`);
  }

  function duplicateTree(treeId) {
    const orig = state.trees.find((t) => t.id === treeId);
    if (!orig) return;
    pushUndo();
    const copy = {
      id: 't_' + uid(),
      name: orig.name + ' (bản sao)',
      layout: orig.layout,
      updatedAt: Date.now(),
      root: cloneSubtreeWithNewIds(orig.root)
    };
    state.trees.unshift(copy);
    state.activeTreeId = copy.id;
    selectedNodeId = copy.root.id;
    saveState();
    renderAll();
    requestAnimationFrame(fitView);
    showToast('Đã nhân bản cây');
  }

  function deleteTree(treeId) {
    if (state.trees.length <= 1) {
      showToast('Cần giữ lại ít nhất 1 cây.');
      return;
    }
    const target = state.trees.find((t) => t.id === treeId);
    if (!target) return;
    if (!confirm(`Xóa cây "${target.name}" và toàn bộ nhánh bên trong?`)) return;
    pushUndo();
    state.trees = state.trees.filter((t) => t.id !== treeId);
    if (state.activeTreeId === treeId) {
      state.activeTreeId = state.trees[0].id;
      selectedNodeId = state.trees[0].root.id;
    }
    saveState();
    renderAll();
    requestAnimationFrame(fitView);
    showToast('Đã xóa cây');
  }

  function addChildNode() {
    const tree = getActiveTree();
    const parent = findNode(tree.root, selectedNodeId) || tree.root;
    pushUndo();
    parent.collapsed = false;
    const child = makeNode('Nhánh mới', {
      color: parent.color && parent.color !== 'default' ? parent.color : COLORS[1 + (parent.children.length % 6)].id
    });
    parent.children.push(child);
    selectedNodeId = child.id;
    revealedIds.add(child.id);
    if (viewMode === 'map') editingNodeId = child.id;
    touchTree(tree);
    saveState();
    renderAll();
  }

  function addSiblingNode() {
    const tree = getActiveTree();
    if (!selectedNodeId || selectedNodeId === tree.root.id) {
      addChildNode();
      return;
    }
    const info = findParentAndIndex(tree.root, selectedNodeId);
    if (!info) return;
    pushUndo();
    const sib = makeNode('Nhánh mới', {
      color: info.parent.children[info.index].color || 'default'
    });
    info.parent.children.splice(info.index + 1, 0, sib);
    selectedNodeId = sib.id;
    revealedIds.add(sib.id);
    if (viewMode === 'map') editingNodeId = sib.id;
    touchTree(tree);
    saveState();
    renderAll();
  }

  function deleteSelectedNode() {
    const tree = getActiveTree();
    if (!selectedNodeId || selectedNodeId === tree.root.id) {
      showToast('Không thể xóa nút gốc của cây.');
      return;
    }
    const info = findParentAndIndex(tree.root, selectedNodeId);
    if (!info) return;
    pushUndo();
    info.parent.children.splice(info.index, 1);
    const nextSel =
      info.parent.children[Math.min(info.index, info.parent.children.length - 1)] || info.parent;
    selectedNodeId = nextSel.id;
    touchTree(tree);
    saveState();
    renderAll();
    showToast('Đã xóa nhánh (Ctrl+Z để hoàn tác)');
  }

  function moveSibling(dir) {
    const tree = getActiveTree();
    if (!selectedNodeId || selectedNodeId === tree.root.id) return;
    const info = findParentAndIndex(tree.root, selectedNodeId);
    if (!info) return;
    const targetIdx = info.index + dir;
    if (targetIdx < 0 || targetIdx >= info.parent.children.length) return;
    pushUndo();
    const arr = info.parent.children;
    [arr[info.index], arr[targetIdx]] = [arr[targetIdx], arr[info.index]];
    touchTree(tree);
    saveState();
    renderMainView();
  }

  function duplicateSelectedSubtree() {
    const tree = getActiveTree();
    if (!selectedNodeId || selectedNodeId === tree.root.id) return;
    const info = findParentAndIndex(tree.root, selectedNodeId);
    if (!info) return;
    pushUndo();
    const copy = cloneSubtreeWithNewIds(info.parent.children[info.index]);
    copy.title = copy.title + ' (bản sao)';
    info.parent.children.splice(info.index + 1, 0, copy);
    selectedNodeId = copy.id;
    touchTree(tree);
    saveState();
    renderAll();
    showToast('Đã nhân bản nhánh');
  }

  function reparentNode(nodeId, newParentId) {
    const tree = getActiveTree();
    if (nodeId === tree.root.id || nodeId === newParentId) return;
    const movingNode = findNode(tree.root, nodeId);
    const newParent = findNode(tree.root, newParentId);
    if (!movingNode || !newParent) return;
    if (isDescendant(movingNode, newParentId)) {
      showToast('Không thể chuyển nhánh cha vào trong chính nhánh con của nó.');
      return;
    }
    const oldInfo = findParentAndIndex(tree.root, nodeId);
    if (!oldInfo || oldInfo.parent.id === newParentId) return;

    pushUndo();
    oldInfo.parent.children.splice(oldInfo.index, 1);
    newParent.collapsed = false;
    newParent.children.push(movingNode);
    selectedNodeId = movingNode.id;
    touchTree(tree);
    saveState();
    renderAll();
    showToast('Đã chuyển nhánh sang cha mới');
  }

  function setAllCollapsed(collapsed) {
    const tree = getActiveTree();
    collectNodes(tree.root).forEach((n, idx) => {
      if (collapsed && idx === 0) n.collapsed = false;
      else n.collapsed = collapsed;
    });
    saveState();
    renderMainView();
    requestAnimationFrame(fitView);
  }

  function navigateArrow(key) {
    const tree = getActiveTree();
    const cur = findNode(tree.root, selectedNodeId);
    if (!cur) return;
    const isVert = tree.layout === 'vertical';
    const parentInfo = findParentAndIndex(tree.root, cur.id);

    const goParent = () => {
      if (parentInfo) selectedNodeId = parentInfo.parent.id;
    };
    const goChild = () => {
      if (cur.children.length > 0) {
        cur.collapsed = false;
        selectedNodeId = cur.children[0].id;
      }
    };
    const goSibling = (delta) => {
      if (!parentInfo) return;
      const idx = parentInfo.index + delta;
      if (idx >= 0 && idx < parentInfo.parent.children.length) {
        selectedNodeId = parentInfo.parent.children[idx].id;
      }
    };

    if (!isVert) {
      if (key === 'ArrowLeft') goParent();
      else if (key === 'ArrowRight') goChild();
      else if (key === 'ArrowUp') goSibling(-1);
      else if (key === 'ArrowDown') goSibling(1);
    } else {
      if (key === 'ArrowUp') goParent();
      else if (key === 'ArrowDown') goChild();
      else if (key === 'ArrowLeft') goSibling(-1);
      else if (key === 'ArrowRight') goSibling(1);
    }

    renderInspector();
    renderMainView();
    centerOnNode(selectedNodeId);
  }

  // Flashcard Study Mode
  function openFlashcards() {
    els.flashcardModal.classList.remove('hidden');
    buildFlashcardDeck();
  }

  function buildFlashcardDeck() {
    const tree = getActiveTree();
    const filter = els.fcFilter.value;
    let sourceNodes = [];

    if (filter === 'subtree') {
      const base = findNode(tree.root, selectedNodeId) || tree.root;
      sourceNodes = collectNodes(base);
    } else {
      sourceNodes = collectNodes(tree.root).filter((n) => n.id !== tree.root.id);
    }

    if (filter === 'unmastered') {
      sourceNodes = sourceNodes.filter((n) => n.status !== 'mastered');
    } else if (filter === 'withNotes') {
      sourceNodes = sourceNodes.filter((n) => n.notes && n.notes.trim().length > 0);
    }

    if (els.fcShuffle.checked) {
      for (let i = sourceNodes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [sourceNodes[i], sourceNodes[j]] = [sourceNodes[j], sourceNodes[i]];
      }
    }

    fcDeck = sourceNodes.map((n) => n.id);
    fcIndex = 0;
    fcFlipped = false;
    els.fcSubtitle.textContent = `Cây: ${tree.name}`;
    renderFlashcard();
  }

  function renderFlashcard() {
    const tree = getActiveTree();
    const total = fcDeck.length;
    els.fcCounter.textContent = total > 0 ? `${fcIndex + 1} / ${total}` : '0 / 0';
    els.fcEmpty.classList.toggle('hidden', total > 0);
    els.fcStage.classList.toggle('hidden', total === 0);
    els.fcActions.classList.toggle('hidden', total === 0);
    if (total === 0) return;

    const node = findNode(tree.root, fcDeck[fcIndex]);
    if (!node) return;
    const pathNodes = getPathToNode(tree.root, node.id) || [];
    const pathText = pathNodes.slice(0, -1).map((n) => n.title).join('  ›  ') || tree.name;

    els.fcCard.classList.toggle('flipped', fcFlipped);
    els.fcPath.textContent = pathText;
    els.fcBackPath.textContent = pathText;
    els.fcFrontTitle.textContent = node.title;
    els.fcBackTitle.textContent = node.title;

    if (node.notes && node.notes.trim()) {
      els.fcBackNotes.textContent = node.notes;
      els.fcBackNotes.style.color = '';
    } else {
      els.fcBackNotes.textContent = '(Nhánh này chưa có ghi chú chi tiết. Bạn có thể thêm ở khung bên phải!)';
      els.fcBackNotes.style.color = 'var(--text-faint)';
    }

    if (node.children.length > 0) {
      els.fcChildrenHint.classList.remove('hidden');
      els.fcChildrenHint.textContent = 'Nhánh con: ' + node.children.map((c) => c.title).join(' • ');
    } else {
      els.fcChildrenHint.classList.add('hidden');
    }

    const safeHref = sanitizeUrl(node.link);
    els.fcLink.classList.toggle('hidden', !safeHref);
    if (safeHref) els.fcLink.href = safeHref;
  }

  function rateCurrentCard(status) {
    if (fcDeck.length === 0) return;
    const tree = getActiveTree();
    const node = findNode(tree.root, fcDeck[fcIndex]);
    if (!node) return;
    pushUndo();
    node.status = status;
    touchTree(tree);
    saveState();
    renderSidebar();
    renderInspector();
    renderMainView();

    const label = status === 'mastered' ? 'Đã nhớ' : status === 'learning' ? 'Đang học' : 'Chưa nhớ';
    showToast(`Đánh dấu: ${label}`, 1200);

    if (fcIndex < fcDeck.length - 1) {
      fcIndex++;
      fcFlipped = false;
      renderFlashcard();
    } else {
      showToast('Bạn đã ôn hết lượt thẻ này!', 2400);
      fcFlipped = false;
      renderFlashcard();
    }
  }

  // Pomodoro Timer
  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updatePomoUI() {
    if (!els.pomoDisplay || !els.pomodoroWidget) return;
    els.pomoDisplay.textContent = formatTime(pomo.secondsLeft);
    els.pomodoroWidget.classList.toggle('running', pomo.running);
    els.pomodoroWidget.classList.toggle('break-mode', pomo.mode === 'break');
  }

  function playBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = pomo.mode === 'focus' ? 660 : 520;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      // ignore audio errors
    }
  }

  function togglePomo() {
    if (pomo.running) {
      clearInterval(pomo.timerId);
      pomo.running = false;
    } else {
      pomo.running = true;
      pomo.timerId = setInterval(() => {
        pomo.secondsLeft -= 1;
        if (pomo.secondsLeft <= 0) {
          clearInterval(pomo.timerId);
          pomo.running = false;
          playBeep();
          showToast(
            pomo.mode === 'focus'
              ? 'Hết 25 phút học! Nghỉ giải lao 5 phút nhé.'
              : 'Hết giờ nghỉ! Sẵn sàng học tiếp nào.',
            4000
          );
          pomo.mode = pomo.mode === 'focus' ? 'break' : 'focus';
          pomo.secondsLeft = pomo.mode === 'focus' ? 25 * 60 : 5 * 60;
        }
        updatePomoUI();
      }, 1000);
    }
    updatePomoUI();
  }

  function switchPomoMode() {
    clearInterval(pomo.timerId);
    pomo.running = false;
    pomo.mode = pomo.mode === 'focus' ? 'break' : 'focus';
    pomo.secondsLeft = pomo.mode === 'focus' ? 25 * 60 : 5 * 60;
    updatePomoUI();
    showToast(pomo.mode === 'focus' ? 'Chế độ học: 25 phút' : 'Chế độ nghỉ: 5 phút', 1500);
  }

  function resetPomo() {
    clearInterval(pomo.timerId);
    pomo.running = false;
    pomo.secondsLeft = pomo.mode === 'focus' ? 25 * 60 : 5 * 60;
    updatePomoUI();
  }

  // Export / Import
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function safeFilename(name) {
    return (name || 'so-do-cay')
      .replace(/[\\/:*?"<>|]+/g, '-')
      .trim()
      .slice(0, 60) || 'so-do-cay';
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildStandaloneSvgString() {
    if (viewMode !== 'map') {
      viewMode = 'map';
      renderAll();
    } else {
      renderCanvas();
    }

    const pad = 40;
    const W = Math.ceil(lastLayout.width + pad * 2);
    const H = Math.ceil(lastLayout.height + pad * 2);
    const dark = state.theme === 'dark';

    const bg = dark ? '#0e1218' : '#f5f7fa';
    const cardBg = dark ? '#181e29' : '#ffffff';
    const borderCol = dark ? '#39465e' : '#c8ceda';
    const edgeCol = dark ? '#455470' : '#aeb8c9';
    const textCol = dark ? '#e7ecf4' : '#1c2434';
    const accentBg = dark ? '#4b73ef' : '#3b63d9';

    const accentHexMap = Object.fromEntries(COLORS.map((c) => [c.id, c.hex]));
    const statusHex = { none: '#9aa3b2', learning: '#d9822b', mastered: '#1f9d68' };

    const lines = [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Segoe UI, system-ui, Arial, sans-serif">`,
      `<rect width="100%" height="100%" fill="${bg}"/>`,
      `<g transform="translate(${pad},${pad})">`
    ];

    for (const e of lastLayout.edges) {
      lines.push(`<path d="${e.d}" fill="none" stroke="${edgeCol}" stroke-width="2" stroke-linecap="round"/>`);
    }

    for (const n of lastLayout.nodes) {
      const rx = 10;
      const fill = cardBg;
      const stroke = borderCol;
      lines.push(
        `<rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${n.isRoot ? 1.5 : 1}"/>`
      );

      const dotColor = n.status === 'mastered' || n.status === 'learning'
        ? statusHex[n.status]
        : (!n.isRoot && n.color && n.color !== 'default' && accentHexMap[n.color] ? accentHexMap[n.color] : statusHex.none);
      lines.push(`<circle cx="${n.x + 15}" cy="${n.y + Math.min(21, n.height / 2)}" r="3.8" fill="${dotColor}"/>`);

      // Wrap title simply to fit inside node width
      const maxChars = Math.max(12, Math.floor((n.width - 34) / (n.isRoot ? 8.2 : 7.2)));
      const words = n.title.split(/\s+/);
      const wrapped = [];
      let cur = '';
      for (const w of words) {
        if ((cur + ' ' + w).trim().length > maxChars && cur) {
          wrapped.push(cur);
          cur = w;
        } else {
          cur = (cur + ' ' + w).trim();
        }
      }
      if (cur) wrapped.push(cur);

      const fontSize = n.isRoot ? 15 : 13.2;
      const lineH = n.isRoot ? 19 : 17;
      const totalH = wrapped.length * lineH;
      let startY = n.y + (n.height - totalH) / 2 + fontSize - 2;
      const fillText = textCol;
      const weight = n.isRoot ? '700' : '500';
      wrapped.forEach((wl, idx) => {
        lines.push(
          `<text x="${n.x + 25}" y="${startY + idx * lineH}" font-size="${fontSize}" font-weight="${weight}" fill="${fillText}">${escapeXml(wl)}</text>`
        );
      });
    }

    lines.push('</g></svg>');
    return { svg: lines.join('\n'), width: W, height: H };
  }

  function exportSVG() {
    const tree = getActiveTree();
    const { svg } = buildStandaloneSvgString();
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${safeFilename(tree.name)}.svg`);
    showToast('Đã xuất ảnh SVG');
  }

  function exportPNG() {
    const tree = getActiveTree();
    const { svg, width, height } = buildStandaloneSvgString();
    const scale = 2;
    const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        if (!blob) {
          showToast('Xuất PNG thất bại.');
          return;
        }
        downloadBlob(blob, `${safeFilename(tree.name)}.png`);
        showToast('Đã xuất ảnh PNG');
      }, 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      showToast('Không thể tạo PNG, hãy thử xuất SVG.');
    };
    img.src = url;
  }

  function exportMarkdown() {
    const tree = getActiveTree();
    const lines = [`# ${tree.name}`, ''];
    function walk(node, depth) {
      const indent = '  '.repeat(depth);
      const badge = node.status === 'mastered' ? ' [Đã nhớ]' : node.status === 'learning' ? ' [Đang học]' : '';
      const tag = node.tag ? ` (${node.tag})` : '';
      lines.push(`${indent}- ${node.title}${tag}${badge}`);
      if (node.notes && node.notes.trim()) {
        node.notes.trim().split('\n').forEach((ln) => {
          lines.push(`${indent}  > ${ln}`);
        });
      }
      if (sanitizeUrl(node.link)) {
        lines.push(`${indent}  > Link: ${sanitizeUrl(node.link)}`);
      }
      node.children.forEach((ch) => walk(ch, depth + 1));
    }
    walk(tree.root, 0);
    downloadBlob(
      new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' }),
      `${safeFilename(tree.name)}.md`
    );
    showToast('Đã xuất file Markdown');
  }

  function exportJSON() {
    const payload = JSON.stringify(state, null, 2);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob(new Blob([payload], { type: 'application/json;charset=utf-8' }), `so-do-cay-backup-${stamp}.json`);
    showToast('Đã sao lưu toàn bộ dữ liệu JSON');
  }

  function importJSONFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const validNode = (n) =>
          n && typeof n.id === 'string' && typeof n.title === 'string' && Array.isArray(n.children) && n.children.every(validNode);
        if (
          !parsed ||
          !Array.isArray(parsed.trees) ||
          parsed.trees.length === 0 ||
          !parsed.trees.every((t) => t && typeof t.name === 'string' && validNode(t.root))
        ) {
          throw new Error('Invalid format');
        }
        pushUndo();
        const shouldReplace = confirm('Bấm OK để THAY THẾ toàn bộ dữ liệu hiện tại.\nBấm Cancel để GỘP thêm các cây mới vào danh sách.');
        if (shouldReplace) {
          state.trees = parsed.trees;
          state.activeTreeId = parsed.trees[0].id;
        } else {
          const existingIds = new Set(state.trees.map((t) => t.id));
          parsed.trees.forEach((t) => {
            const copy = clone(t);
            if (existingIds.has(copy.id)) copy.id = 't_' + uid();
            state.trees.unshift(copy);
          });
          state.activeTreeId = state.trees[0].id;
        }
        selectedNodeId = getActiveTree().root.id;
        saveState();
        renderAll();
        requestAnimationFrame(fitView);
        closeModal('exportModal');
        showToast('Nhập dữ liệu JSON thành công!');
      } catch {
        showToast('File JSON không hợp lệ.');
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  // Indented Text / Markdown Importer
  function importFromIndentedText(rawText) {
    const lines = rawText.replace(/\r/g, '').split('\n');
    const stack = []; // [{ indent, node }]
    let root = null;
    let lastNode = null;

    for (const rawLine of lines) {
      if (!rawLine.trim()) continue;
      const expanded = rawLine.replace(/\t/g, '  ');
      const indent = expanded.match(/^\s*/)[0].length;
      const trimmed = expanded.trim();

      if (trimmed.startsWith('>')) {
        if (lastNode) {
          const noteLine = trimmed.slice(1).trim();
          lastNode.notes = lastNode.notes ? lastNode.notes + '\n' + noteLine : noteLine;
        }
        continue;
      }

      const cleanTitle = trimmed.replace(/^([-*+]|\d+\.)\s+/, '').trim();
      if (!cleanTitle) continue;
      const node = makeNode(cleanTitle);

      if (!root) {
        node.color = 'blue';
        root = node;
        stack.push({ indent, node });
      } else {
        while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
          stack.pop();
        }
        const parent = stack[stack.length - 1].node;
        if (parent === root && indent <= stack[0].indent && stack.length === 1) {
          // Top-level siblings after root attach under root cleanly
          root.children.push(node);
          node.color = COLORS[1 + (root.children.length % 6)].id;
        } else {
          parent.children.push(node);
          if (parent === root) {
            node.color = COLORS[1 + (root.children.length % 6)].id;
          } else {
            node.color = parent.color;
          }
        }
        stack.push({ indent, node });
      }
      lastNode = node;
    }

    if (!root) {
      showToast('Hãy nhập ít nhất một dòng nội dung.');
      return;
    }

    pushUndo();
    const newTree = {
      id: 't_' + uid(),
      name: root.title,
      layout: 'horizontal',
      updatedAt: Date.now(),
      root
    };
    state.trees.unshift(newTree);
    state.activeTreeId = newTree.id;
    selectedNodeId = root.id;
    saveState();
    closeModal('textImportModal');
    els.textImportArea.value = '';
    renderAll();
    requestAnimationFrame(fitView);
    showToast(`Đã tạo cây "${newTree.name}" từ dàn ý!`);
  }

  // Modal Helpers
  function closeModal(id) {
    $(id).classList.add('hidden');
  }

  function anyModalOpen() {
    return (
      !els.flashcardModal.classList.contains('hidden') ||
      !els.exportModal.classList.contains('hidden') ||
      !els.textImportModal.classList.contains('hidden') ||
      !els.shortcutsModal.classList.contains('hidden')
    );
  }

  // Bind Events
  function bindEvents() {
    // Floating Settings menu toggle
    const btnSettingsToggle = $('btnSettingsToggle');
    const settingsMenu = $('settingsMenu');
    if (btnSettingsToggle && settingsMenu) {
      btnSettingsToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const isHidden = settingsMenu.classList.toggle('hidden');
        btnSettingsToggle.classList.toggle('open', !isHidden);
      });
      settingsMenu.addEventListener('click', (e) => e.stopPropagation());
      window.addEventListener('click', () => {
        settingsMenu.classList.add('hidden');
        btnSettingsToggle.classList.remove('open');
      });
    }

    els.btnToggleSidebar.addEventListener('click', () => {
      els.sidebar.classList.toggle('collapsed');
    });
    if (els.btnToggleInspector && els.inspector) {
      els.btnToggleInspector.addEventListener('click', () => {
        const collapsed = els.inspector.classList.toggle('collapsed');
        els.btnToggleInspector.classList.toggle('is-collapsed', collapsed);
        els.btnToggleInspector.textContent = collapsed ? '‹' : '›';
      });
    }

    if (els.treeTitleInput) {
      els.treeTitleInput.addEventListener('input', () => {
        const tree = getActiveTree();
        scheduleInputUndo();
        tree.name = els.treeTitleInput.value;
        touchTree(tree);
        saveState();
        renderSidebar();
      });
    }

    els.btnViewMap.addEventListener('click', () => {
      viewMode = 'map';
      renderAll();
      requestAnimationFrame(fitView);
    });
    els.btnViewOutline.addEventListener('click', () => {
      viewMode = 'outline';
      renderAll();
    });

    els.btnLayoutToggle.addEventListener('click', () => {
      const tree = getActiveTree();
      tree.layout = tree.layout === 'vertical' ? 'horizontal' : 'vertical';
      touchTree(tree);
      saveState();
      renderAll();
      requestAnimationFrame(fitView);
    });

    els.btnRecallToggle.addEventListener('click', () => {
      recallMode = !recallMode;
      revealedIds.clear();
      if (els.btnRevealAll) els.btnRevealAll.textContent = 'Mở tạm tất cả';
      renderAll();
    });

    if (els.btnRevealAll) {
      els.btnRevealAll.addEventListener('click', () => {
        const tree = getActiveTree();
        const all = collectNodes(tree.root);
        if (revealedIds.size >= all.length - 1) {
          revealedIds.clear();
          els.btnRevealAll.textContent = 'Mở tạm tất cả';
        } else {
          all.forEach((n) => revealedIds.add(n.id));
          els.btnRevealAll.textContent = 'Che lại tất cả';
        }
        renderInspector();
        renderMainView();
      });
    }

    els.btnFlashcard.addEventListener('click', openFlashcards);
    els.btnUndo.addEventListener('click', performUndo);
    els.btnRedo.addEventListener('click', performRedo);

    els.btnTheme.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme();
    });

    if (IS_READ_ONLY) {
      els.btnExportMenu.title = 'Tải / In PDF';
      els.btnExportMenu.addEventListener('click', () => {
        fitView();
        setTimeout(() => window.print(), 150);
      });
    } else {
      els.btnExportMenu.addEventListener('click', () => els.exportModal.classList.remove('hidden'));
    }
    els.btnShortcuts.addEventListener('click', () => els.shortcutsModal.classList.remove('hidden'));
    if (els.btnQuickImportText) {
      els.btnQuickImportText.addEventListener('click', () => els.textImportModal.classList.remove('hidden'));
    }

    // Pomodoro
    if (els.btnPomoToggle) els.btnPomoToggle.addEventListener('click', togglePomo);
    if (els.btnPomoSwitch) els.btnPomoSwitch.addEventListener('click', switchPomoMode);
    if (els.btnPomoReset) els.btnPomoReset.addEventListener('click', resetPomo);

    // Sidebar actions
    els.btnNewTree.addEventListener('click', createNewTree);

    // Subbar actions
    if (els.btnAddChild) els.btnAddChild.addEventListener('click', addChildNode);
    if (els.btnAddSibling) els.btnAddSibling.addEventListener('click', addSiblingNode);
    if (els.btnDeleteNode) els.btnDeleteNode.addEventListener('click', deleteSelectedNode);
    els.btnExpandAll.addEventListener('click', () => setAllCollapsed(false));
    els.btnCollapseLevel.addEventListener('click', () => {
      const tree = getActiveTree();
      tree.root.collapsed = false;
      tree.root.children.forEach((ch) => (ch.collapsed = true));
      saveState();
      renderMainView();
      requestAnimationFrame(fitView);
    });

    if (els.nodeSearchInput) {
      els.nodeSearchInput.addEventListener('input', () => {
        searchQuery = els.nodeSearchInput.value;
        if (els.btnClearNodeSearch) els.btnClearNodeSearch.classList.toggle('hidden', !searchQuery);
        if (searchQuery.trim()) {
          const tree = getActiveTree();
          const q = searchQuery.trim().toLowerCase();
          const firstMatch = collectNodes(tree.root).find(
            (n) =>
              n.title.toLowerCase().includes(q) ||
              (n.notes && n.notes.toLowerCase().includes(q)) ||
              (n.tag && n.tag.toLowerCase().includes(q))
          );
          if (firstMatch) expandAncestors(tree.root, firstMatch.id);
        }
        renderMainView();
      });
    }

    if (els.btnClearNodeSearch) {
      els.btnClearNodeSearch.addEventListener('click', () => {
        searchQuery = '';
        if (els.nodeSearchInput) els.nodeSearchInput.value = '';
        els.btnClearNodeSearch.classList.add('hidden');
        renderMainView();
      });
    }

    if (els.statusFilter) {
      els.statusFilter.addEventListener('change', () => {
        statusFilter = els.statusFilter.value;
        renderMainView();
      });
    }

    // Zoom controls
    if (els.btnZoomIn) els.btnZoomIn.addEventListener('click', () => zoomAt(1.18));
    if (els.btnZoomOut) els.btnZoomOut.addEventListener('click', () => zoomAt(1 / 1.18));
    if (els.btnFitView) els.btnFitView.addEventListener('click', fitView);

    // Canvas pan & wheel zoom
    els.canvasContainer.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.button !== 1) return;
      if (e.target.closest('.tree-node') || e.target.closest('.zoom-controls') || e.target.closest('.recall-banner')) {
        return;
      }
      panState = { startX: e.clientX, startY: e.clientY, camX: cam.x, camY: cam.y };
      els.canvasContainer.classList.add('panning');
    });

    window.addEventListener('pointermove', (e) => {
      if (panState) {
        cam.x = panState.camX + (e.clientX - panState.startX);
        cam.y = panState.camY + (e.clientY - panState.startY);
        applyCamera();
        return;
      }

      if (dragNodeState) {
        const dx = e.clientX - dragNodeState.startX;
        const dy = e.clientY - dragNodeState.startY;
        if (!dragNodeState.active && Math.hypot(dx, dy) > 7) {
          dragNodeState.active = true;
          dragNodeState.el.classList.add('dragging');
        }
        if (dragNodeState.active) {
          const hitEl = document.elementsFromPoint(e.clientX, e.clientY).find(
            (el) => el.classList && el.classList.contains('tree-node') && el.dataset.nodeId !== dragNodeState.nodeId
          );
          document.querySelectorAll('.tree-node.drop-target').forEach((n) => n.classList.remove('drop-target'));
          dragNodeState.targetId = null;
          if (hitEl) {
            const tree = getActiveTree();
            const moving = findNode(tree.root, dragNodeState.nodeId);
            if (moving && !isDescendant(moving, hitEl.dataset.nodeId)) {
              hitEl.classList.add('drop-target');
              dragNodeState.targetId = hitEl.dataset.nodeId;
            }
          }
        }
      }
    });

    window.addEventListener('pointerup', () => {
      if (panState) {
        panState = null;
        els.canvasContainer.classList.remove('panning');
      }
      if (dragNodeState) {
        const { active, nodeId, targetId, el } = dragNodeState;
        el.classList.remove('dragging');
        document.querySelectorAll('.tree-node.drop-target').forEach((n) => n.classList.remove('drop-target'));
        dragNodeState = null;
        if (active) {
          suppressClickNodeId = nodeId;
          if (targetId) reparentNode(nodeId, targetId);
        }
      }
    });

    els.canvasContainer.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
        zoomAt(factor, e.clientX, e.clientY);
      },
      { passive: false }
    );

    // Inspector fields (only if panel exists)
    if (els.nodeTitleInput) {
      els.nodeTitleInput.addEventListener('input', () => {
        const tree = getActiveTree();
        const node = findNode(tree.root, selectedNodeId);
        if (!node) return;
        scheduleInputUndo();
        node.title = els.nodeTitleInput.value;
        touchTree(tree);
        saveState();
        renderMainView();
      });

      els.nodeTagInput.addEventListener('input', () => {
        const tree = getActiveTree();
        const node = findNode(tree.root, selectedNodeId);
        if (!node) return;
        scheduleInputUndo();
        node.tag = els.nodeTagInput.value;
        touchTree(tree);
        saveState();
        renderMainView();
      });

      els.nodeNotesInput.addEventListener('input', () => {
        const tree = getActiveTree();
        const node = findNode(tree.root, selectedNodeId);
        if (!node) return;
        scheduleInputUndo();
        node.notes = els.nodeNotesInput.value;
        touchTree(tree);
        saveState();
        renderMainView();
      });

      els.nodeLinkInput.addEventListener('input', () => {
        const tree = getActiveTree();
        const node = findNode(tree.root, selectedNodeId);
        if (!node) return;
        scheduleInputUndo();
        node.link = els.nodeLinkInput.value;
        const safeHref = sanitizeUrl(node.link);
        els.nodeLinkOpen.classList.toggle('hidden', !safeHref);
        if (safeHref) els.nodeLinkOpen.href = safeHref;
        touchTree(tree);
        saveState();
        renderMainView();
      });

      els.masteryPicker.querySelectorAll('.mastery-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tree = getActiveTree();
          const node = findNode(tree.root, selectedNodeId);
          if (!node) return;
          pushUndo();
          node.status = btn.dataset.status;
          touchTree(tree);
          saveState();
          renderSidebar();
          renderInspector();
          renderMainView();
        });
      });

      els.btnMoveUp.addEventListener('click', () => moveSibling(-1));
      els.btnMoveDown.addEventListener('click', () => moveSibling(1));
      els.btnDuplicateSubtree.addEventListener('click', duplicateSelectedSubtree);
    }

    // Flashcard events
    els.fcFilter.addEventListener('change', buildFlashcardDeck);
    els.fcShuffle.addEventListener('change', buildFlashcardDeck);
    els.fcCard.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      fcFlipped = !fcFlipped;
      els.fcCard.classList.toggle('flipped', fcFlipped);
    });
    els.btnFcPrev.addEventListener('click', () => {
      if (fcDeck.length === 0) return;
      fcIndex = (fcIndex - 1 + fcDeck.length) % fcDeck.length;
      fcFlipped = false;
      renderFlashcard();
    });
    els.btnFcNext.addEventListener('click', () => {
      if (fcDeck.length === 0) return;
      fcIndex = (fcIndex + 1) % fcDeck.length;
      fcFlipped = false;
      renderFlashcard();
    });
    els.btnFcNone.addEventListener('click', () => rateCurrentCard('none'));
    els.btnFcLearning.addEventListener('click', () => rateCurrentCard('learning'));
    els.btnFcMastered.addEventListener('click', () => rateCurrentCard('mastered'));

    // Export / Import
    const btnLinkJsonFile = $('btnLinkJsonFile');
    if (btnLinkJsonFile) btnLinkJsonFile.addEventListener('click', linkJsonFile);
    els.btnExportPNG.addEventListener('click', exportPNG);
    els.btnExportSVG.addEventListener('click', exportSVG);
    els.btnExportMD.addEventListener('click', exportMarkdown);
    els.btnExportJSON.addEventListener('click', exportJSON);
    els.importJsonInput.addEventListener('change', (e) => {
      importJSONFile(e.target.files[0]);
      e.target.value = '';
    });
    els.btnConfirmTextImport.addEventListener('click', () => importFromIndentedText(els.textImportArea.value));

    // Modal closing
    document.querySelectorAll('.modal-close').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.add('hidden');
      });
    });

    // Global Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      // Flashcard modal shortcuts
      if (!els.flashcardModal.classList.contains('hidden')) {
        if (e.key === 'Escape') {
          closeModal('flashcardModal');
        } else if (e.key === ' ') {
          e.preventDefault();
          fcFlipped = !fcFlipped;
          els.fcCard.classList.toggle('flipped', fcFlipped);
        } else if (e.key === 'ArrowRight') {
          els.btnFcNext.click();
        } else if (e.key === 'ArrowLeft') {
          els.btnFcPrev.click();
        } else if (e.key === '1') {
          rateCurrentCard('none');
        } else if (e.key === '2') {
          rateCurrentCard('learning');
        } else if (e.key === '3') {
          rateCurrentCard('mastered');
        }
        return;
      }

      if (e.key === 'Escape' && anyModalOpen()) {
        ['exportModal', 'textImportModal', 'shortcutsModal'].forEach(closeModal);
        return;
      }

      const tag = document.activeElement?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (isTyping) return;
        e.preventDefault();
        if (e.shiftKey) performRedo();
        else performUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        if (isTyping) return;
        e.preventDefault();
        performRedo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '0') {
        e.preventDefault();
        fitView();
        return;
      }

      if (isTyping || anyModalOpen()) return;

      if (e.key === '?') {
        els.shortcutsModal.classList.remove('hidden');
      } else if (!IS_READ_ONLY && e.key === 'Tab') {
        e.preventDefault();
        addChildNode();
      } else if (!IS_READ_ONLY && e.key === 'Enter') {
        e.preventDefault();
        addSiblingNode();
      } else if (!IS_READ_ONLY && e.key === 'F2') {
        e.preventDefault();
        if (viewMode === 'map') {
          if (recallMode) revealedIds.add(selectedNodeId);
          editingNodeId = selectedNodeId;
          renderCanvas();
        } else {
          els.nodeTitleInput.focus();
          els.nodeTitleInput.select();
        }
      } else if (e.altKey && e.key === 'ArrowUp') {
        e.preventDefault();
        moveSibling(-1);
      } else if (e.altKey && e.key === 'ArrowDown') {
        e.preventDefault();
        moveSibling(1);
      } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        navigateArrow(e.key);
      }
    });
  }

  // Boot
  initColorPicker();
  updatePomoUI();
  bindEvents();
  renderAll();
  requestAnimationFrame(() => requestAnimationFrame(fitView));

  // In online read-only mode, auto-load shared data.json if present
  if (IS_READ_ONLY) {
    fetch('data.json?t=' + Date.now())
      .then((res) => (res.ok ? res.json() : null))
      .then((parsed) => {
        if (!parsed || !Array.isArray(parsed.trees) || parsed.trees.length === 0) return;
        state.trees = parsed.trees;
        state.activeTreeId = parsed.activeTreeId && parsed.trees.some((t) => t.id === parsed.activeTreeId)
          ? parsed.activeTreeId
          : parsed.trees[0].id;
        selectedNodeId = getActiveTree().root.id;
        renderAll();
        requestAnimationFrame(() => requestAnimationFrame(fitView));
      })
      .catch(() => {});
  }
})();
