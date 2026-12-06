/**
 * Store & LocalStorage Manager with Schema Versioning & Safe Migration
 * Version 2.0.0
 */

const STORAGE_KEY = 'HUST_STUDY_HUB_DATA_V2';
const CURRENT_VERSION = '2.0.0';

const DEFAULT_STATE = {
    version: CURRENT_VERSION,
    user: {
        name: 'Nguyễn Văn Hải',
        studentId: '2022xxxx',
        major: 'Kỹ thuật Cơ điện tử (Mechatronics)',
        university: 'Đại học Bách Khoa Hà Nội (HUST)',
        cohort: 'K67'
    },
    settings: {
        theme: 'system', // 'system' | 'light' | 'dark'
        language: 'vi',  // 'vi' | 'en'
        geminiApiKey: '', // User local key, never shared
        autoSummaryMorning: true
    },
    exams: [
        {
            id: 'ex_1',
            subject: 'Giải tích 3 (Phương trình vi phân & Chuỗi)',
            examDate: '2026-12-18T08:00',
            room: 'D9-401 (Bách Khoa)',
            credits: 3,
            targetGrade: 'A',
            notes: 'Ôn kỹ chuỗi Fourier, biến đổi Laplace ứng dụng trong dao động cơ học'
        },
        {
            id: 'ex_2',
            subject: 'Đại số tuyến tính',
            examDate: '2026-12-22T13:30',
            room: 'TC-205 (Tạ Quang Bửu)',
            credits: 3,
            targetGrade: 'A',
            notes: 'Không gian vector, ma trận chuyển vị, chéo hóa ứng dụng trong động học Robot'
        },
        {
            id: 'ex_3',
            subject: 'Triết học Mác - Lênin',
            examDate: '2026-12-26T09:30',
            room: 'D3-302',
            credits: 3,
            targetGrade: 'B+',
            notes: 'Học thuộc 2 nguyên lý, 3 quy luật, 6 cặp phạm trù phép biện chứng'
        },
        {
            id: 'ex_4',
            subject: 'Pháp luật đại cương',
            examDate: '2026-12-29T14:00',
            room: 'B1-101',
            credits: 2,
            targetGrade: 'A',
            notes: 'Hệ thống pháp luật VN, vi phạm pháp luật & trách nhiệm pháp lý'
        },
        {
            id: 'ex_5',
            subject: 'Bảo vệ Đồ án Thiết kế Hệ thống Cơ điện tử',
            examDate: '2027-01-05T08:00',
            room: 'C6-102 (Xưởng Cơ Khí)',
            credits: 4,
            targetGrade: 'A+',
            notes: 'Mô phỏng SolidWorks cơ cấu tay gắp + mạch vi điều khiển STM32'
        }
    ],
    tasks: [
        {
            id: 'task_1',
            title: 'Lập trình Timer ngắt và PWM điều khiển động cơ bước bằng C++',
            subject: 'cpp',
            status: 'in_progress', // 'todo' | 'in_progress' | 'review' | 'done'
            priority: 'high',      // 'high' | 'medium' | 'low'
            deadline: '2026-12-02',
            estimatedHours: 3,
            notes: 'Dùng STM32 HAL Timer 2 ở chế độ PWM generation'
        },
        {
            id: 'task_2',
            title: 'Hoàn thiện bản vẽ 3D SolidWorks cơ cấu kẹp tay máy Robot',
            subject: 'codientu',
            status: 'todo',
            priority: 'high',
            deadline: '2026-12-05',
            estimatedHours: 5,
            notes: 'Kiểm tra dung sai lắp ghép và phân tích ứng suất FEA'
        },
        {
            id: 'task_3',
            title: 'Giải 5 bài tập phương trình vi phân cấp 2 hệ số hằng (Giải tích 3)',
            subject: 'daicuong',
            status: 'todo',
            priority: 'medium',
            deadline: '2026-12-04',
            estimatedHours: 2,
            notes: 'Giáo trình Giải tích Bách Khoa chương 4'
        },
        {
            id: 'task_4',
            title: 'Ôn tập 20 từ vựng Kanji & Ngữ pháp JLPT N3 (〜わけにはいかない)',
            subject: 'japanese',
            status: 'done',
            priority: 'medium',
            deadline: '2026-11-28',
            estimatedHours: 1,
            notes: 'Đã hoàn thành lượt SRS Anki hôm nay'
        },
        {
            id: 'task_5',
            title: 'Đọc tài liệu Datasheet cảm biến quán tính IMU MPU6050 tiếng Anh',
            subject: 'english',
            status: 'in_progress',
            priority: 'low',
            deadline: '2026-12-06',
            estimatedHours: 2,
            notes: 'Ghi chú các thanh ghi I2C địa chỉ 0x68'
        }
    ],
    cppTopics: [
        { id: 'c1', title: 'Con trỏ Pointers & Tham chiếu References trong C++', done: true },
        { id: 'c2', title: 'Quản lý bộ nhớ động: new/delete & Smart Pointers (unique_ptr, shared_ptr)', done: true },
        { id: 'c3', title: 'Lập trình Hướng đối tượng OOP: Encapsulation, Polymorphism cho Module phần cứng', done: true },
        { id: 'c4', title: 'Giao tiếp thanh ghi phần cứng (Direct Register Manipulation & Bitmasking)', done: false },
        { id: 'c5', title: 'Ngắt ngoại vi (External Interrupts & Timer ISR) cho đo tốc độ Encoder', done: false },
        { id: 'c6', title: 'Thuật toán điều khiển PID thời gian thực trong vi điều khiển', done: false },
        { id: 'c7', title: 'Hệ điều hành thời gian thực FreeRTOS cho hệ Cơ điện tử', done: false }
    ],
    cppNotes: `// Sổ tay kỹ thuật C++ Bách Khoa
// Ví dụ cấu hình ngắt động cơ bước:
void TIM2_IRQHandler(void) {
    if (__HAL_TIM_GET_FLAG(&htim2, TIM_FLAG_UPDATE)) {
        HAL_GPIO_TogglePin(STEP_PIN_GPIO_Port, STEP_PIN_Pin);
        stepCount++;
        __HAL_TIM_CLEAR_IT(&htim2, TIM_IT_UPDATE);
    }
}`,
    japaneseProgress: {
        srs: {}, // cardId -> { interval, repetitions, easeFactor, nextReviewDate }
        studyLogs: [
            { date: '2026-11-25', minutes: 45, section: '文字・語彙' },
            { date: '2026-11-26', minutes: 30, section: '文法' },
            { date: '2026-11-27', minutes: 40, section: '読解' }
        ]
    },
    englishProgress: {
        customWords: [
            { word: 'Actuator', meaning: 'Cơ cấu chấp hành', category: 'Robotics' },
            { word: 'Feedback Loop', meaning: 'Vòng lặp phản hồi', category: 'Control' },
            { word: 'Tolerance', meaning: 'Dung sai cơ khí', category: 'Mechanical' }
        ]
    },
    pomodoro: {
        workDuration: 25,
        breakDuration: 5,
        longBreakDuration: 15,
        history: [
            { id: 'p1', date: '2026-11-27', taskId: 'task_1', minutes: 25, subject: 'cpp' },
            { id: 'p2', date: '2026-11-27', taskId: 'task_4', minutes: 25, subject: 'japanese' }
        ]
    }
};

class Store {
    constructor() {
        this.data = this.loadData();
        this.listeners = [];
    }

    loadData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                // Try migrating from older version if exists
                return this.migrateOldData();
            }
            const parsed = JSON.parse(raw);
            return { ...DEFAULT_STATE, ...parsed };
        } catch (e) {
            console.warn('Lỗi đọc store, khôi phục mặc định:', e);
            return JSON.parse(JSON.stringify(DEFAULT_STATE));
        }
    }

    migrateOldData() {
        const state = JSON.parse(JSON.stringify(DEFAULT_STATE));
        try {
            const oldUser = localStorage.getItem('hust_mechatronics_user');
            if (oldUser) {
                const u = JSON.parse(oldUser);
                if (u.name) state.user.name = u.name;
            }
            const oldTasks = localStorage.getItem('hust_mechatronics_tasks');
            if (oldTasks) {
                const t = JSON.parse(oldTasks);
                if (Array.isArray(t) && t.length > 0) {
                    state.tasks = t.map((item, idx) => ({
                        id: item.id || `migrated_${idx}`,
                        title: item.title || 'Task',
                        subject: item.category || 'codientu',
                        status: item.done ? 'done' : 'todo',
                        priority: item.priority === 'high' ? 'high' : 'medium',
                        deadline: item.deadline || new Date().toISOString().slice(0, 10),
                        estimatedHours: 2,
                        notes: ''
                    }));
                }
            }
            const oldCpp = localStorage.getItem('hust_mechatronics_cpp_notes');
            if (oldCpp) state.cppNotes = oldCpp;
        } catch (err) {
            console.error('Migration error:', err);
        }
        this.save(state);
        return state;
    }

    save(newData = null) {
        if (newData) this.data = newData;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
            this.notify();
        } catch (err) {
            console.error('Lỗi lưu LocalStorage:', err);
        }
    }

    subscribe(fn) {
        this.listeners.push(fn);
        return () => {
            this.listeners = this.listeners.filter(l => l !== fn);
        };
    }

    notify() {
        this.listeners.forEach(fn => fn(this.data));
    }

    // Task CRUD
    addTask(task) {
        const newTask = {
            id: 'task_' + Date.now(),
            status: 'todo',
            priority: 'medium',
            estimatedHours: 2,
            notes: '',
            createdAt: new Date().toISOString(),
            ...task
        };
        this.data.tasks.unshift(newTask);
        this.save();
        return newTask;
    }

    updateTask(id, patch) {
        this.data.tasks = this.data.tasks.map(t => t.id === id ? { ...t, ...patch } : t);
        this.save();
    }

    deleteTask(id) {
        this.data.tasks = this.data.tasks.filter(t => t.id !== id);
        this.save();
    }

    // Exam CRUD
    addExam(exam) {
        const newExam = {
            id: 'exam_' + Date.now(),
            targetGrade: 'A',
            credits: 3,
            notes: '',
            ...exam
        };
        this.data.exams.push(newExam);
        this.save();
        return newExam;
    }

    updateExam(id, patch) {
        this.data.exams = this.data.exams.map(e => e.id === id ? { ...e, ...patch } : e);
        this.save();
    }

    deleteExam(id) {
        this.data.exams = this.data.exams.filter(e => e.id !== id);
        this.save();
    }

    // Pomodoro session
    logPomodoroSession(session) {
        const record = {
            id: 'pomo_' + Date.now(),
            date: new Date().toISOString().slice(0, 10),
            completedAt: new Date().toISOString(),
            ...session
        };
        this.data.pomodoro.history.push(record);
        this.save();
    }

    // Export / Import JSON
    exportBackup() {
        const exportObj = {
            appName: 'HUST Mechatronics Study Hub',
            version: CURRENT_VERSION,
            exportedAt: new Date().toISOString(),
            data: this.data
        };
        return JSON.stringify(exportObj, null, 2);
    }

    importBackup(jsonString) {
        try {
            const parsed = JSON.parse(jsonString);
            if (!parsed.data || typeof parsed.data !== 'object') {
                throw new Error('Định dạng dữ liệu không hợp lệ!');
            }
            this.data = { ...DEFAULT_STATE, ...parsed.data };
            this.save();
            return { success: true, message: 'Nhập dữ liệu sao lưu thành công!' };
        } catch (e) {
            return { success: false, message: 'Lỗi phân tích file JSON: ' + e.message };
        }
    }

    resetDefaults() {
        this.data = JSON.parse(JSON.stringify(DEFAULT_STATE));
        this.save();
    }
}

window.appStore = new Store();
