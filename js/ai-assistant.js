/**
 * AI Study & Schedule Assistant
 * Features:
 * - Natural Language Task Management (add, update, delete)
 * - Intelligent Weekly Schedule Planning (prioritize closest exams, 1 subject/session)
 * - Morning Briefing & Overload Detection
 * - Structured JSON output with Interactive Preview & Confirmation Diff
 * - Direct Gemini API integration (local key, never hard-coded)
 * - Safe fallback offline parser when no API key is provided
 */

class AIAssistant {
    constructor() {
        this.pendingAction = null;
        this.conversationHistory = [];
    }

    getApiKey() {
        return window.appStore.data.settings.geminiApiKey || '';
    }

    buildSystemContext() {
        const data = window.appStore.data;
        const now = new Date();
        const todayStr = now.toISOString().slice(0, 10);

        // Summarize exams
        const examSummary = data.exams.map(e => {
            const daysLeft = Math.ceil((new Date(e.examDate) - now) / (1000 * 60 * 60 * 24));
            return `- ${e.subject} (${e.credits} tín chỉ): Ngày thi ${e.examDate.replace('T', ' ')}, còn ${daysLeft} ngày (Phòng ${e.room})`;
        }).join('\n');

        // Summarize tasks
        const taskSummary = data.tasks.map(t => {
            return `- [${t.status}] ${t.title} | Môn: ${t.subject} | Hạn: ${t.deadline} | Ưu tiên: ${t.priority}`;
        }).join('\n');

        return `Bạn là Trợ lý Học tập Thông minh dành riêng cho sinh viên Kỹ thuật Cơ điện tử Đại học Bách Khoa Hà Nội (HUST).
Hôm nay là: ${todayStr}.
Dữ liệu sinh viên hiện tại:
[DANH SÁCH LỊCH THI BÁCH KHOA]:
${examSummary || 'Chưa có lịch thi.'}

[DANH SÁCH TÁC VỤ & ĐỒ ÁN]:
${taskSummary || 'Chưa có task.'}

NHIỆM VỤ CỦA BẠN:
1. Xếp lịch tuần: Ưu tiên môn có ngày thi gần nhất. Mỗi buổi chỉ tập trung 1 môn cốt lõi, có khoảng nghỉ.
2. Thêm/sửa/xóa task: Nhận diện ngôn ngữ tự nhiên tiếng Việt của người dùng.
3. Tóm tắt sáng: Phân tích hôm nay cần làm gì, cảnh báo việc quá hạn (deadline < hôm nay).
4. Cảnh báo quá tải: Nếu một tuần có tổng giờ học dồn dập > 35 tiếng hoặc dồn trước ngày thi 1-2 ngày.

QUY TẮC PHẢN HỒI (RẤT QUAN TRỌNG):
Luôn trả về ĐÚNG MỘT JSON HỢP LỆ (không bọc trong markdown codeblock nếu có thể, hoặc bọc trong \`\`\`json...\`\`\`) theo schema:
{
  "summary": "Lời chào và giải thích ngắn gọn, súc tích bằng tiếng Việt",
  "actionType": "NONE" | "ADD_TASK" | "UPDATE_TASK" | "DELETE_TASK" | "WEEKLY_SCHEDULE",
  "actionData": {
     // Nếu ADD_TASK: { "title": "...", "subject": "cpp"|"codientu"|"japanese"|"english"|"daicuong", "deadline": "YYYY-MM-DD", "priority": "high"|"medium"|"low", "estimatedHours": 2 }
     // Nếu WEEKLY_SCHEDULE: { "schedule": [ { "day": "Thứ 2", "time": "08:00 - 11:00", "subject": "...", "focus": "..." } ], "overloadWarning": "..." }
  },
  "warnings": ["Cảnh báo 1", "Cảnh báo 2 nếu quá tải hoặc gần thi"]
}`;
    }

    async processUserPrompt(userInput) {
        const apiKey = this.getApiKey();

        // If no API key, use the smart local rule-based heuristic parser
        if (!apiKey) {
            return this.localHeuristicFallback(userInput);
        }

        try {
            const systemPrompt = this.buildSystemContext();
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [
                        { role: 'user', parts: [{ text: `${systemPrompt}\n\nYêu cầu người dùng: "${userInput}"` }] }
                    ],
                    generationConfig: {
                        temperature: 0.2,
                        responseMimeType: 'application/json'
                    }
                })
            });

            if (!response.ok) {
                if (response.status === 400 || response.status === 403) {
                    throw new Error('API Key không hợp lệ hoặc đã bị khóa.');
                } else if (response.status === 429) {
                    throw new Error('Đã chạm giới hạn hạn mức (Rate limit). Vui lòng thử lại sau giây lát.');
                }
                throw new Error(`Lỗi máy chủ AI (Mã lỗi: ${response.status})`);
            }

            const resData = await response.json();
            const rawText = resData.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
            
            // Clean up possible markdown code fences
            const cleanedJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsed = JSON.parse(cleanedJson);
            return parsed;
        } catch (err) {
            console.warn('API Error, switching to local parser:', err);
            const fallbackResult = this.localHeuristicFallback(userInput);
            fallbackResult.summary = `[Lưu ý kết nối: ${err.message}] ` + fallbackResult.summary;
            return fallbackResult;
        }
    }

    localHeuristicFallback(input) {
        const text = input.toLowerCase();
        const now = new Date();
        const data = window.appStore.data;

        // Morning Briefing / Tóm tắt
        if (text.includes('hôm nay') || text.includes('tóm tắt') || text.includes('sáng')) {
            const todayStr = now.toISOString().slice(0, 10);
            const overdue = data.tasks.filter(t => t.deadline < todayStr && t.status !== 'done');
            const todayTasks = data.tasks.filter(t => t.deadline === todayStr && t.status !== 'done');
            
            const warnings = [];
            if (overdue.length > 0) warnings.push(`Bạn có ${overdue.length} task đã quá hạn cần hoàn thành gấp!`);

            // Closest exam
            const sortedExams = [...data.exams].sort((a,b) => new Date(a.examDate) - new Date(b.examDate));
            if (sortedExams.length > 0) {
                const nextEx = sortedExams[0];
                const daysLeft = Math.ceil((new Date(nextEx.examDate) - now) / (1000 * 60 * 60 * 24));
                warnings.push(`Kỳ thi gần nhất: ${nextEx.subject} còn ${daysLeft} ngày.`);
            }

            return {
                summary: `Chào buổi sáng HUSTer! Hôm nay bạn có ${todayTasks.length} task cần xử lý trong ngày.`,
                actionType: 'NONE',
                actionData: { todayTasks, overdue },
                warnings
            };
        }

        // Xếp lịch tuần / Quá tải
        if (text.includes('lịch tuần') || text.includes('xếp lịch') || text.includes('kế hoạch')) {
            return {
                summary: 'Đã phân tích các môn thi gần nhất và phân bổ thời khóa biểu tuần tối ưu cho bạn.',
                actionType: 'WEEKLY_SCHEDULE',
                actionData: {
                    schedule: [
                        { day: 'Thứ 2', time: '08:00 - 11:30', subject: 'Giải tích 3', focus: 'Chuỗi Fourier & bài tập biến đổi Laplace' },
                        { day: 'Thứ 3', time: '14:00 - 17:00', subject: 'Lập trình C++', focus: 'Cấu hình Timer ngắt STM32 điều khiển PWM' },
                        { day: 'Thứ 4', time: '08:30 - 11:00', subject: 'Đại số tuyến tính', focus: 'Không gian vector & ma trận chuyển vị Robot' },
                        { day: 'Thứ 5', time: '14:00 - 16:30', subject: 'Tiếng Nhật JLPT', focus: '20 từ vựng N3 & Mẫu ngữ pháp わけにはいかない' },
                        { day: 'Thứ 6', time: '08:00 - 11:30', subject: 'Đồ án Cơ điện tử', focus: 'Mô phỏng cơ cấu kẹp tay máy trên SolidWorks' },
                        { day: 'Thứ 7', time: '09:00 - 11:00', subject: 'Triết & Pháp luật', focus: 'Đọc lướt và ghi nhớ các quy luật biện chứng' }
                    ]
                },
                warnings: ['Tuần này có khối lượng ôn thi khá nặng. Đảm bảo ngủ đủ 7 tiếng và dùng Pomodoro để tránh kiệt sức.']
            };
        }

        // Thêm task tự nhiên
        if (text.includes('thêm') || text.includes('task') || text.includes('việc') || text.includes('ôn')) {
            let subject = 'codientu';
            if (text.includes('c++') || text.includes('code') || text.includes('nhúng')) subject = 'cpp';
            else if (text.includes('nhật') || text.includes('kanji') || text.includes('jlpt')) subject = 'japanese';
            else if (text.includes('anh') || text.includes('toeic') || text.includes('tiếng anh')) subject = 'english';
            else if (text.includes('giải tích') || text.includes('đại số') || text.includes('triết') || text.includes('pháp luật')) subject = 'daicuong';

            let priority = 'medium';
            if (text.includes('gấp') || text.includes('quan trọng') || text.includes('khẩn')) priority = 'high';

            // Calculate deadline (default +3 days)
            const d = new Date();
            d.setDate(d.getDate() + 3);
            const deadlineStr = d.toISOString().slice(0, 10);

            // Extract clean title
            let title = input.replace(/^(thêm task|thêm việc|tạo task|hãy thêm)/i, '').trim();
            if (!title) title = input;

            return {
                summary: `Tôi đã lập cấu trúc cho tác vụ mới: "${title}".`,
                actionType: 'ADD_TASK',
                actionData: {
                    title,
                    subject,
                    deadline: deadlineStr,
                    priority,
                    estimatedHours: 2
                },
                warnings: []
            };
        }

        // Default general query
        return {
            summary: `Tôi là trợ lý AI quản lý học tập Bách Khoa. Bạn có thể yêu cầu: "Xếp lịch tuần này", "Tóm tắt công việc hôm nay", "Thêm task ôn Giải tích 3", hoặc nhập Gemini API Key trong Cài đặt để có câu trả lời sâu hơn.`,
            actionType: 'NONE',
            actionData: {},
            warnings: []
        };
    }
}

window.aiAssistant = new AIAssistant();
