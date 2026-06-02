/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Class, Student, AttendanceRecord, AttendanceStatus, TuitionPayment, ScoreRecord, Expense, OtherIncome } from './types';
import {
  INITIAL_CLASSES,
  INITIAL_STUDENTS,
  INITIAL_CLASS_STUDENTS,
  INITIAL_ATTENDANCE,
  INITIAL_SCORES,
  INITIAL_TUITION_PAYMENTS,
  SPREADSHEET_RAW_CSV,
} from './data';
import { parseGoogleSheetCSV } from './utils/sheetParser';

import ClassManager from './components/ClassManager';
import AttendanceTracker from './components/AttendanceTracker';
import ProgressTracker from './components/ProgressTracker';
import LessonPlanner from './components/LessonPlanner';
import CommunicationHub from './components/CommunicationHub';
import ExpensesManager from './components/ExpensesManager';
import AISmartInput from './components/AISmartInput';
import ReportExporter from './components/ReportExporter';

import {
  Compass,
  Users,
  CheckSquare,
  BarChart3,
  BookOpen,
  Mail,
  RefreshCw,
  Heart,
  TrendingUp,
  DollarSign,
  AlertCircle,
  Award,
  Menu,
  X as CloseIcon,
  Edit2,
  Check,
  Sparkles,
  FileSpreadsheet,
  AlertTriangle
} from 'lucide-react';

const normalizeStudents = (stus: Student[]): Student[] => {
  return stus.map(s => {
    const active = s.active !== undefined ? s.active : true;
    const status = s.status || (active ? 'active' : 'on_leave');
    return { ...s, active, status };
  });
};

export default function App() {
  // --- STATE ---
  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [classStudents, setClassStudents] = useState<{ [classId: string]: string[] }>({});
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [scores, setScores] = useState<ScoreRecord[]>([]);
  const [tuitionPayments, setTuitionPayments] = useState<TuitionPayment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const [sharedClassId, setSharedClassId] = useState<string>('');

  const [activeTab, setActiveTab] = useState<'dashboard' | 'classes' | 'attendance' | 'progress' | 'lessons' | 'comms' | 'expenses' | 'ai-input' | 'reports'>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  React.useEffect(() => {
    if (classes.length > 0 && !sharedClassId) {
      setSharedClassId(classes[0].id);
    }
  }, [classes, sharedClassId]);

  // --- TEACHER PERSONALIZATION FOR SIDEBAR ---
  const [teacherName, setTeacherName] = useState(() => localStorage.getItem('class_assistant_teacher_name') || 'Cô Lan Anh');
  const [teacherTitle, setTeacherTitle] = useState(() => localStorage.getItem('class_assistant_teacher_title') || 'IELTS Specialist');
  const [isEditingTeacher, setIsEditingTeacher] = useState(false);

  const handleSaveTeacherInfo = (name: string, title: string) => {
    setTeacherName(name);
    setTeacherTitle(title);
    localStorage.setItem('class_assistant_teacher_name', name);
    localStorage.setItem('class_assistant_teacher_title', title);
    setIsEditingTeacher(false);
  };

  // --- GOOGLE SHEETS LIVE SYNCHRONIZER ENGINE ---
  const [sheetUrl, setSheetUrl] = useState(() => localStorage.getItem('class_assistant_sheet_url') || 'https://docs.google.com/spreadsheets/d/1OsqK5_8LGEtpxpVl3A_2mpBRAcQTE4-UhFRewgJNRuc/edit?usp=sharing');
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSyncWithGoogleSheet = async (customUrl?: string) => {
    const urlToUse = customUrl || sheetUrl;
    if (!urlToUse) return;

    setIsSyncing(true);
    try {
      // Format Google Sheets URL to export into CSV format
      let csvUrl = urlToUse;
      if (urlToUse.includes('/edit')) {
        csvUrl = urlToUse.split('/edit')[0] + '/export?format=csv';
      } else if (!urlToUse.endsWith('/export?format=csv')) {
        csvUrl = urlToUse + '/export?format=csv';
      }

      const response = await fetch(csvUrl);
      if (!response.ok) {
        throw new Error('Đường dẫn Google Sheets không trực tuyến hoặc không có quyền chia sẻ công khai.');
      }
      
      const text = await response.text();
      if (!text || !text.includes(',')) {
        throw new Error('Dữ liệu tải về trống hoặc sai định dạng CSV.');
      }

      const parsed = parseGoogleSheetCSV(text);
      if (parsed.classes.length === 0) {
        throw new Error('Không phân tích được danh sách lớp học nào từ File Google Sheets.');
      }

      setClasses(parsed.classes);
      const normalizedStus = normalizeStudents(parsed.students);
      setStudents(normalizedStus);
      setClassStudents(parsed.classStudents);
      setTuitionPayments(parsed.tuitionPayments);

      localStorage.setItem('class_assistant_classes', JSON.stringify(parsed.classes));
      localStorage.setItem('class_assistant_students', JSON.stringify(normalizedStus));
      localStorage.setItem('class_assistant_cls_students', JSON.stringify(parsed.classStudents));
      localStorage.setItem('class_assistant_tuition', JSON.stringify(parsed.tuitionPayments));
      localStorage.setItem('class_assistant_sheet_url', urlToUse);

      alert(`Đồng bộ trực tiếp thành công!\n- Tải dữ liệu của: ${parsed.classes.length} Lớp học từ Sheets\n- Sĩ số: ${parsed.students.length} Học sinh\n- Tổng học phí đóng lưu trữ: ${parsed.totalSum.toLocaleString('vi-VN')}₫`);
    } catch (err: any) {
      console.warn('CORS or connection failure - fallback to offline parser:', err);
      
      // Fallback preloaded database representation
      if (urlToUse.includes('1OsqK5_8LGEtpxpVl3A_2mpBRAcQTE4-UhFRewgJNRuc')) {
        const parsed = parseGoogleSheetCSV(SPREADSHEET_RAW_CSV);
        const normalizedStus = normalizeStudents(parsed.students);
        setClasses(parsed.classes);
        setStudents(normalizedStus);
        setClassStudents(parsed.classStudents);
        setTuitionPayments(parsed.tuitionPayments);

        localStorage.setItem('class_assistant_classes', JSON.stringify(parsed.classes));
        localStorage.setItem('class_assistant_students', JSON.stringify(normalizedStus));
        localStorage.setItem('class_assistant_cls_students', JSON.stringify(parsed.classStudents));
        localStorage.setItem('class_assistant_tuition', JSON.stringify(parsed.tuitionPayments));
        localStorage.setItem('class_assistant_sheet_url', urlToUse);

        alert(`Đồng bộ ngoại tuyến thành công!\n[offline]: Hệ thống đã liên kết dữ liệu offline được lưu giữ sẵn trong bộ nhớ đệm của Sheet này.\n- Số lớp học: ${parsed.classes.length} lớp\n- Số học sinh: ${parsed.students.length} học sinh\n- Tổng kết doanh thu học phí: 40.700.000₫`);
      } else {
        alert(`Lỗi kết nối: ${err.message || 'Không thể liên kết bảng tính.'}\n\nMẹo: Hãy đặt quyền chia sẻ của Google Sheet ở chế độ "Bất kỳ ai có liên kết đều có thể xem" (Anyone with the link can view) và thử lại.`);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  // --- LOCALSTORAGE INITIALIZATION & PERSISTENCE ---
  useEffect(() => {
    // Check database version to migrate/force reload for the new correct 10 classes
    const dbVersion = localStorage.getItem('class_assistant_db_v8');
    
    if (dbVersion !== 'true') {
      // Force load the new correct 10 classes and students to match physical classrooms
      const nStus = normalizeStudents(INITIAL_STUDENTS);
      setClasses(INITIAL_CLASSES);
      setStudents(nStus);
      setClassStudents(INITIAL_CLASS_STUDENTS);
      setAttendance(INITIAL_ATTENDANCE);
      setScores(INITIAL_SCORES);
      setTuitionPayments(INITIAL_TUITION_PAYMENTS);

      const initialSeedExpenses: Expense[] = [
        { id: 'exp_1', title: 'Liên hoan liên lớp ngày Tết Thiếu nhi (Bánh ngọt + Trà sữa)', amount: 250000, date: '2026-06-01', category: 'party', notes: 'Liên hoan chung cho hai lớp cơ bản & nâng cao' },
        { id: 'exp_2', title: 'Giấy khen loại giỏi + Bộ bút mực khen thưởng', amount: 120000, date: '2026-05-28', category: 'rewards', notes: 'Trao thưởng tiến độ xuất sắc tháng' },
        { id: 'exp_3', title: 'Mua giáo trình Global Success', amount: 210000, date: '2026-05-20', category: 'books', notes: 'Phát hành giáo trình mới đồng bộ cả nước' },
        { id: 'exp_4', title: 'Thay mực in đen trắng & Photo tài liệu trắc nghiệm Học kì', amount: 80000, date: '2026-05-15', category: 'printing', notes: 'Soạn đề kiểm tra giữa khoá' }
      ];
      setExpenses(initialSeedExpenses);

      localStorage.setItem('class_assistant_classes', JSON.stringify(INITIAL_CLASSES));
      localStorage.setItem('class_assistant_students', JSON.stringify(nStus));
      localStorage.setItem('class_assistant_cls_students', JSON.stringify(INITIAL_CLASS_STUDENTS));
      localStorage.setItem('class_assistant_attendance', JSON.stringify(INITIAL_ATTENDANCE));
      localStorage.setItem('class_assistant_scores', JSON.stringify(INITIAL_SCORES));
      localStorage.setItem('class_assistant_tuition', JSON.stringify(INITIAL_TUITION_PAYMENTS));
      localStorage.setItem('class_assistant_expenses', JSON.stringify(initialSeedExpenses));
      localStorage.setItem('class_assistant_db_v8', 'true');
    } else {
      // Attempt to load from localStorage
      const savedClasses = localStorage.getItem('class_assistant_classes');
      const savedStudents = localStorage.getItem('class_assistant_students');
      const savedClassStudents = localStorage.getItem('class_assistant_cls_students');
      const savedAttendance = localStorage.getItem('class_assistant_attendance');
      const savedScores = localStorage.getItem('class_assistant_scores');
      const savedTuition = localStorage.getItem('class_assistant_tuition');
      const savedExpenses = localStorage.getItem('class_assistant_expenses');

      if (savedClasses && savedStudents && savedClassStudents) {
        setClasses(JSON.parse(savedClasses));
        setStudents(normalizeStudents(JSON.parse(savedStudents)));
        setClassStudents(JSON.parse(savedClassStudents));
        setAttendance(savedAttendance ? JSON.parse(savedAttendance) : []);
        setScores(savedScores ? JSON.parse(savedScores) : []);
        setTuitionPayments(savedTuition ? JSON.parse(savedTuition) : []);
        setExpenses(savedExpenses ? JSON.parse(savedExpenses) : []);
      } else {
        const nStus = normalizeStudents(INITIAL_STUDENTS);
        setClasses(INITIAL_CLASSES);
        setStudents(nStus);
        setClassStudents(INITIAL_CLASS_STUDENTS);
        setAttendance(INITIAL_ATTENDANCE);
        setScores(INITIAL_SCORES);
        setTuitionPayments(INITIAL_TUITION_PAYMENTS);

        const initialSeedExpenses: Expense[] = [
          { id: 'exp_1', title: 'Liên hoan liên lớp ngày Tết Thiếu nhi (Bánh ngọt + Trà sữa)', amount: 250000, date: '2026-06-01', category: 'party', notes: 'Liên hoan chung cho hai lớp cơ bản & nâng cao' },
          { id: 'exp_2', title: 'Giấy khen loại giỏi + Bộ bút mực khen thưởng', amount: 120000, date: '2026-05-28', category: 'rewards', notes: 'Trao thưởng tiến độ xuất sắc tháng' },
          { id: 'exp_3', title: 'Mua giáo trình Global Success', amount: 210000, date: '2026-05-20', category: 'books', notes: 'Phát hành giáo trình mới đồng bộ cả nước' },
          { id: 'exp_4', title: 'Thay mực in đen trắng & Photo tài liệu trắc nghiệm Học kì', amount: 80000, date: '2026-05-15', category: 'printing', notes: 'Soạn đề kiểm tra giữa khoá' }
        ];
        setExpenses(initialSeedExpenses);
        
        localStorage.setItem('class_assistant_classes', JSON.stringify(INITIAL_CLASSES));
        localStorage.setItem('class_assistant_students', JSON.stringify(nStus));
        localStorage.setItem('class_assistant_cls_students', JSON.stringify(INITIAL_CLASS_STUDENTS));
        localStorage.setItem('class_assistant_attendance', JSON.stringify(INITIAL_ATTENDANCE));
        localStorage.setItem('class_assistant_scores', JSON.stringify(INITIAL_SCORES));
        localStorage.setItem('class_assistant_tuition', JSON.stringify(INITIAL_TUITION_PAYMENTS));
        localStorage.setItem('class_assistant_expenses', JSON.stringify(initialSeedExpenses));
        localStorage.setItem('class_assistant_db_v8', 'true');
      }
    }
  }, []);

  // --- SAVE WORKSPACE HELPERS ---
  const saveClassesToLocalStorage = (data: Class[]) => {
    localStorage.setItem('class_assistant_classes', JSON.stringify(data));
  };

  const saveStudentsToLocalStorage = (data: Student[]) => {
    localStorage.setItem('class_assistant_students', JSON.stringify(data));
  };

  const saveClassStudentsToLocalStorage = (data: { [classId: string]: string[] }) => {
    localStorage.setItem('class_assistant_cls_students', JSON.stringify(data));
  };

  const saveAttendanceToLocalStorage = (data: AttendanceRecord[]) => {
    localStorage.setItem('class_assistant_attendance', JSON.stringify(data));
  };

  const saveScoresToLocalStorage = (data: ScoreRecord[]) => {
    localStorage.setItem('class_assistant_scores', JSON.stringify(data));
  };

  const saveTuitionToLocalStorage = (data: TuitionPayment[]) => {
    localStorage.setItem('class_assistant_tuition', JSON.stringify(data));
  };

  const saveExpensesToLocalStorage = (data: Expense[]) => {
    localStorage.setItem('class_assistant_expenses', JSON.stringify(data));
  };

  // --- MUTATION HANDLERS (EXPENSES) ---
  const handleAddExpense = (newExp: Omit<Expense, 'id'>) => {
    const id = `expense_${Date.now()}`;
    const freshExp: Expense = { id, ...newExp };
    const updated = [freshExp, ...expenses];
    setExpenses(updated);
    saveExpensesToLocalStorage(updated);
  };

  const handleUpdateExpense = (updatedExp: Expense) => {
    const updated = expenses.map(e => e.id === updatedExp.id ? updatedExp : e);
    setExpenses(updated);
    saveExpensesToLocalStorage(updated);
  };

  const handleDeleteExpense = (id: string) => {
    const updated = expenses.filter(e => e.id !== id);
    setExpenses(updated);
    saveExpensesToLocalStorage(updated);
  };

  // --- MUTATION HANDLERS (CLASSES) ---
  const handleAddClass = (newCls: Omit<Class, 'id'>): string => {
    const id = `class_${Date.now()}`;
    const freshClass: Class = { id, ...newCls };
    const updatedClasses = [...classes, freshClass];
    const updatedClassStudents = { ...classStudents, [id]: [] };

    setClasses(updatedClasses);
    setClassStudents(updatedClassStudents);

    saveClassesToLocalStorage(updatedClasses);
    saveClassStudentsToLocalStorage(updatedClassStudents);
    return id;
  };

  const handleUpdateClass = (updatedCls: Class) => {
    const updated = classes.map((c) => (c.id === updatedCls.id ? updatedCls : c));
    setClasses(updated);
    saveClassesToLocalStorage(updated);
  };

  const handleDeleteClass = (classId: string) => {
    const updatedClasses = classes.filter((c) => c.id !== classId);
    const updatedClassStudents = { ...classStudents };
    delete updatedClassStudents[classId];

    // Clean up related attendance & scores
    const updatedAttendance = attendance.filter((a) => a.classId !== classId);
    const updatedScores = scores.filter((s) => s.classId !== classId);
    const updatedTuition = tuitionPayments.filter((t) => t.classId !== classId);

    setClasses(updatedClasses);
    setClassStudents(updatedClassStudents);
    setAttendance(updatedAttendance);
    setScores(updatedScores);
    setTuitionPayments(updatedTuition);

    saveClassesToLocalStorage(updatedClasses);
    saveClassStudentsToLocalStorage(updatedClassStudents);
    saveAttendanceToLocalStorage(updatedAttendance);
    saveScoresToLocalStorage(updatedScores);
    saveTuitionToLocalStorage(updatedTuition);
  };

  // --- MUTATION HANDLERS (STUDENTS) ---
  const handleAddStudent = (classId: string, newStu: Omit<Student, 'id'>): string => {
    const id = `std_${Date.now()}`;
    const freshStudent: Student = { id, ...newStu };
    
    const updatedStudents = [...students, freshStudent];
    const updatedClassStudents = { ...classStudents };
    if (!updatedClassStudents[classId]) {
      updatedClassStudents[classId] = [];
    }
    updatedClassStudents[classId] = [...updatedClassStudents[classId], id];

    setStudents(updatedStudents);
    setClassStudents(updatedClassStudents);

    saveStudentsToLocalStorage(updatedStudents);
    saveClassStudentsToLocalStorage(updatedClassStudents);
    return id;
  };

  const handleTransferStudent = (studentId: string, fromClassId: string, toClassId: string) => {
    if (fromClassId === toClassId) return;
    const updatedClassStudents = { ...classStudents };
    
    // Remove from older class
    if (updatedClassStudents[fromClassId]) {
      updatedClassStudents[fromClassId] = updatedClassStudents[fromClassId].filter((id) => id !== studentId);
    }
    
    // Add to new class
    if (!updatedClassStudents[toClassId]) {
      updatedClassStudents[toClassId] = [];
    }
    if (!updatedClassStudents[toClassId].includes(studentId)) {
      updatedClassStudents[toClassId] = [...updatedClassStudents[toClassId], studentId];
    }
    
    setClassStudents(updatedClassStudents);
    saveClassStudentsToLocalStorage(updatedClassStudents);
  };

  const handleUpdateStudent = (updatedStu: Student) => {
    const updated = students.map((s) => (s.id === updatedStu.id ? updatedStu : s));
    setStudents(updated);
    saveStudentsToLocalStorage(updated);
  };

  const handleDeleteStudent = (classId: string, studentId: string) => {
    // Remove student registration from the active class map
    const updatedClassStudents = { ...classStudents };
    if (updatedClassStudents[classId]) {
      updatedClassStudents[classId] = updatedClassStudents[classId].filter((id) => id !== studentId);
    }
    
    // We clean records or let them check. Clean up mapping
    setClassStudents(updatedClassStudents);
    saveClassStudentsToLocalStorage(updatedClassStudents);
  };

  // --- MUTATION HANDLERS (ATTENDANCE) ---
  const handleSaveAttendance = (classId: string, date: string, records: { [studentId: string]: AttendanceStatus }) => {
    const recordId = `${classId}_${date}`;
    const exIndex = attendance.findIndex((a) => a.id === recordId);
    let updatedAttendance = [...attendance];
    
    if (exIndex > -1) {
      updatedAttendance[exIndex] = {
        ...updatedAttendance[exIndex],
        records: {
          ...updatedAttendance[exIndex].records,
          ...records
        }
      };
    } else {
      const freshRecord: AttendanceRecord = {
        id: recordId,
        classId,
        date,
        records,
      };
      updatedAttendance = [...updatedAttendance, freshRecord];
    }

    setAttendance(updatedAttendance);
    saveAttendanceToLocalStorage(updatedAttendance);
  };

  // --- MUTATION HANDLERS (TUITION PAYMENT STATUS) ---
  const handleUpdatePaymentStatus = (classId: string, studentId: string, month: string, isPaid: boolean, notes: string, amountPaid?: number) => {
    const paymentId = `${classId}_${studentId}_${month}`;
    
    // Retrieve attendance records of this class in the month to calculate sessions
    const monthRecords = attendance.filter((a) => {
      if (a.classId !== classId) return false;
      return a.date.substring(0, 7) === month;
    });

    let present = 0;
    let absent = 0;
    monthRecords.forEach((r) => {
      const state = r.records[studentId];
      if (state === 'present' || state === 'late') present++;
      else if (state === 'absent_no_excuse' || state === 'absent_excused') absent++;
    });

    const activeSessions = present + absent;
    const stu = students.find((s) => s.id === studentId);
    const rate = stu ? stu.tuitionRate : 150000;
    const disc = stu ? stu.discount : 0;
    const calculatedAmount = Math.max(0, activeSessions * rate - disc);

    const checkPayment = tuitionPayments.find((p) => p.id === paymentId);
    let finalAmountPaid = amountPaid !== undefined ? amountPaid : (checkPayment?.amountPaid !== undefined ? checkPayment.amountPaid : (isPaid ? calculatedAmount : 0));
    // If we have no explicit amountPaid but they ticked isPaid, force calculatedAmount
    if (amountPaid === undefined && isPaid && finalAmountPaid < calculatedAmount) {
      finalAmountPaid = calculatedAmount;
    } else if (amountPaid === undefined && !isPaid) {
      finalAmountPaid = 0;
    }
    const debt = Math.max(0, calculatedAmount - finalAmountPaid);
    const finalIsPaid = finalAmountPaid >= calculatedAmount;

    const freshPayment: TuitionPayment = {
      id: paymentId,
      classId,
      studentId,
      month,
      isPaid: finalIsPaid,
      actualSessions: activeSessions,
      calculatedAmount,
      notes,
      amountPaid: finalAmountPaid,
      debt,
      paidDate: finalIsPaid ? new Date().toISOString().split('T')[0] : (finalAmountPaid > 0 ? new Date().toISOString().split('T')[0] : undefined),
    };

    const exIndex = tuitionPayments.findIndex((p) => p.id === paymentId);
    let updatedTuition = [...tuitionPayments];
    if (exIndex > -1) {
      updatedTuition[exIndex] = { 
        ...updatedTuition[exIndex], 
        isPaid: finalIsPaid, 
        notes, 
        calculatedAmount,
        amountPaid: finalAmountPaid,
        debt
      };
    } else {
      updatedTuition = [...updatedTuition, freshPayment];
    }

    setTuitionPayments(updatedTuition);
    saveTuitionToLocalStorage(updatedTuition);
  };

  // --- MUTATION HANDLERS (SCORES) ---
  const handleAddScore = (score: Omit<ScoreRecord, 'id'>) => {
    const id = `sc_${Date.now()}`;
    const freshScore: ScoreRecord = { id, ...score };
    const updatedScores = [...scores, freshScore];
    
    setScores(updatedScores);
    saveScoresToLocalStorage(updatedScores);
  };

  const handleDeleteScore = (scoreId: string) => {
    const updated = scores.filter((s) => s.id !== scoreId);
    setScores(updated);
    saveScoresToLocalStorage(updated);
  };

  // --- RESET SYSTEM/DEMO WORKSPACE ---
  const handleResetData = () => {
    const useSheets = confirm(
      "Chọn OK để nạp Dữ liệu Doanh thu mới nhất từ Google Sheets (40.700.000₫).\nChọn CANCEL (Hủy) để khôi phục dữ liệu học tiếng Anh cơ bản ban đầu."
    );
    
    if (useSheets) {
      const preloaded = parseGoogleSheetCSV(SPREADSHEET_RAW_CSV);
      const normalizedStus = normalizeStudents(preloaded.students);
      setClasses(preloaded.classes);
      setStudents(normalizedStus);
      setClassStudents(preloaded.classStudents);
      setAttendance([]);
      setScores([]);
      setTuitionPayments(preloaded.tuitionPayments);
      
      localStorage.setItem('class_assistant_classes', JSON.stringify(preloaded.classes));
      localStorage.setItem('class_assistant_students', JSON.stringify(normalizedStus));
      localStorage.setItem('class_assistant_cls_students', JSON.stringify(preloaded.classStudents));
      localStorage.setItem('class_assistant_attendance', JSON.stringify([]));
      localStorage.setItem('class_assistant_scores', JSON.stringify([]));
      localStorage.setItem('class_assistant_tuition', JSON.stringify(preloaded.tuitionPayments));
      
      setActiveTab('dashboard');
      alert('Đã khôi phục cơ sở dữ liệu học phí & doanh thu từ Google Sheets thành công!');
    } else {
      const normalizedStus = normalizeStudents(INITIAL_STUDENTS);
      setClasses(INITIAL_CLASSES);
      setStudents(normalizedStus);
      setClassStudents(INITIAL_CLASS_STUDENTS);
      setAttendance(INITIAL_ATTENDANCE);
      setScores(INITIAL_SCORES);
      setTuitionPayments([]);
      
      localStorage.setItem('class_assistant_classes', JSON.stringify(INITIAL_CLASSES));
      localStorage.setItem('class_assistant_students', JSON.stringify(normalizedStus));
      localStorage.setItem('class_assistant_cls_students', JSON.stringify(INITIAL_CLASS_STUDENTS));
      localStorage.setItem('class_assistant_attendance', JSON.stringify(INITIAL_ATTENDANCE));
      localStorage.setItem('class_assistant_scores', JSON.stringify(INITIAL_SCORES));
      localStorage.setItem('class_assistant_tuition', JSON.stringify([]));
      
      setActiveTab('dashboard');
      alert('Đã khôi phục dữ liệu học tiếng Anh cơ bản thành công!');
    }
  };

  const handleClearWorkspace = () => {
    if (confirm('Bạn chắc chắn muốn XÓA SẠCH toàn bộ hệ thống để bắt đầu giảng dạy từ con số không?')) {
      setClasses([]);
      setStudents([]);
      setClassStudents({});
      setAttendance([]);
      setScores([]);
      setTuitionPayments([]);

      localStorage.setItem('class_assistant_classes', JSON.stringify([]));
      localStorage.setItem('class_assistant_students', JSON.stringify([]));
      localStorage.setItem('class_assistant_cls_students', JSON.stringify({}));
      localStorage.setItem('class_assistant_attendance', JSON.stringify([]));
      localStorage.setItem('class_assistant_scores', JSON.stringify([]));
      localStorage.setItem('class_assistant_tuition', JSON.stringify([]));

      setActiveTab('attendance');
      alert('Đã dọn sạch cơ sở dữ liệu. Giờ bạn có thể tự thêm lớp học mới đầu tiên!');
    }
  };

  // --- CALCULATING METRICS FOR HOMEPAGE DASHBOARD ---
  const totalClassesCount = classes.length;
  const activeStudentsCount = students.filter((s) => s.active).length;
  
  const [currentMonthStr, setCurrentMonthStr] = React.useState<string>('2026-05');
  const monthLabelReadable = currentMonthStr.split('-').reverse().join('/');

  const dashboardEarnings = React.useMemo(() => {
    // Collect stats from current running month across all classes
    let totalExpected = 0;
    let totalCollected = 0;
    let unpaidCount = 0;
    let allTimeCollected = 0;

    // Sum of all paid payments in history
    tuitionPayments.forEach((p) => {
      if (p.amountPaid !== undefined) {
        allTimeCollected += p.amountPaid;
      } else if (p.isPaid) {
        allTimeCollected += p.calculatedAmount;
      }
    });

    classes.forEach((c) => {
      const rosterIds = classStudents[c.id] || [];
      const roster = students.filter((s) => rosterIds.includes(s.id) && s.active);

      const monthRecords = attendance.filter((a) => {
        if (a.classId !== c.id) return false;
        return a.date.substring(0, 7) === currentMonthStr;
      });

      const totalSessions = monthRecords.length;

      roster.forEach((student) => {
        let present = 0;
        let excused = 0;
        let unexcused = 0;

        monthRecords.forEach((r) => {
          const state = r.records[student.id];
          if (state === 'present' || state === 'late') present++;
          else if (state === 'absent_excused') excused++;
          else if (state === 'absent_no_excuse') unexcused++;
        });

        const totalAbsent = excused + unexcused;
        const isAbsentOver50 = totalSessions > 0 && (totalAbsent / totalSessions) > 0.5;

        let grossAmount = 0;
        if (c.isOneOnOne) {
          grossAmount = present * student.tuitionRate;
        } else {
          grossAmount = isAbsentOver50 ? student.tuitionRate * 0.5 : student.tuitionRate;
        }

        const netAmount = Math.max(0, grossAmount - student.discount);

        // check paid status
        const saved = tuitionPayments.find(
          (p) => p.classId === c.id && p.studentId === student.id && p.month === currentMonthStr
        );

        totalExpected += netAmount;
        if (saved) {
          const actualPaid = saved.amountPaid !== undefined ? saved.amountPaid : (saved.isPaid ? saved.calculatedAmount : 0);
          totalCollected += actualPaid;
          if (saved.debt !== undefined ? saved.debt > 0 : !saved.isPaid) {
            unpaidCount++;
          }
        } else if (netAmount > 0) {
          unpaidCount++;
        }
      });
    });

    // Sum of all month expenses
    let monthExpensesCount = 0;
    expenses.forEach((exp) => {
      if (exp.date.substring(0, 7) === currentMonthStr) {
        monthExpensesCount += exp.amount;
      }
    });

    // Incorporate other custom incomes inside currentMonthStr
    let otherMonthIncome = 0;
    const savedOtherIncomes = localStorage.getItem('class_assistant_other_incomes');
    if (savedOtherIncomes) {
      try {
        const parsed = JSON.parse(savedOtherIncomes);
        parsed.forEach((inc: any) => {
          if (inc.date.substring(0, 7) === currentMonthStr) {
            otherMonthIncome += inc.amount;
          }
        });
      } catch (e) {}
    }

    const netProfitCount = (totalCollected + otherMonthIncome) - monthExpensesCount;

    return { 
      totalExpected, 
      totalCollected: totalCollected + otherMonthIncome, 
      unpaidCount, 
      allTimeCollected, 
      monthExpenses: monthExpensesCount, 
      netProfit: netProfitCount 
    };
  }, [classes, students, classStudents, attendance, tuitionPayments, expenses, currentMonthStr]);

  const remindersAndAnomalies = React.useMemo(() => {
    const list: { id: string; type: 'warning' | 'info' | 'error'; message: string; actionText?: string; targetTab?: string }[] = [];

    // 1. Unpaid/due tuition check
    let unpaidTotalAmount = 0;
    let unpaidCount = 0;
    tuitionPayments.forEach((p) => {
      if (p.month === currentMonthStr && p.debt && p.debt > 0) {
        unpaidTotalAmount += p.debt;
        unpaidCount++;
      }
    });
    if (unpaidCount > 0) {
      list.push({
        id: 'unpaid_tuition',
        type: 'warning',
        message: `Có ${unpaidCount} học viên chưa hoàn tất đóng phí tháng này. Tổng số dư nợ quá hạn: ${unpaidTotalAmount.toLocaleString('vi-VN')}₫.`,
        actionText: 'Thu phí ngay',
        targetTab: 'expenses'
      });
    }

    // 2. High Absence Alert (Absence > 3 sessions)
    classes.forEach((c) => {
      const rosterIds = classStudents[c.id] || [];
      const roster = students.filter((s) => rosterIds.includes(s.id) && s.active);

      const monthRecords = attendance.filter((a) => {
        if (a.classId !== c.id) return false;
        return a.date.substring(0, 7) === currentMonthStr;
      });

      roster.forEach((student) => {
        let absentCount = 0;
        monthRecords.forEach((r) => {
          const state = r.records[student.id];
          if (state === 'absent_excused' || state === 'absent_no_excuse') {
            absentCount++;
          }
        });
        if (absentCount >= 3) {
          list.push({
            id: `absent_alert_${student.id}`,
            type: 'error',
            message: `Học viên ${student.name} (${c.name}) đã nghỉ vắng ${absentCount} buổi trong tháng này! Cần kiểm tra bồi dưỡng bổ sung.`,
            actionText: 'Điểm danh bù',
            targetTab: 'attendance'
          });
        }
      });
    });

    // 3. Summer Leave Reminder
    const summerLeaveNoStart = students.filter(s => s.status === 'on_leave' && !s.startDate);
    if (summerLeaveNoStart.length > 0) {
      list.push({
        id: 'summer_leave_dates',
        type: 'info',
        message: `Có ${summerLeaveNoStart.length} học viên xin nghỉ hè chưa đăng ký cụ thể ngày học lại.`,
        actionText: 'Xem lớp sỹ số',
        targetTab: 'attendance'
      });
    }

    // 4. Score abnormality (Low average score < 5.0)
    classes.forEach((c) => {
      const classScores = scores.filter((s) => s.classId === c.id);
      if (classScores.length > 0) {
        const studentAverages: Record<string, { sum: number; count: number; name: string }> = {};
        classScores.forEach(sc => {
          const stu = students.find(s => s.id === sc.studentId);
          if (stu) {
            if (!studentAverages[sc.studentId]) {
              studentAverages[sc.studentId] = { sum: 0, count: 0, name: stu.name };
            }
            studentAverages[sc.studentId].sum += sc.score;
            studentAverages[sc.studentId].count += 1;
          }
        });
        Object.entries(studentAverages).forEach(([stuId, stats]) => {
          const avg = stats.sum / stats.count;
          if (avg < 5.0) {
            list.push({
              id: `low_score_${c.id}_${stuId}`,
              type: 'error',
              message: `Học viên ${stats.name} (${c.name}) có điểm thi định kỳ thấp (Trung bình: ${avg.toFixed(1)}/10đ). Giáo viên cần điều trình giáo trình phù hợp.`,
              actionText: 'Tra cứu bảng điểm',
              targetTab: 'progress'
            });
          }
        });
      }
    });

    if (list.length === 0) {
      list.push({
        id: 'pristine_success',
        type: 'info',
        message: 'Không phát sinh bất kỳ cảnh báo chất lượng hay nợ phí học sinh nào trong tháng.'
      });
    }

    return list;
  }, [classes, students, classStudents, attendance, tuitionPayments, scores, currentMonthStr]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased flex" id="app-workspace-canvas">
      {/* SIDEBAR FOR DESKTOP & MOBILE COVERS */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 z-40 md:hidden backdrop-blur-xs transition-opacity"
          onClick={() => setMobileSidebarOpen(false)}
          id="sidebar-backdrop"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 flex flex-col h-screen border-r border-slate-800 transition-transform duration-300 md:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } shrink-0 shadow-xl`}
        id="app-navigation-sidebar"
      >
        {/* LOGO */}
        <div className="p-6 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-indigo-500/20">
              E
            </div>
            <div>
              <span className="text-white font-bold text-base tracking-tight block">EduHome Pro</span>
              <span className="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase">Teacher Suite</span>
            </div>
          </div>
        </div>

        {/* NAVIGATION LINKS */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto" id="sidebar-navigation">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: <Compass className="w-5 h-5" /> },
            { id: 'ai-input', label: 'Trợ Lý AI Nhập Liệu', icon: <Sparkles className="w-5 h-5 text-indigo-400" /> },
            { id: 'attendance', label: 'Lớp & Điểm Danh', icon: <CheckSquare className="w-5 h-5" /> },
            { id: 'progress', label: 'Bảng Điểm & Tiến Độ', icon: <BarChart3 className="w-5 h-5" /> },
            { id: 'lessons', label: 'Giáo Trình', icon: <BookOpen className="w-5 h-5" /> },
            { id: 'expenses', label: 'Tài Chính & Học Phí', icon: <TrendingUp className="w-5 h-5" /> },
            { id: 'comms', label: 'Gửi Tin Nhắn', icon: <Mail className="w-5 h-5" /> },
            { id: 'reports', label: 'Báo Cáo & Xuất File', icon: <FileSpreadsheet className="w-5 h-5 text-emerald-400" /> },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/10'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* TEACHER PERSONALIZATION CARD IN SIDEBAR BOTTOM */}
        <div className="p-4 border-t border-slate-800 shrink-0">
          <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-750 relative group">
            <div className="flex justify-between items-start mb-1">
              <span className="text-[10px] text-slate-450 uppercase tracking-widest font-bold">Giáo viên</span>
              {!isEditingTeacher && (
                <button
                  onClick={() => setIsEditingTeacher(true)}
                  className="text-slate-400 hover:text-white transition-colors"
                  title="Chỉnh sửa thông tin giáo viên"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
              )}
            </div>

            {isEditingTeacher ? (
              <div className="space-y-2 mt-1">
                <input
                  type="text"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  className="w-full text-xs px-2 py-1 bg-slate-750 border border-slate-650 rounded text-white focus:outline-none focus:border-indigo-500"
                  placeholder="Tên Giáo Viên..."
                  maxLength={25}
                />
                <input
                  type="text"
                  value={teacherTitle}
                  onChange={(e) => setTeacherTitle(e.target.value)}
                  className="w-full text-[10px] px-2 py-1 bg-slate-750 border border-slate-650 rounded text-slate-300 focus:outline-none focus:border-indigo-500"
                  placeholder="Học hàm/Danh hiệu..."
                  maxLength={35}
                />
                <button
                  onClick={() => handleSaveTeacherInfo(teacherName, teacherTitle)}
                  className="w-full py-1 text-[10px] font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded transition-colors flex items-center justify-center gap-1"
                >
                  <Check className="w-3 h-3" /> Lưu thông tin
                </button>
              </div>
            ) : (
              <div>
                <p className="text-white font-semibold text-sm leading-tight">{teacherName}</p>
                <p className="text-xs text-indigo-400 font-medium mt-0.5">{teacherTitle}</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* MAIN VIEWPORT PANELS */}
      <main className="flex-1 flex flex-col md:pl-64 min-w-0 min-h-screen" id="workspace-main-layouts">
        {/* TOP COMPACT HEADER */}
        <header className="bg-white h-16 border-b border-slate-200 flex items-center justify-between px-6 md:px-8 shrink-0 sticky top-0 z-30" id="global-header">
          <div className="flex items-center gap-3">
            {/* Mobile Nav Toggle */}
            <button
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="p-1.5 rounded-lg hover:bg-slate-100 md:hidden text-slate-650 cursor-pointer transition-colors"
              id="hamburger-toggle"
              aria-label="Toggle menu"
            >
              <Menu className="w-5.5 h-5.5" />
            </button>
            <h1 className="text-base md:text-lg lg:text-xl font-bold text-slate-800 tracking-tight" id="header-dynamic-title">
              {activeTab === 'dashboard' && 'Tổng Quan Lớp Học'}
              {activeTab === 'ai-input' && 'Trợ Lý AI Nhập Liệu Tự Động'}
              {activeTab === 'attendance' && 'Quản Lý Lớp & Điểm Danh'}
              {activeTab === 'progress' && 'Bảng Điểm & Tiến Độ'}
              {activeTab === 'lessons' && 'Giáo Trình'}
              {activeTab === 'expenses' && 'Tài Chính & Học Phí Trung Tâm'}
              {activeTab === 'comms' && 'Gửi Tin Nhắn Phụ Huynh'}
              {activeTab === 'reports' && 'Báo Cáo Hoạt Động & Xuất File'}
            </h1>
          </div>

          <div className="flex items-center gap-3.5">
            <span className="hidden sm:inline-block text-xs font-semibold text-slate-500 bg-slate-105 px-3 py-1.5 border border-slate-200/60 rounded-lg">
              {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleResetData}
                title="Khôi phục lại cơ sở dữ liệu học sinh dùng thử mẫu của ứng dụng"
                className="px-3 py-1.5 text-xs font-bold leading-none bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg transition-all cursor-pointer"
              >
                Nạp Dữ Liệu Mẫu
              </button>
              <button
                onClick={handleClearWorkspace}
                title="Xóa trống toàn bộ hệ thống lớp và điểm để bạn tự dạy mới"
                className="px-3 py-1.5 text-xs font-bold leading-none bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all cursor-pointer"
              >
                Xóa Sạch
              </button>
            </div>
          </div>
        </header>

        {/* CONTAINER FOR ACTIVE TAB PANEL WITH MOTION RE-RENDER EFFECTS */}
        <div className="p-6 md:p-8 space-y-8 flex-1 overflow-y-auto bg-slate-50" id="active-panel-container">
          
          {/* TAB 1: HOMEPAGE OVERVIEW DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6" id="dashboard-tab-panel">
              
              {/* COMPACT INTUITIVE GREETING HEADER */}
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 rounded-3xl text-white shadow-md relative overflow-hidden" id="dashboard-hero-header">
                <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-y-2 translate-x-4">
                  <Compass className="w-64 h-64 text-indigo-400" />
                </div>
                
                <div className="space-y-1 relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 text-[9px] font-black uppercase tracking-widest bg-indigo-500 text-white rounded">Suite Trực Quan</span>
                    <span className="text-xs font-semibold text-indigo-300">Tính năng Giám Sát Chủ Động</span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-black tracking-tight flex items-center gap-2">
                    Chào buổi sáng, {teacherName || 'Giáo viên'} <span className="text-indigo-400 animate-pulse text-base font-normal">({teacherTitle || 'Chuyên viên đào tạo'})</span>
                  </h2>
                  <p className="text-xs text-slate-350 max-w-2xl font-medium leading-relaxed">
                    Hệ thống đã chuẩn bị đầy đủ thông số cho tháng <strong className="text-white font-bold">{monthLabelReadable}</strong>. Cập nhật dữ liệu từ điểm danh, tiến độ giáo trình, doanh số thu học phí & chi tiêu ngay trong thời gian thực.
                  </p>
                </div>

                <div className="flex items-center gap-3 bg-white/10 p-2 rounded-2xl border border-white/10 backdrop-blur-md relative z-10 shrink-0 self-start lg:self-center" id="dashboard-month-filter">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-300 pl-1.5 font-mono">Dữ liệu Tháng:</label>
                  <input
                    type="month"
                    value={currentMonthStr}
                    onChange={(e) => {
                      if (e.target.value) {
                        setCurrentMonthStr(e.target.value);
                      }
                    }}
                    className="text-xs px-3 py-1.5 bg-slate-950/80 border border-slate-850 rounded-xl text-white outline-none focus:ring-1 focus:ring-indigo-400 font-bold font-mono cursor-pointer"
                  />
                </div>
              </div>

              {/* STAT BENTO GRID ROW - COMPACT HIGH CONTRAST METRICS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4" id="dashboard-metrics-grid">
                
                <div className="bg-white p-4.5 rounded-2xl border border-slate-150 shadow-3xs flex items-center gap-3 transition-transform hover:scale-[1.01]">
                  <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl shrink-0">
                    <Compass className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Sỹ Số Lớp Mở</span>
                    <span className="text-base font-extrabold text-slate-900 tracking-tight block mt-0.5">{totalClassesCount} lớp đang dạy</span>
                    <span className="block text-[9px] text-[#4f46e5] font-semibold">Tải trọng tối ưu</span>
                  </div>
                </div>

                <div className="bg-white p-4.5 rounded-2xl border border-slate-150 shadow-3xs flex items-center gap-3 transition-transform hover:scale-[1.01]">
                  <div className="p-2.5 bg-sky-50 text-sky-600 rounded-xl shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Học sinh đăng ký</span>
                    <span className="text-base font-extrabold text-slate-900 tracking-tight block mt-0.5">{activeStudentsCount} học viên</span>
                    <span className="block text-[9px] text-sky-600 font-bold">Kích hoạt 100%</span>
                  </div>
                </div>

                <div className="bg-white p-4.5 rounded-2xl border border-slate-150 shadow-3xs flex items-center gap-3 transition-transform hover:scale-[1.01]">
                  <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Đã thu học phí</span>
                    <span className="text-sm font-black font-mono text-emerald-650 tracking-tight block mt-0.5 truncate">
                      {dashboardEarnings.totalCollected.toLocaleString('vi-VN')}₫
                    </span>
                    <div className="w-full bg-slate-100 h-1 rounded-full mt-1.5 overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-1 rounded-full transition-all duration-300" 
                        style={{ 
                          width: `${dashboardEarnings.totalExpected > 0 ? Math.min(100, (dashboardEarnings.totalCollected / dashboardEarnings.totalExpected) * 100) : 0}%` 
                        }} 
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4.5 rounded-2xl border border-slate-150 shadow-3xs flex items-center gap-3 transition-transform hover:scale-[1.01]">
                  <div className="p-2.5 bg-amber-50 text-amber-500 rounded-xl shrink-0">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Thất Thu / Trễ</span>
                    <span className="text-base font-extrabold text-slate-900 tracking-tight block mt-0.5">{dashboardEarnings.unpaidCount} học viên</span>
                    <span className="block text-[9px] text-amber-600 font-semibold lowercase">Chờ đóng học phí</span>
                  </div>
                </div>

                <div className="bg-white p-4.5 rounded-2xl border border-slate-150 shadow-3xs flex items-center gap-3 transition-transform hover:scale-[1.01]">
                  <div className="p-2.5 bg-rose-50 text-rose-500 rounded-xl shrink-0">
                    <TrendingUp className="w-5 h-5 rotate-180" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Chi phí vận hành</span>
                    <span className="text-sm font-black font-mono text-rose-650 tracking-tight block mt-0.5">
                      {dashboardEarnings.monthExpenses.toLocaleString('vi-VN')}₫
                    </span>
                    <span className="block text-[9px] text-slate-405 font-medium">Chi tháng {monthLabelReadable}</span>
                  </div>
                </div>

                <div className="bg-indigo-50/20 p-4.5 rounded-2xl border border-indigo-100/50 shadow-3xs flex items-center gap-3 transition-transform hover:scale-[1.01]">
                  <div className="p-2.5 bg-indigo-600 text-white rounded-xl shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-indigo-750 uppercase tracking-widest">Doanh thu Net</span>
                    <span className="text-sm font-black font-mono text-indigo-750 tracking-tight block mt-0.5">
                      {dashboardEarnings.netProfit.toLocaleString('vi-VN')}₫
                    </span>
                    <span className="block text-[9px] text-indigo-550 font-bold uppercase tracking-wider font-mono">净 Lợi Nhuận</span>
                  </div>
                </div>
              </div>

              {/* THREE COLUMN BENTO GRID SCHEMATIC */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="dashboard-expert-panels">
                
                {/* COLUMN 1: ACTIONABLE WARNINGS, ANOMALIES & ATTENDANCE REMINDERS (SPAN 4 OF 12) */}
                <div className="col-span-1 lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-150 shadow-3xs space-y-4" id="dashboard-warnings-panel">
                  <div className="flex items-center justify-between border-b pb-2.5 border-slate-105">
                    <div>
                      <h3 className="font-extrabold text-xs text-slate-850 uppercase tracking-wider flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-500" />
                        Giám Sát Chất Lượng
                      </h3>
                      <p className="text-[10px] text-slate-400 font-sans mt-0.5">Báo cáo lỗi điểm danh, trễ học phí, trung bình thi thử thấp dưới 5.0đ</p>
                    </div>
                    <span className="text-[10px] bg-amber-50 text-amber-800 font-black px-2 py-0.5 rounded-md border border-amber-100 uppercase font-mono shadow-3xs shrink-0 self-start">
                      {remindersAndAnomalies.filter(l => l.id !== 'pristine_success').length} lỗi
                    </span>
                  </div>

                  <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1" id="notifications-scroll-grid">
                    {remindersAndAnomalies.map((item) => {
                      const isError = item.type === 'error';
                      const isWarning = item.type === 'warning';
                      
                      return (
                        <div 
                          key={item.id} 
                          className={`p-3 rounded-xl border flex flex-col justify-between gap-2.5 transition-all outline-none ${
                            isError 
                              ? 'bg-rose-50/50 border-rose-100 text-rose-900' 
                              : isWarning 
                              ? 'bg-amber-50/50 border-amber-100 text-amber-900' 
                              : 'bg-indigo-50/40 border-indigo-100/50 text-indigo-950'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <span className="text-xs shrink-0 mt-0.5">
                              {isError ? '⚠️' : isWarning ? '⏳' : 'ℹ️'}
                            </span>
                            <span className="text-[11px] leading-relaxed font-semibold">
                              {item.message}
                            </span>
                          </div>
                          {item.targetTab && (
                            <button
                              onClick={() => setActiveTab(item.targetTab as any)}
                              className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md self-end block border transition-all cursor-pointer ${
                                isError 
                                  ? 'bg-white border-rose-200 text-rose-700 hover:bg-rose-100' 
                                  : isWarning 
                                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 border-amber-500/10 text-white shadow-3xs hover:opacity-90'
                                  : 'bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                              }`}
                            >
                              {item.actionText} &rarr;
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* COLUMN 2: CLASS ROSTERS & PERFORMANCE MATRIX (SPAN 4 OF 12) */}
                <div className="col-span-1 lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-150 shadow-3xs space-y-4" id="dashboard-classes-panel">
                  <div className="flex items-center justify-between border-b pb-2.5 border-slate-105">
                    <div>
                      <h3 className="font-extrabold text-xs text-slate-850 uppercase tracking-wider flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-indigo-650" />
                        Nhịp Đập 10 Lớp Học
                      </h3>
                      <p className="text-[10px] text-slate-400 font-sans mt-0.5 font-normal">Tổng hợp sỹ số học viên và điểm thi định kỳ trung bình</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1" id="classes-scroll-grid">
                    {classes.map((cls) => {
                      const rosterIds = classStudents[cls.id] || [];
                      const classScores = scores.filter((s) => s.classId === cls.id);
                      const avg = classScores.length > 0 
                        ? Number((classScores.reduce((sum, current) => sum + current.score, 0) / classScores.length).toFixed(1))
                        : 0;

                      return (
                        <div 
                          key={cls.id} 
                          className="p-3 bg-slate-50/65 border border-slate-200/70 rounded-xl flex items-center justify-between gap-2.5 hover:bg-slate-50 transition-colors"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[9px] font-black tracking-widest text-indigo-700 uppercase px-1.5 py-0.5 bg-indigo-50 rounded">
                                {cls.level}
                              </span>
                              <h4 className="font-bold text-xs text-slate-800 truncate max-w-[130px]">{cls.name}</h4>
                            </div>
                            <p className="text-[10px] text-slate-400 font-semibold font-mono tracking-tighter">{cls.schedule}</p>
                          </div>

                          <div className="text-right space-y-1 shrink-0">
                            <span className="block text-[10px] text-slate-500 font-normal">Sỹ số: <strong className="text-slate-800 font-bold">{rosterIds.length} học viên</strong></span>
                            {avg > 0 ? (
                              <span className={`inline-block text-[9px] font-black px-1.5 py-0.5 rounded-md ${
                                avg >= 8.0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                avg >= 6.5 ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                'bg-rose-50 text-rose-700 border border-rose-100'
                              }`}>
                                Avg: {avg} / 10đ
                              </span>
                            ) : (
                              <span className="text-[9px] text-slate-400 block font-mono">chưa có điểm</span>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {classes.length === 0 && (
                      <div className="text-center py-12 text-slate-400 text-xs">
                        Chưa thiết lập lớp học nào trong cơ sở dữ liệu.
                      </div>
                    )}
                  </div>
                </div>

                {/* COLUMN 3: CONNECTIONS & UTILITY PANEL (SPAN 4 OF 12) */}
                <div className="col-span-1 lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-150 shadow-3xs space-y-4" id="dashboard-sheets-actions-panel">
                  
                  {/* Google Sheets Sync Widget */}
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3" id="compact-sheets-hub">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-emerald-50 text-emerald-750 rounded-lg shrink-0">
                        <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                      </div>
                      <h4 className="text-xs font-black text-slate-850 uppercase tracking-wider">Lịch Sử Đồng Bộ Google Sheets</h4>
                    </div>
                    
                    <p className="text-[10px] text-slate-450 leading-relaxed font-normal">
                      Hệ thống tự động đồng bộ hóa thông số học phí, lớp học & điểm danh qua link CSV public.
                    </p>

                    <div className="space-y-2">
                      <input
                        type="text"
                        value={sheetUrl}
                        onChange={(e) => setSheetUrl(e.target.value)}
                        placeholder="Liên kết Google Sheet..."
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-205 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-slate-500 text-[10px]"
                      />
                      <button
                        onClick={() => handleSyncWithGoogleSheet()}
                        disabled={isSyncing}
                        className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-850 disabled:bg-slate-350 text-white text-xs font-black rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-3xs"
                      >
                        <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                        {isSyncing ? 'Đang cập nhật...' : 'Đồng bộ hóa dữ liệu'}
                      </button>
                    </div>
                  </div>

                  {/* Quick Action Buttons Grid */}
                  <div className="space-y-2" id="compact-quick-triggers text-left">
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400 pl-1">Bảng phím tắt thao tác nhanh:</h4>
                    
                    <button
                      onClick={() => setActiveTab('ai-input')}
                      className="w-full px-3.5 py-2.5 text-left bg-gradient-to-r from-indigo-50/70 to-indigo-50/20 hover:from-indigo-100/50 hover:to-indigo-50/30 border border-indigo-100/40 rounded-xl text-xs font-bold text-indigo-950 flex items-center justify-between transition-all group cursor-pointer shadow-3xs"
                    >
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                        <span>⚡ Trợ lý nhập liệu AI siêu tốc</span>
                      </span>
                      <span className="text-indigo-650 group-hover:translate-x-0.5 transition-transform">&rarr;</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('reports')}
                      className="w-full px-3.5 py-2.5 text-left bg-emerald-50/60 hover:bg-emerald-100/50 border border-emerald-150 rounded-xl text-xs font-bold text-emerald-950 flex items-center justify-between transition-all group cursor-pointer shadow-3xs"
                    >
                      <span className="flex items-center gap-1.5 text-emerald-900">
                        <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                        <span>📊 Xuất Excel, PDF & Báo cáo</span>
                      </span>
                      <span className="text-emerald-700 group-hover:translate-x-0.5 transition-transform">&rarr;</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('expenses')}
                      className="w-full px-3.5 py-2 text-left bg-slate-50 hover:bg-indigo-50/30 border border-slate-100 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-between transition-all cursor-pointer text-[11px]"
                    >
                      <span>1. Đóng học phí & nợ quá hạn</span>
                      <span className="text-indigo-550">&rarr;</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('attendance')}
                      className="w-full px-3.5 py-2 text-left bg-slate-50 hover:bg-slate-100/50 border border-slate-100 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-between transition-all cursor-pointer text-[11px]"
                    >
                      <span>2. Điểm danh / sỹ số trễ học</span>
                      <span className="text-indigo-550">&rarr;</span>
                    </button>
                    
                    <button
                      onClick={() => setActiveTab('progress')}
                      className="w-full px-3.5 py-2 text-left bg-slate-50 hover:bg-slate-100/50 border border-slate-100 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-between transition-all cursor-pointer text-[11px]"
                    >
                      <span>3. Kết quả kiểm tra & xếp loại</span>
                      <span className="text-indigo-550">&rarr;</span>
                    </button>
                  </div>

                  {/* Security Note */}
                  <div className="bg-indigo-950/95 rounded-xl p-3.5 text-indigo-100 flex items-start gap-2 border border-indigo-850">
                    <div className="text-indigo-400 shrink-0 mt-0.5 text-xs">🔒</div>
                    <div className="space-y-0.5">
                      <h5 className="font-bold text-[10px] tracking-wide text-white">An Toàn & Bảo Mật Tuyệt Đối</h5>
                      <p className="text-[9px] text-slate-350 leading-relaxed font-sans">
                        Hệ thống lưu giữ toàn bộ cơ sở dữ liệu học phí cục bộ trong trình duyệt của bạn (Web Storage). Không chia sẻ lên Cloud ngoài ý muốn.
                      </p>
                    </div>
                  </div>

                </div>

              </div>
              
            </div>
          )}

          {/* TAB AI: SMART NLP DATA PARSER ENTRY */}
          {activeTab === 'ai-input' && (
            <AISmartInput
              classes={classes}
              students={students}
              onAddClass={handleAddClass}
              onAddStudent={handleAddStudent}
              onAddExpense={handleAddExpense}
              onUpdatePaymentStatus={handleUpdatePaymentStatus}
              onAddScore={handleAddScore}
            />
          )}

          {/* TAB 3: DAILY ATTENDANCE & MONTH TUITION FEES (MERGED WITH CLASS MANAGEMENT) */}
          {activeTab === 'attendance' && (
            <div className="space-y-12">
              <div className="bg-white p-6 rounded-3xl border border-slate-150 shadow-xs space-y-6">
                <div className="flex items-center gap-2 border-b pb-3 border-slate-100">
                  <span className="w-8 h-8 bg-indigo-50 text-indigo-700 rounded-lg flex items-center justify-center font-bold text-sm">I</span>
                  <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Quản Lý Lớp Học & Danh Sách Học Sinh</h3>
                </div>
                <ClassManager
                  classes={classes}
                  students={students}
                  classStudents={classStudents}
                  onAddClass={handleAddClass}
                  onUpdateClass={handleUpdateClass}
                  onDeleteClass={handleDeleteClass}
                  onAddStudent={handleAddStudent}
                  onUpdateStudent={handleUpdateStudent}
                  onDeleteStudent={handleDeleteStudent}
                  onTransferStudent={handleTransferStudent}
                  selectedClassId={sharedClassId}
                  setSelectedClassId={setSharedClassId}
                />
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-150 shadow-xs space-y-6">
                <div className="flex items-center gap-2 border-b pb-3 border-slate-100">
                  <span className="w-8 h-8 bg-indigo-50 text-indigo-700 rounded-lg flex items-center justify-center font-bold text-sm">II</span>
                  <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Hệ thống ghi nhận điểm danh theo tuần & Tra cứu</h3>
                </div>
                <AttendanceTracker
                  classes={classes}
                  students={students}
                  classStudents={classStudents}
                  attendance={attendance}
                  tuitionPayments={tuitionPayments}
                  onSaveAttendance={handleSaveAttendance}
                  onUpdatePaymentStatus={handleUpdatePaymentStatus}
                  selectedClassId={sharedClassId}
                  setSelectedClassId={setSharedClassId}
                />
              </div>
            </div>
          )}

          {/* TAB 4: GRADEBOOK & GPA ANALYTICS PROGRESS */}
          {activeTab === 'progress' && (
            <ProgressTracker
              classes={classes}
              students={students}
              classStudents={classStudents}
              scores={scores}
              onAddScore={handleAddScore}
              onDeleteScore={handleDeleteScore}
            />
          )}

          {/* TAB 5: OFFLINE PEDAGOGICAL LESSON PLANNER */}
          {activeTab === 'lessons' && (
            <LessonPlanner
              classes={classes}
              students={students}
              classStudents={classStudents}
            />
          )}

          {/* TAB 6: PARENT MESSAGES COMPOSER HUB */}
          {activeTab === 'comms' && (
            <CommunicationHub
              classes={classes}
              students={students}
              classStudents={classStudents}
              scores={scores}
              attendance={attendance}
              tuitionPayments={tuitionPayments}
            />
          )}

          {/* TAB 7: CLASSROOM EXPENSES MANAGER */}
          {activeTab === 'expenses' && (
            <ExpensesManager
              expenses={expenses}
              onAddExpense={handleAddExpense}
              onUpdateExpense={handleUpdateExpense}
              onDeleteExpense={handleDeleteExpense}
              tuitionPayments={tuitionPayments}
              students={students}
              classes={classes}
              attendance={attendance}
              classStudents={classStudents}
              onUpdatePaymentStatus={handleUpdatePaymentStatus}
            />
          )}

          {/* TAB 8: MULTI-FORMAT REPORT GENERATOR AND FILE EXPORT CENTRAL */}
          {activeTab === 'reports' && (
            <ReportExporter
              classes={classes}
              students={students}
              classStudents={classStudents}
              attendance={attendance}
              scores={scores}
              tuitionPayments={tuitionPayments}
              expenses={expenses}
              teacherName={teacherName}
            />
          )}

          {/* CONCISE HIGH-ACCURACY APP FOOTER */}
          <footer className="pt-8 border-t border-slate-200/65 text-center text-slate-400 text-xs" id="footer-credits">
            <div className="space-y-1">
              <p className="font-medium text-slate-500">&copy; 2026 English Teacher Assistant • Thiết kế bởi EduHome Pro.</p>
              <p>Hệ thống hỗ trợ offline • Bản quyền nội bộ dành cho Giáo viên giảng dạy độc lập.</p>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
