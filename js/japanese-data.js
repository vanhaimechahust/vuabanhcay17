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
