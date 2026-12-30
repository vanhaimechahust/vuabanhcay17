/* ===================================================================
   JLPT JAPANESE UI MODULE (js/japanese-ui.js)
   Modular view renderer & interactive logic for #japanese
   =================================================================== */

(function () {
    let currentSection = 'vocab';
    let sidebarCollapsed = false;
    let srsCardIndex = 0;
    let srsCardFlipped = false;

    const SECTION_TITLES = {
        alphabet: 'Học bảng chữ cái — Hiragana & Katakana (46+25 chữ)',
        reflex: 'Phản xạ Chữ cái Tiếng Nhật — Vô hạn & Đa chế độ',
        vocab: '文字・語彙 (Từ vựng & Kanji)',
        grammar: '文法 (Ngữ pháp N3 / N4)',
        reading: '読解 (Đọc hiểu N3)',
        listening: '聴解 (Nghe hiểu N3)'
    };

    function renderHiraganaAlphabetSection() {
        return `
            <div class="kana-practice-wrap space-y-5">
                <div class="kana-bento-grid">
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

    function renderSectionContent() {
        if (currentSection === 'alphabet') {
            return renderHiraganaAlphabetSection();
        }
        if (currentSection === 'reflex') {
            return window.HiraganaReflexQuiz ? window.HiraganaReflexQuiz.renderHtml() : '';
        }

        if (currentSection === 'vocab') {
            const vocab = window.JLPT_VOCAB_DATA || [];
            const currentItem = vocab[srsCardIndex % vocab.length] || { level: 'N3', word: '', reading: '', meaning: '', example: '', exampleVi: '' };

            return `
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div class="ui-card lg:col-span-1 space-y-4">
                        <div class="flex items-center justify-between">
                            <h3 class="font-bold text-sm text-[var(--text-primary)]">Thẻ Ôn Tập SRS (Anki)</h3>
                            <span class="text-xs font-mono text-[var(--text-muted)]">
                                ${srsCardIndex + 1} / ${vocab.length}
                            </span>
                        </div>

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

                        <div class="grid grid-cols-4 gap-1.5 pt-2">
                            <button class="srs-grade-btn ui-button text-xs red" data-grade="0">Lại (1m)</button>
                            <button class="srs-grade-btn ui-button text-xs" data-grade="1">Khó (1d)</button>
                            <button class="srs-grade-btn ui-button text-xs primary" data-grade="2">Tốt (3d)</button>
                            <button class="srs-grade-btn ui-button text-xs green" data-grade="3">Dễ (7d)</button>
                        </div>
                    </div>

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

        if (currentSection === 'grammar') {
            const grammar = window.JLPT_GRAMMAR_DATA || [];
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

        if (currentSection === 'reading') {
            return `
                <div class="ui-card space-y-4">
                    <h3 class="font-bold text-sm text-[var(--text-primary)]">読解 (Đọc Hiểu Đoạn Văn Ngắn N3)</h3>
                    <div class="p-4 rounded-[var(--radius)] bg-[var(--bg-subtle)] font-jp text-sm leading-relaxed text-[var(--text-primary)] space-y-3">
                        <p>現代の製造業において、産業用ロボットの導入は急速に進んでいる。特に、自動車産業や電子機器製造では、人間が行うには危険な作業や高精度が求められる作業をロボットが担っている。</p>
                        <p>しかし、ロボットの導入には高額な初期費用がかかるだけでなく、システムの保守やプログラミングを行える技術者の育成が不可欠である。単に機械を設置するだけでなく、現場の作業員との協調作業をどのように進めるかが、今後の大きな課題となっている。</p>
                    </div>
                    <div class="text-xs text-[var(--text-secondary)] space-y-1">
                        <p class="font-bold text-[var(--text-primary)]">Câu hỏi tư duy:</p>
                        <p>1. ロボット導入における最大の課題は何ですか？ (Chi phí ban đầu, đào tạo kỹ sư và phối hợp giữa người &amp; robot).</p>
                    </div>
                </div>
            `;
        }

        if (currentSection === 'listening') {
            return `
                <div class="ui-card space-y-4">
                    <h3 class="font-bold text-sm text-[var(--text-primary)]">聴解 (Chiến Thuật Nghe Hiểu JLPT N3)</h3>
                    <div class="space-y-3 text-xs text-[var(--text-secondary)]">
                        <div class="p-3 border border-[var(--border)] rounded-[var(--radius)]">
                            <span class="font-bold text-[var(--text-primary)]">1. Mondai 1 (課題理解 - Nắm bắt nhiệm vụ):</span>
                            <p class="mt-1">Nghe kỹ câu hỏi đầu tiên (Người nữ/nam sẽ làm gì TIẾP THEO ngay sau cuộc nói chuyện? -&gt; Chú ý các từ nối: まず, これから, それから).</p>
                        </div>
                        <div class="p-3 border border-[var(--border)] rounded-[var(--radius)]">
                            <span class="font-bold text-[var(--text-primary)]">2. Mondai 4 (即時応答 - Phản xạ tức thì):</span>
                            <p class="mt-1">Không có hình và không có chữ in. Phản xạ đáp lại lời mời, xin lỗi, nhờ vả (Kính ngữ &amp; thể khiêm nhường).</p>
                        </div>
                    </div>
                </div>
            `;
        }

        return '';
    }

    function initHiraganaPractice() {
        const wordEl = document.getElementById('kana-word');
        if (!wordEl) return;

        const ROWS = [
            ['a', 'アイウエオ', 'a i u e o'],
            ['ka', 'カキクケコ', 'ka ki ku ke ko'],
            ['sa', 'サシスセソ', 'sa shi su se so'],
            ['ta', 'タチツテト', 'ta chi tsu te to'],
            ['na', 'ナニヌネノ', 'na ni nu ne no'],
            ['ha', 'ハヒフヘホ', 'ha hi fu he ho'],
            ['ma', 'マミムメモ', 'ma mi mu me mo'],
            ['ya', 'ヤユヨ', 'ya yu yo'],
            ['ra', 'ラリルレロ', 'ra ri ru re ro'],
            ['wa', 'ワヲン', 'wa wo n']
        ];

        const $ = id => document.getElementById(id);
        const toH = c => String.fromCharCode(c.charCodeAt(0) - 0x60);
        const pairs = (id, s) => {
            const r = ROWS.find(x => x[0] === id);
            const rom = r[2].split(' ');
            return [...r[1]].map((c, i) => [s === 'h' ? toH(c) : c, rom[i]]);
        };

        if (!window.__kanaTypingState) {
            window.__kanaTypingState = {
                sel: new Set(['k:ma', 'k:ya']),
                current: [],
                right: 0,
                total: 0,
                len: '4'
            };
        }
        const st = window.__kanaTypingState;

        const ans = $('kana-ans');
        const box = $('kana-box');
        const typedEl = $('kana-typed');
        const typed2 = $('kana-typed2');
        const caretEl = $('kana-caret');
        const lenSelect = $('kana-len');
        const touch = matchMedia('(pointer:coarse)').matches;

        let buf = '';
        let pos = 0;
        let selAll = false;

        if (lenSelect) lenSelect.value = st.len;
        if (touch) { box.hidden = true; } else { ans.hidden = true; }

        const TONE = { '\u0301': 's', '\u0300': 'f', '\u0309': 'r', '\u0303': 'x', '\u0323': 'j' };
        function deViet(str) {
            let out = '';
            for (const ch of str.normalize('NFC').toLowerCase()) {
                if (ch === 'đ') { out += 'dd'; continue; }
                const d = ch.normalize('NFD'), base = d[0], marks = [...d.slice(1)];
                if (!marks.length) { out += ch; continue; }
                const prev = out.slice(-1), prevVowel = !prev || 'aeiou'.includes(prev);
                if (marks.includes('\u031B') && base === 'u' && prevVowel) { out += 'w'; }
                else {
                    out += base;
                    if (marks.includes('\u0302')) out += base;
                    if (marks.includes('\u0306') || marks.includes('\u031B')) out += 'w';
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
                typedEl.className = 'kana-sel-all';
                typed2.textContent = '';
                caretEl.hidden = true;
            } else {
                typedEl.className = '';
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
            ['k', 'h'].forEach(s => {
                const container = $('kana-rows-' + s);
                if (!container) return;
                container.innerHTML = '';
                ROWS.forEach(r => {
                    const key = s + ':' + r[0];
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = 'kana-row-btn';
                    b.setAttribute('aria-pressed', st.sel.has(key));
                    b.innerHTML = pairs(r[0], s)[0][0] + '<small>' + r[0] + '</small>';
                    b.onclick = () => {
                        st.sel.has(key) ? st.sel.delete(key) : st.sel.add(key);
                        renderRows();
                    };
                    container.appendChild(b);
                });
            });
            const nk = [...st.sel].filter(x => x[0] === 'k').length;
            const nh = st.sel.size - nk;
            $('kana-count').textContent = 'Đã chọn: ' + nk + ' hàng Kata, ' + nh + ' hàng Hira';
        }

        function renderTables() {
            const tbls = $('kana-tbls');
            if (!tbls) return;
            tbls.innerHTML = '';
            [['k', 'Katakana'], ['h', 'Hiragana']].forEach(([s, name]) => {
                const t = document.createElement('table');
                t.className = 'kana-ref-table';
                const cap = document.createElement('caption');
                cap.textContent = name;
                cap.style.fontWeight = '600';
                cap.style.textAlign = 'left';
                cap.style.marginBottom = '6px';
                t.appendChild(cap);
                ROWS.forEach(r => {
                    const tr = document.createElement('tr');
                    const th = document.createElement('th');
                    th.textContent = r[0];
                    tr.appendChild(th);
                    pairs(r[0], s).forEach(([c, ro]) => {
                        const td = document.createElement('td');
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
                const [s, id] = key.split(':');
                pairs(id, s).forEach(p => pool.push(p));
            });
            if (!pool.length) {
                wordEl.textContent = '—';
                $('kana-msg').textContent = 'Hãy chọn ít nhất một hàng.';
                $('kana-msg').className = 'min-h-[1.5rem] text-sm font-semibold pt-1 text-rose-500';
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
            wordEl.textContent = st.current.map(p => p[0]).join('');
            setTyped('');
            $('kana-msg').textContent = '';
            $('kana-msg').className = 'min-h-[1.5rem] text-sm font-semibold pt-1';
            focusAns();
        }

        function check() {
            if (!st.current.length) return;
            const typed = getTyped().replace(/[^a-z]/g, '');
            if (!typed) return;
            const want = st.current.map(p => p[1]).join('');
            st.total++;
            if (typed === want) {
                st.right++;
                $('kana-msg').textContent = 'Đúng rồi: ' + st.current.map(p => p[1]).join(' ');
                $('kana-msg').className = 'min-h-[1.5rem] text-sm font-semibold pt-1 text-emerald-500';
                $('kana-score').textContent = 'Đúng ' + st.right + ' / ' + st.total;
                setTimeout(() => { if (document.getElementById('kana-word')) newWord(); }, 700);
            } else {
                $('kana-msg').textContent = 'Chưa đúng. Đáp án: ' + st.current.map(p => p[1]).join(' ');
                $('kana-msg').className = 'min-h-[1.5rem] text-sm font-semibold pt-1 text-rose-500';
                $('kana-score').textContent = 'Đúng ' + st.right + ' / ' + st.total;
            }
        }

        document.querySelectorAll('.kana-mini-btn').forEach(b => b.onclick = () => {
            const s = b.dataset.s;
            ROWS.forEach(r => b.dataset.a === 'all' ? st.sel.add(s + ':' + r[0]) : st.sel.delete(s + ':' + r[0]));
            renderRows();
        });

        box.addEventListener('keydown', e => {
            if ((e.ctrlKey || e.metaKey) && e.code === 'KeyA') { e.preventDefault(); if (buf) { selAll = true; renderBox(); } return; }
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            const k = e.key;
            const clear = () => { buf = ''; pos = 0; selAll = false; };
            if (k === 'Enter') { e.preventDefault(); check(); return; }
            if (k === 'ArrowLeft') { e.preventDefault(); pos = selAll ? 0 : Math.max(0, pos - 1); selAll = false; renderBox(); return; }
            if (k === 'ArrowRight') { e.preventDefault(); pos = selAll ? buf.length : Math.min(buf.length, pos + 1); selAll = false; renderBox(); return; }
            if (k === 'Home') { e.preventDefault(); pos = 0; selAll = false; renderBox(); return; }
            if (k === 'End') { e.preventDefault(); pos = buf.length; selAll = false; renderBox(); return; }
            if (k === 'Backspace') { e.preventDefault(); if (selAll) clear(); else if (pos > 0) { buf = buf.slice(0, pos - 1) + buf.slice(pos); pos--; } renderBox(); return; }
            if (k === 'Delete') { e.preventDefault(); if (selAll) clear(); else buf = buf.slice(0, pos) + buf.slice(pos + 1); renderBox(); return; }
            if (k === ' ') { e.preventDefault(); return; }
            const c = /^Key[A-Z]$/.test(e.code) ? e.code.slice(3).toLowerCase() : (/^[a-zA-Z]$/.test(k) ? k.toLowerCase() : '');
            if (c) { e.preventDefault(); if (selAll) clear(); buf = buf.slice(0, pos) + c + buf.slice(pos); pos++; renderBox(); }
        });

        box.addEventListener('click', () => box.focus());
        ans.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); check(); } });
        ans.addEventListener('input', () => { if (!ans.isComposing) fix(); });
        ans.addEventListener('compositionend', fix);

        $('kana-new-btn').onclick = newWord;
        lenSelect.onchange = newWord;
        $('kana-check-btn').onclick = check;
        $('kana-score').textContent = 'Đúng ' + st.right + ' / ' + st.total;

        renderRows();
        renderTables();
        if (st.current.length > 0) {
            wordEl.textContent = st.current.map(p => p[0]).join('');
            setTyped('');
        } else {
            newWord();
        }
    }

    function attachInteractiveEvents(onReRender) {
        if (currentSection === 'alphabet') {
            initHiraganaPractice();
            return;
        }
        if (currentSection === 'reflex') {
            window.HiraganaReflexQuiz?.attachEvents();
            return;
        }

        const card = document.getElementById('jp-flashcard');
        card?.addEventListener('click', () => {
            srsCardFlipped = !srsCardFlipped;
            card.querySelector('.flashcard-inner')?.classList.toggle('flipped', srsCardFlipped);
        });

        document.querySelectorAll('.srs-grade-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const grade = parseInt(btn.getAttribute('data-grade'), 10);
                const vocab = window.JLPT_VOCAB_DATA || [];
                const currentItem = vocab[srsCardIndex % vocab.length];
                if (currentItem && window.SRSEngine && window.appStore) {
                    const prev = window.appStore.data.japaneseProgress.srs[currentItem.word];
                    const updated = window.SRSEngine.calculateNextReview(grade, prev);
                    window.appStore.data.japaneseProgress.srs[currentItem.word] = updated;
                    window.appStore.save();
                }
                srsCardFlipped = false;
                srsCardIndex = (srsCardIndex + 1) % Math.max(1, vocab.length);
                onReRender();
            });
        });
    }

    function syncIndicator(animate) {
        const nav = document.getElementById('jlpt-nav');
        const indicator = document.getElementById('jlpt-active-indicator');
        const activeBtn = document.querySelector('#jlpt-sidebar .jp-sec-btn.active');
        if (!nav || !indicator || !activeBtn) return;

        const navRect = nav.getBoundingClientRect();
        const btnRect = activeBtn.getBoundingClientRect();
        const top = (btnRect.top - navRect.top) + nav.scrollTop;
        const height = btnRect.height;

        if (!animate) {
            const prev = indicator.style.transition;
            indicator.style.transition = 'none';
            indicator.style.height = height + 'px';
            indicator.style.transform = `translateY(${top}px)`;
            void indicator.offsetHeight;
            indicator.style.transition = prev;
        } else {
            indicator.style.height = height + 'px';
            indicator.style.transform = `translateY(${top}px)`;
        }
    }

    function render(container, opts) {
        const nextJlpt = window.SRSEngine.getNextJLPTDate();
        const daysToJlpt = Math.ceil((nextJlpt.date - new Date()) / (1000 * 60 * 60 * 24));

        container.innerHTML = `
            <div class="jlpt-workspace">
                <div class="jlpt-shell">
                    <aside id="jlpt-sidebar" class="jlpt-sidebar ${sidebarCollapsed ? 'collapsed' : ''}">
                        <div class="px-4 pt-4 pb-3 border-b border-white/15 flex items-center justify-between gap-2">
                            <div class="flex items-center gap-2.5 min-w-0">
                                <div class="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center font-bold font-jp text-sm shrink-0">
                                    あ
                                </div>
                                <div class="user-meta min-w-0">
                                    <h2 class="jlpt-brand-title text-xs font-bold truncate">Luyện thi JLPT</h2>
                                    <p class="jlpt-brand-sub text-[10px] truncate">Không gian tập trung</p>
                                </div>
                            </div>
                            <button id="jlpt-sidebar-collapse-btn" class="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white/85 hover:text-white hidden md:inline-flex items-center justify-center transition-transform hover:scale-110 active:scale-95 shrink-0" title="Thu gọn / Mở rộng">
                                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m11 17-5-5 5-5M18 17l-5-5 5-5"/></svg>
                            </button>
                        </div>

                        <nav id="jlpt-nav">
                            <div id="jlpt-active-indicator" class="jlpt-active-indicator"></div>

                            <a href="#dashboard" class="sidebar-item" title="Quay lại HUST Hub">
                                <span class="sidebar-item-left">
                                    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
                                    <span class="sidebar-label truncate">Quay lại HUST Hub</span>
                                </span>
                            </a>

                            <div class="sidebar-section-title">Học bảng chữ cái</div>
                            <button type="button" class="jp-sec-btn sidebar-item ${currentSection === 'alphabet' ? 'active' : ''}" data-sec="alphabet">
                                <span class="sidebar-item-left">
                                    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/></svg>
                                    <span class="sidebar-label truncate">Bảng chữ cái</span>
                                </span>
                                <span class="jlpt-pill-badge">71</span>
                            </button>
                            <button type="button" class="jp-sec-btn sidebar-item ${currentSection === 'reflex' ? 'active' : ''}" data-sec="reflex">
                                <span class="sidebar-item-left">
                                    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                                    <span class="sidebar-label truncate">Phản xạ Chữ cái</span>
                                </span>
                                <span class="jlpt-pill-badge">∞</span>
                            </button>

                            <div class="sidebar-section-title">Luyện thi JLPT N3 / N4</div>
                            <button type="button" class="jp-sec-btn sidebar-item ${currentSection === 'vocab' ? 'active' : ''}" data-sec="vocab">
                                <span class="sidebar-item-left">
                                    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/></svg>
                                    <span class="sidebar-label truncate">Từ vựng · 語彙</span>
                                </span>
                                <span class="jlpt-pill-badge">${(window.JLPT_VOCAB_DATA || []).length}</span>
                            </button>
                            <button type="button" class="jp-sec-btn sidebar-item ${currentSection === 'grammar' ? 'active' : ''}" data-sec="grammar">
                                <span class="sidebar-item-left">
                                    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
                                    <span class="sidebar-label truncate">Ngữ pháp · 文法</span>
                                </span>
                                <span class="jlpt-pill-badge">${(window.JLPT_GRAMMAR_DATA || []).length}</span>
                            </button>
                            <button type="button" class="jp-sec-btn sidebar-item ${currentSection === 'reading' ? 'active' : ''}" data-sec="reading">
                                <span class="sidebar-item-left">
                                    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                                    <span class="sidebar-label truncate">Đọc hiểu · 読解</span>
                                </span>
                            </button>
                            <button type="button" class="jp-sec-btn sidebar-item ${currentSection === 'listening' ? 'active' : ''}" data-sec="listening">
                                <span class="sidebar-item-left">
                                    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>
                                    <span class="sidebar-label truncate">Nghe hiểu · 聴解</span>
                                </span>
                            </button>
                        </nav>

                        <button id="btn-jlpt-open-ai" type="button" class="jlpt-ai-card">
                            <span class="flex items-center gap-2.5 min-w-0">
                                <span class="w-7 h-7 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
                                    ${window.getIcon('sparkles')}
                                </span>
                                <span class="user-meta text-left min-w-0">
                                    <span class="block text-xs font-bold text-white truncate">Trợ lý AI</span>
                                    <span class="block text-[10px] text-white/60 truncate">Giải thích ngữ pháp</span>
                                </span>
                            </span>
                            <span class="sidebar-badge font-mono text-[10px] font-bold bg-amber-400 text-stone-950 px-2 py-0.5 rounded-full shrink-0">Ctrl+K</span>
                        </button>
                    </aside>

                    <div class="jlpt-main-wrapper">
                        <header class="jlpt-topbar">
                            <div class="flex items-center gap-3 min-w-0">
                                <button id="jlpt-mobile-menu-btn" type="button" class="ui-button-icon md:hidden" title="Mở menu JLPT">
                                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" x2="21" y1="12" y2="12"/><line x1="3" x2="21" y1="6" y2="6"/><line x1="3" x2="21" y1="18" y2="18"/></svg>
                                </button>
                                <div class="min-w-0">
                                    <h1 id="jlpt-topbar-title" class="text-sm font-bold text-[var(--text-primary)] truncate">${SECTION_TITLES[currentSection] || 'Luyện thi JLPT'}</h1>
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
                            <div id="jp-content-area" class="w-full max-w-[1440px] mx-auto space-y-5">
                                <div class="jlpt-kpi-grid">
                                    <div class="jlpt-kpi-card">
                                        <div class="flex items-center justify-between">
                                            <div class="flex items-center gap-2.5">
                                                <span class="jlpt-kpi-icon">
                                                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/></svg>
                                                </span>
                                                <span class="text-xs font-medium text-[var(--text-secondary)]">Kho Từ Vựng JLPT</span>
                                            </div>
                                            <span class="ui-badge text-[10px]">N3 · N4</span>
                                        </div>
                                        <div class="flex items-baseline gap-2.5">
                                            <span class="text-2xl font-bold text-[var(--text-primary)] font-mono">${(window.JLPT_VOCAB_DATA || []).length}</span>
                                            <span class="jlpt-kpi-pill">SRS Anki</span>
                                            <span class="text-[11px] text-[var(--text-muted)] truncate">Shin Kanzen · Soumatome</span>
                                        </div>
                                    </div>

                                    <div class="jlpt-kpi-card">
                                        <div class="flex items-center justify-between">
                                            <div class="flex items-center gap-2.5">
                                                <span class="jlpt-kpi-icon">
                                                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
                                                </span>
                                                <span class="text-xs font-medium text-[var(--text-secondary)]">Mẫu Ngữ Pháp</span>
                                            </div>
                                            <span class="ui-badge text-[10px]">Chuẩn thi</span>
                                        </div>
                                        <div class="flex items-baseline gap-2.5">
                                            <span class="text-2xl font-bold text-[var(--text-primary)] font-mono">${(window.JLPT_GRAMMAR_DATA || []).length}</span>
                                            <span class="jlpt-kpi-pill">N3 / N4</span>
                                            <span class="text-[11px] text-[var(--text-muted)] truncate">Cấu trúc &amp; ví dụ thực tế</span>
                                        </div>
                                    </div>

                                    <div class="jlpt-kpi-card">
                                        <div class="flex items-center justify-between">
                                            <div class="flex items-center gap-2.5">
                                                <span class="jlpt-kpi-icon">
                                                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                                </span>
                                                <span class="text-xs font-medium text-[var(--text-secondary)]">${nextJlpt.label}</span>
                                            </div>
                                            <span class="ui-badge yellow text-[10px]">Mục tiêu</span>
                                        </div>
                                        <div class="flex items-baseline gap-2.5">
                                            <span class="text-2xl font-bold text-[var(--text-primary)] font-mono">${daysToJlpt}</span>
                                            <span class="text-xs font-semibold text-[var(--text-secondary)]">ngày còn lại</span>
                                        </div>
                                    </div>
                                </div>

                                <div id="jp-section-body">
                                    ${renderSectionContent()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Sync indicator after layout settles
        requestAnimationFrame(() => syncIndicator(false));

        const reRenderBody = () => {
            const bodyEl = document.getElementById('jp-section-body');
            if (bodyEl) {
                bodyEl.innerHTML = renderSectionContent();
                attachInteractiveEvents(reRenderBody);
            }
        };

        document.getElementById('jlpt-sidebar-collapse-btn')?.addEventListener('click', () => {
            sidebarCollapsed = !sidebarCollapsed;
            document.getElementById('jlpt-sidebar')?.classList.toggle('collapsed', sidebarCollapsed);
            setTimeout(() => {
                syncIndicator(false);
                if (currentSection === 'alphabet') window.dispatchEvent(new Event('resize'));
            }, 190);
        });

        document.getElementById('jlpt-mobile-menu-btn')?.addEventListener('click', () => {
            document.getElementById('jlpt-sidebar')?.classList.toggle('mobile-open');
        });

        document.querySelectorAll('.jp-sec-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const nextSec = btn.getAttribute('data-sec');
                if (!nextSec || nextSec === currentSection) {
                    document.getElementById('jlpt-sidebar')?.classList.remove('mobile-open');
                    return;
                }
                currentSection = nextSec;
                document.getElementById('jlpt-sidebar')?.classList.remove('mobile-open');

                document.querySelectorAll('.jp-sec-btn').forEach(b => {
                    b.classList.toggle('active', b.getAttribute('data-sec') === currentSection);
                });
                syncIndicator(true);

                const titleEl = document.getElementById('jlpt-topbar-title');
                if (titleEl) titleEl.textContent = SECTION_TITLES[currentSection] || 'Luyện thi JLPT';

                reRenderBody();
            });
        });

        document.getElementById('btn-import-jp-csv')?.addEventListener('click', () => opts?.onOpenCsv?.());
        document.getElementById('btn-jlpt-open-ai')?.addEventListener('click', () => opts?.onOpenAi?.());

        attachInteractiveEvents(reRenderBody);
    }

    window.JapaneseUI = { render };
})();
