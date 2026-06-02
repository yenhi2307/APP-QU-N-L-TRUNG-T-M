/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Class, Student, AttendanceRecord, ScoreRecord, TuitionPayment, Curriculum } from './types';

export const INITIAL_CLASSES: Class[] = [
  {
    id: 'class_1',
    name: 'GS-G5-LELOI',
    schedule: 'Thứ 7 (1 tiếng rưỡi)',
    level: 'Beginner',
    isOneOnOne: true,
    materials: 'Sách Global Success 5'
  },
  {
    id: 'class_2',
    name: 'GS-G11-ADV',
    schedule: '1 buổi/tuần (2 tiếng)',
    level: 'Intermediate',
    isOneOnOne: true,
    materials: 'Sách Global Success 11'
  },
  {
    id: 'class_3',
    name: 'GS-G11-PM',
    schedule: '1 buổi/tuần (1 tiếng rưỡi)',
    level: 'Intermediate',
    isOneOnOne: true,
    materials: 'Sách Global Success 11'
  },
  {
    id: 'class_4',
    name: 'GS-G9-VIP',
    schedule: '3 buổi/tuần',
    level: 'Intermediate',
    isOneOnOne: true,
    materials: 'Sách Global Success 9'
  },
  {
    id: 'class_5',
    name: 'GS-G8-PBC',
    schedule: '2 buổi/tuần',
    level: 'Intermediate',
    isOneOnOne: false,
    materials: 'Sách Global Success 8'
  },
  {
    id: 'class_6',
    name: 'GS-G9-B',
    schedule: '2 buổi/tuần',
    level: 'Intermediate',
    isOneOnOne: false,
    materials: 'Sách Global Success 9'
  },
  {
    id: 'class_7',
    name: 'GS-G10-PBC',
    schedule: '2 buổi/tuần',
    level: 'Intermediate',
    isOneOnOne: false,
    materials: 'Sách Global Success 10'
  },
  {
    id: 'class_8',
    name: 'GS-G11-A',
    schedule: '2 buổi/tuần',
    level: 'Advanced',
    isOneOnOne: false,
    materials: 'Sách Global Success 11'
  },
  {
    id: 'class_9',
    name: 'GS-G11-B',
    schedule: '2 buổi/tuần',
    level: 'Intermediate',
    isOneOnOne: false,
    materials: 'Sách Global Success 11'
  },
  {
    id: 'class_10',
    name: 'GS-G12-A',
    schedule: '2 buổi/tuần',
    level: 'Advanced',
    isOneOnOne: false,
    materials: 'Sách Global Success 12'
  }
];

export const INITIAL_STUDENTS: Student[] = [
  // Class 1
  {
    id: 'std_ngoc',
    name: 'Ngọc',
    parentName: 'Phụ huynh Ngọc Châu',
    parentPhone: '0905111222',
    tuitionRate: 175000,
    discount: 0,
    active: true,
    school: 'Lê Lợi',
    materials: 'Sách Global Success 5',
    tuitionType: 'session'
  },
  {
    id: 'std_chau',
    name: 'Châu',
    parentName: 'Phụ huynh Ngọc Châu',
    parentPhone: '0905111222',
    tuitionRate: 175000,
    discount: 0,
    active: true,
    school: 'Lê Lợi',
    materials: 'Sách Global Success 5',
    tuitionType: 'session'
  },

  // Class 2
  {
    id: 'std_quynh_ngan',
    name: 'Quỳnh Ngân',
    parentName: 'Chị Ngân',
    parentPhone: '0905333444',
    tuitionRate: 300000,
    discount: 0,
    active: true,
    school: 'An Dương Vương',
    materials: 'Sách Global Success 11',
    tuitionType: 'session'
  },

  // Class 3
  {
    id: 'std_hieu',
    name: 'Hiếu',
    parentName: 'Phụ huynh Bạn Hiếu',
    parentPhone: '0905666777',
    tuitionRate: 250000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Sách Global Success 11',
    tuitionType: 'session'
  },

  // Class 4
  {
    id: 'std_hoa',
    name: 'Hòa',
    parentName: 'Chị Hòa',
    parentPhone: '0905888999',
    tuitionRate: 3000000,
    discount: 0,
    active: true,
    school: 'THCS Phú Mỹ',
    materials: 'Sách Global Success 9',
    tuitionType: 'month'
  },

  // Class 5
  {
    id: 'std_an_lop8',
    name: 'An',
    parentName: 'Chị An & Quỳnh Anh',
    parentPhone: '0981112233',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THCS Phan Bội Châu',
    materials: 'Sách Global Success 8',
    tuitionType: 'month'
  },
  {
    id: 'std_quynh_anh_lop8',
    name: 'Quỳnh Anh',
    parentName: 'Chị An & Quỳnh Anh',
    parentPhone: '0981112233',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THCS Phan Bội Châu',
    materials: 'Giáo trình Lớp 8',
    tuitionType: 'month'
  },

  // Class 6
  {
    id: 'std_mai_trang',
    name: 'Mai Trang',
    parentName: 'Phụ huynh Mai Trang',
    parentPhone: '0981223344',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THCS Phú Mỹ',
    materials: 'Giáo trình Lớp Tab 9',
    tuitionType: 'month'
  },
  {
    id: 'std_yen_trang',
    name: 'Yến Trang',
    parentName: 'Phụ huynh Yến Trang',
    parentPhone: '0981334455',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THCS Hắc Dịch',
    materials: 'Giáo trình Lớp Tab 9',
    tuitionType: 'month'
  },
  {
    id: 'std_sang',
    name: 'Sang',
    parentName: 'Phụ huynh Bạn Sang',
    parentPhone: '0981445566',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THCS Phan Chu Trinh',
    materials: 'Giáo trình Lớp Tab 9',
    tuitionType: 'month'
  },
  {
    id: 'std_quoc',
    name: 'Quốc',
    parentName: 'Phụ huynh Bạn Quốc',
    parentPhone: '0981556677',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THCS Phan Bội Châu',
    materials: 'Giáo trình Lớp Tab 9',
    tuitionType: 'month'
  },
  {
    id: 'std_nguyen',
    name: 'Nguyên',
    parentName: 'Phụ huynh Bạn Nguyên',
    parentPhone: '0981667788',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THCS Phan Bội Châu',
    materials: 'Giáo trình Lớp Tab 9',
    tuitionType: 'month'
  },
  {
    id: 'std_uyen',
    name: 'Uyên',
    parentName: 'Phụ huynh Bạn Uyên',
    parentPhone: '0981778899',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THCS Phan Bội Châu',
    materials: 'Giáo trình Lớp Tab 9',
    tuitionType: 'month'
  },

  // Class 7
  {
    id: 'std_minh_anh',
    name: 'Minh Anh',
    parentName: 'Phụ huynh Minh Anh',
    parentPhone: '0912111222',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THCS Phan Bội Châu',
    materials: 'Giáo trình Lên Lớp 10',
    tuitionType: 'month'
  },
  {
    id: 'std_manh',
    name: 'Mạnh',
    parentName: 'Phụ huynh Bạn Mạnh',
    parentPhone: '0912222333',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THCS Phan Bội Châu',
    materials: 'Giáo trình Lên Lớp 10',
    tuitionType: 'month'
  },
  {
    id: 'std_tham',
    name: 'Thắm',
    parentName: 'Phụ huynh Bạn Thắm',
    parentPhone: '0912333444',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THCS Phan Bội Châu',
    materials: 'Giáo trình Lên Lớp 10',
    tuitionType: 'month'
  },
  {
    id: 'std_tuong',
    name: 'Tường',
    parentName: 'Phụ huynh Bạn Tường',
    parentPhone: '0912444555',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THCS Phan Bội Châu',
    materials: 'Giáo trình Lên Lớp 10',
    tuitionType: 'month'
  },

  // Class 8
  {
    id: 'std_an_lop11',
    name: 'Ân',
    parentName: 'Phụ huynh Bạn Ân',
    parentPhone: '0935123456',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Nâng cao Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_thao_lop11',
    name: 'Thảo',
    parentName: 'Phụ huynh Bạn Thảo',
    parentPhone: '0935234567',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Nâng cao Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_xuan_nhi',
    name: 'Xuân Nhi',
    parentName: 'Phụ huynh Xuân Nhi',
    parentPhone: '0935345678',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Nâng cao Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_ngoc_trai',
    name: 'Ngọc Trai',
    parentName: 'Phụ huynh Ngọc Trai',
    parentPhone: '0935456789',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Nâng cao Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_tu_pm',
    name: 'Tú',
    parentName: 'Phụ huynh Bạn Tú',
    parentPhone: '0935567890',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Nâng cao Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_truc',
    name: 'Trúc',
    parentName: 'Phụ huynh Bạn Trúc',
    parentPhone: '0935678901',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Nâng cao Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_nam_pm',
    name: 'Nam',
    parentName: 'Phụ huynh Bạn Nam',
    parentPhone: '0935789012',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Nâng cao Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_bo_ba_lan_dung',
    name: 'Bò ba Lan Dũng',
    parentName: 'Phụ huynh Lan Dũng',
    parentPhone: '0935890123',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Nâng cao Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_lan_chi',
    name: 'Lan Chi',
    parentName: 'Phụ huynh Lan Chi',
    parentPhone: '0935901234',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Nâng cao Lớp 11',
    tuitionType: 'month'
  },

  // Class 9
  {
    id: 'std_nghia',
    name: 'Nghĩa',
    parentName: 'Phụ huynh Bạn Nghĩa',
    parentPhone: '0972123456',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Cơ bản & Khá Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_hoang_anh',
    name: 'Hoàng Anh',
    parentName: 'Phụ huynh Hoàng Anh',
    parentPhone: '0972234567',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Cơ bản & Khá Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_phu',
    name: 'Phú',
    parentName: 'Phụ huynh Bạn Phú',
    parentPhone: '0972345678',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Cơ bản & Khá Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_huy',
    name: 'Huy',
    parentName: 'Phụ huynh Bạn Huy',
    parentPhone: '0972456789',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Cơ bản & Khá Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_tien_lop11',
    name: 'Tiên',
    parentName: 'Phụ huynh Bạn Tiên',
    parentPhone: '0972567890',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Cơ bản & Khá Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_nguyet_anh',
    name: 'Nguyệt Ánh',
    parentName: 'Phụ huynh Nguyệt Ánh',
    parentPhone: '0972678901',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Cơ bản & Khá Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_ngoc_anh_pm',
    name: 'Ngọc Ánh',
    parentName: 'Phụ huynh Ngọc Ánh',
    parentPhone: '0972789012',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Cơ bản & Khá Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_quang',
    name: 'Quang',
    parentName: 'Phụ huynh Bạn Quang',
    parentPhone: '0972890123',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Cơ bản & Khá Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_huy_den',
    name: 'Huy đen',
    parentName: 'Phụ huynh Bạn Huy đen',
    parentPhone: '0972901234',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Cơ bản & Khá Lớp 11',
    tuitionType: 'month'
  },
  {
    id: 'std_tien_hd',
    name: 'Tiến',
    parentName: 'Phụ huynh Bạn Tiến',
    parentPhone: '0972012345',
    tuitionRate: 700000,
    discount: 0,
    active: true,
    school: 'THPT Hắc Dịch',
    materials: 'Giáo trình Cơ bản & Khá Lớp 11',
    tuitionType: 'month'
  },

  // Class 10
  {
    id: 'std_thu_truong',
    name: 'Thư Trương',
    parentName: 'Phụ huynh Thư Trương',
    parentPhone: '0963111222',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Lớp 12',
    tuitionType: 'month'
  },
  {
    id: 'std_thu_tran',
    name: 'Thư Trần',
    parentName: 'Phụ huynh Thư Trần',
    parentPhone: '0963222333',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THPT Phú Mỹ',
    materials: 'Giáo trình Lớp 12',
    tuitionType: 'month'
  },
  {
    id: 'std_loan',
    name: 'Loan',
    parentName: 'Phụ huynh Loan Hắc Dịch',
    parentPhone: '0963333444',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THPT Hắc Dịch',
    materials: 'Giáo trình Lớp 12',
    tuitionType: 'month'
  },
  {
    id: 'std_phuong',
    name: 'Phương',
    parentName: 'Phụ huynh Phương Hắc Dịch',
    parentPhone: '0963444555',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THPT Hắc Dịch',
    materials: 'Giáo trình Lớp 12',
    tuitionType: 'month'
  },
  {
    id: 'std_nhi_hd',
    name: 'Nhi',
    parentName: 'Phụ huynh Nhi Hắc Dịch',
    parentPhone: '0963555666',
    tuitionRate: 900000,
    discount: 0,
    active: true,
    school: 'THPT Hắc Dịch',
    materials: 'Giáo trình Lớp 12',
    tuitionType: 'month'
  }
];

// Map classes to student ids (relationship for custom retrieval)
export const INITIAL_CLASS_STUDENTS: { [classId: string]: string[] } = {
  'class_1': ['std_ngoc', 'std_chau'],
  'class_2': ['std_quynh_ngan'],
  'class_3': ['std_hieu'],
  'class_4': ['std_hoa'],
  'class_5': ['std_an_lop8', 'std_quynh_anh_lop8'],
  'class_6': ['std_mai_trang', 'std_yen_trang', 'std_sang', 'std_quoc', 'std_nguyen', 'std_uyen'],
  'class_7': ['std_minh_anh', 'std_manh', 'std_tham', 'std_tuong'],
  'class_8': ['std_an_lop11', 'std_thao_lop11', 'std_xuan_nhi', 'std_ngoc_trai', 'std_tu_pm', 'std_truc', 'std_nam_pm', 'std_bo_ba_lan_dung', 'std_lan_chi'],
  'class_9': ['std_nghia', 'std_hoang_anh', 'std_phu', 'std_huy', 'std_tien_lop11', 'std_nguyet_anh', 'std_ngoc_anh_pm', 'std_quang', 'std_huy_den', 'std_tien_hd'],
  'class_10': ['std_thu_truong', 'std_thu_tran', 'std_loan', 'std_phuong', 'std_nhi_hd']
};

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  // Class 1 (Grade 4A) - May 2026 sessions
  {
    id: 'class_1_2026-05-04',
    classId: 'class_1',
    date: '2026-05-04',
    records: { 'std_ngoc': 'present', 'std_chau': 'present' }
  },
  {
    id: 'class_1_2026-05-06',
    classId: 'class_1',
    date: '2026-05-06',
    records: { 'std_ngoc': 'present', 'std_chau': 'absent_no_excuse' }
  },
  {
    id: 'class_1_2026-05-11',
    classId: 'class_1',
    date: '2026-05-11',
    records: { 'std_ngoc': 'present', 'std_chau': 'present' }
  },
  {
    id: 'class_1_2026-05-13',
    classId: 'class_1',
    date: '2026-05-13',
    records: { 'std_ngoc': 'present', 'std_chau': 'present' }
  },
  {
    id: 'class_1_2026-05-18',
    classId: 'class_1',
    date: '2026-05-18',
    records: { 'std_ngoc': 'present', 'std_chau': 'present' }
  },
  {
    id: 'class_1_2026-05-20',
    classId: 'class_1',
    date: '2026-05-20',
    records: { 'std_ngoc': 'present', 'std_chau': 'absent_excused' }
  },
  {
    id: 'class_1_2026-05-25',
    classId: 'class_1',
    date: '2026-05-25',
    records: { 'std_ngoc': 'present', 'std_chau': 'present' }
  },
  {
    id: 'class_1_2026-05-27',
    classId: 'class_1',
    date: '2026-05-27',
    records: { 'std_ngoc': 'absent_excused', 'std_chau': 'present' }
  },

  // Class 2 (IELTS) - May 2026 sessions
  {
    id: 'class_2_2026-05-29',
    classId: 'class_2',
    date: '2026-05-29',
    records: { 'std_quynh_ngan': 'present' }
  }
];

export const INITIAL_TUITION_PAYMENTS: TuitionPayment[] = [
  {
    id: 'class_2_std_quynh_ngan_2026-05',
    classId: 'class_2',
    studentId: 'std_quynh_ngan',
    month: '2026-05',
    isPaid: true,
    paidDate: '2026-05-29',
    actualSessions: 1,
    calculatedAmount: 300000,
    notes: 'Đã đóng 300k học phí ngày 29/05 trực tiếp (1 buổi x 300.000₫)'
  }
];

export const INITIAL_SCORES: ScoreRecord[] = [
  // Ngọc (Class 1)
  {
    id: 'sc_1',
    studentId: 'std_ngoc',
    classId: 'class_1',
    date: '2026-05-08',
    testName: 'Từ vựng Unit 7 (My House)',
    score: 8.5,
    category: 'quiz',
    notes: 'Thuộc từ vựng tốt, viết sai một vài chữ nhỏ.'
  },
  {
    id: 'sc_2',
    studentId: 'std_ngoc',
    classId: 'class_1',
    date: '2026-05-15',
    testName: 'Giữa kỳ (Phát âm & Ngữ pháp)',
    score: 9.0,
    category: 'midterm',
    notes: 'Tiếp thu bài nhanh, phát âm chuẩn.'
  },
  {
    id: 'sc_3',
    studentId: 'std_ngoc',
    classId: 'class_1',
    date: '2026-05-27',
    testName: 'Nói Unit 7 & 8',
    score: 9.5,
    category: 'skill',
    notes: 'Nói lưu loát, tự tin, trả lời câu hỏi rất nhanh.'
  },

  // Châu (Class 1)
  {
    id: 'sc_4',
    studentId: 'std_chau',
    classId: 'class_1',
    date: '2026-05-08',
    testName: 'Từ vựng Unit 7 (My House)',
    score: 6.0,
    category: 'quiz',
    notes: 'Chưa học bài kỹ lắm, còn nhầm lẫn cách viết một số từ tủ bếp.'
  },
  {
    id: 'sc_5',
    studentId: 'std_chau',
    classId: 'class_1',
    date: '2026-05-15',
    testName: 'Giữa kỳ (Phát âm & Ngữ pháp)',
    score: 7.5,
    category: 'midterm',
    notes: 'Có cố gắng, điểm cải thiện hơn so với kiểm tra thử.'
  },
  {
    id: 'sc_6',
    studentId: 'std_chau',
    classId: 'class_1',
    date: '2026-05-27',
    testName: 'Nói Unit 7 & 8',
    score: 8.0,
    category: 'skill',
    notes: 'Nói to rõ, cần rèn luyện thêm phát âm âm đuôi s/es.'
  },

  // Quỳnh Ngân (Class 2)
  {
    id: 'sc_9',
    studentId: 'std_quynh_ngan',
    classId: 'class_2',
    date: '2026-05-09',
    testName: 'Listening Quiz Unit 1',
    score: 7.0,
    category: 'quiz',
    notes: 'Nghe tốt phần Section 1, Section 2 còn sai một số thông tin nhiễu.'
  },
  {
    id: 'sc_10',
    studentId: 'std_quynh_ngan',
    classId: 'class_2',
    date: '2026-05-20',
    testName: 'Writing Task 1 Bar Chart',
    score: 6.0,
    category: 'skill',
    notes: 'Cách dùng từ đa dạng nhưng cấu trúc so sánh hơn chưa vững hoàn toàn.'
  },
  {
    id: 'sc_11',
    studentId: 'std_quynh_ngan',
    classId: 'class_2',
    date: '2026-05-28',
    testName: 'Global Success Test 1',
    score: 6.5,
    category: 'midterm',
    notes: 'Overall đạt 6.5 dự kiến. Điểm Listening 7.0, Reading 6.5, Writing 5.5, Speaking 6.5.'
  }
];

export const OFFLINE_LESSON_TEMPLATES = [
  {
    topic: 'Family Members',
    level: 'Beginner',
    warmup: 'Show pictures of famous cartoon families (The Incredibles, The Simpsons) and ask students to name the relations they know.',
    vocabulary: ['Father/Dad', 'Mother/Mom', 'Brother', 'Sister', 'Grandfather/Grandpa', 'Grandmother/Grandma', 'Uncle', 'Aunt', 'Cousin'],
    grammar: 'Subject Pronouns + possessive adjectives: "This is my mother. Her name is Lan." and "Who is this? It\'s my..."',
    practice: 'Students draw their own family tree and present it to their partner, practicing the key grammar structures.',
    production: 'Interactive guessing game: "Who am I?" - E.g. "I am your mother\'s sister. Who am I?" Answer: "Aunt".',
    homework: [
      'Task 1: Fill in the blank with correct possessive adjective (my/her/his/their).',
      'Task 2: Write 5 sentences describing your beloved family members using today\'s structural patterns.',
      'Task 3: Draw a family tree and label all relations in English.'
    ]
  },
  {
    topic: 'My School & Classroom Objects',
    level: 'Beginner',
    warmup: 'Play "I Spy" around the classroom: "I spy with my little eye, something blue starting with P..." (Pen/Pencil).',
    vocabulary: ['Classroom', 'Desk', 'Chair', 'Whiteboard', 'Notebook', 'Backpack', 'Pencil case', 'Ruler', 'Eraser', 'Sharpener'],
    grammar: '"There is a..." / "There are some..." vs "This is / These are". Questions with "How many... are there?".',
    practice: 'Blindfold activity: Feel the object in the bag and guess! "Is this a ruler?" "Yes, it is / No, it isn\'t."',
    production: 'Role-play - "School supply shopping": Students buy and sell classroom supplies using mock money.',
    homework: [
      'Task 1: Circle the correct singular or plural form in sentences.',
      'Task 2: Look at your workspace at home and list at least 6 objects using "There is..." or "There are..."',
      'Task 3: Match the classroom object vocabulary with correct phonetic symbols.'
    ]
  },
  {
    topic: 'Daily Routines & Telling Time',
    level: 'Beginner',
    warmup: 'Miming Game - Teacher mimes a morning routine (brushing teeth, combing hair) and students guess the action in Viet and Eng.',
    vocabulary: ['Wake up', 'Brush teeth', 'Wash face', 'Have breakfast', 'Go to school', 'Do homework', 'Have dinner', 'Go to bed'],
    grammar: 'Present Simple for routines: "I wake up at 6:00 AM." She/He verbs: "He gets up at 6:30 AM." Using adverbs: "always, usually, sometimes".',
    practice: 'Students interview their partners about their waking/sleeping hours and record notes on worksheets.',
    production: 'Design a Dream Day Schedule: Create a creative poster outlining their ideal day with specific timeline hours.',
    homework: [
      'Task 1: Write the correct form of the verbs in parentheses (Present Simple - 3rd person singular).',
      'Task 2: Write a short paragraph (50-70 words) describing your standard Sunday routine.',
      'Task 3: Draw clock hands representing specific written times.'
    ]
  },
  {
    topic: 'Expressing Opinions (Agreeing & Disagreeing)',
    level: 'Intermediate',
    warmup: 'Present a controversial but light statement: "Video games are healthier than studying outdoor sports.", ask students to stand on "Agree" or "Disagree" side of the room.',
    vocabulary: ['In my opinion...', 'From my perspective...', 'I completely agree', 'I understand your point, but...', 'I strongly disagree', 'That makes sense', 'I suppose so'],
    grammar: 'Phrasal structures for asserting opinion politely and structures of counter-arguing using transitional words (However, on the other hand, structured hedging).',
    practice: 'Pairs receive debate topic cards (e.g., "Wearing uniforms at school should be optional") and must alternate turns using opinion structures.',
    production: 'Mini Boardroom Debate: Students work in teams representing different interest groups advocating for a local community playground project.',
    homework: [
      'Task 1: Fill in conversational gaps with the most polite disagreeing phrases.',
      'Task 2: Write a short argumentative essay (120-150 words) on: "Should homework be banned?" Use at least 4 phrases learned today.',
      'Task 3: Translate 5 typical opinion-asserting Vietnamese lines into natural English equivalents.'
    ]
  },
  {
    topic: 'Food & Cooking Recipes (Quantifiers)',
    level: 'Intermediate',
    warmup: 'Play a chain-memory kitchen cooking game: "I went to the supermarket and bought a packet of sugar...", next student adds items.',
    vocabulary: ['Recipe', 'Ingredients', 'Boil', 'Fry', 'Stir', 'Bake', 'Spoonful', 'Slice', 'A pinch of', 'A carton of', 'A clove of', 'A tablespoon of'],
    grammar: 'Countable vs. Uncountable Nouns with quantifiers: "some, any, much, many, a lot of, a few, a little". Expressing chronological steps (First, Secondly, After that, Finally).',
    practice: 'Write an imaginary recipe: "Crazy Student Smoothie" using quantifiers and recipe verbs.',
    production: 'Cooking Show presentation: Student becomes a master chef demonstrating a recipe process verbally to the class.',
    homework: [
      'Task 1: Fill in the gaps with correct quantifiers (much/many/few/little).',
      'Task 2: Write the step-by-step instructions (80-100 words) on how to make your favorite quick Vietnamese food (e.g., instant noodles, fried rice).',
      'Task 3: Group the list of 20 food items into count vs. uncount columns.'
    ]
  },
  {
    topic: 'IELTS Writing Task 1: Describing Trends',
    level: 'Advanced',
    warmup: 'Show two distinct line charts (Stock market trends vs YouTube subscriber counters). Ask students to shout out random verbs describing changes (increase, shoot up, collapse, fluctuate).',
    vocabulary: ['Fluctuate', 'Stagnate', 'Peak', 'Plunge', 'Gradual', 'Exponential', 'Downward trend', 'Slight recovery'],
    grammar: 'Time-connectives (Following this, during the same period) and adverb-adjective pairings (fell sharply vs. a sharp fall).',
    practice: 'Describe a single line chart tracking high school English scores over 5 years.',
    production: 'Analyze and write a 150-word report for a double-line chart contrasting global vs local book sales.',
    homework: [
      'Task 1: Correct 5 sentences with incorrect adverb-adjective pairings.',
      'Task 2: Write a complete paragraph describing a bar chart of student hobby preferences.',
      'Task 3: Memorize the 8 trend-description vocabulary words.'
    ]
  }
];

export const INITIAL_CURRICULUMS: Curriculum[] = [
  {
    id: 'curr_global_success_1',
    name: 'Global Success 1',
    bookType: 'Sách Giáo Khoa Bộ Giáo Dục - Lớp 1',
    units: [
      {
        id: 'gs1_u1',
        number: 'Unit 1',
        title: 'In the school playground (Trong sân trường)',
        topics: [
          {
            id: 'gs1_u1_t1',
            name: 'Letters and Phonics: Letter B',
            focus: 'Học sinh nhận biết chữ cái B, phát âm âm /b/. Học từ vựng đơn giản: book, ball, boy, bike, và nói câu ngắn "Hi, I\'m Bill." hoặc "Look! A ball."',
            exercises: 'Trò chơi chỉ tranh đoán chữ; Nghe đĩa CD chỉ tranh; Thi đua tìm thẻ từ bôi bảng.',
            homework: 'Tập tô chữ B; Tập phát âm các từ: book, ball, boy, bike. Cho bé tô màu quả bóng.',
            teacherGuide: 'Warm-up: Mở bài hát vui nhộn, dậm chân theo nhịp. Dạy bé tạo dáng hình chữ B bằng tay. Khen ngợi nỗ lực phát âm tròn âm /b/ của các bé.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_1_u1'
          }
        ]
      },
      {
        id: 'gs1_u2',
        number: 'Unit 2',
        title: 'In the classroom (Trong lớp học)',
        topics: [
          {
            id: 'gs1_u2_t1',
            name: 'Letters and Phonics: Letter C',
            focus: 'Nhận biết chữ C, phát âm âm /k/. Từ vựng: cat, car, cup, cake. Thực hành chào hỏi cơ bản và nói "A cat!" hoặc "A cake!"',
            exercises: 'Bé tập tô chữ cái C; Thi hát bài hát bảng chữ cái tiếng Anh; Trò chơi Kahoot mini qua tranh.',
            homework: 'Tập tô chữ C và tô màu hình chú mèo (cat). Luyện nói từ mới cat, car, cup, cake.',
            teacherGuide: 'Dành sticker động viên bé hát. Sử dụng flashcards lớn để thu hút sự tập trung của trẻ mầm non / lớp 1.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_1_u2'
          }
        ]
      }
    ]
  },
  {
    id: 'curr_global_success_2',
    name: 'Global Success 2',
    bookType: 'Sách Giáo Khoa Bộ Giáo Dục - Lớp 2',
    units: [
      {
        id: 'gs2_u1',
        number: 'Unit 1',
        title: 'At the back of the house (Phía sau nhà)',
        topics: [
          {
            id: 'gs2_u1_t1',
            name: 'Phonics & Vocab: Letter J (/dʒ/)',
            focus: 'Học sinh học và nhận diện chữ cái J và âm /dʒ/. Từ vựng: juice, jelly, jam, jacket. Câu giao tiếp: "Pass me the jam, please!" và "I like jelly!"',
            exercises: 'Ghép tranh với từ tương đương; Trò chơi trao nhận truyền tin; Thi nghe đĩa và khoanh tròn.',
            homework: 'Tập tô chữ J viết hoa, viết thường. Chép từ mới juice, jelly, jam mỗi từ 2 dòng kèm hình vẽ nhỏ.',
            teacherGuide: 'Sử dụng hộp thạch (jelly) hoặc lọ mứt thật để dạy bài trực quan sinh động hơn. Tập trung nắn phát âm hơi âm /dʒ/.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_2_u1'
          }
        ]
      }
    ]
  },
  {
    id: 'curr_global_success_3',
    name: 'Global Success 3',
    bookType: 'Sách Giáo Khoa Bộ Giáo Dục - Lớp 3',
    units: [
      {
        id: 'gs3_u1',
        number: 'Unit 1',
        title: 'Hello (Xin chào & Giới thiệu bản thân)',
        topics: [
          {
            id: 'gs3_u1_t1',
            name: 'Greetings & Introduction of names',
            focus: 'Học sinh thực hành cách chào hỏi (Hello / Hi), giới thiệu tên bản thân (I\'m + name / My name is + name) và hỏi thăm sức khỏe (How are you? - I\'m fine, thank you).',
            exercises: 'Nhập vai làm quen bạn mới trong lớp học; Hỏi đáp sức khỏe theo vòng tròn.',
            homework: 'Viết hội thoại chào hỏi ngắn 3 câu giới thiệu tên mình và hỏi thăm người bạn mơ ước. Trả lời bài tập trang 4 sách bài tập.',
            teacherGuide: 'Hát bài hát "Hello! How are you?" để tạo không khí sảng khoái đầu giờ. Khuyến khích trẻ bắt tay chào nhau thật tự nhiên bằng tiếng Anh.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_3_u1'
          }
        ]
      }
    ]
  },
  {
    id: 'curr_global_success_4',
    name: 'Global Success 4',
    bookType: 'Sách Giáo Khoa Bộ Giáo Dục - Lớp 4',
    units: [
      {
        id: 'gs4_u1',
        number: 'Unit 1',
        title: 'My friends (Những người bạn của tôi)',
        topics: [
          {
            id: 'gs4_u1_t1',
            name: 'Vocabulary & Grammar: Nationalities & Asking where someone is from',
            focus: 'Từ vựng quốc gia và quốc tịch: Vietnam, Vietnamese, England, English, Japan, Japanese, America, American. Cách hỏi xuất xứ: "Where are you from?" - "I\'m from + country."',
            exercises: 'Tìm kiếm quốc kỳ và ghép quốc tịch tương ứng; Phỏng vấn bỏ túi 3 bạn trong lớp.',
            homework: 'Làm Workbook Unit 1 trang 6-7 mục Từ vựng; Vẽ một lá cờ quốc gia yêu thích và viết 3 câu giới thiệu tên, nước, quốc tịch của một bạn đến từ đó.',
            teacherGuide: 'Chuẩn bị quả địa cầu hoặc bản đồ thế giới mini để chỉ các vị trí đất nước khi học từ vựng cho sống động.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_4_u1'
          }
        ]
      }
    ]
  },
  {
    id: 'curr_global_success_11_adv',
    name: 'Global Success 11 ADV',
    bookType: 'Sách Giáo Khoa Bộ Giáo Dục - Lớp 11 Nâng Cao',
    units: [
      {
        id: 'gs11a_u1',
        number: 'Unit 1',
        title: 'Generations (Thế hệ & Tính cách - Global Success ADV)',
        topics: [
          {
            id: 'gs11a_u1_t1',
            name: 'Vocabulary - Family Relations & Personality Traits',
            focus: 'Từ vựng các thành viên gia đình mở rộng (extended family, sibling, step-parents, relations by marriage) và tính cách nâng cao (stubborn, outgoing, sympathetic, critical, optimistic, pessimistic).',
            exercises: 'Làm bài đối thoại đoán tính cách nhân vật dựa trên hành động; Thảo luận nhóm 2 bạn về mâu thuẫn gia đình.',
            homework: 'Học thuộc slide từ vựng Unit 1; Chép từ vựng mới mỗi từ 2 dòng kèm nghĩa; Làm bài tập Section 1A trong Sách bài tập (Workbook) trang 8.',
            teacherGuide: 'Warmup: Chơi trò chơi ô chữ (Crossword) trên bảng để đoán từ khóa "FAMILY". Cho học sinh làm Quick Quiz 5 câu về từ vựng tính cách của bạn thân.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_11_adv_vocab'
          },
          {
            id: 'gs11a_u1_t2',
            name: 'Grammar - Present Simple vs Present Continuous & State Verbs',
            focus: 'Ôn tập thì Hiện tại đơn so sánh Hiện tại tiếp diễn; Động từ chỉ trạng thái không dùng tiếp diễn (State Verbs: believe, understand, love, belong, seem).',
            exercises: 'Chia động từ trong bài đọc ngắn "Teenagers\' Brains"; Viết 4 câu phân biệt trạng thái vs hành động của động từ "think", "have" và "see".',
            homework: 'Làm bài tập Grammer Focus Unit 1 trong Sách bài tập trang 9; Viết 1 đoạn văn 80 từ miêu tả hành vi lặp đi lặp lại gây khó chịu dùng "always + V-ing".',
            teacherGuide: 'Giáo viên lưu ý nhấn mạnh sự thay đổi nghĩa của các động từ như "think" (suy nghĩ hành động vs quan điểm ổn định) để các con không chia nhầm.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_11_adv_grammar'
          }
        ]
      },
      {
        id: 'gs11a_u2',
        number: 'Unit 2',
        title: 'Leisure Time (Thời Gian Rảnh Rỗi & Thể Thao - Global Success ADV)',
        topics: [
          {
            id: 'gs11a_u2_t1',
            name: 'Vocabulary - Sports, Hobbies & Equipment',
            focus: 'Từ vựng các bộ môn thể thao mạo hiểm (climbing, windsurfing, paragliding) và dụng cụ đi kèm (goggles, racket, helmet, surfboard). Cặp động từ đi kèm: play, go, do.',
            exercises: 'Làm Flashcard nối hình ảnh dụng cụ với môn thể thao; Hoàn thành hội thoại điền động từ thích hợp.',
            homework: 'Làm Workbook trang 16 phần Từ vựng; Viết 4 câu nêu sự thích thú/không thích dùng cấu trúc nâng cao (keen on, fond of, can\'t stand).',
            teacherGuide: 'Tổ chức trò chơi đoán chữ qua hành động Miming: Cho 1 bạn lên bảng diễn tả múa máy hành động thể thao mà không nói, các bạn dưới đoán tên môn bằng tiếng Anh.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_11_adv_vocab'
          }
        ]
      }
    ]
  },
  {
    id: 'curr_global_success_5',
    name: 'Global Success 5',
    bookType: 'Sách Giáo Khoa Bộ Giáo Dục - Lớp 5 Lê Lợi',
    units: [
      {
        id: 'gs5_u1',
        number: 'Unit 1',
        title: 'Our School (Trường học của chúng em - Global Success 5)',
        topics: [
          {
            id: 'gs5_u1_t1',
            name: 'Vocabulary - Classroom Objects & Buildings',
            focus: 'Các từ vựng thân thuộc quanh lớp học: computer lab, library, schoolyard, gym, canteen, cupboard, bookcase.',
            exercises: 'Chỉ tay vào các vật trong phòng và gọi tên nhanh; Nghe đĩa CD và tick vào tranh phù hợp.',
            homework: 'Vẽ lại sơ đồ ngôi trường mơ ước của con và dán nhãn tiếng Anh các phòng ban; Học thuộc lòng 6 từ vựng đã ghi vở.',
            teacherGuide: 'Warmup bằng bài hát "Hello Song". Cho các con thi đua 2 đội viết tên các phòng học lên bảng, đội nào viết nhanh và đúng chính tả hơn sẽ thắng.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_5_u1'
          }
        ]
      }
    ]
  },
  {
    id: 'curr_global_success_6',
    name: 'Global Success 6',
    bookType: 'Sách Giáo Khoa Bộ Giáo Dục - Lớp 6',
    units: [
      {
        id: 'gs6_u1',
        number: 'Unit 1',
        title: 'My New School (Trường học mới của tôi)',
        topics: [
          {
            id: 'gs6_u1_t1',
            name: 'Vocabulary & Grammar - School Subjects, Activities & Present Simple',
            focus: 'Từ vựng đồ dùng học tập: school bag, calculator, pencil sharpener, compass. Môn học và hoạt động: science, history, English, do homework, play football. Ngữ pháp: Thì Hiện tại đơn và phó từ chỉ tần suất (always, usually, often, sometimes, never).',
            exercises: 'Điền động từ play/do/have/study hợp lý thích hợp vào chỗ trống. Luyện nói về thời khóa biểu hằng ngày.',
            homework: 'Làm bài tập mục A, B trang 6-7 Sách bài tập (Workbook) lớp 6; Chép từ vựng mới mỗi từ 2 dòng.',
            teacherGuide: 'Warm-up: Cho học sinh chơi đoán đồ dùng học tập trong balo của thầy/cô (What is this?). Giao sticker khuyến khích các con nói tròn câu tiếng Anh.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_6_u1'
          }
        ]
      },
      {
        id: 'gs6_u2',
        number: 'Unit 2',
        title: 'My House (Ngôi nhà của tôi)',
        topics: [
          {
            id: 'gs6_u2_t1',
            name: 'Vocabulary & Grammar - Rooms, Furniture & Prepositions of Place',
            focus: 'Từ vựng các loại phòng (living room, bedroom, bathroom, kitchen) và đồ đạc (sofa, chest of drawers, wardrobe, cooker). Ngữ pháp: Giới từ chỉ vị trí (in, on, behind, next to, under, in front of, between).',
            exercises: 'Quan sát tranh miêu tả vị trí đồ vật trong phòng khách; Ghép thẻ từ vựng nội thất phòng dán lên bảng.',
            homework: 'Làm bài tập tự luyện Unit 2 trang 12 Sách bài tập; Vẽ thiết kế căn phòng ngủ mơ ước của riêng con, viết 5 câu giới thiệu đồ đạc sử dụng There is / There are.',
            teacherGuide: 'Warm-up: Cho xem tranh phòng bừa bộn và thi đua tìm đồ dùng lạc chỗ. Nhắc nhở cách dùng "There is + N số ít" và "There are + N số nhiều".',
            materialLink: 'https://drive.google.com/drive/folders/global_success_6_u2'
          }
        ]
      },
      { id: 'gs6_u3', number: 'Unit 3', title: 'My Friends', topics: [{ id: 'gs6_u3_t1', name: 'Personality and Body parts vocabulary & Continuous tense', focus: 'Từ vựng bộ phận cơ thể (curly hair, chubby cheeks, blue eyes) và tính cách (kind, creative, active). Thì Hiện tại tiếp diễn biểu đạt hành động đang tiếp diễn tại thời điểm nói.', exercises: 'Làm bài tập miêu tả chân dung bạn kế bên; Chia thì tiếp diễn của động từ.', homework: 'Workbook trang 20; Viết 5 câu miêu tả trang phục và hành động của các thành viên gia đình hiện tại.' }] },
      { id: 'gs6_u4', number: 'Unit 4', title: 'My Neighbourhood', topics: [{ id: 'gs6_u4_t1', name: 'Comparative Adjectives & Neighbourhood places', focus: 'Từ vựng khu phố: sub-urb, grocery store, railway station, square. Ngữ pháp: So sánh hơn của tính từ ngắn và tính từ dài (S1 + to be + Adj-er + than + S2; S1 + to be + more + Adj + than + S2).', exercises: 'Làm bài so sánh giá cả, mức sạch sẽ, náo nhiệt giữa nông thôn và thành phố.', homework: 'Làm bài tập so sánh hơn lớp 6 Workbook và chép cấu trúc so sánh 3 lần.' }] },
      { id: 'gs6_u5', number: 'Unit 5', title: 'Natural Wonders of the World', topics: [{ id: 'gs6_u5_t1', name: 'Superlative Adjectives & Travel Essentials', focus: 'Từ vựng địa lý kỳ quan thế giới: waterfall, desert, island, cave, valley. Ngữ pháp: So sánh nhất của tính từ ngắn (the Adj-est) và tính từ dài (the most Adj) cùng danh từ đếm được/không đếm được với must/mustn\'t.', exercises: 'Hoàn thành câu đố Ai Cập về đỉnh núi cao nhất, sa mạc nóng nhất thế giới.', homework: 'Workbook trang 38; Tự thiết kế cẩm nang du lịch cho một kỳ quan ở Việt Nam.' }] },
      { id: 'gs6_u6', number: 'Unit 6', title: 'Our Tet Holiday', topics: [{ id: 'gs6_u6_t1', name: 'Modal verb: Should/Shouldn\'t & Tet practices vocabulary', focus: 'Từ vựng ngày tết: peach blossom, lucky money, family gathering, first-footer. Câu khuyên nhủ về hành vi ngày tết sử dụng Should và Shouldn\'t.', exercises: 'Phân loại các hành động nên và không nên làm trong ngày tết cổ truyền.', homework: 'Viết thiệp chúc tết bằng tiếng Anh gửi tặng bố mẹ học tập chỉn chu.' }] },
      { id: 'gs6_u7', number: 'Unit 7', title: 'Television', topics: [{ id: 'gs6_u7_t1', name: 'Conjunctions & Television Vocabulary', focus: 'Từ vựng truyền hình: comedy, game show, educational programme, newsreader. Từ liên hợp (and, but, so, because, although) dùng để nối các vế câu diễn đạt ý phức.', exercises: 'Làm bài tập điền phó từ liên từ phù hợp để hợp nhất hai câu đơn.', homework: 'Workbook trang 54; Trả lời câu hỏi phỏng vấn về chương trình tivi yêu thích nhất.' }] },
      { id: 'gs6_u8', number: 'Unit 8', title: 'Sports and Games', topics: [{ id: 'gs6_u8_t1', name: 'Past Simple Tense & Sports equipment', focus: 'Từ vựng Gym, marathon, shuttlecock, racket. Ngữ pháp ôn tập sâu: Thì Quá khứ đơn (Past Simple) của động từ thường có quy tắc và bất quy tắc.', exercises: 'Luyện chia động từ quá khứ kể về kỳ nghỉ hè thể thao năng động.', homework: 'Workbook trang 62; Viết đoạn văn kể về hoạt động thể thao cuối tuần qua.' }] },
      { id: 'gs6_u9', number: 'Unit 9', title: 'Cities of the World', topics: [{ id: 'gs6_u9_t1', name: 'Possessive Adjectives, Pronouns & Landmark vocabulary', focus: 'Địa danh biểu trưng thế giới: Eiffel Tower, Merlion Park, Big Ben. Phân biệt Tính từ sở hữu (my, your, her) và Đại từ sở hữu (mine, yours, hers).', exercises: 'Chia đại từ sở hữu thay thế cụm từ lặp; Trắc nghiệm trích đề thi.', homework: 'Làm Workbook bài Unit 9 Sách bài tập đầy đủ.' }] },
      { id: 'gs6_u10', number: 'Unit 10', title: 'Our Houses in the Future', topics: [{ id: 'gs6_u10_t1', name: 'Future Simple structure (Will) & Future appliances', focus: 'Từ vựng tương lai: solar energy, UFO, wireless TV, smart robot. Ngữ pháp: Thì Tương lai đơn biểu đạt dự đoán (Will + V-bare) và khả năng Might.', exercises: 'Thảo luận nhóm vẽ ngôi nhà tương lai dưới đại dương hoặc trên không.', homework: 'Workbook trang 78; Viết 5 câu miêu tả những việc robot sẽ giúp con trong tương lai.' }] },
      { id: 'gs6_u11', number: 'Unit 11', title: 'Our Greener World', topics: [{ id: 'gs6_u11_t1', name: 'Conditional Sentence Type 1 & Environmental 3Rs', focus: 'Từ vựng môi trường: recycle, reuse, reduce, tap, plastic bag. Biện pháp sống xanh và Câu điều kiện loại 1 (If + Present Simple, Will + V-bare).', exercises: 'Nối vế điều kiện với kết quả tương ứng; Tập xử lý tình huống thực tiễn.', homework: 'Hoàn thiện phiếu bài tập Câu điều kiện loại 1; Làm bài Workbook.' }] },
      { id: 'gs6_u12', number: 'Unit 12', title: 'Robots', topics: [{ id: 'gs6_u12_t1', name: 'Modal verbs: Can, Could & Will be able to', focus: 'Từ vựng phân loại rô bốt: home robot, teacher robot, worker robot. Ngữ pháp: Cực phân biệt năng lực trong quá khứ (could), hiện tại (can), tương lai (will be able to).', exercises: 'Điền can, could hoặc will be able to vào ô thoại tương tác.', homework: 'Làm đề kiểm tra tổng hợp Unit 12 Sách bài tập lớp 6 để ôn thi học kì.' }] }
    ]
  },
  {
    id: 'curr_global_success_7',
    name: 'Global Success 7',
    bookType: 'Sách Giáo Khoa Bộ Giáo Dục - Lớp 7',
    units: [
      {
        id: 'gs7_u1',
        number: 'Unit 1',
        title: 'Hobbies (Sở thích cá nhân)',
        topics: [
          {
            id: 'gs7_u1_t1',
            name: 'Vocabulary & Grammar - Hobbie activities & Present Simple regular use',
            focus: 'Từ vựng sở thích đa dạng: carving wood, doll house, horse riding, model making. Ngữ pháp: Thêm hậu tố V-ing cho động từ sở thích (like/love/enjoy + V-ing) và ôn tập thì hiện tại đơn.',
            exercises: 'Làm khảo sát sở thích lân cận các bạn; Lập câu với động từ chỉ sự yêu thích.',
            homework: 'Workbook trang 4; Chép từ vựng mới và tập đặt câu hoàn chỉnh.',
            teacherGuide: 'Warmup: Ghép nối tên sở thích với ảnh minh họa. Sửa lỗi phát âm âm /dʒ/ và /tʃ/.'
          }
        ]
      },
      { id: 'gs7_u2', number: 'Unit 2', title: 'Healthy Living', topics: [{ id: 'gs7_u2_t1', name: 'Healthy lifestyles & Simple sentence conjunctions', focus: 'Từ vựng sức khỏe: sunburn, chapped lips, acne, calorie, vegetarian. Cách dùng liên từ cơ bản ghép câu đơn: and, or, but, so.', exercises: 'Làm bài tập khuyên nhủ bệnh nhân phục hồi; Nối các câu đơn thành câu ghép phức.', homework: 'Workbook trang 12; Viết thực đơn ăn uống 1 ngày lành mạnh.' }] },
      { id: 'gs7_u3', number: 'Unit 3', title: 'Community Service', topics: [{ id: 'gs7_u3_t1', name: 'Past Simple & Community service activities', focus: 'Từ vựng tình nguyện: donate books, plant trees, help elderly, pick up litter. Ôn tập thì Quá khứ đơn của động từ thường và phó từ quá khứ.', exercises: 'Viết đoạn văn ngắn kể về hoạt động tình nguyện hè năm ngoái.', homework: 'Workbook trang 20; Làm phiếu bài tập ôn quá khứ quy tắc bất quy tắc.' }] },
      { id: 'gs7_u4', number: 'Unit 4', title: 'Music and Arts', topics: [{ id: 'gs7_u4_t1', name: 'Comparison forms: as...as, different from, like/alike', focus: 'Từ vựng mỹ thuật: puppet theatre, pop music, portrait, instrument. So sánh tương đồng và dị biệt: "S1 + be + as Adj as + S2", "S1 + be + different from + S2".', exercises: 'Lập câu so sánh hai tác phẩm hội họa hoặc hai ca sĩ nổi tiếng dân dã.', homework: 'Workbook trang 28; Làm bài tập ngữ pháp so sánh của lớp 7.' }] },
      { id: 'gs7_u5', number: 'Unit 5', title: 'Food and Drink', topics: [{ id: 'gs7_u5_t1', name: 'Nouns countable/uncountable & Quantifiers', focus: 'Từ vựng ẩm thực: spring roll, broth, turmeric, pancake. Đếm được/Không đếm được và lượng từ kèm theo: some, any, a lot of, much, many, how much, how many.', exercises: 'Lập danh sách mua hàng đi chợ chế tạo món ăn truyền thống gia đình.', homework: 'Hoàn thiện phiếu điền some, any; Viết công thức làm món trứng chiên.' }] },
      { id: 'gs7_u6', number: 'Unit 6', title: 'A Visit to School', topics: [{ id: 'gs7_u6_t1', name: 'Prepositions of Position & School facilities', focus: 'Từ vựng trường học cổ: Temple of Literature, Imperial Academy, courtyard, stone tablet. Giới từ và trạng từ: at, on, in, during.', exercises: 'Làm hướng dẫn viên giới thiệu sơ đồ di tích Quốc Tử Giám.', homework: 'Làm sách bài tập trang 46; Tra cứu thông tin lịch sử của trường học.' }] },
      { id: 'gs7_u7', number: 'Unit 7', title: 'Traffic', topics: [{ id: 'gs7_u7_t1', name: 'Structure: It indicating distance & road safety words', focus: 'Từ vựng giao thông: zebra crossing, helmet, flyover, traffic jam. Cấu trúc chỉ khoảng cách dân dã: "It + is + (about) + distance + from A + to B". Sử dụng used to chỉ thói quen cũ.', exercises: 'Hỏi đáp đoán khoảng cách từ nhà đến trường của học sinh lập bảng.', homework: 'Workbook trang 54; Viết 5 câu kể về cách đi học tiểu học hồi xưa dùng used to.' }] },
      { id: 'gs7_u8', number: 'Unit 8', title: 'Films', topics: [{ id: 'gs7_u8_t1', name: 'Adjectives ending in ED/ING & Film vocab', focus: 'Từ vựng điện ảnh: sci-fi, comedy, documentary, star, trailer. Phân biệt tính từ đuôi -ed (cảm xúc chủ thể) và -ing (tính chất sự vật) cùng liên từ although/though/despite.', exercises: 'Làm bài điền bored/boring, excited/exciting; Ghép vế mặc dù nối ngược ý.', homework: 'Viết nhận xét 100 từ về bộ phim chiếu rạp con xem gần đây nhất.' }] },
      { id: 'gs7_u9', number: 'Unit 9', title: 'Festivals around the World', topics: [{ id: 'gs7_u9_t1', name: 'Yes-No questions & Festival activities vocabulary', focus: 'Từ vựng lễ hội: Thanksgiving, Easter, Halloween, float, parade, feast. Lập các câu hỏi Yes/No với động từ thường, khuyết thiếu, trợ động từ quá khứ.', exercises: 'Đóng vai hỏi đáp phỏng vấn về một lễ hội ném cà chua ở Tây Ban Nha.', homework: 'Workbook trang 70; Chép sạch từ vựng mới Unit 9.' }] },
      { id: 'gs7_u10', number: 'Unit 10', title: 'Energy Sources', topics: [{ id: 'gs7_u10_t1', name: 'Future Continuous format & Energy categories', focus: 'Nguồn năng lượng tái tạo và không tái tạo: biogas, solar energy, wind power, coal, natural gas. Thì Tương lai tiếp diễn biểu đạt hành động đang xảy ra mốc tương lai (Will be V-ing).', exercises: 'Trắc nghiệm chia động từ mốc tương lai tiếp diễn; Hoàn thành sơ đồ năng lượng.', homework: 'Workbook trang 78; Viết 5 câu dự đoán hoạt động xanh tiết kiệm điện tương lai.' }] },
      { id: 'gs7_u11', number: 'Unit 11', title: 'Travelling in the Future', topics: [{ id: 'gs7_u11_t1', name: 'Will expressing possibility & Future transportations', focus: 'Phương tiện tương lai: flying car, skytran, solar-powered ship, hyperloop. Ngữ pháp dùng Will/Won\'t phỏng đoán khả năng và đại từ sở hữu.', exercises: 'Vẽ phát họa phương tiện giao thông tương lai thân thiện nhất lớp.', homework: 'Làm bài tập mục C, D trang 84 Workbook đầy đủ.' }] },
      { id: 'gs7_u12', number: 'Unit 12', title: 'English-speaking Countries', topics: [{ id: 'gs7_u12_t1', name: 'Articles: A/An/The & Custom countries vocabulary', focus: 'Từ vựng văn hóa, danh lam thắng cảnh: Kangaroo, Big Ben, Loch Ness, maple leaf, castle. Ngữ pháp ôn luyện: Cách điền mạo từ A, An, The và không mạo từ.', exercises: 'Điền mạo từ đúng vào bài đọc giới thiệu kỳ thú đất nước Canada.', homework: 'Hoàn thành đề ôn tổng hợp cuối kỳ 2 Sách bài tập lớp 7 để chốt điểm cao.' }] }
    ]
  },
  {
    id: 'curr_global_success_8',
    name: 'Global Success 8',
    bookType: 'Sách Giáo Khoa Bộ Giáo Dục - Lớp 8',
    units: [
      {
        id: 'gs8_u1',
        number: 'Unit 1',
        title: 'Leisure Time (Thời gian rảnh rỗi)',
        topics: [
          {
            id: 'gs8_u1_t1',
            name: 'Vocabulary & Grammar - Leisure hobbies & Verbs indicating preference',
            focus: 'Từ vựng sở thích hiện đại: DIY projects, messaging friends, surfing the net, virtual hanging out. Ngữ pháp: Các động từ chỉ sở thích đi kèm danh động từ hoặc động từ nguyên mẫu (detest, adore, like, love, fancy, hate + V-ing / to V).',
            exercises: 'Chia dạng thích hợp của động từ đi kèm sở thích. Viết lại câu dùng từ đồng nghĩa (Ví dụ check out, fancy).',
            homework: 'Làm Workbook bài 1 trang 4-5 đầy đủ. Chép từ vựng mới học vào vở.',
            teacherGuide: 'Warmup bằng hoạt động "Find someone who..." khảo sát nhanh sở thích tự làm đồ nội thất hay đan len của lớp.'
          }
        ]
      },
      { id: 'gs8_u2', number: 'Unit 2', title: 'Life in the Countryside', topics: [{ id: 'gs8_u2_t1', name: 'Comparative Adverbs & Rural activities vocabulary', focus: 'Từ vựng hoạt động nông thôn: harvest, herd sheep, load rice, dry paddy, hospitable, vast. Ngữ pháp: So sánh hơn của phó từ (S1 + V + More/Less + Adv + than + S2 / Adv-er + than).', exercises: 'Biến đổi tính từ thành trạng từ để lập câu so sánh tốc độ gặt lúa, gieo trồng.', homework: 'Workbook trang 14; Làm 15 câu trắc nghiệm so sánh phó từ có sẵn.' }] },
      { id: 'gs8_u3', number: 'Unit 3', title: 'Teenagers', topics: [{ id: 'gs8_u3_t1', name: 'Simple, Compound and Complex sentences recursion', focus: 'Từ vựng tâm sinh lý, câu lạc bộ học đường: peer pressure, forum, team building, upload, concentrate. Phân biệt câu đơn, câu ghép (conjunctions: and, but, or) và câu phức (subordinators: because, although, when, while).', exercises: 'Chỉ ra loại câu trong đoạn văn; Kết nối các mệnh đề tạo câu phức chặt chẽ.', homework: 'Làm bài tập trang 22 sách bài tập; Tự viết đoạn văn ngắn miêu tả áp lực thi cử của con.' }] },
      { id: 'gs8_u4', number: 'Unit 4', title: 'Ethnic Groups of Viet Nam', topics: [{ id: 'gs8_u4_t1', name: 'Question words with WH- and ethnic features vocabulary', focus: 'Từ vựng các dân tộc thiểu số: stilt house, terraced field, open-air market, communal house, minority, festive. Ôn tập cấu trúc câu hỏi có từ để hỏi (What, Where, Who, How, When, Why, Which, Whose).', exercises: 'Ghép câu trả lời với câu hỏi phù hợp nhất; Đọc hiểu văn hóa dân tộc Mường.', homework: 'Làm Workbook trang 30; Sưu tầm tranh dán dân tộc thiểu số kèm mô tả ngắn.' }] },
      { id: 'gs8_u5', number: 'Unit 5', title: 'Our Customs and Traditions', topics: [{ id: 'gs8_u5_t1', name: 'Grammar review: Articles (A, An, The, Zero article)', focus: 'Từ vựng phong tục tập quán: worship ancestors, table manners, family reunion, generation. Phân biệt mạo từ không xác định (A/An), xác định (The) và trường hợp không mạo từ khi nhắc gián tiếp.', exercises: 'Luyện điền mạo từ vào quy tắc ứng xử lịch thiệp khi dùng bữa nhà người Nhật.', homework: 'Workbook trang 38; Tự viết đoạn văn 80 từ nói về truyền thống cúng ông Công ông Táo.' }] },
      { id: 'gs8_u6', number: 'Unit 6', title: 'Lifestyles', topics: [{ id: 'gs8_u6_t1', name: 'Grammar - First Conditional & Lifestyle vocabulary', focus: 'Từ vựng thói quen sống thế giới: nomad, street food, online learning, offline interaction, healthy living. Ôn tập Câu điều kiện loại 1 biểu thị hệ quả tất yếu hoặc hứa hẹn có cơ sở.', exercises: 'Làm bài chia động từ thì hiện tại đơn ở vế If và tương lai đơn ở vế chính.', homework: 'Sách bài tập trang 48 mục từ vựng học thuật.' }] },
      { id: 'gs8_u7', number: 'Unit 7', title: 'Environmental Protection', topics: [{ id: 'gs8_u7_t1', name: 'Complex sentences with adverbial clauses of condition', focus: 'Từ vựng bảo vệ thực vật động vật hoang dã: ecosystem, habitat, endangered, pollution, decompose. Ngữ pháp: Câu phức chứa mệnh đề phó từ chỉ thời gian (when, as soon as, until, before, after) ở tương lai.', exercises: 'Làm bài viết nối vế hành động dọn bãi biển hoàn hảo.', homework: 'Workbook trang 58 đầy đủ các phần thảo luận.' }] },
      { id: 'gs8_u8', number: 'Unit 8', title: 'Shopping', topics: [{ id: 'gs8_u8_t1', name: 'Present simple referring to future schedules & Shopping words', focus: 'Từ vựng mua sắm hiện đại: convenience store, discount, bargain, shopping mall, customer service, home delivery. Ngữ pháp đặc biệt: Thì Hiện tại đơn dịch nghĩa biểu đạt lịch trình tương lai cố định (xe tàu chạy, thời khóa biểu).', exercises: 'Làm bài nhận biết thì hiện tại đơn ẩn nghĩa tương lai trang 84 SGK.', homework: 'Lập đoạn hội thoại đi mua sắm mặc cả giảm giá với chủ tiệm giả định.' }] },
      { id: 'gs8_u9', number: 'Unit 9', title: 'Natural Disasters', topics: [{ id: 'gs8_u9_t1', name: 'Grammar - Past Simple vs Past Continuous', focus: 'Từ vựng thiên tai hiểm họa: earthquake, volcanic eruption, mudslide, typhoon, flood, evacuate. Phân biệt hành động đang xảy ra (background) thì hành động khác xen vào đột ngột.', exercises: 'Chia động từ trong đoạn nhật ký của nạn nhân bão lũ vượt qua thảm họa.', homework: 'Workbook trang 72 đầy đủ; Tự viết 5 lưu ý kỹ năng sinh tồn ứng phó động đất.' }] },
      { id: 'gs8_u10', number: 'Unit 10', title: 'Communication in the Future', topics: [{ id: 'gs8_u10_t1', name: 'Grammar - Prepositions of Time & Place & Comm vocab', focus: 'Hình thức liên lạc tương lai: video conferencing, telepathy, hologram, translation device. Ôn tập kỹ các giới từ chỉ thời gian (at, on, in) và địa điểm bám sát.', exercises: 'Làm trắc nghiệm điền giới từ; Vẽ sơ đồ tương tác không dây ảo.', homework: 'Workbook trang 80; Chuẩn bị bài thuyết trình nhóm viễn cảnh liên lạc bằng sóng não.' }] },
      { id: 'gs8_u11', number: 'Unit 11', title: 'Science and Technology', topics: [{ id: 'gs8_u11_t1', name: 'Reported speech: Statements & Science achievements', focus: 'Từ vựng phát minh: genetically modified, nanotechnology, biometrics, spaceship. Câu gián tiếp dạng tường thuật phát biểu đơn (S + said that + lùi thì động từ, đổi ngôi đại từ).', exercises: 'Chuyển đổi 10 câu trực tiếp sang gián tiếp chú ý quy tắc lùi thì chặt chẽ.', homework: 'Workbook trang 88; Thực hành viết lại câu tường thuật chuyên đề tự soạn.' }] },
      { id: 'gs8_u12', number: 'Unit 12', title: 'Life on Other Planets', topics: [{ id: 'gs8_u12_t1', name: 'Reported speech: Questions (Yes/No and Wh-) & Planet life', focus: 'Từ vựng vũ trụ vật thể lạ: alien, solar system, weightless, space buggy, galaxy, spacesuit. Câu gián tiếp dạng câu hỏi: "S + asked + if/whether + S + lùi thì" hoặc "S + asked + Wh-word + S + lùi thì".', exercises: 'Biến câu hỏi trực tiếp của người ngoài hành tinh thành câu tường thuật đầy tinh tế.', homework: 'Làm đề ôn tập cuối học kỳ II bám sát sách bài tập lớp 8 để rinh điểm 10.' }] }
    ]
  },
  {
    id: 'curr_global_success_9',
    name: 'Global Success 9',
    bookType: 'Sách Giáo Khoa Bộ Giáo Dục - Lớp 9',
    units: [
      {
        id: 'gs9_u1',
        number: 'Unit 1',
        title: 'Local Community (Cộng đồng địa phương)',
        topics: [
          {
            id: 'gs9_u1_t1',
            name: 'Vocabulary & Grammar - Community places & Question words before To-inf',
            focus: 'Từ vựng các thành phần phục vụ cộng đồng: artisan, handicraft, community helper, pottery, speciality. Ngữ pháp: Từ hỏi đứng trước động từ nguyên mẫu có To diễn đạt sự băn khoăn cách giải quyết (Who to ask, where to go, what to say, how to do).',
            exercises: 'Viết lại câu phức thành rút gọn dùng Wh-word + to-V (Ví dụ: "I do not know how I should start the homework" -> "I do not know how to start the homework"). Thăm quan làng gốm Bát Tràng.',
            homework: 'Làm Workbook trang 4-5 môn Tiếng Anh 9 đầy đủ. Chép từ vựng mới 2 dòng nghĩa mẫu.',
            teacherGuide: 'Warmup bằng hoạt động ghép hình các làng nghề thủ công nổi tiếng Việt Nam để khơi gợi tình cảm quê hương.'
          }
        ]
      },
      { id: 'gs9_u2', number: 'Unit 2', title: 'City Life', topics: [{ id: 'gs9_u2_t1', name: 'Double Comparatives & City issues words', focus: 'Từ vựng đô thị hiện đại: double-decker bus, skyscraper, cosmopolitan, bustling, concrete jungle. Ngữ pháp: So sánh kép diễn đạt mối tương quan tăng tiến (The + Adj-er + S1 + V1, the + Adj-er + S2 + V2 / The more Adj..., the more...).', exercises: 'Luyện viết câu so sánh "Càng... thì càng..." (Ví dụ: The busier the street is, the more stressed I feel).', homework: 'Workbook trang 14; Viết đoạn văn ngắn 90 từ nêu lý do con yêu/ghét thành phố.' }] },
      { id: 'gs9_u3', number: 'Unit 3', title: 'Teen Stress and Pressure', topics: [{ id: 'gs9_u3_t1', name: 'Reported speech with questions & Adolescent psychology vocabulary', focus: 'Từ vựng tâm lý học đường: blue, self-care, cyberbullying, physical change, cognitive skill. Câu gián tiếp dạng câu hỏi nghi vấn, câu hỏi Wh- kết hợp mệnh đề khuyên bảo lùi thì động từ.', exercises: 'Tập đóng vai tư vấn tâm lý giải tỏa bế tắc áp lực của bạn cùng bàn.', homework: 'Workbook trang 22; Làm phiếu trắc nghiệm câu tường thuật gián tiếp.' }] },
      { id: 'gs9_u4', number: 'Unit 4', title: 'Life in the Past', topics: [{ id: 'gs9_u4_t1', name: 'Grammar review: Used to & Wish for the present', focus: 'Từ vựng đời sống xưa cũ: cottage, tube house, street vendor, bare-footed, preserve. Câu mong ước cho hiện tại bày tỏ sự tiếc nuối phi thực tế (S + wish + S2 + V-2/ed / were).', exercises: 'Viết 5 câu ước giản dị cải thiện cuộc sống nông thôn xưa.', homework: 'Workbook trang 30; Chia động từ chính xác đi sau từ Wish trong các câu mẫu.' }] },
      { id: 'gs9_u5', number: 'Unit 5', title: 'Wonders of Viet Nam', topics: [{ id: 'gs9_u5_t1', name: 'Impersonal Passive structure & Landmark vocabulary', focus: 'Kỳ quan danh lam: complex, cavern, fortress, limestone, citadel, picturesque. Thể bị động khách quan/vô nhân xưng: "It + is + proposed/said/reported + that + S2 + V2".', exercises: 'Chuyển 8 câu chủ động đồn đại danh thắng sang bị động impersonal cấu trúc.', homework: 'Workbook trang 38; Soạn bài thuyết trình ngắn về Phong Nha Kẻ Bàng cổ kính.' }] },
      { id: 'gs9_u6', number: 'Unit 6', title: 'Viet Nam: Then and Now', topics: [{ id: 'gs9_u6_t1', name: 'Grammar - Past Perfect Tense & Historical changes vocab', focus: 'Từ vựng phát triển thời đại: thatched house, tiled roof, tram, elevated railway, compartment. Ngữ pháp: Thì Quá khứ hoàn thành (had + V3/ed) mô tả hành động xảy ra trước hành động quá khứ khác.', exercises: 'Sắp xếp trật tự thời gian xảy ra sự việc của tàu điện Hà Nội xưa và nay.', homework: 'Workbook trang 46; Hoàn thành đề thi thử giữa kỳ II tiếng Anh 9.' }] },
      { id: 'gs9_u7', number: 'Unit 7', title: 'Recipes and Eating Habits', topics: [{ id: 'gs9_u7_t1', name: 'Quantifiers with foods & Cooking verbs', focus: 'Động từ chế biến: simmer, steam, chop, marinate, whisk, roast, grate. Các từ chỉ định từ đếm lẻ: slice, clove, pinch, slice, head, bunch, tin, carton.', exercises: 'Viết công thức nấu món phở gà hoặc bún riêu chi tiết bằng lượng từ lẻ phù hợp.', homework: 'Workbook trang 54; Luyện tập nói dõng dạc công thức salad hoa quả.' }] },
      { id: 'gs9_u8', number: 'Unit 8', title: 'Tourism', topics: [{ id: 'gs9_u8_t1', name: 'Grammar - Compound nouns & Travel related vocabulary', focus: 'Từ vựng du lịch bụi: check-out, stopover, layover, tour guide, passport. Danh từ ghép tạo bởi ghép Danh từ-Danh từ, Danh từ-Tính từ, Verb-Preposition.', exercises: 'Nhận diện danh từ ghép và giải nghĩa mẫu câu đối thoại du lịch.', homework: 'Workbook trang 62; Viết đoạn văn 100 từ mô tả chuyến phượt mong ước của con.' }] },
      { id: 'gs9_u9', number: 'Unit 9', title: 'English in the World', topics: [{ id: 'gs9_u9_t1', name: 'Relative Clauses (Defining and Non-defining)', focus: 'Từ vựng mượn nghĩa toàn cầu: bilingual, accent, dialect, imitate, fluent, get by. Ôn luyện mệnh đề quan hệ xác định và không xác định (khoanh vùng bằng dấu phẩy).', exercises: 'Nối hai mệnh đề dùng đại từ quan hệ who, which, whom, whose, that khôn ngoan.', homework: 'Workbook trang 70; Hoàn thiện phiếu bài tập mệnh đề quan hệ đầy bẫy.' }] },
      { id: 'gs9_u10', number: 'Unit 10', title: 'Space Travel', topics: [{ id: 'gs9_u10_t1', name: 'Grammar - Past Simple vs Past Perfect & Space vocabulary', focus: 'Từ vựng phi hành gia: weightless, orbit, spacewalk, meteorite, ISS, microgravity. Trầm trọng phân biệt Quá khứ đơn (hành động sau) và Quá khứ hoàn thành (xảy ra trước).', exercises: 'Hợp nhất hai câu đơn dùng liên từ after, before, by the time dứt khoát.', homework: 'Workbook trang 78; Làm đề kiểm tra tổng hợp từ vựng vũ trụ.' }] },
      { id: 'gs9_u11', number: 'Unit 11', title: 'Changing Roles in Society', topics: [{ id: 'gs9_u11_t1', name: 'Grammar - Future Active and Passive voice', focus: 'Từ vựng bình quyền xã hội: breadwinner, homemaker, hand-on experience, sole earner. Thể chủ động và bị động thời tương lai đơn và tương lai hoàn thành.', exercises: 'Biến đổi câu chủ động sang bị động của hành động bình đẳng tương lai.', homework: 'Workbook trang 86; Viết đoạn văn nghị luận về vai trò trụ cột tài chính gia đình tương lai.' }] },
      { id: 'gs9_u12', number: 'Unit 12', title: 'My Future Career', topics: [{ id: 'gs9_u12_t1', name: 'Adjective + that-clause/to-V & Career vocabulary', focus: 'Từ vựng hướng nghiệp: vocational school, apprenticeship, job-shadowing, tertiary education. Mệnh đề đi kèm sau tính từ: S + to be + Adj + that-clause / S + to be + Adj + to-V.', exercises: 'Lập câu bày tỏ mong mỏi cá nhân đối với nghề nghiệp tương lai thích hợp.', homework: 'Hoàn hành đề thi chính thức thử vào 10 toàn diện bám sát Workbook để lấy gốc vàng.' }] }
    ]
  },
  {
    id: 'curr_global_success_10',
    name: 'Global Success 10',
    bookType: 'Sách Giáo Khoa Bộ Giáo Dục - Lớp 10',
    units: [
      {
        id: 'gs10_u1',
        number: 'Unit 1',
        title: 'Family Life (Đời sống gia đình quý giá)',
        topics: [
          {
            id: 'gs10_u1_t1',
            name: 'Vocabulary & Grammar - Household chores & Present Simple vs Present Continuous',
            focus: 'Từ vựng phân chia công việc nhà: breadwinner, heavy lifting, do laundry, groceries, divide chores. Phân biệt sâu Hiện tại đơn (thói quen định kỳ) và Hiện tại tiếp diễn (đang diễn ra tạm thời hoặc luôn luôn phiền hà có always).',
            exercises: 'Chia thì động từ chuẩn xác đoạn thoại hai mẹ con phân công quét dọn; Trắc nghiệm trích đề thi trường chuyên.',
            homework: 'Làm Workbook trang 4-5 tiếng Anh 10; Chép từ vựng mới 2 dòng; Viết đoạn văn 80 từ nói về việc dọn dẹp nhà của bản thân.',
            teacherGuide: 'Warmup bằng hoạt động phân chia cột đồ dùng / công việc nhà (mẹ làm/bố làm/con làm) sôi nổi tranh luận.'
          }
        ]
      },
      { id: 'gs10_u2', number: 'Unit 2', title: 'Humans and the Environment', topics: [{ id: 'gs10_u2_t1', name: 'Grammar - Will vs Be going to & Eco-friendly vocabulary', focus: 'Từ vựng sống xanh: eco-friendly, carbon footprint, throw away, renewable, waste, decompose. Ngữ pháp: So sánh phân biệt Will (quyết định tự phát thiết thực) và Be going to (dự kiến kế hoạch sẵn mốc bằng chứng).', exercises: 'Điền will hoặc be going to dựa trên ngữ cảnh đàm thoại.', homework: 'Workbook trang 14; Viết 5 câu nêu kế hoạch bảo vệ cây xanh của khu phố.' }] },
      { id: 'gs10_u3', number: 'Unit 3', title: 'Music', topics: [{ id: 'gs10_u3_t1', name: 'Grammar - To-inf and Bare inf verbs & Music vocabulary', focus: 'Từ vựng âm nhạc: idol, fan club, musical instrument, national anthem, pop sensation. Động từ có To nguyên mẫu (decide, plan, hope + to-V) và không To nguyên mẫu đứng sau động từ khuyết thiếu hoặc let/make.', exercises: 'Sắp xếp từ lộn xộn cấu thành câu khuyên nhủ học nhạc cụ nhanh.', homework: 'Sách bài tập trang 22 đầy đủ bài đọc điền nhạc sĩ tài hoa Mozart.' }] },
      { id: 'gs10_u4', number: 'Unit 4', title: 'For a Better Community', topics: [{ id: 'gs10_u4_t1', name: 'Adjectives ending in ED/ING & Past Simple vs Past Continuous', focus: 'Từ vựng từ thiện: charity work, volunteer, disadvantaged, physically challenge. Phân biệt tính từ đuôi -ed và -ing; Thì Quá khứ tiếp diễn kết hợp với Quá khứ đơn.', exercises: 'Luyện chia động từ khi đang đi phát cháo từ thiện thì trời giông bão sấm sét.', homework: 'Workbook trang 30; Viết đoạn văn ngắn mô tả trải nghiệm lần đầu làm việc tốt.' }] },
      { id: 'gs10_u5', number: 'Unit 5', title: 'Inventions', topics: [{ id: 'gs10_u5_t1', name: 'Grammar - Gerunds (V-ing) as subjects & Invention vocabulary', focus: 'Từ vựng phát minh hiện đại: 3D printer, headphone, mobile app, vacuum cleaner, instant, portable. Danh động từ đứng đầu câu làm chủ ngữ chỉ thói quen ý thức.', exercises: 'Chuyển đổi câu viết dùng To-V thành V-ing đầu dòng lịch sự cốt lõi.', homework: 'Workbook trang 38; Thiết kế một ứng dụng điện thoại giả định giúp ích học từ vựng.' }] },
      { id: 'gs10_u6', number: 'Unit 6', title: 'Gender Equality', topics: [{ id: 'gs10_u6_t1', name: 'Grammar - Passive Voice with modal verbs & Equality words', focus: 'Từ vựng bình quyền nam nữ: gender bias, pursue career, eliminate demand, enlist workforce. Bị động với động từ khuyết thiếu: S + Modal + be + V3/ed.', exercises: 'Biến câu chủ động khuyên nam giới chia việc dọn bếp sang dải bị động modal verb.', homework: 'Workbook trang 46; Hoàn tất đề kiểm tra 1 tiết học kì 1 để nâng cao kỹ năng.' }] },
      { id: 'gs10_u7', number: 'Unit 7', title: 'Viet Nam and International Organisations', topics: [{ id: 'gs10_u7_t1', name: 'Comparative and Superlative Adjectives recursion', focus: 'Các tổ chức lớn: WTO, UNICEF, UNDP, WHO, UNESCO. Ôn tập triệt để lý thuyết so sánh hơn, so sánh nhất của tính từ đặc biệt (good -> better -> best).', exercises: 'Viết lại câu dùng từ gợi ý liên quan đến quy mô tổ chức y tế quốc tế.', homework: 'Workbook trang 56 đầy đủ phần đọc hiểu; Tra cứu 10 từ vựng cốt lõi mới đóng khung.' }] },
      { id: 'gs10_u8', number: 'Unit 8', title: 'New Ways to Learn', topics: [{ id: 'gs10_u8_t1', name: 'Relative Clauses (Who, Which, That)Defining', focus: 'Hình thức học tập mới: online course, blended learning, face-to-face classroom, digital device. Đại từ quan hệ xác định cấu trúc giải thích người, sự vật, hành động cụ thể.', exercises: 'Làm bài ghép hai câu đơn dùng Who cho giáo viên và Which cho laptop thông minh.', homework: 'Làm Workbook trang 64 mục Grammar Focus cực sâu.' }] },
      { id: 'gs10_u9', number: 'Unit 9', title: 'Protecting the Environment', topics: [{ id: 'gs10_u9_t1', name: 'Reported speech with statements & Environmental vocabulary', focus: 'Từ vựng nguy cấp: global warming, deforest, polar ice, ecosystem, threaten. Câu tường thuật gián tiếp dạng kể biến đổi đại từ, thời gian và lùi thì nghiêm khắc.', exercises: 'Chuyển đổi lời phát biểu cảnh báo trái đất đang nóng lên của nhà khoa học sang câu gián tiếp.', homework: 'Workbook trang 72 đầy đủ; Chép từ vựng mới mỗi từ 3 lần kèm đặt câu mẫu.' }] },
      { id: 'gs10_u10', number: 'Unit 10', title: 'Ecotourism', topics: [{ id: 'gs10_u10_t1', name: 'Conditional sentence type 1 & Conditional sentence type 2', focus: 'Từ vựng du lịch sinh thái: ecotourist, sustainable, ecosystem, wildlife safari. So sánh rạch ròi Câu điều kiện loại 1 (có thể xảy ra) và loại 2 (giả định phi thực hiện tại).', exercises: 'Luyện tập biến đổi chia động từ If ở quả khứ giả định (were/V2) và would bare ở vế sau.', homework: 'Làm đề kiểm tra toàn diện cuối học kỳ II bám sát Sách bài tập lớp 10 để chốt học bạ.' }] }
    ]
  },
  {
    id: 'curr_global_success',
    name: 'Global Success 11',
    bookType: 'Sách Giáo Khoa Bộ Giáo Dục (Lên Lớp 11 Phú Mỹ)',
    units: [
      {
        id: 'gs_u1',
        number: 'Unit 1',
        title: 'A Long and Healthy Life (Đời Sống Khỏe Mạnh & Trường Thọ)',
        topics: [
          {
            id: 'gs_u1_t1',
            name: 'Vocabulary - Healthy Lifestyle & Common Illnesses',
            focus: 'Cung cấp hệ thống từ vựng về thói quen sinh hoạt tốt (balanced diet, work-out, immune system, life expectancy) và các loại bệnh thông dụng.',
            exercises: 'Hoàn thành sơ đồ tư duy (mindmap) thiết lập lối sống lành mạnh; Điền từ phù hợp vào chỗ trống trong đoạn văn khuyên nhủ y tế.',
            homework: 'Chép từ vựng mới mỗi từ 3 lần; Viết 1 đoạn văn (100 từ) khuyên một người bạn đang bị béo phì cách cải thiện sức khỏe.',
            teacherGuide: 'Warm-up: Trình chiếu 2 hình ảnh đối lập (Một người ăn đồ fastfood nằm xem tivi cả ngày vs Một người chạy bộ ăn rau củ quả). Yêu cầu học sinh nêu ý kiến bằng tiếng Anh.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_u1_vocab'
          },
          {
            id: 'gs_u1_t2',
            name: 'Grammar - Past Simple vs Present Perfect',
            focus: 'Phân biệt triệt để cách dùng Hiện tại hoàn thành (nhấn mạnh kết quả, trải nghiệm kéo dài) và Quá khứ đơn (mốc thời gian xác định đã chấm dứt hoàn toàn trong quá khứ). Trạng từ kèm theo đặc trưng (already, yet, since, for vs yesterday, ago, last week).',
            exercises: 'Làm 15 câu trắc nghiệm chia thì tổng hợp; Sửa lỗi sai ngữ pháp trong bài viết mẫu.',
            homework: 'Hoàn thành phiếu bài tập củng cố ngữ pháp Hiện tại hoàn thành; Tự viết 4 câu kể về những trải nghiệm đặc biệt (đã từ đi đâu/làm gì) của bản thân.',
            teacherGuide: 'Thực hiện khảo sát vui trong lớp (Class Survey): Học sinh đi xung quanh hỏi các bạn xem ai đã làm việc gì đó chưa (Have you ever...? Yes, I have / No, I haven\'t). Ghi nhận và báo cáo.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_u1_grammar'
          }
        ]
      },
      {
        id: 'gs_u2',
        number: 'Unit 2',
        title: 'The Generation Gap (Khoảng Cách Giữa Các Thế Hệ)',
        topics: [
          {
            id: 'gs_u2_t1',
            name: 'Vocabulary - Family Values, Traits & Generation Conflicts',
            focus: 'Học sinh nắm các khái niệm: nucleur family, extended family, generation gap, household chores, curfew, table manners.',
            exercises: 'Nối các giải thích khái niệm với từ tương ứng; Đóng kịch tình huống mẫu thuẫn giữa bố mẹ ngăn cấm con chơi game.',
            homework: 'Làm bài tập từ vựng Unit 2 SGK; Viết đoạn văn ngắn mô tả 2 mâu thuẫn phổ biến nhất giữa con và cha mẹ.',
            teacherGuide: 'Khơi gợi trải nghiệm thực tế của học sinh. Hãy đặt câu hỏi mở: "What rules do your parents give you that make you feel annoyed?" để các con hào hứng phát biểu.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_u2_vocab'
          },
          {
            id: 'gs_u2_t2',
            name: 'Grammar - Modal Verbs expressing obligation, advice & necessity',
            focus: 'Nắm chắc cách dùng và sắc thái khác nhau giữa: must, have to (bắt buộc), should, ought to (khuyên nhủ), mustn\'t (cấm đoán) và don\'t have to/needn\'t (không cần thiết).',
            exercises: 'Làm bài điền khuyết chọn modal verb phù hợp vào câu; Viết lại quy định phòng học sử dụng động từ khuyết thiếu.',
            homework: 'Làm bài tập phần Grammar Unit 2 Sách bài tập; Viết 6 câu kể về quy định nghiêm ngặt tại gia dùng must và mustn\'t.',
            teacherGuide: 'Nhấn mạnh sự khác biệt chí mạng giữa mustn\'t (cấm tuyệt đối) và don\'t have to (không bắt buộc, thích thì làm không thích thì thôi).',
            materialLink: 'https://drive.google.com/drive/folders/global_success_u2_grammar'
          }
        ]
      },
      { id: 'gs_u3', number: 'Unit 3', title: 'Cities of the Future', topics: [{ id: 'gs_u3_t1', name: 'Vocabulary & Grammar - Future Cities & Stative verbs in continuous', focus: 'Từ vựng sống đô thị: green space, solar panel, sensor, sustainable, liveable, roof garden. Ngữ pháp đặc biệt: Cách dùng động từ chỉ trạng thái (think, taste, smell, feel) phân hóa khi mang nghĩa hành động có thể chia tiếp diễn.', exercises: 'Lập câu phân biệt (The soup tastes delicious vs He is tasting the soup).', homework: 'Workbook trang 22; Viết đoạn văn 100 từ tưởng tượng về cuộc sống thành phố thông minh năm 2050.' }] },
      { id: 'gs_u4', number: 'Unit 4', title: 'ASEAN and Viet Nam', topics: [{ id: 'gs_u4_t1', name: 'Grammar - Gerunds as subjects and objects & ASEAN vocab', focus: 'Từ vựng các quốc gia liên kết: block, integration, constitution, solidarity, relationship. Ngữ pháp: Danh động từ đóng vai trò làm chủ ngữ hoặc tân ngữ đứng sau động từ chỉ định (avoid, practice, enjoy, postpone).', exercises: 'Viết lại câu chuyển danh động từ lên đầu câu làm chủ ngữ.', homework: 'Workbook trang 30; Làm nghiên cứu nhỏ về quốc gia ASEAN yêu thích.' }] },
      { id: 'gs_u5', number: 'Unit 5', title: 'Global Warming', topics: [{ id: 'gs_u5_t1', name: 'Grammar - Gerund vs Present Participle & Ecosystem', focus: 'Từ vựng biến đổi khí hậu: carbon emission, greenhouse effect, deforest, sea-level rise. Phân biệt Danh động từ (V-ing làm N) và Hiện tại phân từ (V-ing làm tính từ hoặc rút gọn mệnh đề cùng chủ ngữ).', exercises: 'Làm 12 câu trắc nghiệm rút gọn mệnh đề cùng chủ ngữ bằng phân từ hiện tại (e.g., Having seen the flood, they left).', homework: 'Workbook trang 38; Tìm kiếm các tin tức nóng hổi về biến đổi khí hậu tóm tắt.' }] },
      { id: 'gs_u6', number: 'Unit 6', title: 'Preserving Heritage', topics: [{ id: 'gs_u6_t1', name: 'Grammar - To-inf or bare-inf for adjectives and verbs', focus: 'Từ vựng di sản văn hóa: world heritage, ancient monument, restore, preserve, archaeological site. Ngữ pháp: Cực phân biệt hành động hứa hẹn đi với to-V và bare-inf sau modal verb.', exercises: 'Làm sơ đồ giới thiệu thành cổ Thăng Long kèm cấu trúc ngữ pháp.', homework: 'Sách bài tập trang 46 đầy đủ mục đọc hiểu.' }] },
      { id: 'gs_u7', number: 'Unit 7', title: 'Education Options for School-Leavers', topics: [{ id: 'gs_u7_t1', name: 'Perfect Gerunds and Perfect Participles recursion', focus: 'Từ vựng giáo dục nghề nghiệp: vocational course, tertiary education, apprenticeship, qualification, leave school. Ngữ pháp: Perfect Gerund (having V3) và Perfect Participle (rút gọn had done xảy ra trước hành động chính).', exercises: 'Viết lại câu ghép sử dụng phân từ hoàn thành sang trạng thái lịch sự.', homework: 'Workbook trang 54; Viết CV và thư định hướng học nghề tiếng anh.' }] },
      { id: 'gs_u8', number: 'Unit 8', title: 'Becoming Independent', topics: [{ id: 'gs_u8_t1', name: 'Reported speech with dynamic options and lùi thì', focus: 'Từ vựng kỹ năng tự lập: time management, self-reliant, budget, cope with stress, household chore. Tường thuật gián tiếp câu mệnh lệnh, câu hỏi, lời mời và lời khuyên.', exercises: 'Chuyển lời mẹ dạy dặn sống tự lập sang thể gián tiếp tường thuật sang trọng.', homework: 'Workbook trang 62; Viết nhật ký 5 ý chí phấn đấu rèn dũa tính chủ định tự lo.' }] },
      { id: 'gs_u9', number: 'Unit 9', title: 'Social Issues', topics: [{ id: 'gs_u9_t1', name: 'Relative Clauses with prepositions (whom, which)', focus: 'Các tệ nạn: cyberbullying, peer pressure, body shaming, poverty, addiction. Mệnh đề quan hệ đi sau giới từ (in which, of whom, with which) rạch ròi tôn quý.', exercises: 'Làm bài tập điền giới từ đứng trước đại từ quan hệ trong văn nghị luận.', homework: 'Workbook trang 70; Tự viết đoạn văn 85 từ bàn về vấn nạn bắt nạt mạng xã hội.' }] },
      { id: 'gs_u10', number: 'Unit 10', title: 'Healthy Lifestyle', topics: [{ id: 'gs_u10_t1', name: 'Grammar review: Comprehensive conditionals & health words', focus: 'Từ vựng dinh dưỡng: cholesterol, active lifestyle, lifespan, vaccine, preventative medicine. Ôn luyện hệ thống Câu điều kiện loại 1, loại 2 và loại 3 giả định quá khứ lùi thì.', exercises: 'Chia động từ If trái ngang giả định quá khứ (If I had eaten well..., I wouldn\'t have been sick).', homework: 'Hoàn thiện đề kiểm tra học kỳ II tổng lực bám sát chương trình phổ thông 11.' }] }
    ]
  },
  {
    id: 'curr_boi_duong_9',
    name: 'Chuyên Đề Bồi Dưỡng Hsg & Thi Vào 10',
    bookType: 'Tài Liệu Ôn Bộ Chuyên Đề (Kèm 1-1 & Lớp Lên 9-10)',
    units: [
      {
        id: 'bd9_u1',
        number: 'Chuyên đề 1',
        title: 'Tenses Revision & Sentence Transformation (Các thì nâng cao)',
        topics: [
          {
            id: 'bd9_u1_t1',
            name: 'Grammar Focus - Perfect & Perfect Continuous Tenses',
            focus: 'Sâu chuỗi bản chất của Quá khứ hoàn thành tiếp diễn và Hiện tại hoàn thành tiếp diễn nâng cao. Ứng dụng cấu trúc viết lại câu kinh điển: "This is the first time S + have/has + V3... -> S + have/has never + V3... before".',
            exercises: 'Thực hành biến đổi 10 câu viết lại thì tương đương thường có trong đề thi tuyển sinh lớp 10.',
            homework: 'Làm đề ôn chuyên đề 1 (25 câu trắc nghiệm + 10 câu viết lại); Tự ôn tập bảng 360 động từ bất quy tắc.',
            teacherGuide: 'Phân tích các bẫy thường gặp trong đề thi (Ví dụ: bẫy thời gian "It is 3 years since..."). Hướng dẫn học sinh công thức rút gọn ghi nhớ nhanh.',
            materialLink: 'https://drive.google.com/drive/folders/chuyen_de_thi_vao_10_tenses'
          }
        ]
      },
      {
        id: 'bd9_u2',
        number: 'Chuyên đề 2',
        title: 'Passive Voice & Causative Form (Thể bị động nâng cao)',
        topics: [
          {
            id: 'bd9_u2_t1',
            name: 'Grammar - Impersonal Passive & Causative Forms',
            focus: 'Cấu trúc bị động khách quan/vô nhân xưng: "It is said that... / S + is said to have V3...". Cấu trúc truyền khiến hữu hiệu: "have someone do sth -> have sth done by someone" và "get someone to do sth -> get sth done by someone".',
            exercises: 'Chuyển đổi các câu truyền khiến chủ động sang bị động khách quan; Hoàn thiện phiếu bài tập tổng lực 20 câu trắc nghiệm chọn lọc.',
            homework: 'Làm đề thi thử chuyên đề Passive Voice; Viết 5 câu kể về việc con thuê/nhờ người khác làm hộ mình (sửa xe, cắt tóc, dọn nhà) dùng cấu trúc Causatives.',
            teacherGuide: 'Dành 15 phút đầu giờ để dò bài kỹ và sửa các lỗi viết lại bị động kép của học sinh.',
            materialLink: 'https://drive.google.com/drive/folders/chuyen_de_thi_vao_10_passive'
          }
        ]
      }
    ]
  },
  {
    id: 'curr_global_success_12',
    name: 'Global Success 12',
    bookType: 'Sách Giáo Khoa Bộ Giáo Dục - Lớp 12',
    units: [
      {
        id: 'gs12_u1',
        number: 'Unit 1',
        title: 'Life Stories We Remember',
        topics: [
          {
            id: 'gs12_u1_t1',
            name: 'Vocabulary & Grammar - Past Simple vs Past Continuous and Used to',
            focus: 'Từ vựng tiểu sử, nhân vật lịch sử, cống hiến vượt bậc (achievement, inspire, dedicated, historical, generous). Ôn tập sự phối hợp thì Quá khứ đơn & Quá khứ tiếp diễn và cấu trúc "used to + V-inf".',
            exercises: 'Chia thì quá khứ của các động từ trong câu chuyện về Bác Hồ và Đại tướng Võ Nguyên Giáp; Đóng vai kể hành trình vượt khó của một tấm gương sáng.',
            homework: 'Làm Workbook trang 4-5 môn Tiếng Anh 12; Chép từ vựng mới mỗi từ 2 dòng kèm giải nghĩa; Thu âm file voice-note kể về thói quen cũ của con bằng "used to".',
            teacherGuide: 'Khởi động (Warm-up) bằng cách chiếu hình ẩn danh (silhouette) của Thomas Edison, Steve Jobs, Trịnh Công Sơn để học sinh đoán tên và nghề nghiệp.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_12_u1'
          }
        ]
      },
      {
        id: 'gs12_u2',
        number: 'Unit 2',
        title: 'A Multicultural World',
        topics: [
          {
            id: 'gs12_u2_t1',
            name: 'Vocabulary & Grammar - Articles (a/an/the & zero article)',
            focus: 'Từ vựng về giao lưu văn hóa, bản sắc dân tộc, phong tục truyền thống toàn cầu (cultural diversity, solid, unique, superstitious, celebrate). Cách sử dụng mạo từ a/an/the và trường hợp không dùng mạo từ.',
            exercises: 'Hoàn thành đoạn văn giới thiệu ngày Tết Việt Nam với mạo từ chính xác; Trò chơi Kahoot phân biệt sử dụng "The" với tên quốc gia, sông ngòi, nhạc cụ.',
            homework: 'Làm bài tập Grammer Focus Unit 2 trong Sách bài tập trang 12; Viết đoạn văn ngắn 80 từ miêu tả một phong tục độc đáo của nước ngoài mà con ấn tượng.',
            teacherGuide: 'Sử dụng bản đồ tư duy văn hóa (Culture Mindmap). Giáo viên nhấn mạnh các từ dễ nhầm lẫn như "unique" (đi với mạo từ "a" thay vì "an").',
            materialLink: 'https://drive.google.com/drive/folders/global_success_12_u2'
          }
        ]
      },
      {
        id: 'gs12_u3',
        number: 'Unit 3',
        title: 'Green Living',
        topics: [
          {
            id: 'gs12_u3_t1',
            name: 'Vocabulary & Grammar - Gerunds and Perfect Gerunds',
            focus: 'Từ vựng sống xanh, bảo vệ môi trường nâng cao (carbon footprint, biodegradable, eco-friendly, landfill, conservation). Danh động từ thường và Danh động từ hoàn thành (Perfect Gerund: having + V3/ed) nhấn mạnh hành động đã xảy ra trước.',
            exercises: 'Viết lại câu sử dụng Perfect Gerund (Ví dụ: "They apologised for dumping waste..." -> "They apologised for having dumped..."); Thảo luận nhóm 4 bạn tìm giải pháp giảm rác thải của trường.',
            homework: 'Làm bài tập Workbook trang 20; Tự viết 5 câu cam kết bảo vệ môi trường sử dụng cấu trúc V-ing làm chủ ngữ.',
            teacherGuide: 'Chiếu hình ảnh môi trường bị ô nhiễm rác thải nhựa để đánh thức ý thức học tập của học sinh. Thu thập ý kiến của các em lên bảng để thành list hành vi xanh.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_12_u3'
          }
        ]
      },
      {
        id: 'gs12_u4',
        number: 'Unit 4',
        title: 'Urbanisation',
        topics: [
          {
            id: 'gs12_u4_t1',
            name: 'Vocabulary & Grammar - Subjunctive Mood (Thể giả định)',
            focus: 'Từ vựng các vấn đề đô thị hóa, dân nhập cư, cơ sở hạ tầng đô thị (urbanisation, overload, infrastructure, migrant, standard of living). Thể giả định trong mệnh đề chứa "that" đi sau động từ (propose, suggest, demand, insist) hoặc tính từ (essential, vital, important) theo công thức: S + demand/insist + that + S2 + (should) + V-bare.',
            exercises: 'Sửa lỗi sai trong 10 câu phức về thể giả định; Viết lại câu kiến nghị cải thiện hạ tầng giao thông thành phố.',
            homework: 'Làm phiếu bài tập trắc nghiệm chuyên đề Thể giả định (30 câu); Xem trước từ vựng Unit 5.',
            teacherGuide: 'Lưu ý học sinh về việc từ "should" có thể lược bỏ và động từ thứ 2 luôn nguyên mẫu không chia kể cả với chủ ngữ số ít (he, she, it) hay thì quá khứ.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_12_u4'
          }
        ]
      },
      {
        id: 'gs12_u5',
        number: 'Unit 5',
        title: 'The World of Work',
        topics: [
          {
            id: 'gs12_u5_t1',
            name: 'Vocabulary & Grammar - Passive Voice with Reporting Verbs',
            focus: 'Từ vựng thế giới việc làm, kỹ năng nghề nghiệp chuyên sâu (qualification, CV, resume, vocational, professional, adapt). Cấu trúc bị động khách quan/bàn luận: "It is believed that... / S + is said to + V-inf / to have + V3".',
            exercises: 'Chuyển đổi 8 câu chủ động sau báo cáo sang dạng bị động kép; Đóng kịch phòng phỏng vấn xin việc giả định sử dụng từ chuyên ngành.',
            homework: 'Làm bài tập từ vựng & ngữ pháp Unit 3 trang 35 sách bài tập; Soạn một bản lý lịch cá nhân (CV) tự hào bằng tiếng Anh.',
            teacherGuide: 'Hướng san học sinh kỹ năng viết CV đơn giản, nhấn mạnh việc chọn lọc tính từ thể hiện năng lực làm việc tốt.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_12_u5'
          }
        ]
      },
      {
        id: 'gs12_u6',
        number: 'Unit 6',
        title: 'Artificial Intelligence',
        topics: [
          {
            id: 'gs12_u6_t1',
            name: 'Vocabulary & Grammar - Causative Forms with Active and Passive',
            focus: 'Từ vựng công nghệ, trí tuệ nhân tạo, tự động hóa tương lai (AI, robotics, machine learning, data mining, algorithm). Cấu trúc nhờ vả, truyền khiến: Active (have someone do, get someone to do) và Passive (have/get something done).',
            exercises: 'Làm 12 câu viết lại sử dụng Causative Form; Ghép đôi thảo luận về tác hại của AI đối với việc làm của con người.',
            homework: 'Làm Workbook bài Unit 6 trang 42; Viết đoạn văn 120 từ nêu quan điểm của con về chatbot AI (như ChatGPT).',
            teacherGuide: 'Warm-up: Cho học sinh chơi đố vui phân biệt bài thơ do con người viết vs do AI sáng tạo để tạo tò mò cực lớn về sức mạnh của AI thiết thực.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_12_u6'
          }
        ]
      },
      {
        id: 'gs12_u7',
        number: 'Unit 7',
        title: 'The Mass Media',
        topics: [
          {
            id: 'gs12_u7_t1',
            name: 'Vocabulary & Grammar - Prepositions after Verbs and Adjectives',
            focus: 'Từ vựng phương tiện truyền thông trực tuyến, tin giả, báo chí hiện đại (journalism, social networking, broadsheet, cyberbully, fake news). Giới từ kết hợp với động từ (agree with, depend on, adjust to) và tính từ (capable of, interested in, popular with).',
            exercises: 'Làm bài tập điền giới từ thích hợp vào chỗ trống; Biên soạn một bản tin giật gân giả định và phân tích mức độ tin cậy.',
            homework: 'Làm bài tập phần Grammar Unit 7 Sách bài tập; Tự ôn 20 cụm động từ đi kèm giới từ phổ biến nhất.',
            teacherGuide: 'Tổ chức trò chơi ghép đôi (Matching Cards) nối động từ/tính từ với giới từ đi kèm tương ứng của chúng trên bảng.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_12_u7'
          }
        ]
      },
      {
        id: 'gs12_u8',
        number: 'Unit 8',
        title: 'Lifelong Learning',
        topics: [
          {
            id: 'gs12_u8_t1',
            name: 'Vocabulary & Grammar - Mixed Conditionals (Câu điều kiện hỗn hợp)',
            focus: 'Từ vựng tự học, học tập suốt đời, khóa bồi dưỡng (ongoing, self-directed, acquire, adapt, pursue, critical thinking). Câu điều kiện hỗn hợp loại 1 (Giả định quá khứ kết quả hiện tại: If + S + had + V3, S + would + V-bare) và loại 2 (Giả định hiện tại kết quả quá khứ: If + S + V2/ed, S + would + have + V3).',
            exercises: 'Viết lại câu tình huống thực tế thành điều kiện hỗn hợp chuẩn sắc thái thời gian; Thảo luận nhóm về tầm quan trọng của phát triển kỹ năng mềm.',
            homework: 'Làm đề ôn tập Unit 8 trắc nghiệm (20 câu); Viết 5 câu điều kiện hỗn hợp về quyết định học tập cũ ảnh hưởng đến hiện tại của con.',
            teacherGuide: 'Sử dụng trục thời gian (timeline) phân tích rạch ròi mệnh đề điều kiện thuộc thời gian nào (Quá khứ hay Hiện tại) và kết quả thuộc thời gian nào để học sinh không nhầm lẫn.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_12_u8'
          }
        ]
      },
      {
        id: 'gs12_u9',
        number: 'Unit 9',
        title: 'Career Paths',
        topics: [
          {
            id: 'gs12_u9_t1',
            name: 'Vocabulary & Grammar - Relative Clauses after Prepositions',
            focus: 'Từ vựng tư vấn hướng nghiệp, đam mê và thị trường lao động (vocation, path, internship, counselor, hands-on, prospective). Mệnh đề quan hệ đi sau giới từ: "in which", "with whom", "to which" nâng độ lịch lãm học thuật.',
            exercises: 'Nối hai câu đơn thành câu phức sử dụng giới từ đứng trước đại từ quan hệ (whom/which); Trò chơi giải cứu con tàu bằng việc trả lời tiếng Anh nghề nghiệp nhanh.',
            homework: 'Làm bài tập Workbook trang 60; Viết đoạn văn nghị luận ngắn 100 từ về nghề nghiệp tương lai mong ước của con.',
            teacherGuide: 'Phân tích kỹ lưỡng các giới từ đi kèm động từ của mệnh đề quan hệ để kéo lên đứng trước đại từ (Ví dụ: "listen to" -> "the songs to which we listened").',
            materialLink: 'https://drive.google.com/drive/folders/global_success_12_u9'
          }
        ]
      },
      {
        id: 'gs12_u10',
        number: 'Unit 10',
        title: 'Lifelong Learning & Comprehensive Exam Prep',
        topics: [
          {
            id: 'gs12_u10_t1',
            name: 'Grammar - Comprehensive National High School Exam Syllabus Practice',
            focus: 'Học tập không ngừng nghỉ kết hợp ôn tập đại cương phục vụ kỳ thi Tốt nghiệp THPT Quốc gia. Hệ thống hóa toàn bộ các điểm ngữ pháp trọng yếu lớp 12 (Tenses, Passive, Conditionals, Relative Clauses, Subjunctive).',
            exercises: 'Làm thử 1 đề trắc nghiệm chuẩn cấu trúc Bộ Giáo dục; Giải thích chi tiết các bẫy ngữ pháp nâng cao.',
            homework: 'Hoàn thành đề luyện thi số 1 (50 câu trắc nghiệm bao gồm phát âm, trọng âm, tìm lỗi sai, đọc điền từ, đọc hiểu); Tra từ mới trong bài đọc hiểu.',
            teacherGuide: 'Hỗ trợ tinh thần và tạo động lực học cho học sinh Lớp 12 trước kỳ thi quan trọng. Chia sẻ mẹo phân bổ thời gian làm đề thi tối ưu nhất.',
            materialLink: 'https://drive.google.com/drive/folders/global_success_12_u10'
          }
        ]
      }
    ]
  }
];

export const SPREADSHEET_RAW_CSV = `,,,,,,,,,
,,,,,,,40.700.000,,
,,Khóa tháng ,7,Ngày bắt đầu,Ngày kết thúc,Ngày đóng học phí,Số tiền,Ghi chú ,Ký tên xác nhận
,Tutor Online,THCS,Thảo,31/7/2025,,,,,
,Tutor Online,Lớp 4 ,Thỏ ,30/7/2025,,,400.000,Vo thu thao,
,Tutor,Lớp 4 Lê Lợi,Ngọc + Châu,1/10/2025,1/10/2025,,700.000,NGUYEN THI THU BINH,
,,10 SG,QUỲNH NGÂN ,,,15/2/2026,2.600.000,"11 VÀ 12, 17, 24\n9, 11, 13 tháng 2",
,toeic ,,,,,,,,
,,,,,,,,,
,,10,Hiếu ,15/1/2026,1/3/2026,13/3/2026,2.000.000,kim lien chuyen khoan nhanh qua zalo,
,,,,,,,,,
,,Lớp 7 PBC,An,18/1/2026,1/3/2026,15/2/2026,500.000,dao hue ,3 tuần 
,327718784,,Quỳnh Anh,18/1/2026,1/3/2026,3/3/2026,500.000,hoc phi Q. Ngan và Q. Anh,
,,,,,,,,,
,,Lớp 8 PM,Mai Trang,9/1/2026,1/3/2026,31/3/2026,900.000,trinh hien chuyen khoan,
,,Lớp 8 HD,Yến Trang,9/1/2026,1/3/2026,10/1/2026,700.000,giảm 200k ,
,,Lớp 8 PBC,Quốc,9/1/2026,1/3/2026,2/2/2026,700.000,TM ,
,,Lớp 8 PBC,Nguyên ,9/1/2026,1/3/2026,5/3/2026,900.000,TM ,
,,Lớp 8 PCT,Sang,9/1/2026,1/3/2026,30/1/2026,900.000,truong anh ly,
,,,Uyên,15/1/2026,1/4/2026,15/3/2026,1.500.000,tiền mặt đưa hôm chủ nhật đưa lại 500k (đưa 2tr),
,,,,,,,,,
,,Lớp 7 PCT,Hòa 1-1 ,1/1/2026,1/4/2025,18/3/2026,7.000.000,còn nợ 1 buổi tuần 20/03/2026,TM
,,,,,,,,,
,,,,,,,,,
,,,,,,,,,
,,Lớp 9 PBC,Minh Anh,26/1/2026,1/3/2026,16/1/2026,900.000,NGUYEN HONG TU chuyen tien hoc minh anh,
,,,Mạnh,25/12/2025,25/1/2026,10/1/2026,900.000,KIM HUYEN CHUYEN KHOAN NHANH QUA ZALO,
,,,Thắm ,1/1/2026,1/3/2026,24/2/2026,900.000,PHAM THANH TRUC,
,,,Tường ,21/1/2026,1/3/2026,29/1/2026,1.350.000,VINH LOC CHUYEN KHOAN NHANH QUA ZALO,
,,,,,,,,,
,Nhóm 1,Lớp 10 PM,,,,,,,
,,,,,,,,,
,,,Ân ,7/1/2026,7/3/2026,9/1/2026,700.000,AV thien an t1,
,,,Thảo,7/1/2026,7/3/2026,10/1/2026,700.000,PHAM THI THANH CHUYEN TIEN,
,,,Xuân Nhi ,7/1/2026,1/3/2026,29/1/2026,700.000,Xuan nhi - hoc phi thang 1 ,
,,,Ngọc Trai ,7/1/2026,1/3/2026,16/2/2026,700.000,CK,
,,,Tú ,7/1/2026,1/3/2026,27/2/2026,700.000,PHAM DUY SON,
,,,Trúc,7/1/2026,1/3/2026,24/2/2026,600.000,PHAM THANH TRUC,
,,,,,,,,,
,,,,,,,,,
,Nhóm 1,Lớp 10 PM,Nghĩa,9/1/2026,1/3/2026,7/2/2026,700.000,nguyen thi huyen trang ,
,,Lớp 10 PM,Tiến,9/1/2026,1/3/2026,2/2/2026,700.000,le thi xoan chuyen tien hoc them cho bui tien thang 1 ,
,,Lớp 10 PM,Huy,18/1/2026,1/4/2025,17/3/2026,1.200.000,Vi thi soan chuyen tien vi huy thang 1 2 3,
,,Lớp 10 PM,Tiên,9/1/2026,1/3/2026,23/1/2026,700.000,PHUNG THI LUONG chuyen tien,
,,Lớp 10 PM,Nguyệt Ánh,9/1/2026,1/3/2026,14/3/2026,700.000,vo thi thin chuyen tien,
,,,Lan Chi,21/1/2026,1/3/2026,12/2/2026,500.000,chuyen tien lan chi lop 10,1tr2 từ tháng 12-3
,,,,,,,,,
,,Lớp 10 PM,Bò ba Lan Dũng,9/1/2026,1/3/2026,17/3/2026,700.000,TRUNG DUNG CHUYEN TIEN,
,,Lớp 10 PM,Ngọc Ánh,9/1/2026,1/3/2026,11/3/2026,1.050.000,NGO THI NHUNG chuyen tien hoc pham ngoc anh,
,,Lớp 10 PM,Hoàng Anh,9/1/2026,9/2/2026,7/2/2026,400.000,KIMLAN CHUYEN TIEN NHANH QUA ZALO ,
,,Lớp 10 PM,Nam,9/1/2026,1/3/2026,28/2/2026,700.000,nguyen thi ngoc cam ai ,
,,Lớp 10 PM,Phú ,24/12/2025,01/04/2026,17/3/2026,1.800.000,trinh thi ngoan chuyen tien,
,,Lớp 10 PM,Quang,11/1/2025,1/3/2026,26/3/2026,700.000,nguyen xuan nhat chuyen tien nguyen huy quang,
,,,,,,,,,
,,Lớp 11 PM,,,,,,,
,,Lớp 11 PM,Thư Trần ,14/1/2026,1/3/2026,5/3/2026,700.000,tiền mặt ,
,,Lớp 11 PM,Thư Trương,11/1/2026,1/3/2026,29/1/2026,900.000,nguyen thi huyen trang chuyen tien ,
,,HD,Loan ,14/1/2026,1/3/2026,1/3/2026,900.000,nguyen van mui,
,,HD,Phương,14/1/2026,1/3/2026,2/2/2026,900.000,yen nguyen chuyen khoan nhanh qua zalo,`;
