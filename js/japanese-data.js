/**
 * Authentic Japanese JLPT Dataset & SRS Engine (N5 -> N4 -> N3)
 * Data sourced from verified JLPT open datasets & standard syllabus (Shin Kanzen / Soumatome)
 */

const JLPT_KANJI_DATA = [
    // N3 Kanji
    { kanji: '政', on: 'セイ, ショウ', kun: 'まつりごと', meaning: 'Chính (chính trị, chính phủ)', level: 'N3', strokes: 9, examples: '政治 (せいじ - chính trị), 政府 (せいふ - chính phủ)' },
    { kanji: '経', on: 'ケイ, キョウ', kun: 'へ-る', meaning: 'Kinh (kinh tế, kinh nghiệm)', level: 'N3', strokes: 11, examples: '経済 (けいざい - kinh tế), 経験 (けいけん - kinh nghiệm)' },
    { kanji: '済', on: 'サイ, ザイ', kun: 'す-む, す-ます', meaning: 'Tế (kinh tế, cứu tế, xong)', level: 'N3', strokes: 11, examples: '経済 (けいざい - kinh tế), 返済 (へんさい - trả nợ)' },
    { kanji: '機', on: 'キ', kun: 'はた', meaning: 'Cơ (máy móc, cơ hội)', level: 'N3', strokes: 16, examples: '機械 (きかい - máy móc), 機会 (きかい - cơ hội), 機能 (きのう - chức năng)' },
    { kanji: '制', on: 'セイ', kun: '', meaning: 'Chế (chế tạo, khống chế, chế độ)', level: 'N3', strokes: 8, examples: '制御 (せいぎょ - điều khiển), 制度 (せいど - chế độ)' },
    { kanji: '御', on: 'ギョ, ゴ', kun: 'おん', meaning: 'Ngự (điều khiển, kính ngữ)', level: 'N3', strokes: 12, examples: '制御 (せいぎょ - điều khiển), 御社 (おんしゃ - quý công ty)' },
    { kanji: '構', on: 'コウ', kun: 'かま-える', meaning: 'Cấu (cấu tạo, kết cấu)', level: 'N3', strokes: 14, examples: '構造 (こうぞう - cấu trúc), 構成 (こうせい - cấu thành)' },
    { kanji: '造', on: 'ゾウ', kun: 'つく-る', meaning: 'Tạo (chế tạo, cấu tạo)', level: 'N3', strokes: 10, examples: '製造 (せいぞう - chế tạo), 造船 (ぞうせん - đóng tàu)' },
    { kanji: '測', on: 'ソク', kun: 'はか-る', meaning: 'Trắc (đo đạc, suy đoán)', level: 'N3', strokes: 12, examples: '測定 (そくてい - đo lường), 予測 (よそく - dự đoán)' },
    { kanji: '算', on: 'サン', kun: '', meaning: 'Toán (tính toán, dự toán)', level: 'N3', strokes: 14, examples: '計算 (けいさん - tính toán), 予算 (よさん - ngân sách)' },
    { kanji: '線', on: 'セン', kun: '', meaning: 'Tuyến (đường dây, tuyến đường)', level: 'N3', strokes: 15, examples: '配線 (はいせん - đi dây điện), 直線 (ちょくせん - đường thẳng)' },
    { kanji: '導', on: 'ドウ', kun: 'みちび-く', meaning: 'Đạo (chỉ đạo, dẫn dắt, bán dẫn)', level: 'N3', strokes: 15, examples: '半導体 (はんどうたい - chất bán dẫn), 導入 (どうにゅう - đưa vào áp dụng)' },

    // N4 Kanji
    { kanji: '電', on: 'デン', kun: '', meaning: 'Điện (điện tử, điện lực)', level: 'N4', strokes: 13, examples: '電気 (でんき - điện), 電子 (でんし - điện tử), 電話 (でんわ - điện thoại)' },
    { kanji: '動', on: 'ドウ', kun: 'うご-く, うご-かす', meaning: 'Động (hoạt động, chuyển động)', level: 'N4', strokes: 11, examples: '自動 (じどう - tự động), 運動 (うんどう - vận động)' },
    { kanji: '工', on: 'コウ, ク', kun: '', meaning: 'Công (công nghiệp, kỹ thuật)', level: 'N4', strokes: 3, examples: '工学 (こうがく - công học/kỹ thuật), 工場 (こうじょう - nhà máy)' },
    { kanji: '質', on: 'シツ, シチ', kun: '', meaning: 'Chất (chất lượng, bản chất)', level: 'N4', strokes: 15, examples: '品質 (ひんしつ - chất lượng), 質問 (しつもん - câu hỏi)' },
    { kanji: '度', on: 'ド, ト', kun: 'たび', meaning: 'Độ (nhiệt độ, mức độ, lần)', level: 'N4', strokes: 9, examples: '温度 (おんど - nhiệt độ), 速度 (そくど - tốc độ)' },
    
    // N5 Kanji
    { kanji: '学', on: 'ガク', kun: 'まな-ぶ', meaning: 'Học (học tập, trường học)', level: 'N5', strokes: 8, examples: '大学 (だいがく - đại học), 学生 (がくせい - học sinh)' },
    { kanji: '先', on: 'セン', kun: 'さき', meaning: 'Tiên (trước, giáo viên)', level: 'N5', strokes: 6, examples: '先生 (せんせい - thầy cô), 先週 (せんしゅう - tuần trước)' },
    { kanji: '生', on: 'セイ, ショウ', kun: 'い-きる, う-まれる', meaning: 'Sinh (sinh sống, học sinh)', level: 'N5', strokes: 5, examples: '生活 (せいかつ - đời sống), 生徒 (せいと - học trò)' }
];

const JLPT_VOCAB_DATA = [
    // N3 Vocab
    { word: '制御', reading: 'せいぎょ', level: 'N3', type: 'Danh từ / Động từ suru', meaning: 'Điều khiển, khống chế (hệ thống, robot)', example: 'マイコンでモーターの回転速度を制御する。', exampleVi: 'Điều khiển tốc độ quay của động cơ bằng vi điều khiển.' },
    { word: '機能', reading: 'きのう', level: 'N3', type: 'Danh từ', meaning: 'Chức năng, tính năng', example: 'このセンサーは温度と湿度を測る機能がある。', exampleVi: 'Cảm biến này có chức năng đo nhiệt độ và độ ẩm.' },
    { word: '部品', reading: 'ぶひん', level: 'N3', type: 'Danh từ', meaning: 'Linh kiện, phụ tùng', example: '機械の故障した部品を新品に交換した。', exampleVi: 'Đã thay linh kiện hỏng của máy móc bằng đồ mới.' },
    { word: '測定', reading: 'そくてい', level: 'N3', type: 'Danh từ / Động từ suru', meaning: 'Đo lường, trắc định', example: 'ノギスを使って軸の外径を精密に測定する。', exampleVi: 'Dùng thước cặp để đo chính xác đường kính ngoài của trục.' },
    { word: '効率', reading: 'こうりつ', level: 'N3', type: 'Danh từ', meaning: 'Hiệu suất, hiệu quả làm việc', example: '新しいアルゴリズムで作業効率が向上した。', exampleVi: 'Hiệu suất công việc đã tăng lên nhờ thuật toán mới.' },
    { word: '組み立てる', reading: 'くみたてる', level: 'N3', type: 'Động từ nhóm 2', meaning: 'Lắp ráp, cấu thành', example: '指示書に従ってロボットアームを組み立てる。', exampleVi: 'Lắp ráp cánh tay robot theo bảng hướng dẫn.' },
    { word: '異常', reading: 'いじょう', level: 'N3', type: 'Tính từ na / Danh từ', meaning: 'Bất thường, dị thường (lỗi hệ thống)', example: '電圧に異常が発生したため、自動停止した。', exampleVi: 'Vì điện áp phát sinh bất thường nên đã tự động ngắt dừng.' },
    { word: '維持', reading: 'いじ', level: 'N3', type: 'Danh từ / Động từ suru', meaning: 'Duy trì, bảo trì', example: '装置の性能を維持するために定期点検を行う。', exampleVi: 'Tiến hành bảo dưỡng định kỳ để duy trì tính năng của thiết bị.' },
    { word: '範囲', reading: 'はんい', level: 'N3', type: 'Danh từ', meaning: 'Phạm vi, biên độ', example: '測定範囲を超えるとエラーが表示される。', exampleVi: 'Nếu vượt quá phạm vi đo lường thì sẽ hiển thị lỗi.' },
    { word: '調整', reading: 'ちょうせい', level: 'N3', type: 'Danh từ / Động từ suru', meaning: 'Điều chỉnh, căn chỉnh (thông số)', example: 'PIDパラメータの値を細かく調整する。', exampleVi: 'Điều chỉnh chi tiết các giá trị thông số PID.' },

    // N4 Vocab
    { word: '故障', reading: 'こしょう', level: 'N4', type: 'Danh từ / Động từ suru', meaning: 'Sự cố hỏng hóc', example: 'モーターが故障して動かなくなった。', exampleVi: 'Động cơ bị hỏng nên không chuyển động được.' },
    { word: '準備', reading: 'じゅんび', level: 'N4', type: 'Danh từ / Động từ suru', meaning: 'Chuẩn bị', example: '実験の準備を早く終わらせよう。', exampleVi: 'Hãy kết thúc việc chuẩn bị thí nghiệm sớm nào.' },
    { word: '技術', reading: 'ぎじゅつ', level: 'N4', type: 'Danh từ', meaning: 'Kỹ thuật, công nghệ', example: '日本のロボット技術は世界的に有名だ。', exampleVi: 'Công nghệ robot của Nhật Bản nổi tiếng toàn thế giới.' },
    
    // N5 Vocab
    { word: '電気', reading: 'でんき', level: 'N5', type: 'Danh từ', meaning: 'Điện, đèn điện', example: '実験室の電気を消して帰ります。', exampleVi: 'Tắt đèn phòng thí nghiệm rồi đi về.' },
    { word: '勉強', reading: 'べんきょう', level: 'N5', type: 'Danh từ / Động từ suru', meaning: 'Học tập', example: '毎日日本語とプログラミングを勉強しています。', exampleVi: 'Mỗi ngày tôi đều học tiếng Nhật và lập trình.' }
];

const JLPT_GRAMMAR_DATA = [
    // N3 Grammar
    {
        title: '〜わけにはいかない',
        structure: 'V-ru / V-nai + わけにはいかない',
        level: 'N3',
        meaning: 'Không thể nào... (vì lý do đạo đức, trách nhiệm, áp lực xã hội)',
        example: '明日は大事な制御工学の試験があるので、休むわけにはいかない。',
        exampleVi: 'Ngày mai có kỳ thi Kỹ thuật điều khiển quan trọng nên tôi không thể nghỉ được.'
    },
    {
        title: '〜に対して (〜にたいして)',
        structure: 'N / V-thể thường + の + に対して',
        level: 'N3',
        meaning: 'Trái ngược với... / Đối với...',
        example: '兄が機械工学を専攻しているのに対して、弟は情報科学を学んでいる。',
        exampleVi: 'Trái ngược với người anh học chuyên ngành Cơ khí, người em lại học Khoa học thông tin.'
    },
    {
        title: '〜わりに(は)',
        structure: 'V / A / N-no + わりに(は)',
        level: 'N3',
        meaning: 'So với... thì khá là... (kết quả bất ngờ so với tiêu chuẩn thông thường)',
        example: 'このマイコンボードは価格が安かったわりには、処理速度が非常に速い。',
        exampleVi: 'Bo mạch vi điều khiển này giá rẻ nhưng tốc độ xử lý lại cực kỳ nhanh.'
    },
    {
        title: '〜に違いない (〜にちがいない)',
        structure: 'Thể thường (Na / N bỏ だ) + に違いない',
        level: 'N3',
        meaning: 'Chắc chắn là... (phán đoán chắc nịch dựa trên căn cứ)',
        example: 'この異音がするなら、ベアリングが摩耗しているに違いない。',
        exampleVi: 'Nếu có tiếng động lạ này thì chắc chắn là vòng bi đã bị mòn.'
    },
    {
        title: '〜向けに / 〜向けだ (〜むけ)',
        structure: 'N + 向け',
        level: 'N3',
        meaning: 'Dành riêng cho đối tượng N, thiết kế hướng tới N',
        example: 'このロボット教材は、大学の工学部生向けに開発されたものだ。',
        exampleVi: 'Bộ giáo cụ robot này được phát triển dành riêng cho sinh viên khối kỹ thuật đại học.'
    },
    {
        title: '〜かける / 〜かけの',
        structure: 'V-masu (bỏ masu) + かける',
        level: 'N3',
        meaning: 'Đang làm dở dang giữa chừng chưa xong',
        example: '書きかけの卒業論文のコードをGitにコミットした。',
        exampleVi: 'Tôi đã commit đoạn code đồ án tốt nghiệp đang viết dở lên Git.'
    },
    // N4 Grammar
    {
        title: '〜てしまう / 〜ちゃう',
        structure: 'V-te + しまう',
        level: 'N4',
        meaning: 'Lỡ làm gì đó (tiếc nuối) hoặc đã làm xong hoàn toàn',
        example: '大切な回路図のファイルを誤って削除してしまった。',
        exampleVi: 'Tôi đã lỡ tay xóa mất file sơ đồ mạch điện quan trọng.'
    },
    {
        title: '〜ようにする',
        structure: 'V-ru / V-nai + ようにする',
        level: 'N4',
        meaning: 'Cố gắng tạo thói quen làm gì (hoặc không làm gì)',
        example: '毎日30分間、日本語の単語を暗記するようにしています。',
        exampleVi: 'Tôi đang cố gắng tạo thói quen mỗi ngày ghi nhớ từ vựng tiếng Nhật trong 30 phút.'
    }
];

// Spaced Repetition System (SRS) Utility (SM-2 Simplified)
class SRSEngine {
    static calculateNextReview(rating, itemState) {
        // rating: 0 = Again (Failed), 1 = Hard, 2 = Good, 3 = Easy
        let { interval = 1, repetitions = 0, easeFactor = 2.5 } = itemState || {};

        if (rating === 0) {
            // Again: reset reps, review in 10 minutes (or same day)
            repetitions = 0;
            interval = 0.01; // ~15 mins
        } else {
            if (rating === 1) { // Hard
                interval = Math.max(1, interval * 1.2);
                easeFactor = Math.max(1.3, easeFactor - 0.15);
            } else if (rating === 2) { // Good
                if (repetitions === 0) interval = 1;
                else if (repetitions === 1) interval = 3;
                else interval = Math.round(interval * easeFactor);
                repetitions++;
            } else if (rating === 3) { // Easy
                if (repetitions === 0) interval = 3;
                else if (repetitions === 1) interval = 6;
                else interval = Math.round(interval * easeFactor * 1.3);
                easeFactor += 0.15;
                repetitions++;
            }
        }

        const now = Date.now();
        const nextReviewDate = now + interval * 24 * 60 * 60 * 1000;

        return {
            interval,
            repetitions,
            easeFactor,
            lastReviewed: now,
            nextReviewDate
        };
    }

    static getNextJLPTDate() {
        const now = new Date();
        const year = now.getFullYear();

        // First Sunday of July & First Sunday of December
        function getFirstSunday(y, monthIndex) {
            const firstDay = new Date(y, monthIndex, 1);
            const dayOfWeek = firstDay.getDay(); // 0 is Sunday
            const offset = (7 - dayOfWeek) % 7;
            const target = new Date(y, monthIndex, 1 + offset, 9, 0, 0);
            return target;
        }

        const julyThisYear = getFirstSunday(year, 6); // Month 6 = July
        const decThisYear = getFirstSunday(year, 11); // Month 11 = December

        if (now < julyThisYear) return { date: julyThisYear, label: `Kỳ thi JLPT Tháng 7/${year}` };
        if (now < decThisYear) return { date: decThisYear, label: `Kỳ thi JLPT Tháng 12/${year}` };

        const julyNextYear = getFirstSunday(year + 1, 6);
        return { date: julyNextYear, label: `Kỳ thi JLPT Tháng 7/${year + 1}` };
    }
}

// CSV Parser for Custom User JLPT / Soumatome Sets
function parseJapaneseCSV(csvText) {
    const lines = csvText.trim().split(/\r?\n/);
    if (lines.length < 2) return [];
    
    const results = [];
    // Format expected: word,reading,meaning,level,example
    for (let i = 1; i < lines.length; i++) {
        const row = lines[i].split(',').map(s => s.trim().replace(/^"|"$/g, ''));
        if (row.length >= 3 && row[0]) {
            results.push({
                word: row[0],
                reading: row[1] || row[0],
                meaning: row[2] || '',
                level: row[3] || 'N3',
                type: 'User Import',
                example: row[4] || '',
                exampleVi: row[5] || ''
            });
        }
    }
    return results;
}

window.JLPT_KANJI_DATA = JLPT_KANJI_DATA;
window.JLPT_VOCAB_DATA = JLPT_VOCAB_DATA;
window.JLPT_GRAMMAR_DATA = JLPT_GRAMMAR_DATA;
window.SRSEngine = SRSEngine;
window.parseJapaneseCSV = parseJapaneseCSV;

// Ngân hàng dữ liệu 100% thuần 44 chữ cái Hiragana (9 hàng A -> RA + ん)
const HIRAGANA_QUESTION_BANKS = {
    mixed: [
        { romaji: "inu to tanuki", kana: "いぬ と たぬき", meaning: "con chó và con lửng chó", hint: "ぬ (nu) đan chéo + thắt nút tròn; ね (ne) có nét sổ thẳng trái." },
        { romaji: "kirei na hana", kana: "きれい な はな", meaning: "bông hoa đẹp", hint: "れ (re) nét sổ thẳng trái + đuôi hất cong mở lên trên." },
        { romaji: "atarashii kuruma", kana: "あたらしい くるま", meaning: "chiếc xe hơi mới", hint: "ら (ra) dấu phẩy trên + số 5; る (ru) số 3 cuộn tròn đuôi." },
        { romaji: "nemui yoru", kana: "ねむい よる", meaning: "đêm buồn ngủ", hint: "ね (ne) nét sổ thẳng trái + thắt nút; る (ru) cuộn đuôi." },
        { romaji: "yume to mirai", kana: "ゆめ と みらい", meaning: "giấc mơ và tương lai", hint: "ゆ (yu) vòng tròn cắt dọc; め (me) đan chéo mở đuôi." },
        { romaji: "haru no hikari", kana: "はる の ひかり", meaning: "ánh sáng mùa xuân", hint: "る (ru) có vòng cuộn; り (ri) nét phải dài hẳn xuống." },
        { romaji: "kokoro to karada", kana: "こころ と から", meaning: "tâm hồn (bỏ qua âm đục da)", hint: "ろ (ro) giống số 3 để đuôi trơn, không cuộn." },
        { romaji: "hone to kame", kana: "ほね と かめ", meaning: "xương và con rùa", hint: "ほ (ho) 2 gạch ngang; ね (ne) thắt nút vs め (me) mở đuôi." },
        { romaji: "rekishi no hito", kana: "れきし の ひと", meaning: "người của lịch sử", hint: "れ (re) sổ thẳng trái + hất mở lên." },
        { romaji: "nuno to ito", kana: "ぬの と いと", meaning: "tấm vải và sợi chỉ", hint: "ぬ (nu) đan chéo + thắt nút cuộn tròn ở đuôi." },
        { romaji: "manatsu no umi", kana: "まなつ の うみ", meaning: "biển giữa mùa hè", hint: "ま (ma) 2 gạch ngang cắt nét sổ giữa (không có sổ trái như ほ)." },
        { romaji: "kurai mori", kana: "くらい もり", meaning: "khu rừng tối", hint: "ら (ra) dấu phẩy + số 5; り (ri) 2 nét dọc, nét phải dài." },
        { romaji: "yasai to sakana", kana: "やさい と さかな", meaning: "rau củ và cá", hint: "や (ya) mái vòm cong hở; い (i) nét phải ngắn." },
        { romaji: "yoyaku no hi", kana: "よやく の ひ", meaning: "ngày đặt hẹn", hint: "よ (yo) nét ngang ngắn + thắt nút; や (ya) mái vòm." },
        { romaji: "himitsu no heya", kana: "ひみつ の へや", meaning: "căn phòng bí mật", hint: "ひ (hi) miệng cười; み (mi) số 21 có nét phẩy chéo." },
        { romaji: "fuyu no yuki", kana: "ふゆ の ゆき", meaning: "tuyết mùa đông", hint: "ふ (fu) 4 nét; ゆ (yu) vòng tròn khép kín có nét sổ dọc." },
        { romaji: "shiroi kumo", kana: "しろい くも", meaning: "đám mây trắng", hint: "ろ (ro) số 3 đuôi trơn; も (mo) móc chữ J 2 gạch ngang." },
        { romaji: "musume to neko", kana: "むすめ と ねこ", meaning: "con gái và con mèo", hint: "む (mu) thắt nút + phẩy; め (me) mở đuôi vs ね (ne) thắt nút." },
        { romaji: "marui tsuki", kana: "まるい つき", meaning: "mặt trăng tròn", hint: "ま (ma) 2 gạch ngang; る (ru) cuộn đuôi; い (i) nét phải ngắn." },
        { romaji: "rusu no inu", kana: "るす の いぬ", meaning: "chú chó trông nhà", hint: "る (ru) số 3 cuộn đuôi; ぬ (nu) đan chéo thắt nút." }
    ],
    confusing: [
        { romaji: "inu — neko", kana: "いぬ ・ ねこ", meaning: "phân biệt ぬ (nu) và ね (ne)", hint: "ぬ đan chéo + thắt nút; ね nét sổ thẳng trái + thắt nút." },
        { romaji: "ame — reki", kana: "あめ ・ れき", meaning: "phân biệt め (me) và れ (re)", hint: "め đan chéo + mở đuôi; れ nét sổ thẳng trái + hất mở." },
        { romaji: "haru — hare", kana: "はる ・ はれ", meaning: "phân biệt る (ru) và れ (re)", hint: "る số 3 cuộn đuôi; れ nét sổ thẳng trái + hất mở." },
        { romaji: "kuro — kuru", kana: "くろ ・ くる", meaning: "phân biệt ろ (ro) và る (ru)", hint: "ろ đuôi trơn; る đuôi cuộn tròn khép kín." },
        { romaji: "muri — mui", kana: "むり ・ むい", meaning: "phân biệt り (ri) và い (i)", hint: "り nét phải kéo dài xuống dưới; い nét phải ngắn bằng nửa nét trái." },
        { romaji: "kura — kuri", kana: "くら ・ くり", meaning: "phân biệt ら (ra) và り (ri)", hint: "ら dấu phẩy trên + số 5; り hai nét dọc song song." },
        { romaji: "yama — yume", kana: "やま ・ ゆめ", meaning: "phân biệt や (ya) và ゆ (yu)", hint: "や mái vòm hở; ゆ vòng tròn kín cắt dọc." },
        { romaji: "machi — hoshi", kana: "まち ・ ほし", meaning: "phân biệt ま (ma) và ほ (ho)", hint: "ま không có nét sổ trái; ほ có 1 nét sổ thẳng đứng riêng bên trái." },
        { romaji: "meshi — neshi", kana: "めし ・ ねし", meaning: "phân biệt め (me) và ね (ne)", hint: "め đan chéo; ね có nét sổ thẳng đứng riêng bên trái." },
        { romaji: "rusu — rei", kana: "るす ・ れい", meaning: "phân biệt る (ru) và れ (re)", hint: "る viết liền 1 nét số 3 cuộn đuôi; れ 2 nét với nét sổ đứng bên trái." },
        { romaji: "nuno — meno", kana: "ぬの ・ めの", meaning: "phân biệt ぬ (nu) và め (me)", hint: "ぬ có nút thắt cuộn tròn ở đuôi; め để vòng mở." },
        { romaji: "kokoro — hokori", kana: "こころ ・ ほこり", meaning: "phân biệt ろ (ro) và り (ri)", hint: "ろ hình số 3 đuôi trơn; り hai nét dọc." }
    ],
    single: [
        { romaji: "nu", kana: "ぬ", meaning: "hàng NA", hint: "Đan chéo + thắt nút cuộn tròn ở đuôi." },
        { romaji: "ne", kana: "ね", meaning: "hàng NA", hint: "Nét sổ thẳng bên trái + đuôi thắt nút." },
        { romaji: "me", kana: "め", meaning: "hàng MA", hint: "Đan chéo + đuôi vòng mở (không thắt nút)." },
        { romaji: "re", kana: "れ", meaning: "hàng RA", hint: "Nét sổ thẳng bên trái + đuôi hất cong mở lên." },
        { romaji: "ru", kana: "る", meaning: "hàng RA", hint: "Giống số 3 có vòng cuộn tròn ở đuôi." },
        { romaji: "ro", kana: "ろ", meaning: "hàng RA", hint: "Giống số 3 để đuôi trơn, không cuộn." },
        { romaji: "ra", kana: "ら", meaning: "hàng RA", hint: "Dấu phẩy trên đầu + nét cong giống số 5." },
        { romaji: "ri", kana: "り", meaning: "hàng RA", hint: "Hai nét dọc, nét phải kéo dài xuống dưới." },
        { romaji: "ya", kana: "や", meaning: "hàng YA", hint: "Mái vòm cong hở kèm dấu phẩy trên." },
        { romaji: "yu", kana: "ゆ", meaning: "hàng YA", hint: "Vòng tròn khép kín cắt dọc ở giữa." },
        { romaji: "yo", kana: "よ", meaning: "hàng YA", hint: "Nét ngang ngắn bên phải + nét sổ thắt nút đáy." },
        { romaji: "ma", kana: "ま", meaning: "hàng MA", hint: "Hai gạch ngang cắt nét sổ dọc + thắt nút." },
        { romaji: "mi", kana: "み", meaning: "hàng MA", hint: "Giống số 21 uốn lượn + nét phẩy cắt chéo." },
        { romaji: "mu", kana: "む", meaning: "hàng MA", hint: "Vòng thắt ở giữa + đuôi hất lên kèm dấu phẩy." },
        { romaji: "mo", kana: "も", meaning: "hàng MA", hint: "Móc chữ J lớn có 2 gạch ngang cắt qua." },
        { romaji: "ho", kana: "ほ", meaning: "hàng HA", hint: "Nét sổ thẳng đứng bên trái + 2 gạch ngang bên phải." },
        { romaji: "ha", kana: "は", meaning: "hàng HA", hint: "Nét sổ thẳng đứng bên trái + 1 gạch ngang bên phải." },
        { romaji: "fu", kana: "ふ", meaning: "hàng HA", hint: "4 nét cân đối như ngọn núi." },
        { romaji: "tsu", kana: "つ", meaning: "hàng TA", hint: "Nét cong lớn vòng sang trái." },
        { romaji: "chi", kana: "ち", meaning: "hàng TA", hint: "Nét ngang cắt qua nét đứng và vòng giống số 5." }
    ]
};

window.HIRAGANA_QUESTION_BANKS = HIRAGANA_QUESTION_BANKS;

// Toàn bộ bảng chữ cái tiếng Nhật: 46 chữ cơ bản (Gojuon) + 25 chữ biến âm (Dakuten/Handakuten)
const KANA_ROWS = [
    {
        id: 'a', label: 'Hàng A', group: 'basic',
        chars: [
            { hira: 'あ', kata: 'ア', romaji: 'a', hint: 'あ: nét ngang + sổ cong + vòng tròn; ア: 2 nét góc cạnh.' },
            { hira: 'い', kata: 'イ', romaji: 'i', hint: 'い: 2 nét dọc, nét phải ngắn; イ: nét phẩy + sổ thẳng.' },
            { hira: 'う', kata: 'ウ', romaji: 'u', hint: 'う: dấu phẩy trên + nét cong; ウ: nét dọc nhỏ + mái góc.' },
            { hira: 'え', kata: 'エ', romaji: 'e', hint: 'え: dấu phẩy trên + chữ Z; エ: chữ I in hoa.' },
            { hira: 'お', kata: 'オ', romaji: 'o', hint: 'お: ngang + sổ vòng tròn + phẩy; オ: ngang + sổ + phẩy chéo.' }
        ]
    },
    {
        id: 'ka', label: 'Hàng KA', group: 'basic',
        chars: [
            { hira: 'か', kata: 'カ', romaji: 'ka', hint: 'か: nét móc + phẩy + chấm; カ: nét móc + phẩy (không chấm).' },
            { hira: 'き', kata: 'キ', romaji: 'ki', hint: 'き: 2 gạch ngang + sổ chéo + đáy cong; キ: 2 ngang + sổ chéo.' },
            { hira: 'く', kata: 'ク', romaji: 'ku', hint: 'く: dấu nhỏ hơn <; ク: nét phẩy + góc vuông mở trái.' },
            { hira: 'け', kata: 'ケ', romaji: 'ke', hint: 'け: sổ trái + ngang + phẩy; ケ: phẩy + ngang + phẩy dài.' },
            { hira: 'こ', kata: 'コ', romaji: 'ko', hint: 'こ: 2 nét cong đối nhau; コ: góc vuông mở trái.' }
        ]
    },
    {
        id: 'sa', label: 'Hàng SA', group: 'basic',
        chars: [
            { hira: 'さ', kata: 'サ', romaji: 'sa', hint: 'さ: 1 gạch ngang + sổ chéo + đáy cong; サ: 1 ngang + 2 sổ.' },
            { hira: 'し', kata: 'シ', romaji: 'shi', hint: 'し: móc câu; シ: 2 chấm dọc + hất từ dưới lên.' },
            { hira: 'す', kata: 'ス', romaji: 'su', hint: 'す: ngang + sổ vòng tròn nhỏ giữa; ス: góc nhọn + phẩy.' },
            { hira: 'せ', kata: 'セ', romaji: 'se', hint: 'せ: ngang + sổ phải móc + sổ trái góc; セ: ngang móc + góc.' },
            { hira: 'そ', kata: 'ソ', romaji: 'so', hint: 'そ: chữ Z nối chữ C; ソ: 1 chấm + nét phẩy từ trên xuống.' }
        ]
    },
    {
        id: 'ta', label: 'Hàng TA', group: 'basic',
        chars: [
            { hira: 'た', kata: 'タ', romaji: 'ta', hint: 'た: chữ thập + こ nhỏ; タ: giống ク thêm 1 nét gạch.' },
            { hira: 'ち', kata: 'チ', romaji: 'chi', hint: 'ち: ngang + sổ vòng số 5; チ: phẩy ngắn + ngang + phẩy.' },
            { hira: 'つ', kata: 'ツ', romaji: 'tsu', hint: 'つ: nét cong lớn; ツ: 2 chấm ngang + phẩy từ trên xuống.' },
            { hira: 'て', kata: 'テ', romaji: 'te', hint: 'て: ngang rồi cong chữ C; テ: 2 gạch ngang + phẩy.' },
            { hira: 'と', kata: 'ト', romaji: 'to', hint: 'と: nét chéo ngắn + vòng C; ト: sổ thẳng + nét chấm phải.' }
        ]
    },
    {
        id: 'na', label: 'Hàng NA', group: 'basic',
        chars: [
            { hira: 'な', kata: 'ナ', romaji: 'na', hint: 'な: chữ thập + dấu phẩy + nút thắt; ナ: ngang + sổ cong.' },
            { hira: 'に', kata: 'ニ', romaji: 'ni', hint: 'に: sổ trái + こ bên phải; ニ: 2 gạch ngang song song.' },
            { hira: 'ぬ', kata: 'ヌ', romaji: 'nu', hint: 'ぬ: đan chéo + thắt nút tròn; ヌ: góc nhọn + phẩy cắt.' },
            { hira: 'ね', kata: 'ネ', romaji: 'ne', hint: 'ね: sổ thẳng trái + thắt nút; ネ: chấm + ngang + sổ + chấm.' },
            { hira: 'の', kata: 'ノ', romaji: 'no', hint: 'の: vòng tròn xoắn; ノ: 1 nét phẩy chéo đơn giản.' }
        ]
    },
    {
        id: 'ha', label: 'Hàng HA', group: 'basic',
        chars: [
            { hira: 'は', kata: 'ハ', romaji: 'ha', hint: 'は: sổ trái + 1 ngang + thắt nút; ハ: 2 nét tách như mái nhà.' },
            { hira: 'ひ', kata: 'ヒ', romaji: 'hi', hint: 'ひ: hình miệng cười; ヒ: ngang + sổ cong chữ L.' },
            { hira: 'ふ', kata: 'フ', romaji: 'fu', hint: 'ふ: 4 nét cân đối; フ: 1 nét ngang gập chéo.' },
            { hira: 'へ', kata: 'ヘ', romaji: 'he', hint: 'へ và ヘ giống hệt nhau: hình ngọn núi.' },
            { hira: 'ほ', kata: 'ホ', romaji: 'ho', hint: 'ほ: sổ trái + 2 ngang + thắt nút; ホ: chữ thập + 2 chấm.' }
        ]
    },
    {
        id: 'ma', label: 'Hàng MA', group: 'basic',
        chars: [
            { hira: 'ま', kata: 'マ', romaji: 'ma', hint: 'ま: 2 gạch ngang + sổ thắt nút; マ: ngang gập + chấm.' },
            { hira: 'み', kata: 'ミ', romaji: 'mi', hint: 'み: số 21 + phẩy chéo; ミ: 3 gạch ngang chéo xuống.' },
            { hira: 'む', kata: 'ム', romaji: 'mu', hint: 'む: thắt nút + hất + chấm; ム: phẩy ngang + chấm.' },
            { hira: 'め', kata: 'メ', romaji: 'me', hint: 'め: đan chéo + vòng mở (không thắt nút); メ: dấu X.' },
            { hira: 'も', kata: 'モ', romaji: 'mo', hint: 'も: móc chữ J + 2 ngang; モ: 2 ngang + sổ cong.' }
        ]
    },
    {
        id: 'ya', label: 'Hàng YA', group: 'basic',
        chars: [
            { hira: 'や', kata: 'ヤ', romaji: 'ya', hint: 'や: mái vòm hở + phẩy + sổ; ヤ: ngang gập + sổ chéo.' },
            { hira: 'ゆ', kata: 'ユ', romaji: 'yu', hint: 'ゆ: vòng tròn kín cắt dọc; ユ: ngang gập + đáy ngang.' },
            { hira: 'よ', kata: 'ヨ', romaji: 'yo', hint: 'よ: ngang ngắn + sổ thắt nút; ヨ: chữ E ngược.' }
        ]
    },
    {
        id: 'ra', label: 'Hàng RA', group: 'basic',
        chars: [
            { hira: 'ら', kata: 'ラ', romaji: 'ra', hint: 'ら: dấu phẩy + số 5; ラ: ngang trên + ngang gập.' },
            { hira: 'り', kata: 'リ', romaji: 'ri', hint: 'り: 2 nét dọc (phải dài); リ: 2 nét dọc thẳng.' },
            { hira: 'る', kata: 'ル', romaji: 'ru', hint: 'る: số 3 cuộn đuôi; ル: nét phẩy + nét L hất.' },
            { hira: 'れ', kata: 'レ', romaji: 're', hint: 'れ: sổ trái + hất cong mở; レ: sổ thẳng hất lên.' },
            { hira: 'ろ', kata: 'ロ', romaji: 'ro', hint: 'ろ: số 3 đuôi trơn; ロ: hình vuông.' }
        ]
    },
    {
        id: 'wa', label: 'Hàng WA-N', group: 'basic',
        chars: [
            { hira: 'わ', kata: 'ワ', romaji: 'wa', hint: 'わ: sổ trái + vòng cung lớn (mở); ワ: sổ ngắn + ngang gập.' },
            { hira: 'を', kata: 'ヲ', romaji: 'wo', hint: 'を: giống ち nối nét C; ヲ: 2 ngang + phẩy.' },
            { hira: 'ん', kata: 'ン', romaji: 'n', hint: 'ん: giống chữ h; ン: 1 chấm + hất từ dưới lên.' }
        ]
    },
    {
        id: 'ga', label: 'Hàng GA (゛)', group: 'dakuten',
        chars: [
            { hira: 'が', kata: 'ガ', romaji: 'ga', hint: 'か/カ thêm 2 dấu phẩy (dakuten).' },
            { hira: 'ぎ', kata: 'ギ', romaji: 'gi', hint: 'き/キ thêm 2 dấu phẩy (dakuten).' },
            { hira: 'ぐ', kata: 'グ', romaji: 'gu', hint: 'く/ク thêm 2 dấu phẩy (dakuten).' },
            { hira: 'げ', kata: 'ゲ', romaji: 'ge', hint: 'け/ケ thêm 2 dấu phẩy (dakuten).' },
            { hira: 'ご', kata: 'ゴ', romaji: 'go', hint: 'こ/コ thêm 2 dấu phẩy (dakuten).' }
        ]
    },
    {
        id: 'za', label: 'Hàng ZA (゛)', group: 'dakuten',
        chars: [
            { hira: 'ざ', kata: 'ザ', romaji: 'za', hint: 'さ/サ thêm 2 dấu phẩy.' },
            { hira: 'じ', kata: 'ジ', romaji: 'ji', hint: 'し/シ thêm 2 dấu phẩy (đọc là ji).' },
            { hira: 'ず', kata: 'ズ', romaji: 'zu', hint: 'す/ス thêm 2 dấu phẩy.' },
            { hira: 'ぜ', kata: 'ゼ', romaji: 'ze', hint: 'せ/セ thêm 2 dấu phẩy.' },
            { hira: 'ぞ', kata: 'ゾ', romaji: 'zo', hint: 'そ/ソ thêm 2 dấu phẩy.' }
        ]
    },
    {
        id: 'da', label: 'Hàng DA (゛)', group: 'dakuten',
        chars: [
            { hira: 'だ', kata: 'ダ', romaji: 'da', hint: 'た/タ thêm 2 dấu phẩy.' },
            { hira: 'ぢ', kata: 'ヂ', romaji: 'ji', hint: 'ち/チ thêm 2 dấu phẩy (đọc là ji).' },
            { hira: 'づ', kata: 'ヅ', romaji: 'zu', hint: 'つ/ツ thêm 2 dấu phẩy (đọc là zu).' },
            { hira: 'で', kata: 'デ', romaji: 'de', hint: 'て/テ thêm 2 dấu phẩy.' },
            { hira: 'ど', kata: 'ド', romaji: 'do', hint: 'と/ト thêm 2 dấu phẩy.' }
        ]
    },
    {
        id: 'ba', label: 'Hàng BA (゛)', group: 'dakuten',
        chars: [
            { hira: 'ば', kata: 'バ', romaji: 'ba', hint: 'は/ハ thêm 2 dấu phẩy.' },
            { hira: 'び', kata: 'ビ', romaji: 'bi', hint: 'ひ/ヒ thêm 2 dấu phẩy.' },
            { hira: 'ぶ', kata: 'ブ', romaji: 'bu', hint: 'ふ/フ thêm 2 dấu phẩy.' },
            { hira: 'べ', kata: 'ベ', romaji: 'be', hint: 'へ/ヘ thêm 2 dấu phẩy.' },
            { hira: 'ぼ', kata: 'ボ', romaji: 'bo', hint: 'ほ/ホ thêm 2 dấu phẩy.' }
        ]
    },
    {
        id: 'pa', label: 'Hàng PA (゜)', group: 'dakuten',
        chars: [
            { hira: 'ぱ', kata: 'パ', romaji: 'pa', hint: 'は/ハ thêm vòng tròn nhỏ (handakuten).' },
            { hira: 'ぴ', kata: 'ピ', romaji: 'pi', hint: 'ひ/ヒ thêm vòng tròn nhỏ.' },
            { hira: 'ぷ', kata: 'プ', romaji: 'pu', hint: 'ふ/フ thêm vòng tròn nhỏ.' },
            { hira: 'ぺ', kata: 'ペ', romaji: 'pe', hint: 'へ/ヘ thêm vòng tròn nhỏ.' },
            { hira: 'ぽ', kata: 'ポ', romaji: 'po', hint: 'ほ/ホ thêm vòng tròn nhỏ.' }
        ]
    }
];

const KANA_REAL_WORDS = [
    { hira: 'あい', romaji: 'ai', meaning: 'tình yêu' },
    { hira: 'あか', romaji: 'aka', meaning: 'màu đỏ' },
    { hira: 'あお', romaji: 'ao', meaning: 'màu xanh dương' },
    { hira: 'いえ', romaji: 'ie', meaning: 'ngôi nhà' },
    { hira: 'うえ', romaji: 'ue', meaning: 'phía trên' },
    { hira: 'えき', romaji: 'eki', meaning: 'nhà ga' },
    { hira: 'かお', romaji: 'kao', meaning: 'khuôn mặt' },
    { hira: 'かさ', romaji: 'kasa', meaning: 'cái ô / dù' },
    { hira: 'きく', romaji: 'kiku', meaning: 'nghe / hoa cúc' },
    { hira: 'くち', romaji: 'kuchi', meaning: 'cái miệng' },
    { hira: 'いけ', romaji: 'ike', meaning: 'cái ao' },
    { hira: 'こえ', romaji: 'koe', meaning: 'giọng nói' },
    { hira: 'さかな', romaji: 'sakana', meaning: 'con cá' },
    { hira: 'さくら', romaji: 'sakura', meaning: 'hoa anh đào' },
    { hira: 'しお', romaji: 'shio', meaning: 'muối' },
    { hira: 'すし', romaji: 'sushi', meaning: 'món sushi' },
    { hira: 'せかい', romaji: 'sekai', meaning: 'thế giới' },
    { hira: 'そら', romaji: 'sora', meaning: 'bầu trời' },
    { hira: 'たこ', romaji: 'tako', meaning: 'bạch tuộc / diều' },
    { hira: 'ちか', romaji: 'chika', meaning: 'dưới lòng đất' },
    { hira: 'つき', romaji: 'tsuki', meaning: 'mặt trăng' },
    { hira: 'てがみ', romaji: 'tegami', meaning: 'lá thư' },
    { hira: 'とけい', romaji: 'tokei', meaning: 'đồng hồ' },
    { hira: 'なつ', romaji: 'natsu', meaning: 'mùa hè' },
    { hira: 'にく', romaji: 'niku', meaning: 'thịt' },
    { hira: 'いぬ', romaji: 'inu', meaning: 'con chó' },
    { hira: 'ねこ', romaji: 'neko', meaning: 'con mèo' },
    { hira: 'のみもの', romaji: 'nomimono', meaning: 'đồ uống' },
    { hira: 'はな', romaji: 'hana', meaning: 'bông hoa' },
    { hira: 'ひと', romaji: 'hito', meaning: 'con người' },
    { hira: 'ふね', romaji: 'fune', meaning: 'con thuyền' },
    { hira: 'へや', romaji: 'heya', meaning: 'căn phòng' },
    { hira: 'ほし', romaji: 'hoshi', meaning: 'ngôi sao' },
    { hira: 'まち', romaji: 'machi', meaning: 'thị trấn' },
    { hira: 'みみ', romaji: 'mimi', meaning: 'đôi tai' },
    { hira: 'むし', romaji: 'mushi', meaning: 'côn trùng' },
    { hira: 'あめ', romaji: 'ame', meaning: 'cơn mưa / kẹo' },
    { hira: 'もり', romaji: 'mori', meaning: 'khu rừng' },
    { hira: 'やま', romaji: 'yama', meaning: 'ngọn núi' },
    { hira: 'ゆめ', romaji: 'yume', meaning: 'giấc mơ' },
    { hira: 'よる', romaji: 'yoru', meaning: 'ban đêm' },
    { hira: 'くるま', romaji: 'kuruma', meaning: 'xe ô tô' },
    { hira: 'りんご', romaji: 'ringo', meaning: 'quả táo' },
    { hira: 'わたし', romaji: 'watashi', meaning: 'tôi' },
    { hira: 'みず', romaji: 'mizu', meaning: 'nước' },
    { hira: 'かばん', romaji: 'kaban', meaning: 'cái cặp sách' },
    { hira: 'でんき', romaji: 'denki', meaning: 'điện' },
    { hira: 'ぱん', romaji: 'pan', meaning: 'bánh mì' }
];

function generateAlphabetDeck({ rows = ['a', 'ka', 'sa'], script = 'hira', pattern = 'mixed_len', count = 20 } = {}) {
    const activeRows = KANA_ROWS.filter(r => rows.includes(r.id));
    if (activeRows.length === 0) return [];

    // Build character pool
    const pool = [];
    const hiraToChar = {};
    activeRows.forEach(r => {
        r.chars.forEach(c => {
            pool.push(c);
            hiraToChar[c.hira] = c;
        });
    });

    const deck = [];
    const usedKeys = new Set();

    // 1. Include matching real words (when pattern allows multi-char and script is hira or kata)
    if (pattern !== 'single') {
        const matchingWords = KANA_REAL_WORDS.filter(w =>
            [...w.hira].every(ch => Boolean(hiraToChar[ch]))
        );
        // Shuffle matching words
        for (let i = matchingWords.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [matchingWords[i], matchingWords[j]] = [matchingWords[j], matchingWords[i]];
        }

        const maxReal = Math.min(matchingWords.length, Math.floor(count * 0.4));
        for (let i = 0; i < maxReal; i++) {
            const w = matchingWords[i];
            const kanaStr = [...w.hira].map(ch => {
                const c = hiraToChar[ch];
                return script === 'kata' ? c.kata : c.hira;
            }).join('');
            const hints = [...new Set([...w.hira].map(ch => hiraToChar[ch].hint))];
            deck.push({
                romaji: w.romaji,
                kana: kanaStr,
                meaning: `Từ thật: ${w.meaning}`,
                hint: hints.join(' | ')
            });
            usedKeys.add(kanaStr);
        }
    }

    // 2. Auto-generate random Romaji combinations from selected rows
    const nonLeadingPool = pool;
    const leadingPool = pool.filter(c => c.romaji !== 'n' && c.romaji !== 'wo');
    const safeLeading = leadingPool.length > 0 ? leadingPool : pool;

    let attempts = 0;
    while (deck.length < count && attempts < 200) {
        attempts++;
        let len = 1;
        if (pattern === 'single') len = 1;
        else if (pattern === 'combo') len = 2 + Math.floor(Math.random() * 3); // 2..4
        else len = (deck.length % 3 === 0) ? 1 : (2 + Math.floor(Math.random() * 3)); // mix 1 & 2..4

        const chosen = [];
        for (let k = 0; k < len; k++) {
            const src = (k === 0) ? safeLeading : nonLeadingPool;
            chosen.push(src[Math.floor(Math.random() * src.length)]);
        }

        const kanaStr = chosen.map(c => {
            if (script === 'both') return Math.random() > 0.5 ? c.hira : c.kata;
            return script === 'kata' ? c.kata : c.hira;
        }).join('');

        // For 1-char items avoid duplicates until pool exhausted
        if (len === 1 && usedKeys.has(kanaStr) && usedKeys.size < pool.length) {
            continue;
        }
        usedKeys.add(kanaStr);

        const romajiStr = chosen.map(c => c.romaji).join(len > 1 ? ' ' : '');
        const uniqueHints = [...new Set(chosen.map(c => c.hint))];

        deck.push({
            romaji: romajiStr,
            kana: kanaStr,
            meaning: len === 1 ? `Chữ đơn (${script === 'kata' ? 'Katakana' : 'Hiragana'})` : `Tự sinh ${len} âm tiết để luyện nhớ`,
            hint: uniqueHints.join(' | ')
        });
    }

    // Final shuffle
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
}

window.KANA_ROWS = KANA_ROWS;
window.generateAlphabetDeck = generateAlphabetDeck;

// Toàn bộ bảng chữ cái tiếng Nhật (46 chữ cơ bản Hiragana & Katakana + Âm đục)
const JAPANESE_ALPHABET_ROWS = [
    {
        id: 'a',
        shortLabel: 'あ (A)',
        label: 'Hàng A (あいうえお)',
        isDakuten: false,
        chars: [
            { hira: 'あ', kata: 'ア', romaji: 'a', hint: 'Nét ngang + sổ cong + vòng thắt lớn' },
            { hira: 'い', kata: 'イ', romaji: 'i', hint: 'Hai nét dọc, nét phải ngắn hơn nét trái' },
            { hira: 'う', kata: 'ウ', romaji: 'u', hint: 'Dấu phẩy trên + nét cong vòng xuống' },
            { hira: 'え', kata: 'エ', romaji: 'e', hint: 'Dấu phẩy trên + chữ Z uốn lượn' },
            { hira: 'お', kata: 'オ', romaji: 'o', hint: 'Nét ngang + vòng tròn đáy + dấu phẩy phải' }
        ]
    },
    {
        id: 'ka',
        shortLabel: 'か (KA)',
        label: 'Hàng KA (かきくけこ)',
        isDakuten: false,
        chars: [
            { hira: 'か', kata: 'カ', romaji: 'ka', hint: 'Nét móc + nét phẩy xuyên + dấu phẩy phải' },
            { hira: 'き', kata: 'キ', romaji: 'ki', hint: '2 gạch ngang + nét chéo + nét cong đáy' },
            { hira: 'く', kata: 'ク', romaji: 'ku', hint: '1 nét gập góc nhọn sang trái (<)' },
            { hira: 'け', kata: 'ケ', romaji: 'ke', hint: 'Nét sổ trái + nét ngang + nét sổ cong phải' },
            { hira: 'こ', kata: 'コ', romaji: 'ko', hint: '2 nét ngang song song hơi cong' }
        ]
    },
    {
        id: 'sa',
        shortLabel: 'さ (SA)',
        label: 'Hàng SA (さしすせそ)',
        isDakuten: false,
        chars: [
            { hira: 'さ', kata: 'サ', romaji: 'sa', hint: '1 gạch ngang + nét chéo + nét cong đáy' },
            { hira: 'し', kata: 'シ', romaji: 'shi', hint: '1 nét sổ thẳng xuống rồi hất cong sang phải' },
            { hira: 'す', kata: 'ス', romaji: 'su', hint: 'Nét ngang + nét sổ thắt vòng tròn giữa' },
            { hira: 'せ', kata: 'セ', romaji: 'se', hint: 'Nét ngang + nét sổ phải ngắn + móc trái' },
            { hira: 'そ', kata: 'ソ', romaji: 'so', hint: '1 nét liền ziczac trên + chữ C dưới' }
        ]
    },
    {
        id: 'ta',
        shortLabel: 'た (TA)',
        label: 'Hàng TA (たちつてと)',
        isDakuten: false,
        chars: [
            { hira: 'た', kata: 'タ', romaji: 'ta', hint: 'Nét ngang + phẩy trái + cặp nét giống こ' },
            { hira: 'ち', kata: 'チ', romaji: 'chi', hint: 'Nét ngang cắt nét đứng và vòng giống số 5' },
            { hira: 'つ', kata: 'ツ', romaji: 'tsu', hint: 'Nét cong lớn vòng sang trái' },
            { hira: 'て', kata: 'テ', romaji: 'te', hint: '1 nét ngang rồi uốn cong hình chữ C' },
            { hira: 'と', kata: 'ト', romaji: 'to', hint: 'Nét xiên ngắn + nét móc cong chữ C' }
        ]
    },
    {
        id: 'na',
        shortLabel: 'な (NA)',
        label: 'Hàng NA (なにぬねの)',
        isDakuten: false,
        chars: [
            { hira: 'な', kata: 'ナ', romaji: 'na', hint: 'Chữ thập lệch trái + phẩy + thắt nút đáy' },
            { hira: 'に', kata: 'ニ', romaji: 'ni', hint: 'Nét sổ trái + cặp nét ngang bên phải' },
            { hira: 'ぬ', kata: 'ヌ', romaji: 'nu', hint: 'Đan chéo + thắt nút cuộn tròn ở đuôi' },
            { hira: 'ね', kata: 'ネ', romaji: 'ne', hint: 'Nét sổ thẳng bên trái + đuôi thắt nút' },
            { hira: 'の', kata: 'ノ', romaji: 'no', hint: '1 nét xoắn tròn khép hở' }
        ]
    },
    {
        id: 'ha',
        shortLabel: 'は (HA)',
        label: 'Hàng HA (はひふへほ)',
        isDakuten: false,
        chars: [
            { hira: 'は', kata: 'ハ', romaji: 'ha', hint: 'Nét sổ thẳng đứng trái + 1 gạch ngang + thắt nút' },
            { hira: 'ひ', kata: 'ヒ', romaji: 'hi', hint: '1 nét uốn cong giống miệng cười' },
            { hira: 'ふ', kata: 'フ', romaji: 'fu', hint: '4 nét cân đối như ngọn núi' },
            { hira: 'へ', kata: 'ヘ', romaji: 'he', hint: '1 nét gập lên rồi xuống như mái nhà' },
            { hira: 'ほ', kata: 'ホ', romaji: 'ho', hint: 'Nét sổ thẳng trái + 2 gạch ngang + thắt nút' }
        ]
    },
    {
        id: 'ma',
        shortLabel: 'ま (MA)',
        label: 'Hàng MA (まみむめも)',
        isDakuten: false,
        chars: [
            { hira: 'ま', kata: 'マ', romaji: 'ma', hint: '2 gạch ngang cắt nét sổ dọc + thắt nút' },
            { hira: 'み', kata: 'ミ', romaji: 'mi', hint: 'Giống số 21 uốn lượn + nét phẩy cắt chéo' },
            { hira: 'む', kata: 'ム', romaji: 'mu', hint: 'Vòng thắt ở giữa + đuôi hất lên + dấu phẩy' },
            { hira: 'め', kata: 'メ', romaji: 'me', hint: 'Đan chéo + đuôi vòng mở (không thắt nút)' },
            { hira: 'も', kata: 'モ', romaji: 'mo', hint: 'Móc chữ J lớn có 2 gạch ngang cắt qua' }
        ]
    },
    {
        id: 'ya',
        shortLabel: 'や (YA)',
        label: 'Hàng YA (やゆよ)',
        isDakuten: false,
        chars: [
            { hira: 'や', kata: 'ヤ', romaji: 'ya', hint: 'Mái vòm cong hở kèm dấu phẩy trên' },
            { hira: 'ゆ', kata: 'ユ', romaji: 'yu', hint: 'Vòng tròn khép kín cắt dọc ở giữa' },
            { hira: 'よ', kata: 'ヨ', romaji: 'yo', hint: 'Nét ngang ngắn phải + nét sổ thắt nút đáy' }
        ]
    },
    {
        id: 'ra',
        shortLabel: 'ら (RA)',
        label: 'Hàng RA (らりるれろ)',
        isDakuten: false,
        chars: [
            { hira: 'ら', kata: 'ラ', romaji: 'ra', hint: 'Dấu phẩy trên đầu + nét cong giống số 5' },
            { hira: 'り', kata: 'リ', romaji: 'ri', hint: 'Hai nét dọc, nét phải kéo dài xuống dưới' },
            { hira: 'る', kata: 'ル', romaji: 'ru', hint: 'Giống số 3 có vòng cuộn tròn ở đuôi' },
            { hira: 'れ', kata: 'レ', romaji: 're', hint: 'Nét sổ thẳng trái + đuôi hất cong mở lên' },
            { hira: 'ろ', kata: 'ロ', romaji: 'ro', hint: 'Giống số 3 để đuôi trơn, không cuộn' }
        ]
    },
    {
        id: 'wa',
        shortLabel: 'わ・ん (WA/N)',
        label: 'Hàng WA & N (わをん)',
        isDakuten: false,
        chars: [
            { hira: 'わ', kata: 'ワ', romaji: 'wa', hint: 'Nét sổ thẳng trái + vòng cung lớn mở phải' },
            { hira: 'を', kata: 'ヲ', romaji: 'wo', hint: 'Giống ち có thêm nét cong đáy bên phải' },
            { hira: 'ん', kata: 'ン', romaji: 'n', hint: 'Giống chữ h viết liền một nét' }
        ]
    },
    {
        id: 'dakuten',
        shortLabel: 'が・ざ・ば (Âm đục)',
        label: 'Âm đục & Bán đục (がざだばぱ)',
        isDakuten: true,
        chars: [
            { hira: 'が', kata: 'ガ', romaji: 'ga', hint: 'か + dấu ten-ten (゛)' },
            { hira: 'ぎ', kata: 'ギ', romaji: 'gi', hint: 'き + dấu ten-ten (゛)' },
            { hira: 'ぐ', kata: 'グ', romaji: 'gu', hint: 'く + dấu ten-ten (゛)' },
            { hira: 'げ', kata: 'ゲ', romaji: 'ge', hint: 'け + dấu ten-ten (゛)' },
            { hira: 'ご', kata: 'ゴ', romaji: 'go', hint: 'こ + dấu ten-ten (゛)' },
            { hira: 'ざ', kata: 'ザ', romaji: 'za', hint: 'さ + dấu ten-ten (゛)' },
            { hira: 'じ', kata: 'ジ', romaji: 'ji', hint: 'し + dấu ten-ten (゛)' },
            { hira: 'ず', kata: 'ズ', romaji: 'zu', hint: 'す + dấu ten-ten (゛)' },
            { hira: 'ぜ', kata: 'ゼ', romaji: 'ze', hint: 'せ + dấu ten-ten (゛)' },
            { hira: 'ぞ', kata: 'ゾ', romaji: 'zo', hint: 'そ + dấu ten-ten (゛)' },
            { hira: 'だ', kata: 'ダ', romaji: 'da', hint: 'た + dấu ten-ten (゛)' },
            { hira: 'で', kata: 'デ', romaji: 'de', hint: 'て + dấu ten-ten (゛)' },
            { hira: 'ど', kata: 'ド', romaji: 'do', hint: 'と + dấu ten-ten (゛)' },
            { hira: 'ば', kata: 'バ', romaji: 'ba', hint: 'は + dấu ten-ten (゛)' },
            { hira: 'び', kata: 'ビ', romaji: 'bi', hint: 'ひ + dấu ten-ten (゛)' },
            { hira: 'ぶ', kata: 'ブ', romaji: 'bu', hint: 'ふ + dấu ten-ten (゛)' },
            { hira: 'べ', kata: 'ベ', romaji: 'be', hint: 'へ + dấu ten-ten (゛)' },
            { hira: 'ぼ', kata: 'ボ', romaji: 'bo', hint: 'ほ + dấu ten-ten (゛)' },
            { hira: 'ぱ', kata: 'パ', romaji: 'pa', hint: 'は + dấu maru (゜)' },
            { hira: 'ぴ', kata: 'ピ', romaji: 'pi', hint: 'ひ + dấu maru (゜)' },
            { hira: 'ぷ', kata: 'プ', romaji: 'pu', hint: 'ふ + dấu maru (゜)' },
            { hira: 'ぺ', kata: 'ペ', romaji: 'pe', hint: 'へ + dấu maru (゜)' },
            { hira: 'ぽ', kata: 'ポ', romaji: 'po', hint: 'ほ + dấu maru (゜)' }
        ]
    }
];

function generateAlphabetDeck({ script = 'hiragana', selectedRows = [], lengthMode = 'mixed', count = 20 } = {}) {
    const activeRows = JAPANESE_ALPHABET_ROWS.filter(r => selectedRows.includes(r.id));
    const pool = activeRows.flatMap(r => r.chars.map(c => ({
        kana: script === 'katakana' ? c.kata : c.hira,
        romaji: c.romaji,
        hint: c.hint,
        rowLabel: r.shortLabel
    })));

    if (pool.length === 0) return [];

    // Pool without 'n' or 'wo' for starting a multi-syllable word naturally
    const startPool = pool.filter(c => c.romaji !== 'n' && c.romaji !== 'wo');
    const usableStartPool = startPool.length > 0 ? startPool : pool;

    const deck = [];
    const seen = new Set();

    // If single mode and pool <= count, include every single char shuffled first
    if (lengthMode === 'single') {
        const shuffled = [...pool].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, Math.max(count, shuffled.length)).map(c => ({
            romaji: c.romaji,
            kana: c.kana,
            meaning: `${script === 'katakana' ? 'Katakana' : 'Hiragana'} • ${c.rowLabel}`,
            hint: `${c.kana} (${c.romaji}): ${c.hint}`
        }));
    }

    let attempts = 0;
    while (deck.length < count && attempts < count * 8) {
        attempts++;
        let len = 2;
        if (lengthMode === 'combo2') len = 2;
        else if (lengthMode === 'combo3') len = 3;
        else {
            const choices = [1, 2, 2, 3, 3];
            len = choices[Math.floor(Math.random() * choices.length)];
        }

        const picked = [];
        for (let i = 0; i < len; i++) {
            const source = i === 0 ? usableStartPool : pool;
            const ch = source[Math.floor(Math.random() * source.length)];
            picked.push(ch);
        }

        const romaji = picked.map(c => c.romaji).join('');
        const kana = picked.map(c => c.kana).join('');

        if (seen.has(kana) && pool.length > 3) continue;
        seen.add(kana);

        const hintParts = [];
        const usedKana = new Set();
        picked.forEach(c => {
            if (!usedKana.has(c.kana)) {
                usedKana.add(c.kana);
                hintParts.push(`${c.kana}(${c.romaji}): ${c.hint}`);
            }
        });

        deck.push({
            romaji,
            kana,
            meaning: `Tự chế ${len} âm • ${script === 'katakana' ? 'Katakana' : 'Hiragana'}`,
            hint: hintParts.join(' | ')
        });
    }

    return deck;
}

window.JAPANESE_ALPHABET_ROWS = JAPANESE_ALPHABET_ROWS;
window.generateAlphabetDeck = generateAlphabetDeck;
