/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  id: string;
  name: string;
  parentName: string;
  parentPhone: string;
  tuitionRate: number; // Đơn giá học phí buổi hoặc tháng (VNĐ)
  discount: number;    // Giảm giá cố định nếu có (VNĐ)
  active: boolean;     // Trạng thái đang học / đã nghỉ
  school?: string;     // Trường học (VD: Lê Lợi, Phú Mỹ)
  materials?: string;  // Tài liệu/Sách học (VD: Friends Global)
  tuitionType?: 'session' | 'month'; // Cách tính: 'session' (theo buổi) hoặc 'month' (cố định tháng)
  status?: 'active' | 'on_leave' | 'stopped'; // Trạng thái: 'active' (đang học), 'on_leave' (tạm nghỉ/nghỉ hè), 'stopped' (đã nghỉ học hẳn)
  startDate?: string;   // Ngày bắt đầu học / Ngày học lại YYYY-MM-DD
}

export interface Class {
  id: string;
  name: string;
  schedule: string;    // Lịch học (VD: Thứ 2 - Thứ 4, 18:00 - 19:30)
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  isOneOnOne?: boolean; // Nếu true: tính học phí kèm 1 kèm 1 theo buổi, vắng không tính tiền
  materials?: string;  // Giáo trình/hướng phát triển chính
}

export type ExpenseCategory = 'party' | 'books' | 'stationery' | 'printing' | 'rewards' | 'other';

export interface Expense {
  id: string;
  title: string;       // Tên chi tiêu
  amount: number;      // Đơn giá VNĐ
  date: string;        // Ngày chi YYYY-MM-DD
  category: ExpenseCategory; // Thể loại: liên hoan, sách vở, in ấn,...
  notes?: string;      // Nhận xét giáo viên
}

export type IncomeCategory = 'tuition_other' | 'materials_sold' | 'admin_bonus' | 'other_income';

export interface OtherIncome {
  id: string;
  title: string;       // Tên khoản thu
  amount: number;      // Số tiền VNĐ
  date: string;        // Ngày thu YYYY-MM-DD
  category: IncomeCategory; // Loại thu nhập
  notes?: string;
}

export type AttendanceStatus = 'present' | 'late' | 'absent_excused' | 'absent_no_excuse' | 'unselected';

export interface AttendanceRecord {
  id: string;          // Format: classId_date (mỗi ngày điểm danh 1 dòng)
  classId: string;
  date: string;        // Thống kê theo ngày dạng YYYY-MM-DD
  records: { [studentId: string]: AttendanceStatus }; // Điểm danh từng học sinh
}

export type ScoreCategory = 'quiz' | 'midterm' | 'final' | 'homework' | 'skill';

export interface ScoreRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string;        // YYYY-MM-DD
  testName: string;    // Tên bài kiểm tra (VD: Unit 1 Vocab, Midterm Exam)
  score: number;       // Thang điểm 0 - 10
  category: ScoreCategory;
  notes: string;       // Nhận xét giáo viên
  achievementPhoto?: string; // Base64 or URL string for verified work
}

export interface TuitionPayment {
  id: string;          // classId_studentId_month (Tháng định dạng YYYY-MM)
  classId: string;
  studentId: string;
  month: string;       // YYYY-MM
  isPaid: boolean;     // Đã đóng tiền hay chưa
  paidDate?: string;   // Ngày đóng học phí nếu có
  actualSessions: number; // Số buổi thực tế đã học trong tháng
  calculatedAmount: number; // Tổng học phí tự động tính (lấy số buổi * đơn giá - discount)
  notes: string;       // Ghi chú học phí phụ thêm / phát sinh
  amountPaid?: number; // Số tiền phụ huynh thực tế đã đóng
  debt?: number;       // Số tiền nợ còn lại (calculatedAmount - amountPaid)
}

export type NotificationType = 'attendance' | 'progress' | 'homework' | 'tuition' | 'encouragement';

export interface LessonTopic {
  id: string;
  name: string;         // Tên chủ điểm (VD: Từ vựng - Vocabulary, Ngữ pháp - Grammar, Đọc hiểu - Reading)
  focus: string;        // Trọng tâm kiến thức / nội dung học
  exercises: string;    // Bài tập mẫu / Thực hành lớp
  homework: string;     // Các bài tập dặn về nhà cụ thể
  teacherGuide?: string; // Hướng dẫn chi tiết cho giáo viên (VD: Tổ chức game, Warm-up...)
  materialLink?: string; // Link drive giáo trình, tranh ảnh slide...
}

export interface LessonUnit {
  id: string;
  number: string;       // VD: Unit 1, Unit 2, Review 1
  title: string;        // Tên bài (VD: Generations, My Things)
  topics: LessonTopic[]; // Các chủ điểm thành phần bên trong Unit
}

export interface Curriculum {
  id: string;
  name: string;         // Tên giáo trình (VD: Friends Global, Extra and Friends, Global Success)
  bookType: string;     // Loại sách / Bộ sách (VD: Sách Lớp 11 ADV, Sách Lên Lớp 5 Lê Lợi)
  units: LessonUnit[];  // Danh sách các Unit của bộ sách
}

export interface ClassProgress {
  classId: string;
  curriculumId: string;  // ID of Curriculum
  currentUnitId: string;  // ID of current unit
  currentTopicId: string; // ID of current topic/part
  notes?: string;         // Ghi chú, lời khuyên dặn
  teacherLogs?: Array<{ date: string; teacherName: string; qualityVerdict?: string; log: string }>; // Sổ tay bàn giao GV
  updatedAt: string;      // YYYY-MM-DD
}
