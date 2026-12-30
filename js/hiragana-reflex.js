/**
 * Luyện Phản Xạ Chữ Cái Tiếng Nhật — Vô Hạn & Đa Chế Độ
 * - Hỗ trợ: Hiragana, Katakana, hoặc Cả hai
 * - Nhóm âm: Cơ bản (46), Âm đục/Bán đục (Dakuten/Handakuten), Âm ghép (Yoon)
 * - Sinh từ ngẫu nhiên vô hạn (1, 2, 3 âm tiết hoặc hỗn hợp, kể cả từ không cần nghĩa)
 * - 3 Kiểu luyện tập: Trắc nghiệm Romaji | Nghe âm chọn Kana | Gõ Romaji trực tiếp
 * - Tùy chọn phông chữ Nhật mượt mà: Zen Maru Gothic, Klee One (viết tay), Noto Sans JP
 */
(function () {
    'use strict';

    // 1. DỮ LIỆU CHỮ CÁI ĐẦY ĐỦ (HIRAGANA & KATAKANA)
    const BASIC_KANA = [
        { h: 'あ', k: 'ア', r: 'a', conf: ['o', 'no', 'me'] },
        { h: 'い', k: 'イ', r: 'i', conf: ['ri', 'ko', 'hi'] },
        { h: 'う', k: 'ウ', r: 'u', conf: ['ra', 'tsu', 'wa'] },
        { h: 'え', k: 'エ', r: 'e', conf: ['n', 'so', 'ko'] },
        { h: 'お', k: 'オ', r: 'o', conf: ['a', 'mu', 'su'] },

        { h: 'か', k: 'カ', r: 'ka', conf: ['ga', 'ya', 'ki'] },
        { h: 'き', k: 'キ', r: 'ki', conf: ['sa', 'chi', 'gi'] },
        { h: 'く', k: 'ク', r: 'ku', conf: ['he', 'te', 'ke'] },
        { h: 'け', k: 'ケ', r: 'ke', conf: ['ha', 'ni', 'ku'] },
        { h: 'こ', k: 'コ', r: 'ko', conf: ['ni', 'go', 'to'] },

        { h: 'さ', k: 'サ', r: 'sa', conf: ['chi', 'ki', 'za'] },
        { h: 'し', k: 'シ', r: 'shi', conf: ['tsu', 'so', 'ji'] },
        { h: 'す', k: 'ス', r: 'su', conf: ['mu', 'ru', 'zu'] },
        { h: 'せ', k: 'セ', r: 'se', conf: ['sa', 'ze', 'te'] },
        { h: 'そ', k: 'ソ', r: 'so', conf: ['n', 'ro', 'zo'] },

        { h: 'た', k: 'タ', r: 'ta', conf: ['na', 'da', 'ka'] },
        { h: 'ち', k: 'チ', r: 'chi', conf: ['sa', 'ta', 'tsu'] },
        { h: 'つ', k: 'ツ', r: 'tsu', conf: ['shi', 'su', 'no'] },
        { h: 'て', k: 'テ', r: 'te', conf: ['de', 'to', 'so'] },
        { h: 'と', k: 'ト', r: 'to', conf: ['do', 'te', 'ko'] },

        { h: 'な', k: 'ナ', r: 'na', conf: ['ta', 'ha', 'ma'] },
        { h: 'に', k: 'ニ', r: 'ni', conf: ['ko', 'ke', 'ta'] },
        { h: 'ぬ', k: 'ヌ', r: 'nu', conf: ['ne', 'me', 'no'] },
        { h: 'ね', k: 'ネ', r: 'ne', conf: ['nu', 're', 'wa'] },
        { h: 'の', k: 'ノ', r: 'no', conf: ['me', 'nu', 'a'] },

        { h: 'は', k: 'ハ', r: 'ha', conf: ['ho', 'ba', 'pa'] },
        { h: 'ひ', k: 'ヒ', r: 'hi', conf: ['bi', 'pi', 'ni'] },
        { h: 'ふ', k: 'フ', r: 'fu', conf: ['bu', 'pu', 'hu'] },
        { h: 'へ', k: 'ヘ', r: 'he', conf: ['be', 'pe', 'ku'] },
        { h: 'ほ', k: 'ホ', r: 'ho', conf: ['ma', 'ha', 'bo'] },

        { h: 'ま', k: 'マ', r: 'ma', conf: ['ho', 'mo', 'ha'] },
        { h: 'み', k: 'ミ', r: 'mi', conf: ['mu', 'me', 'ni'] },
        { h: 'む', k: 'ム', r: 'mu', conf: ['su', 'ma', 'o'] },
        { h: 'め', k: 'メ', r: 'me', conf: ['nu', 'a', 'no'] },
        { h: 'も', k: 'モ', r: 'mo', conf: ['ma', 'ho', 'shi'] },

        { h: 'や', k: 'ヤ', r: 'ya', conf: ['ka', 'yu', 'yo'] },
        { h: 'ゆ', k: 'ユ', r: 'yu', conf: ['ya', 'yo', 'ko'] },
        { h: 'よ', k: 'ヨ', r: 'yo', conf: ['ya', 'yu', 'ma'] },

        { h: 'ら', k: 'ラ', r: 'ra', conf: ['ru', 'ro', 'ri'] },
        { h: 'り', k: 'リ', r: 'ri', conf: ['i', 're', 'ra'] },
        { h: 'る', k: 'ル', r: 'ru', conf: ['ro', 'ra', 're'] },
        { h: 'れ', k: 'レ', r: 're', conf: ['wa', 'ne', 'ri'] },
        { h: 'ろ', k: 'ロ', r: 'ro', conf: ['ru', 'so', 'ra'] },

        { h: 'わ', k: 'ワ', r: 'wa', conf: ['re', 'ne', 'o'] },
        { h: 'を', k: 'ヲ', r: 'wo', conf: ['o', 'wa', 'no'] },
        { h: 'ん', k: 'ン', r: 'n', conf: ['so', 'shi', 'no'], noStart: true }
    ];

    const DAKUTEN_KANA = [
        { h: 'が', k: 'ガ', r: 'ga', conf: ['ka', 'da', 'za'] },
        { h: 'ぎ', k: 'ギ', r: 'gi', conf: ['ki', 'ji', 'bi'] },
        { h: 'ぐ', k: 'グ', r: 'gu', conf: ['ku', 'zu', 'bu'] },
        { h: 'げ', k: 'ゲ', r: 'ge', conf: ['ke', 'de', 'ze'] },
        { h: 'ご', k: 'ゴ', r: 'go', conf: ['ko', 'do', 'zo'] },

        { h: 'ざ', k: 'ザ', r: 'za', conf: ['sa', 'da', 'ga'] },
        { h: 'じ', k: 'ジ', r: 'ji', conf: ['shi', 'chi', 'gi'] },
        { h: 'ず', k: 'ズ', r: 'zu', conf: ['su', 'tsu', 'gu'] },
        { h: 'ぜ', k: 'ゼ', r: 'ze', conf: ['se', 'de', 'ge'] },
        { h: 'ぞ', k: 'ゾ', r: 'zo', conf: ['so', 'do', 'go'] },

        { h: 'だ', k: 'ダ', r: 'da', conf: ['ta', 'ga', 'za'] },
        { h: 'ぢ', k: 'ヂ', r: 'ji', conf: ['chi', 'shi', 'gi'] },
        { h: 'づ', k: 'ヅ', r: 'zu', conf: ['tsu', 'su', 'gu'] },
        { h: 'で', k: 'デ', r: 'de', conf: ['te', 'ge', 'ze'] },
        { h: 'ど', k: 'ド', r: 'do', conf: ['to', 'go', 'zo'] },

        { h: 'ば', k: 'バ', r: 'ba', conf: ['pa', 'ha', 'da'] },
        { h: 'び', k: 'ビ', r: 'bi', conf: ['pi', 'hi', 'gi'] },
        { h: 'ぶ', k: 'ブ', r: 'bu', conf: ['pu', 'fu', 'gu'] },
        { h: 'べ', k: 'ベ', r: 'be', conf: ['pe', 'he', 'de'] },
        { h: 'ぼ', k: 'ボ', r: 'bo', conf: ['po', 'ho', 'do'] },

        { h: 'ぱ', k: 'パ', r: 'pa', conf: ['ba', 'ha', 'ma'] },
        { h: 'ぴ', k: 'ピ', r: 'pi', conf: ['bi', 'hi', 'mi'] },
        { h: 'ぷ', k: 'プ', r: 'pu', conf: ['bu', 'fu', 'mu'] },
        { h: 'ぺ', k: 'ペ', r: 'pe', conf: ['be', 'he', 'me'] },
        { h: 'ぽ', k: 'ポ', r: 'po', conf: ['bo', 'ho', 'mo'] }
    ];

    const YOON_KANA = [
        { h: 'きゃ', k: 'キャ', r: 'kya', conf: ['kyu', 'kyo', 'gya'] },
        { h: 'きゅ', k: 'キュ', r: 'kyu', conf: ['kya', 'kyo', 'gyu'] },
        { h: 'きょ', k: 'キョ', r: 'kyo', conf: ['kya', 'kyu', 'gyo'] },

        { h: 'しゃ', k: 'シャ', r: 'sha', conf: ['shu', 'sho', 'cha'] },
        { h: 'しゅ', k: 'シュ', r: 'shu', conf: ['sha', 'sho', 'chu'] },
        { h: 'しょ', k: 'ショ', r: 'sho', conf: ['sha', 'shu', 'cho'] },

        { h: 'ちゃ', k: 'チャ', r: 'cha', conf: ['chu', 'cho', 'sha'] },
        { h: 'ちゅ', k: 'チュ', r: 'chu', conf: ['cha', 'cho', 'shu'] },
        { h: 'ちょ', k: 'チョ', r: 'cho', conf: ['cha', 'chu', 'sho'] },

        { h: 'にゃ', k: 'ニャ', r: 'nya', conf: ['nyu', 'nyo', 'mya'] },
        { h: 'にゅ', k: 'ニュ', r: 'nyu', conf: ['nya', 'nyo', 'myu'] },
        { h: 'にょ', k: 'ニョ', r: 'nyo', conf: ['nya', 'nyu', 'myo'] },

        { h: 'ひゃ', k: 'ヒャ', r: 'hya', conf: ['hyu', 'hyo', 'bya'] },
        { h: 'ひゅ', k: 'ヒュ', r: 'hyu', conf: ['hya', 'hyo', 'byu'] },
        { h: 'ひょ', k: 'ヒョ', r: 'hyo', conf: ['hya', 'hyu', 'byo'] },

        { h: 'みゃ', k: 'ミャ', r: 'mya', conf: ['myu', 'myo', 'nya'] },
        { h: 'みゅ', k: 'ミュ', r: 'myu', conf: ['mya', 'myo', 'nyu'] },
        { h: 'みょ', k: 'ミョ', r: 'myo', conf: ['mya', 'myu', 'nyo'] },

        { h: 'りゃ', k: 'リャ', r: 'rya', conf: ['ryu', 'ryo', 'kya'] },
        { h: 'りゅ', k: 'リュ', r: 'ryu', conf: ['rya', 'ryo', 'kyu'] },
        { h: 'りょ', k: 'リョ', r: 'ryo', conf: ['rya', 'ryu', 'kyo'] },

        { h: 'ぎゃ', k: 'ギャ', r: 'gya', conf: ['gyu', 'gyo', 'kya'] },
        { h: 'ぎゅ', k: 'ギュ', r: 'gyu', conf: ['gya', 'gyo', 'kyu'] },
        { h: 'ぎょ', k: 'ギョ', r: 'gyo', conf: ['gya', 'gyu', 'kyo'] },

        { h: 'じゃ', k: 'ジャ', r: 'ja', conf: ['ju', 'jo', 'sha'] },
        { h: 'じゅ', k: 'ジュ', r: 'ju', conf: ['ja', 'jo', 'shu'] },
        { h: 'じょ', k: 'ジョ', r: 'jo', conf: ['ja', 'ju', 'sho'] },

        { h: 'びゃ', k: 'ビャ', r: 'bya', conf: ['byu', 'byo', 'pya'] },
        { h: 'びゅ', k: 'ビュ', r: 'byu', conf: ['bya', 'byo', 'pyu'] },
        { h: 'びょ', k: 'ビョ', r: 'byo', conf: ['bya', 'byu', 'pyo'] },

        { h: 'ぴゃ', k: 'ピャ', r: 'pya', conf: ['pyu', 'pyo', 'bya'] },
        { h: 'ぴゅ', k: 'ピュ', r: 'pyu', conf: ['pya', 'pyo', 'byu'] },
        { h: 'ぴょ', k: 'ピョ', r: 'pyo', conf: ['pya', 'pyu', 'byo'] }
    ];

    const FONT_OPTIONS = {
        zen: { label: 'Mềm mại (Zen Maru)', family: "'Zen Maru Gothic', 'Noto Sans JP', sans-serif", weight: '500' },
        klee: { label: 'Viết tay (Klee One)', family: "'Klee One', 'Zen Maru Gothic', sans-serif", weight: '600' },
        noto: { label: 'Chuẩn sách (Noto Sans)', family: "'Noto Sans JP', sans-serif", weight: '500' }
    };

    // Cấu hình linh hoạt
    let config = {
        script: 'hira',        // 'hira' | 'kata' | 'both'
        includeBasic: true,
        includeDakuten: false,
        includeYoon: false,
        wordLength: 'mix',     // '1' | '2' | '3' | 'mix'
        questionLimit: 'inf',  // 'inf' | '20' | '50' | '100'
        practiceMode: 'quiz_romaji', // 'quiz_romaji' | 'listen_kana' | 'type_romaji'
        fontStyle: 'zen'       // 'zen' | 'klee' | 'noto'
    };

    let phase = 'setup'; // 'setup' | 'quiz' | 'result'
    let retryQueue = [];
    let currentQuestion = null;
    let questionStartTime = 0;
    let totalReactionMs = 0;
    let answeredCount = 0;
    let score = 0;
    let streak = 0;
    let bestStreak = 0;
    let wrongAnswers = [];
    let isAnswered = false;
    let autoPlayEnabled = true;
    let speechRate = 0.85;
    let autoNextTimer = null;
    let jpVoice = null;
    let keyListenerBound = false;

    function loadJapaneseVoice() {
        if (!('speechSynthesis' in window)) return;
        const voices = window.speechSynthesis.getVoices();
        jpVoice = voices.find(v => v.lang === 'ja-JP' && v.name.includes('Google')) ||
                  voices.find(v => v.lang === 'ja-JP' || v.lang === 'ja_JP') ||
                  voices.find(v => v.lang.startsWith('ja'));
    }

    if ('speechSynthesis' in window) {
        loadJapaneseVoice();
        window.speechSynthesis.onvoiceschanged = loadJapaneseVoice;
    }

    function speakText(text) {
        if (!('speechSynthesis' in window) || !text) return;
        try {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'ja-JP';
            if (jpVoice) utterance.voice = jpVoice;
            utterance.rate = speechRate;
            utterance.pitch = 1.0;

            const replayBtn = document.getElementById('reflex-replay-btn');
            utterance.onstart = () => replayBtn?.classList.add('speaking-ring');
            utterance.onend = () => replayBtn?.classList.remove('speaking-ring');
            utterance.onerror = () => replayBtn?.classList.remove('speaking-ring');
            window.speechSynthesis.speak(utterance);
        } catch (err) {
            console.warn('Speech synthesis error:', err);
        }
    }

    function shuffleArray(arr) {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function pickRandom(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function getActivePool() {
        let pool = [];
        if (config.includeBasic) {
            pool = pool.concat(BASIC_KANA.map(item => ({ ...item, group: 'Cơ bản' })));
        }
        if (config.includeDakuten) {
            pool = pool.concat(DAKUTEN_KANA.map(item => ({ ...item, group: 'Âm đục / Bán đục' })));
        }
        if (config.includeYoon) {
            pool = pool.concat(YOON_KANA.map(item => ({ ...item, group: 'Âm ghép' })));
        }
        if (pool.length === 0) {
            pool = BASIC_KANA.map(item => ({ ...item, group: 'Cơ bản' }));
        }
        return pool;
    }

    function pickScriptChar(item, forcedScript) {
        const sc = forcedScript || (config.script === 'both' ? (Math.random() < 0.5 ? 'hira' : 'kata') : config.script);
        return {
            kana: sc === 'kata' ? item.k : item.h,
            scriptLabel: sc === 'kata' ? 'Katakana' : 'Hiragana'
        };
    }

    function generateQuestion() {
        if (retryQueue.length > 0) {
            return retryQueue.shift();
        }

        const pool = getActivePool();
        const startPool = pool.filter(x => !x.noStart);
        const safeStartPool = startPool.length > 0 ? startPool : pool;

        let len = 1;
        if (config.wordLength === '1') len = 1;
        else if (config.wordLength === '2') len = 2;
        else if (config.wordLength === '3') len = 3;
        else {
            const r = Math.random();
            len = r < 0.35 ? 1 : (r < 0.72 ? 2 : 3);
        }

        // Trong chế độ kết hợp cả Hira & Kata, giữ 1 từ cùng 1 bảng hoặc xen kẽ tự nhiên
        const wordScript = config.script === 'both' ? (Math.random() < 0.5 ? 'hira' : 'kata') : config.script;

        const chosenItems = [];
        const chosenChars = [];
        for (let i = 0; i < len; i++) {
            const item = i === 0 ? pickRandom(safeStartPool) : pickRandom(pool);
            chosenItems.push(item);
            chosenChars.push(pickScriptChar(item, wordScript));
        }

        const kana = chosenChars.map(c => c.kana).join('');
        const romaji = chosenItems.map(it => it.r).join('');
        const scriptLabel = wordScript === 'kata' ? 'Katakana' : 'Hiragana';
        const groupsUsed = [...new Set(chosenItems.map(it => it.group))].join(' + ');
        const breakdown = chosenItems.map((it, idx) => `${chosenChars[idx].kana} (${it.r})`).join(' + ');

        // Tạo 3 đáp án nhiễu thông minh (cả Romaji và Kana cho chế độ nghe)
        const distractorRomajis = new Set([romaji]);
        const distractorKanas = new Set([kana]);
        let guard = 0;

        while ((distractorRomajis.size < 4 || distractorKanas.size < 4) && guard < 80) {
            guard++;
            const mutIdx = Math.floor(Math.random() * len);
            const targetItem = chosenItems[mutIdx];

            // Ưu tiên lấy âm dễ nhầm (conf) của chữ tại vị trí mutIdx
            let altItem = null;
            if (targetItem.conf && targetItem.conf.length > 0 && Math.random() < 0.75) {
                const altRomaji = pickRandom(targetItem.conf);
                altItem = pool.find(p => p.r === altRomaji) ||
                          BASIC_KANA.find(p => p.r === altRomaji) ||
                          DAKUTEN_KANA.find(p => p.r === altRomaji) ||
                          YOON_KANA.find(p => p.r === altRomaji);
            }
            if (!altItem) {
                altItem = mutIdx === 0 ? pickRandom(safeStartPool) : pickRandom(pool);
            }

            const fakeItems = chosenItems.map((it, i) => (i === mutIdx ? altItem : it));
            const fakeRomaji = fakeItems.map(it => it.r).join('');
            const fakeKana = fakeItems.map(it => (wordScript === 'kata' ? it.k : it.h)).join('');

            if (fakeRomaji !== romaji) distractorRomajis.add(fakeRomaji);
            if (fakeKana !== kana) distractorKanas.add(fakeKana);
        }

        return {
            kana,
            romaji,
            scriptLabel,
            category: `${scriptLabel} • ${groupsUsed}`,
            breakdown,
            romajiOptions: shuffleArray([...distractorRomajis]).slice(0, 4),
            kanaOptions: shuffleArray([...distractorKanas]).slice(0, 4)
        };
    }

    function getFontStyleAttr() {
        const opt = FONT_OPTIONS[config.fontStyle] || FONT_OPTIONS.zen;
        return `font-family: ${opt.family}; font-weight: ${opt.weight};`;
    }

    function renderHtml() {
        return `
            <div class="max-w-3xl mx-auto space-y-4">
                <!-- Top Audio & Font Control Bar -->
                <div class="ui-card flex flex-wrap items-center justify-between gap-3 py-3 px-4">
                    <div class="flex items-center gap-2.5">
                        <div class="w-8 h-8 rounded-[var(--radius)] bg-indigo-600 text-white flex items-center justify-center text-base shrink-0" style="${getFontStyleAttr()}">
                            あ
                        </div>
                        <div>
                            <h2 class="text-sm font-bold text-[var(--text-primary)] leading-tight">Phản Xạ Chữ Cái (Vô Hạn ∞)</h2>
                            <p class="text-[11px] text-[var(--text-muted)]">Sinh từ ngẫu nhiên • Hira / Kata • Âm đục • Âm ghép</p>
                        </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                        <select id="reflex-font-select" class="ui-select text-xs py-1 h-8 w-auto" title="Chọn phông chữ tiếng Nhật">
                            ${Object.entries(FONT_OPTIONS).map(([k, v]) => `
                                <option value="${k}" ${config.fontStyle === k ? 'selected' : ''}>Phông: ${v.label}</option>
                            `).join('')}
                        </select>

                        <button id="reflex-speed-btn" type="button" class="ui-button text-xs font-semibold h-8" title="Đổi tốc độ đọc">
                            <span>Tốc độ:</span>
                            <span id="reflex-speed-label" class="font-mono">${speechRate}x</span>
                        </button>

                        <button id="reflex-autoplay-btn" type="button" class="ui-button text-xs font-semibold h-8 ${autoPlayEnabled ? 'primary' : ''}" title="Tự động đọc khi sang câu mới">
                            <span>Tự đọc: ${autoPlayEnabled ? 'BẬT' : 'TẮT'}</span>
                        </button>
                    </div>
                </div>

                ${phase === 'setup' ? renderSetupScreen() : ''}
                ${phase === 'quiz' ? renderQuizScreen() : ''}
                ${phase === 'result' ? renderResultScreen() : ''}
            </div>
        `;
    }

    function renderSetupScreen() {
        return `
            <div class="ui-card p-5 sm:p-7 space-y-6">
                <div class="text-center space-y-2">
                    <div class="inline-flex items-center justify-center px-5 py-2.5 rounded-2xl bg-indigo-500/10 text-indigo-500 text-3xl sm:text-4xl border border-indigo-500/20" style="${getFontStyleAttr()}">
                        あいう • アイウ
                    </div>
                    <h3 class="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                        Tùy Chỉnh Phòng Luyện Phản Xạ Vô Hạn
                    </h3>
                    <p class="text-xs text-[var(--text-muted)] max-w-lg mx-auto">
                        Chọn bảng chữ, nhóm âm, độ dài từ và kiểu luyện tập phù hợp. Hệ thống tự động sinh câu hỏi không giới hạn!
                    </p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- 1. Bảng chữ cái -->
                    <div class="p-4 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] border border-[var(--border)] space-y-2.5">
                        <div class="text-xs font-bold text-[var(--text-primary)]">1. Bảng chữ cái</div>
                        <div class="grid grid-cols-3 gap-2">
                            ${[
                                { id: 'hira', label: 'Chỉ Hiragana' },
                                { id: 'kata', label: 'Chỉ Katakana' },
                                { id: 'both', label: 'Cả Hira & Kata' }
                            ].map(opt => `
                                <button type="button" class="reflex-cfg-script ui-button text-xs justify-center ${config.script === opt.id ? 'primary' : ''}" data-val="${opt.id}">
                                    ${opt.label}
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    <!-- 2. Nhóm âm -->
                    <div class="p-4 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] border border-[var(--border)] space-y-2.5">
                        <div class="text-xs font-bold text-[var(--text-primary)]">2. Nhóm âm (chọn 1 hoặc nhiều)</div>
                        <div class="grid grid-cols-3 gap-2">
                            <button type="button" id="reflex-toggle-basic" class="ui-button text-xs justify-center ${config.includeBasic ? 'primary' : ''}">
                                Cơ bản (46)
                            </button>
                            <button type="button" id="reflex-toggle-dakuten" class="ui-button text-xs justify-center ${config.includeDakuten ? 'primary' : ''}">
                                Âm đục (が/ぱ)
                            </button>
                            <button type="button" id="reflex-toggle-yoon" class="ui-button text-xs justify-center ${config.includeYoon ? 'primary' : ''}">
                                Âm ghép (きゃ)
                            </button>
                        </div>
                    </div>

                    <!-- 3. Độ dài từ -->
                    <div class="p-4 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] border border-[var(--border)] space-y-2.5">
                        <div class="text-xs font-bold text-[var(--text-primary)]">3. Độ dài từ ngẫu nhiên</div>
                        <div class="grid grid-cols-4 gap-2">
                            ${[
                                { id: '1', label: '1 chữ' },
                                { id: '2', label: '2 âm' },
                                { id: '3', label: '3 âm' },
                                { id: 'mix', label: 'Hỗn hợp' }
                            ].map(opt => `
                                <button type="button" class="reflex-cfg-len ui-button text-xs justify-center ${config.wordLength === opt.id ? 'primary' : ''}" data-val="${opt.id}">
                                    ${opt.label}
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    <!-- 4. Số lượng câu -->
                    <div class="p-4 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] border border-[var(--border)] space-y-2.5">
                        <div class="text-xs font-bold text-[var(--text-primary)]">4. Số lượng câu</div>
                        <div class="grid grid-cols-4 gap-2">
                            ${[
                                { id: 'inf', label: 'Vô hạn ∞' },
                                { id: '20', label: '20 câu' },
                                { id: '50', label: '50 câu' },
                                { id: '100', label: '100 câu' }
                            ].map(opt => `
                                <button type="button" class="reflex-cfg-limit ui-button text-xs justify-center ${config.questionLimit === opt.id ? 'primary' : ''}" data-val="${opt.id}">
                                    ${opt.label}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>

                <!-- 5. Kiểu luyện tập -->
                <div class="p-4 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] border border-[var(--border)] space-y-2.5">
                    <div class="text-xs font-bold text-[var(--text-primary)]">5. Chế độ luyện tập</div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        ${[
                            { id: 'quiz_romaji', title: 'Nhìn chữ → Chọn Romaji', desc: '4 đáp án gây nhiễu thông minh' },
                            { id: 'listen_kana', title: 'Nghe âm → Chọn chữ Kana', desc: 'Luyện tai nghe & nhận diện mặt chữ' },
                            { id: 'type_romaji', title: 'Nhìn chữ → Gõ Romaji', desc: 'Tự gõ phím tốc độ cao' }
                        ].map(m => `
                            <button type="button" class="reflex-cfg-mode p-3 rounded-[var(--radius)] border text-left transition cursor-pointer ${config.practiceMode === m.id ? 'bg-[var(--accent-subtle)] border-[var(--accent)] text-[var(--text-primary)]' : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)]'}" data-val="${m.id}">
                                <div class="text-xs font-bold">${m.title}</div>
                                <div class="text-[11px] text-[var(--text-muted)] mt-0.5">${m.desc}</div>
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div class="flex flex-col items-center gap-2 pt-1">
                    <button id="reflex-start-btn" type="button" class="ui-button primary px-8 py-3 text-sm font-bold cursor-pointer">
                        Bắt Đầu Luyện Phản Xạ →
                    </button>
                    <p class="text-[11px] text-[var(--text-muted)]">
                        Phím tắt: [1 - 4] chọn đáp án • [Space] nghe lại • [Enter] qua câu tiếp
                    </p>
                </div>
            </div>
        `;
    }

    function renderQuizScreen() {
        const q = currentQuestion;
        const isInf = config.questionLimit === 'inf';
        const limitNum = isInf ? 0 : parseInt(config.questionLimit, 10);
        const curNum = answeredCount + (isAnswered ? 0 : 1);
        const percent = isInf ? 100 : Math.min(100, Math.max(2, (answeredCount / limitNum) * 100));
        const avgSec = answeredCount > 0 ? (totalReactionMs / answeredCount / 1000).toFixed(2) : '0.00';

        const isListenMode = config.practiceMode === 'listen_kana';
        const isTypeMode = config.practiceMode === 'type_romaji';

        return `
            <div class="space-y-4">
                <!-- Progress & Stats Bar -->
                <div class="ui-card p-3.5 sm:p-4 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                        <div class="flex items-center gap-2">
                            <button id="reflex-back-setup-btn" type="button" class="ui-button text-[11px] py-1 px-2.5 h-7">
                                ⚙ Đổi chế độ
                            </button>
                            <span class="text-[var(--text-secondary)]">
                                Câu <span class="text-[var(--accent)] font-extrabold text-sm">${curNum}</span> ${isInf ? '/ ∞' : `/ ${limitNum}`}
                            </span>
                        </div>
                        <div class="flex items-center gap-2.5">
                            <span class="text-[11px] font-mono text-[var(--text-muted)] hidden sm:inline">TB: ${avgSec}s/câu</span>
                            <span class="text-amber-500 font-mono">Chuỗi: <span id="reflex-streak">${streak}</span></span>
                            <span class="ui-badge green">Đúng: <span id="reflex-score">${score}</span></span>
                            <button id="reflex-finish-btn" type="button" class="ui-button text-[11px] py-1 px-2.5 h-7">
                                Kết thúc
                            </button>
                        </div>
                    </div>
                    <div class="w-full h-2 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                        <div class="h-full bg-[var(--accent)] rounded-full transition-all duration-300" style="width: ${percent}%"></div>
                    </div>
                </div>

                <!-- Main Prompt Card -->
                <div class="ui-card p-6 sm:p-8 text-center space-y-4">
                    <div class="flex items-center justify-between">
                        <span class="ui-badge">${q.category}</span>
                        <span id="reflex-meaning-hint" class="text-xs font-medium text-[var(--text-muted)] font-mono"></span>
                    </div>

                    ${isListenMode ? `
                        <div class="py-4 space-y-3">
                            <p class="text-xs text-[var(--text-muted)]">Nghe phát âm tiếng Nhật và chọn mặt chữ đúng bên dưới</p>
                            <div id="reflex-listen-reveal" class="text-5xl sm:text-7xl text-[var(--text-primary)] tracking-wider select-none min-h-[76px] flex items-center justify-center" style="${getFontStyleAttr()}">
                                🔊 ?
                            </div>
                        </div>
                    ` : `
                        <div class="py-3">
                            <div class="${q.kana.length >= 3 ? 'text-5xl sm:text-7xl' : 'text-6xl sm:text-8xl'} text-[var(--text-primary)] tracking-wider select-none leading-snug" style="${getFontStyleAttr()}">
                                ${q.kana}
                            </div>
                        </div>
                    `}

                    <div class="flex justify-center">
                        <button id="reflex-replay-btn" type="button" class="ui-button relative px-5 py-2 text-xs font-bold">
                            <span>🔊 Nghe phát âm</span>
                            <span class="hidden sm:inline font-mono text-[10px] text-[var(--text-muted)] ml-1">[Space]</span>
                        </button>
                    </div>
                </div>

                <!-- Answer Area -->
                ${isTypeMode ? `
                    <form id="reflex-type-form" class="ui-card p-4 flex items-center gap-2.5">
                        <input id="reflex-type-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
                            placeholder="Gõ phiên âm Romaji (vd: sakura, gya, tsu)..."
                            class="ui-input font-mono text-base sm:text-lg text-center flex-1" />
                        <button type="submit" class="ui-button primary px-5 py-2.5 text-sm font-bold shrink-0">
                            Kiểm tra
                        </button>
                    </form>
                ` : `
                    <div id="reflex-options-grid" class="grid grid-cols-2 gap-3">
                        ${(isListenMode ? q.kanaOptions : q.romajiOptions).map((opt, idx) => `
                            <button type="button" class="reflex-option-btn ui-card p-4 sm:p-5 flex items-center justify-center relative hover:border-[var(--accent)] transition-all cursor-pointer ${isListenMode ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl font-bold'} text-[var(--text-primary)]" style="${isListenMode ? getFontStyleAttr() : ''}" data-value="${opt}">
                                <span class="absolute left-3.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded bg-[var(--bg-subtle)] text-[var(--text-muted)] text-xs font-mono font-bold flex items-center justify-center">
                                    ${idx + 1}
                                </span>
                                <span>${opt}</span>
                            </button>
                        `).join('')}
                    </div>
                `}

                <!-- Feedback Box -->
                <div id="reflex-feedback-box" class="hidden ui-card p-4 border">
                    <div class="flex items-start justify-between gap-3">
                        <div>
                            <p id="reflex-feedback-title" class="font-bold text-sm"></p>
                            <p id="reflex-feedback-tip" class="text-xs mt-1 opacity-90 font-mono"></p>
                        </div>
                        <button id="reflex-next-btn" type="button" class="ui-button primary text-xs shrink-0">
                            Tiếp theo →
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    function renderResultScreen() {
        const total = answeredCount || 1;
        const accuracy = Math.round((score / total) * 100);
        const avgSec = answeredCount > 0 ? (totalReactionMs / answeredCount / 1000).toFixed(2) : '0.00';

        return `
            <div class="ui-card p-6 sm:p-8 text-center space-y-6">
                <div class="space-y-1">
                    <h3 class="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">Kết Quả Luyện Phản Xạ</h3>
                    <p class="text-xs sm:text-sm text-[var(--text-muted)]">Tốc độ phản xạ trung bình: <strong class="text-[var(--text-primary)]">${avgSec}s / câu</strong></p>
                </div>

                <div class="grid grid-cols-3 gap-3">
                    <div class="p-3.5 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] border border-[var(--border)]">
                        <div class="text-[11px] text-[var(--text-muted)] font-semibold mb-1">Điểm số</div>
                        <div class="text-xl sm:text-2xl font-black text-[var(--accent)]">${score}/${answeredCount}</div>
                    </div>
                    <div class="p-3.5 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] border border-[var(--border)]">
                        <div class="text-[11px] text-[var(--text-muted)] font-semibold mb-1">Chính xác</div>
                        <div class="text-xl sm:text-2xl font-black text-emerald-500">${accuracy}%</div>
                    </div>
                    <div class="p-3.5 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] border border-[var(--border)]">
                        <div class="text-[11px] text-[var(--text-muted)] font-semibold mb-1">Chuỗi đúng nhất</div>
                        <div class="text-xl sm:text-2xl font-black text-amber-500">${bestStreak}</div>
                    </div>
                </div>

                ${wrongAnswers.length > 0 ? `
                    <div class="text-left space-y-2.5">
                        <div class="flex items-center justify-between">
                            <h4 class="text-xs font-bold text-[var(--text-primary)]">Các chữ/từ bị nhầm (${wrongAnswers.length}):</h4>
                            <span class="text-[11px] text-[var(--text-muted)]">Bấm vào từng thẻ để nghe lại</span>
                        </div>
                        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
                            ${wrongAnswers.map(item => `
                                <button type="button" class="reflex-wrong-card p-3 rounded-[var(--radius)] bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-left transition flex items-center justify-between cursor-pointer" data-kana="${item.kana}">
                                    <div>
                                        <div class="text-lg text-[var(--text-primary)]" style="${getFontStyleAttr()}">${item.kana}</div>
                                        <div class="text-xs font-bold text-rose-500 font-mono">${item.romaji}</div>
                                    </div>
                                    <span class="text-xs">🔊</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <div class="flex flex-wrap items-center justify-center gap-3">
                    <button id="reflex-back-setup-btn" type="button" class="ui-button px-5 py-2.5 text-xs font-bold">
                        ⚙ Đổi chế độ
                    </button>
                    ${wrongAnswers.length > 0 ? `
                        <button id="reflex-retry-wrong-btn" type="button" class="ui-button px-5 py-2.5 text-xs font-bold bg-rose-600 text-white border-rose-600 hover:bg-rose-700">
                            Ôn lại các câu sai (${wrongAnswers.length})
                        </button>
                    ` : ''}
                    <button id="reflex-restart-btn" type="button" class="ui-button primary px-5 py-2.5 text-xs font-bold">
                        Luyện tiếp phiên mới →
                    </button>
                </div>
            </div>
        `;
    }

    function rerenderSection() {
        const area = document.getElementById('jp-content-area');
        if (!area) return;
        area.innerHTML = renderHtml();
        attachEvents();
    }

    function startQuiz(onlyWrong = false) {
        clearTimeout(autoNextTimer);
        loadJapaneseVoice();
        retryQueue = onlyWrong && wrongAnswers.length > 0 ? shuffleArray(wrongAnswers) : [];
        answeredCount = 0;
        score = 0;
        streak = 0;
        bestStreak = 0;
        totalReactionMs = 0;
        if (!onlyWrong) wrongAnswers = [];
        else wrongAnswers = [];

        isAnswered = false;
        phase = 'quiz';
        loadNextQuestion();
    }

    function loadNextQuestion() {
        clearTimeout(autoNextTimer);
        const limitNum = config.questionLimit === 'inf' ? Infinity : parseInt(config.questionLimit, 10);
        if (answeredCount >= limitNum && retryQueue.length === 0) {
            phase = 'result';
            rerenderSection();
            return;
        }

        currentQuestion = generateQuestion();
        isAnswered = false;
        questionStartTime = performance.now();
        rerenderSection();

        if (config.practiceMode === 'type_romaji') {
            setTimeout(() => document.getElementById('reflex-type-input')?.focus(), 40);
        }

        if ((autoPlayEnabled || config.practiceMode === 'listen_kana') && currentQuestion) {
            setTimeout(() => speakText(currentQuestion.kana), 80);
        }
    }

    function submitAnswer(userVal, clickedBtn = null) {
        if (isAnswered || !currentQuestion) return;
        isAnswered = true;
        answeredCount++;
        totalReactionMs += Math.max(0, performance.now() - questionStartTime);

        const q = currentQuestion;
        const isListenMode = config.practiceMode === 'listen_kana';
        const expected = isListenMode ? q.kana : q.romaji;
        const normalizedUser = String(userVal || '').trim().toLowerCase();
        const isCorrect = isListenMode ? (userVal === expected) : (normalizedUser === expected);

        const meaningEl = document.getElementById('reflex-meaning-hint');
        if (meaningEl) meaningEl.textContent = q.breakdown;

        const revealEl = document.getElementById('reflex-listen-reveal');
        if (revealEl) {
            revealEl.textContent = `${q.kana} (${q.romaji})`;
        }

        document.querySelectorAll('.reflex-option-btn').forEach(btn => {
            btn.disabled = true;
            const val = btn.getAttribute('data-value');
            if (val === expected) {
                btn.style.backgroundColor = '#10b981';
                btn.style.borderColor = '#059669';
                btn.style.color = '#ffffff';
            } else if (btn === clickedBtn && !isCorrect) {
                btn.style.backgroundColor = '#f43f5e';
                btn.style.borderColor = '#e11d48';
                btn.style.color = '#ffffff';
            } else {
                btn.style.opacity = '0.55';
            }
        });

        const feedbackBox = document.getElementById('reflex-feedback-box');
        const feedbackTitle = document.getElementById('reflex-feedback-title');
        const feedbackTip = document.getElementById('reflex-feedback-tip');

        if (isCorrect) {
            score++;
            streak++;
            if (streak > bestStreak) bestStreak = streak;
            const scoreEl = document.getElementById('reflex-score');
            const streakEl = document.getElementById('reflex-streak');
            if (scoreEl) scoreEl.textContent = score;
            if (streakEl) streakEl.textContent = streak;

            if (feedbackBox && feedbackTitle && feedbackTip) {
                feedbackBox.classList.remove('hidden');
                feedbackBox.style.borderColor = '#10b981';
                feedbackTitle.textContent = `✅ Chính xác! "${q.kana}" = "${q.romaji}"`;
                feedbackTip.textContent = q.breakdown;
            }
            autoNextTimer = setTimeout(loadNextQuestion, 850);
        } else {
            streak = 0;
            const streakEl = document.getElementById('reflex-streak');
            if (streakEl) streakEl.textContent = '0';
            if (!wrongAnswers.some(item => item.kana === q.kana)) {
                wrongAnswers.push(q);
            }
            if (autoPlayEnabled || isListenMode) speakText(q.kana);

            if (feedbackBox && feedbackTitle && feedbackTip) {
                feedbackBox.classList.remove('hidden');
                feedbackBox.style.borderColor = '#f43f5e';
                feedbackTitle.textContent = `❌ Chưa đúng! "${q.kana}" đọc là "${q.romaji}"`;
                feedbackTip.textContent = q.breakdown;
            }
            autoNextTimer = setTimeout(loadNextQuestion, 2000);
        }
    }

    function attachEvents() {
        document.getElementById('reflex-font-select')?.addEventListener('change', (e) => {
            config.fontStyle = e.target.value;
            rerenderSection();
        });

        document.getElementById('reflex-speed-btn')?.addEventListener('click', () => {
            speechRate = speechRate === 0.85 ? 0.6 : 0.85;
            const lbl = document.getElementById('reflex-speed-label');
            if (lbl) lbl.textContent = `${speechRate}x`;
            if (phase === 'quiz' && currentQuestion) speakText(currentQuestion.kana);
        });

        document.getElementById('reflex-autoplay-btn')?.addEventListener('click', () => {
            autoPlayEnabled = !autoPlayEnabled;
            rerenderSection();
        });

        // Setup toggles
        document.querySelectorAll('.reflex-cfg-script').forEach(btn => {
            btn.addEventListener('click', () => {
                config.script = btn.getAttribute('data-val');
                rerenderSection();
            });
        });

        document.getElementById('reflex-toggle-basic')?.addEventListener('click', () => {
            if (config.includeBasic && !config.includeDakuten && !config.includeYoon) return;
            config.includeBasic = !config.includeBasic;
            rerenderSection();
        });
        document.getElementById('reflex-toggle-dakuten')?.addEventListener('click', () => {
            if (!config.includeBasic && config.includeDakuten && !config.includeYoon) return;
            config.includeDakuten = !config.includeDakuten;
            rerenderSection();
        });
        document.getElementById('reflex-toggle-yoon')?.addEventListener('click', () => {
            if (!config.includeBasic && !config.includeDakuten && config.includeYoon) return;
            config.includeYoon = !config.includeYoon;
            rerenderSection();
        });

        document.querySelectorAll('.reflex-cfg-len').forEach(btn => {
            btn.addEventListener('click', () => {
                config.wordLength = btn.getAttribute('data-val');
                rerenderSection();
            });
        });

        document.querySelectorAll('.reflex-cfg-limit').forEach(btn => {
            btn.addEventListener('click', () => {
                config.questionLimit = btn.getAttribute('data-val');
                rerenderSection();
            });
        });

        document.querySelectorAll('.reflex-cfg-mode').forEach(btn => {
            btn.addEventListener('click', () => {
                config.practiceMode = btn.getAttribute('data-val');
                rerenderSection();
            });
        });

        document.getElementById('reflex-start-btn')?.addEventListener('click', () => startQuiz(false));
        document.getElementById('reflex-restart-btn')?.addEventListener('click', () => startQuiz(false));
        document.getElementById('reflex-retry-wrong-btn')?.addEventListener('click', () => startQuiz(true));
        document.getElementById('reflex-next-btn')?.addEventListener('click', loadNextQuestion);

        document.getElementById('reflex-back-setup-btn')?.addEventListener('click', () => {
            clearTimeout(autoNextTimer);
            phase = 'setup';
            rerenderSection();
        });

        document.getElementById('reflex-finish-btn')?.addEventListener('click', () => {
            clearTimeout(autoNextTimer);
            phase = 'result';
            rerenderSection();
        });

        document.getElementById('reflex-replay-btn')?.addEventListener('click', () => {
            if (currentQuestion) speakText(currentQuestion.kana);
        });

        document.querySelectorAll('.reflex-option-btn').forEach(btn => {
            btn.addEventListener('click', () => submitAnswer(btn.getAttribute('data-value'), btn));
        });

        document.getElementById('reflex-type-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const val = document.getElementById('reflex-type-input')?.value || '';
            if (!val.trim()) return;
            submitAnswer(val);
        });

        document.querySelectorAll('.reflex-wrong-card').forEach(card => {
            card.addEventListener('click', () => speakText(card.getAttribute('data-kana')));
        });

        if (!keyListenerBound) {
            keyListenerBound = true;
            document.addEventListener('keydown', (e) => {
                if (window.location.hash !== '#japanese' || phase !== 'quiz') return;
                const tag = (document.activeElement?.tagName || '').toLowerCase();

                if (e.code === 'Space' && tag !== 'input') {
                    e.preventDefault();
                    if (currentQuestion) speakText(currentQuestion.kana);
                    return;
                }

                if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

                if (['1', '2', '3', '4'].includes(e.key) && !isAnswered && config.practiceMode !== 'type_romaji') {
                    const idx = parseInt(e.key, 10) - 1;
                    const btns = document.querySelectorAll('.reflex-option-btn');
                    if (btns[idx]) btns[idx].click();
                } else if (e.key === 'Enter' && isAnswered) {
                    loadNextQuestion();
                }
            });
        }
    }

    window.HiraganaReflexQuiz = {
        renderHtml,
        attachEvents
    };
})();
