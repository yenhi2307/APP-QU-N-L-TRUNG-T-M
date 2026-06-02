/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Expense, 
  ExpenseCategory, 
  TuitionPayment, 
  Student, 
  Class, 
  IncomeCategory, 
  OtherIncome,
  AttendanceRecord,
  AttendanceStatus
} from '../types';
import { 
  DollarSign, 
  Plus, 
  Trash2, 
  Calendar, 
  FileText, 
  ShoppingCart, 
  Award, 
  BookOpen, 
  Printer, 
  AlertCircle, 
  Sparkles, 
  Filter, 
  Check, 
  X, 
  Edit, 
  ArrowUpRight, 
  ArrowDownRight, 
  TrendingUp, 
  TrendingDown,
  GraduationCap,
  Receipt,
  Copy,
  CheckCircle2,
  Lock,
  Search,
  MessageSquare,
  Sparkle
} from 'lucide-react';

interface ExpensesManagerProps {
  expenses: Expense[];
  onAddExpense: (newExp: Omit<Expense, 'id'>) => void;
  onUpdateExpense: (exp: Expense) => void;
  onDeleteExpense: (id: string) => void;
  tuitionPayments?: TuitionPayment[];
  students?: Student[];
  classes?: Class[];
  attendance?: AttendanceRecord[];
  classStudents?: { [classId: string]: string[] };
  onUpdatePaymentStatus?: (classId: string, studentId: string, month: string, isPaid: boolean, notes: string, amountPaid?: number) => void;
}

const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, { label: string; bg: string; text: string; icon: React.ReactNode }> = {
  party: { label: 'Liên hoan & Sinh nhật', bg: 'bg-pink-50 border-pink-100', text: 'text-pink-700', icon: <ShoppingCart className="w-3.5 h-3.5" /> },
  books: { label: 'Sách vở & Giáo trình', bg: 'bg-indigo-50 border-indigo-100', text: 'text-indigo-700', icon: <BookOpen className="w-3.5 h-3.5" /> },
  stationery: { label: 'Bút mực & VPP', bg: 'bg-amber-50 border-amber-100', text: 'text-amber-700', icon: <FileText className="w-3.5 h-3.5" /> },
  printing: { label: 'In ấn & Giấy tờ', bg: 'bg-teal-50 border-teal-100', text: 'text-teal-700', icon: <Printer className="w-3.5 h-3.5" /> },
  rewards: { label: 'Khen thưởng & Quà', bg: 'bg-rose-50 border-rose-100', text: 'text-rose-700', icon: <Award className="w-3.5 h-3.5" /> },
  other: { label: 'Chi phí khác', bg: 'bg-slate-100 border-slate-200', text: 'text-slate-700', icon: <DollarSign className="w-3.5 h-3.5" /> },
};

const INCOME_CATEGORY_LABELS: Record<IncomeCategory, { label: string; bg: string; text: string; icon: React.ReactNode }> = {
  tuition_other: { label: 'Học phí lớp học', bg: 'bg-emerald-50 border-emerald-100', text: 'text-emerald-700', icon: <ArrowUpRight className="w-3.5 h-3.5" /> },
  materials_sold: { label: 'Bán sách & Tài liệu', bg: 'bg-cyan-50 border-cyan-100', text: 'text-cyan-700', icon: <BookOpen className="w-3.5 h-3.5" /> },
  admin_bonus: { label: 'Thưởng & Hỗ trợ', bg: 'bg-blue-50 border-blue-105', text: 'text-blue-700', icon: <Award className="w-3.5 h-3.5" /> },
  other_income: { label: 'Thu nhập ngoài khác', bg: 'bg-purple-50 border-purple-100', text: 'text-purple-700', icon: <DollarSign className="w-3.5 h-3.5" /> },
};

export default function ExpensesManager({ 
  expenses, 
  onAddExpense, 
  onUpdateExpense, 
  onDeleteExpense,
  tuitionPayments = [],
  students = [],
  classes = [],
  attendance = [],
  classStudents = {},
  onUpdatePaymentStatus
}: ExpensesManagerProps) {
  
  // Outer visual views: 'tuition' | 'ledger'
  const [activeFinanceView, setActiveFinanceView] = useState<'tuition' | 'ledger'>('tuition');

  // VIEW 1: TUITION DESK STATES
  const [selectedTuitionClassId, setSelectedTuitionClassId] = useState<string>('all');
  const [selectedTuitionMonth, setSelectedTuitionMonth] = useState<string>('2026-05');
  const [tuitionSearch, setTuitionSearch] = useState<string>('');
  
  // Temporary input buffers to hold typing state for tuition paid values and notes
  const [tempPaidAmounts, setTempPaidAmounts] = useState<Record<string, string>>({});
  const [tempNotes, setTempNotes] = useState<Record<string, string>>({});
  const [copiedStudentId, setCopiedStudentId] = useState<string | null>(null);
  const [saveSuccessMap, setSaveSuccessMap] = useState<Record<string, boolean>>({});

  // VIEW 2: LEDGER DESK STATES
  const [ledgerType, setLedgerType] = useState<'expense' | 'income'>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<string>('');
  const [categoryExp, setCategoryExp] = useState<ExpenseCategory>('books');
  const [categoryInc, setCategoryInc] = useState<IncomeCategory>('other_income');
  const [date, setDate] = useState<string>('2026-05-29');
  const [notes, setNotes] = useState('');
  
  // Custom Local Other Incomes
  const [otherIncomes, setOtherIncomes] = useState<OtherIncome[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'expense' | 'income' | 'tuition'>('all');
  const [ledgerSearchQuery, setLedgerSearchQuery] = useState('');

  // Editing ledger states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState<string>('');
  const [editCategoryExp, setEditCategoryExp] = useState<ExpenseCategory>('books');
  const [editCategoryInc, setEditCategoryInc] = useState<IncomeCategory>('other_income');
  const [editDate, setEditDate] = useState<string>('');
  const [editNotes, setEditNotes] = useState('');
  const [editType, setEditType] = useState<'expense' | 'income'>('expense');

  // Load otherIncomes from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('class_assistant_other_incomes');
    if (saved) {
      try {
        setOtherIncomes(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading other incomes", e);
      }
    } else {
      const defaultIncomes: OtherIncome[] = [
        { id: 'inc_1', title: 'Thu tiền bán bộ giáo trình Global Success lớp 4', amount: 180000, date: '2026-05-18', category: 'materials_sold', notes: 'Giao học sinh lớp 4A cơ bản' },
        { id: 'inc_2', title: 'Quỹ khuyến học tài trợ tài liệu bổ sung', amount: 500000, date: '2026-05-25', category: 'other_income', notes: 'Hội phụ huynh hỗ trợ thêm giáo cụ nâng cấp' }
      ];
      setOtherIncomes(defaultIncomes);
      localStorage.setItem('class_assistant_other_incomes', JSON.stringify(defaultIncomes));
    }
  }, []);

  // Save otherIncomes
  const saveOtherIncomes = (data: OtherIncome[]) => {
    setOtherIncomes(data);
    localStorage.setItem('class_assistant_other_incomes', JSON.stringify(data));
  };

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setCategoryExp('books');
    setCategoryInc('other_income');
    setDate('2026-05-29');
    setNotes('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;

    if (ledgerType === 'expense') {
      onAddExpense({
        title: title.trim(),
        amount: Number(amount),
        date,
        category: categoryExp,
        notes: notes.trim()
      });
    } else {
      const id = `inc_${Date.now()}`;
      const newIncome: OtherIncome = {
        id,
        title: title.trim(),
        amount: Number(amount),
        date,
        category: categoryInc,
        notes: notes.trim()
      };
      const updated = [...otherIncomes, newIncome];
      saveOtherIncomes(updated);
    }
    resetForm();
  };

  const handleDeleteOtherIncome = (id: string) => {
    const updated = otherIncomes.filter(inc => inc.id !== id);
    saveOtherIncomes(updated);
  };

  const startEdit = (item: any, type: 'expense' | 'income') => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditAmount(item.amount.toString());
    setEditDate(item.date);
    setEditNotes(item.notes || '');
    setEditType(type);
    if (type === 'expense') {
      setEditCategoryExp(item.category);
    } else {
      setEditCategoryInc(item.category);
    }
  };

  const handleSaveEdit = () => {
    if (!editTitle.trim() || !editAmount || !editingId) return;

    if (editType === 'expense') {
      onUpdateExpense({
        id: editingId,
        title: editTitle.trim(),
        amount: Number(editAmount),
        date: editDate,
        category: editCategoryExp,
        notes: editNotes.trim(),
      });
    } else {
      const updated = otherIncomes.map((inc) => {
        if (inc.id === editingId) {
          return {
            ...inc,
            title: editTitle.trim(),
            amount: Number(editAmount),
            date: editDate,
            category: editCategoryInc,
            notes: editNotes.trim()
          };
        }
        return inc;
      });
      saveOtherIncomes(updated);
    }
    setEditingId(null);
  };

  // --- COMPUTE CLASS TUITION ROSTER FOR SELECTED CLASS & MONTH ---
  const tuitionStats = useMemo(() => {
    const classesToProcess = selectedTuitionClassId === 'all' 
      ? classes 
      : classes.filter(c => c.id === selectedTuitionClassId);

    const allStats: any[] = [];

    classesToProcess.forEach((currentClass) => {
      const isOneOnOne = currentClass?.isOneOnOne || false;
      const classStudentIdsRaw = classStudents[currentClass.id] || [];
      const classActiveStudents = students.filter(
        (s) => classStudentIdsRaw.includes(s.id) && s.active
      );

      // Attendance records in selected month
      const monthRecords = attendance.filter((a) => {
        if (a.classId !== currentClass.id) return false;
        return a.date.substring(0, 7) === selectedTuitionMonth;
      });

      const totalSessions = monthRecords.length;

      classActiveStudents.forEach((student) => {
        let presentCount = 0;
        let lateCount = 0;
        let excusedCount = 0;
        let unexcusedCount = 0;
        let unselectedCount = 0;

        monthRecords.forEach((rec) => {
          const status = rec.records[student.id];
          if (status === 'present') presentCount++;
          else if (status === 'late') {
            lateCount++;
            presentCount++;
          } else if (status === 'absent_excused') excusedCount++;
          else if (status === 'absent_no_excuse') unexcusedCount++;
          else unselectedCount++;
        });

        const totalAbsent = excusedCount + unexcusedCount;
        const isAbsentOver50 = totalSessions > 0 && (totalAbsent / totalSessions) > 0.5;

        let grossTuition = 0;
        let calcMethod: string = '';

        const isSessionBased = student.tuitionType === 'session' || isOneOnOne;

        if (isSessionBased) {
          grossTuition = presentCount * student.tuitionRate;
          calcMethod = `Theo buổi (${presentCount} b x ${student.tuitionRate.toLocaleString('vi-VN')}₫)`;
        } else {
          if (isAbsentOver50) {
            grossTuition = student.tuitionRate * 0.5;
            calcMethod = 'Giảm 50% tháng (Vắng >50%)';
          } else {
            grossTuition = student.tuitionRate;
            calcMethod = 'Cố định tháng';
          }
        }

        const finalTuition = Math.max(0, grossTuition - student.discount);

        // Saved Payment Status
        const savedPay = tuitionPayments.find(
          (p) =>
            p.classId === currentClass.id &&
            p.studentId === student.id &&
            p.month === selectedTuitionMonth
        );

        const calculatedAmount = savedPay ? savedPay.calculatedAmount : finalTuition;
        const amountPaidVal = savedPay?.amountPaid !== undefined 
          ? savedPay.amountPaid 
          : (savedPay?.isPaid ? calculatedAmount : 0);
        const debt = Math.max(0, calculatedAmount - amountPaidVal);

        allStats.push({
          student,
          classId: currentClass.id,
          className: currentClass.name,
          totalSessions,
          presentCount,
          lateCount,
          excusedCount,
          unexcusedCount,
          unselectedCount,
          isAbsentOver50,
          calcMethod,
          isOneOnOne,
          calculatedAmount,
          amountPaid: amountPaidVal,
          debt,
          isPaid: savedPay ? savedPay.isPaid : false,
          paymentNotes: savedPay ? savedPay.notes : '',
        });
      });
    });

    return allStats.filter(stat => 
      stat.student.name.toLowerCase().includes(tuitionSearch.toLowerCase())
    );
  }, [selectedTuitionClassId, selectedTuitionMonth, attendance, students, classStudents, tuitionPayments, classes, tuitionSearch]);

  // COMBINED TUITION SUMMARIES
  const tuitionSummaryMetrics = useMemo(() => {
    let totalCalculated = 0;
    let totalPaid = 0;
    let totalDebt = 0;
    let unpaidCount = 0;

    tuitionStats.forEach(stat => {
      totalCalculated += stat.calculatedAmount;
      totalPaid += stat.amountPaid;
      totalDebt += stat.debt;
      if (stat.debt > 0) unpaidCount++;
    });

    return {
      totalCalculated,
      totalPaid,
      totalDebt,
      unpaidCount
    };
  }, [tuitionStats]);

  // REAL-TIME ACTION: PERSIST TUITION PORTAL RECORD
  const handleSaveTuitionCellChange = (classId: string, studentId: string, expectedAmount: number, paymentNotes: string) => {
    if (!onUpdatePaymentStatus) return;
    
    const key = `${classId}_${studentId}`;
    const typedPaidStr = tempPaidAmounts[studentId];
    const typedNotes = tempNotes[studentId] !== undefined ? tempNotes[studentId] : paymentNotes;

    // Evaluate typed amount, fall back to current record paid value (or computed base if unrecorded)
    const currentRecorded = tuitionPayments.find(
      (p) => p.classId === classId && p.studentId === studentId && p.month === selectedTuitionMonth
    );
    const existingPaid = currentRecorded?.amountPaid !== undefined 
      ? currentRecorded.amountPaid 
      : (currentRecorded?.isPaid ? expectedAmount : 0);

    const targetPaid = typedPaidStr !== undefined ? Number(typedPaidStr) : existingPaid;
    const isPaidFlag = targetPaid >= expectedAmount;

    onUpdatePaymentStatus(
      classId,
      studentId,
      selectedTuitionMonth,
      isPaidFlag,
      typedNotes,
      targetPaid
    );

    // Flashing visual success
    setSaveSuccessMap(prev => ({ ...prev, [studentId]: true }));
    setTimeout(() => {
      setSaveSuccessMap(prev => ({ ...prev, [studentId]: false }));
    }, 2000);
  };

  // TUITION INCOME EXTRACTIONS (real-time from paid records)
  const tuitionIncomesFromDatabase = useMemo(() => {
    return tuitionPayments
      .filter((p) => (p.amountPaid !== undefined ? p.amountPaid > 0 : p.isPaid) && p.month === selectedTuitionMonth)
      .map((pay) => {
        const student = students.find((s) => s.id === pay.studentId);
        const cls = classes.find((c) => c.id === pay.classId);
        const studentName = student ? student.name : 'Học sinh';
        const className = cls ? cls.name : 'Lớp học';
        const actualCollected = pay.amountPaid !== undefined ? pay.amountPaid : pay.calculatedAmount;
        
        return {
          id: pay.id,
          title: `Học phí thực thu - ${studentName} (${className})`,
          amount: actualCollected,
          date: pay.paidDate || '2026-05-29',
          category: 'tuition_other' as IncomeCategory,
          notes: pay.notes || `Thanh toán học phí tháng ${pay.month.split('-').reverse().join('/')}`,
          type: 'tuition' as const
        };
      });
  }, [tuitionPayments, students, classes, selectedTuitionMonth]);

  // COMBINED TRANS LEDGER (Expenses + Custom Incomes + TUITION)
  const combinedLedger = useMemo(() => {
    const listExp = expenses.map(e => ({ ...e, type: 'expense' as const }));
    const listOtherInc = otherIncomes.map(i => ({ ...i, type: 'income' as const }));
    
    return [...listExp, ...listOtherInc, ...tuitionIncomesFromDatabase]
      .filter((item) => {
        const matchesType = 
          filterType === 'all' || 
          (filterType === 'expense' && item.type === 'expense') || 
          (filterType === 'income' && item.type === 'income') ||
          (filterType === 'tuition' && item.type === 'tuition');
        
        const matchesSearch = 
          item.title.toLowerCase().includes(ledgerSearchQuery.toLowerCase()) || 
          (item.notes && item.notes.toLowerCase().includes(ledgerSearchQuery.toLowerCase()));
          
        return matchesType && matchesSearch;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses, otherIncomes, tuitionIncomesFromDatabase, filterType, ledgerSearchQuery]);

  // COMBINED FINANCIAL STATS
  const stats = useMemo(() => {
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
    const customIncome = otherIncomes.reduce((sum, i) => sum + i.amount, 0);
    const tuitionIncomeTotal = tuitionIncomesFromDatabase.reduce((sum, t) => sum + t.amount, 0);
    
    const totalIncome = customIncome + tuitionIncomeTotal;
    const surplus = totalIncome - totalExpense;
    
    return {
      totalExpense,
      totalIncome,
      tuitionIncomeTotal,
      customIncome,
      surplus
    };
  }, [expenses, otherIncomes, tuitionIncomesFromDatabase]);

  // NOTICE COPYWRITER SMS MODEL WITH DEBT DETAILS
  const getTuitionMessageTemplate = (stat: any) => {
    const studentName = stat.student.name;
    const late = stat.lateCount || 0;
    const presentOnTime = stat.presentCount - late;
    const total = stat.totalSessions;
    const excuse = stat.excusedCount;
    const unexcuse = stat.unexcusedCount;
    const unselected = stat.unselectedCount || 0;
    const rate = stat.student.tuitionRate;
    const discount = stat.student.discount;
    const amount = stat.calculatedAmount;
    const method = stat.calcMethod || '';
    const isOneOnOne = stat.isOneOnOne;
    
    // Retrieve latest typed or saved values
    const typedPaid = tempPaidAmounts[stat.student.id];
    const finalPaid = typedPaid !== undefined ? Number(typedPaid) : stat.amountPaid;
    const finalDebt = Math.max(0, amount - finalPaid);

    const monthLabel = selectedTuitionMonth.split('-').reverse().join('/'); // MM/YYYY

    let billingDetail = '';
    if (isOneOnOne) {
      billingDetail = `- Hình thức học: Kèm 1 kèm 1 (Học phí tính theo buổi thực tế)\n- Đơn giá học phí: ${rate.toLocaleString()} VNĐ/buổi\n- Số buổi thực đi học: ${stat.presentCount} buổi (gồm cả buổi đi trễ)`;
    } else {
      billingDetail = `- Hình thức học: Lớp nhóm học cố định tháng\n- Đơn giá học phí gốc: ${rate.toLocaleString()} VNĐ/tháng\n- Cơ chế thanh toán: ${method} (Nghỉ vắng: ${excuse + unexcuse}/${total} buổi)`;
    }

    return `Kính gửi phụ huynh học sinh ${studentName},

Giáo viên xin thương gửi thông báo học phí tháng ${monthLabel} của con như sau:

- Tổng số buổi học diễn ra: ${total} buổi
- Số buổi con đi học đúng giờ: ${presentOnTime} buổi
- Số buổi con đi trễ: ${late} buổi${late > 0 ? ' ⚠️ (Nhắc nhở con đi học đúng giờ hơn)' : ''}
- Số buổi nghỉ có phép: ${excuse} buổi
- Số buổi vắng không phép: ${unexcuse} buổi
${unselected > 0 ? `- Số ngày xin nghỉ tạm thời/dài hạn: ${unselected} buổi\n` : ''}${billingDetail}
${discount > 0 ? `- Chiết khấu giảm trừ: -${discount.toLocaleString()} VNĐ\n` : ''}👉 TỔNG HỌC PHÍ THÁNG CẦN ĐOÁN: ${amount.toLocaleString()} VNĐ
💰 SỐ TIỀN PHỤ HUYNH THỰC ĐÓNG: ${finalPaid.toLocaleString()} VNĐ
💵 SỐ NỢ CÒN LẠI: ${finalDebt.toLocaleString()} VNĐ

${finalDebt > 0 
  ? `Kính mong quý phụ huynh thu xếp hoàn thiện số nợ còn lại (${finalDebt.toLocaleString()} VNĐ) trong tháng để trung tâm cân đối các hoạt động học tập.` 
  : 'Trung tâm chân thành cảm ơn quý phụ huynh đã hoàn tất đóng học phí đúng hạn đầy đủ! Chúc con học tốt và luôn chăm chỉ.'
}

Trân trọng cảm ơn phụ huynh học sinh!`;
  };

  const copyToClipboard = (text: string, studentId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStudentId(studentId);
    setTimeout(() => setCopiedStudentId(null), 2500);
  };

  return (
    <div className="space-y-8 animate-fadeIn" id="expenses-manager-root">
      
      {/* segment tabs style selection */}
      <div className="bg-white border border-slate-150 rounded-2xl p-1 shadow-sm flex max-w-lg mx-auto" id="finance-segment-tabs">
        <button
          onClick={() => setActiveFinanceView('tuition')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeFinanceView === 'tuition' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-slate-500 hover:text-slate-900 bg-white'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          Thu Học Phí Học Viên
        </button>
        <button
          onClick={() => setActiveFinanceView('ledger')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeFinanceView === 'ledger' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-slate-500 hover:text-slate-900 bg-white'
          }`}
        >
          <Receipt className="w-4 h-4" />
          Sổ Thu Chi Khác & Quỹ Lớp
        </button>
      </div>

      {activeFinanceView === 'tuition' ? (
        // ----------------- VIEW 1: TUITION DESK AND PORTAL -----------------
        <div className="space-y-6" id="tuition-view-section">
          
          {/* 3 TUITION STATS SUMMARY CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* TOTAL EXPECTED TUTION */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4.5 relative overflow-hidden">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl shrink-0">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Tổng Học Phí Dự Thu</span>
                <span className="text-2xl font-bold font-mono text-indigo-700 tracking-tight block">
                  {tuitionSummaryMetrics.totalCalculated.toLocaleString('vi-VN')}₫
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 font-medium leading-relaxed">
                  Dữ liệu tự động tính từ số ngày điểm danh
                </span>
              </div>
            </div>

            {/* TOTAL RECEIVED TUITION */}
            <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm flex items-center gap-4.5 relative overflow-hidden">
              <div className="absolute right-0 top-0 translate-y-[-20%] translate-x-[20%] text-emerald-50 opacity-40">
                <TrendingUp className="w-32 h-32" />
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl shrink-0 z-10">
                <ArrowUpRight className="w-6 h-6" />
              </div>
              <div className="z-10">
                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Học phí Phụ huynh đã đóng</span>
                <span className="text-2xl font-bold font-mono text-emerald-600 tracking-tight block">
                  {tuitionSummaryMetrics.totalPaid.toLocaleString('vi-VN')}₫
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 font-medium leading-relaxed">
                  Tổng con số thực tế phụ huynh đã đóng
                </span>
              </div>
            </div>

            {/* TOTAL REMAINING DEBT DEBIT */}
            <div className="bg-white p-6 rounded-2xl border border-rose-100 shadow-sm flex items-center gap-4.5 relative overflow-hidden">
              <div className="absolute right-0 top-0 translate-y-[-20%] translate-x-[20%] text-rose-50 opacity-40">
                <TrendingDown className="w-32 h-32" />
              </div>
              <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl shrink-0 z-10">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="z-10">
                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Tổng Nợ Còn Phải Thu</span>
                <span className={`text-2xl font-bold font-mono tracking-tight block ${
                  tuitionSummaryMetrics.totalDebt > 0 ? "text-rose-600 animate-pulse" : "text-slate-600"
                }`}>
                  {tuitionSummaryMetrics.totalDebt.toLocaleString('vi-VN')}₫
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 font-medium">
                  {tuitionSummaryMetrics.unpaidCount} học viên còn số dư nợ
                </span>
              </div>
            </div>
            
          </div>

          {/* TABLE FILTER OPTIONS BAR */}
          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4" id="tuition-controls">
            <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
              <div className="min-w-[180px]">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Chọn Lớp Giáo Trình</label>
                <select
                  value={selectedTuitionClassId}
                  onChange={(e) => setSelectedTuitionClassId(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer text-slate-700"
                >
                  <option value="all">🌍 Tất cả các lớp</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} ({cls.schedule})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tháng tính học phí</label>
                <input
                  type="month"
                  value={selectedTuitionMonth}
                  onChange={(e) => setSelectedTuitionMonth(e.target.value)}
                  className="text-xs font-semibold px-3.5 py-1.5 bg-indigo-50/50 border border-indigo-150 rounded-xl focus:outline-none text-indigo-700 cursor-pointer"
                />
              </div>

              <div className="min-w-[200px] flex-1 md:flex-none">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tìm kiếm học sinh</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    placeholder="Nhập tên học sinh..."
                    value={tuitionSearch}
                    onChange={(e) => setTuitionSearch(e.target.value)}
                    className="w-full text-xs pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none text-slate-700"
                  />
                </div>
              </div>
            </div>

            <div className="bg-indigo-50 text-indigo-850 px-3 py-2 rounded-xl text-[10px] sm:text-xs font-medium border border-indigo-150 leading-relaxed max-w-sm">
              💡 <span className="font-bold">Cập Nhật Phụ Huynh Đóng Phí</span>: Gõ số tiền phụ huynh đóng thực tế vào cột <strong>Thực Đóng</strong> của học sinh và bấm biểu tượng <strong className="text-emerald-700">Lưu</strong> kế bên để hệ thống phát hành nợ và công văn.
            </div>
          </div>

          {/* TUITION ROSTER TABLE SECTION */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden" id="tuition-roster-canvas">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse" id="tuition-manager-table">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Học Viên</th>
                    <th className="py-3 text-center px-1">Chấm Điểm Danh</th>
                    <th className="py-3 text-center px-1">Công Thức Phí</th>
                    <th className="py-3 text-right">Dự Thu Học Phí</th>
                    <th className="py-3 text-center px-3 min-w-[140px]">Phụ Huynh Thực Đóng</th>
                    <th className="py-3 text-center min-w-[120px]">Số Dư (Nợ) còn lại</th>
                    <th className="py-3 px-3">Ghi chú phát sinh / Thao Tác</th>
                    <th className="py-3 text-right px-4">Thông báo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {tuitionStats.length > 0 ? (
                    tuitionStats.map((stat) => {
                      const { student, totalSessions, presentCount, lateCount, excusedCount, unexcusedCount, unselectedCount, calculatedAmount, amountPaid, debt, isPaid, paymentNotes } = stat;
                      const isCopied = copiedStudentId === student.id;
                      const hasSucceeded = saveSuccessMap[student.id];

                      // Pull values from temp buffers or fall back
                      const typedPaid = tempPaidAmounts[student.id] !== undefined ? tempPaidAmounts[student.id] : amountPaid.toString();
                      const typedNote = tempNotes[student.id] !== undefined ? tempNotes[student.id] : paymentNotes;

                      // Evaluate local calculated debt
                      const localPaidNum = Number(typedPaid) || 0;
                      const localDebt = Math.max(0, calculatedAmount - localPaidNum);

                      return (
                        <tr key={`${stat.classId}-${student.id}`} className="hover:bg-slate-50/30">
                          
                          {/* Student Info */}
                          <td className="py-3 px-4 font-semibold text-slate-800">
                            {student.name}
                            <span className="block text-[9px] text-slate-400 font-normal mt-0.5">
                              {student.school || 'Trường: tự do'} • Lịch: {student.tuitionType === 'month' ? 'Cố định tháng' : 'Buổi'}
                            </span>
                            {selectedTuitionClassId === 'all' && (
                              <span className="inline-flex text-[8px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-1 rounded-sm mt-1 font-bold">
                                🔑 {stat.className}
                              </span>
                            )}
                          </td>

                          {/* Attendance detail */}
                          <td className="py-3 text-center text-[10px] leading-snug font-mono px-1">
                            <span className="text-emerald-600 block">🟢 {presentCount - lateCount} đúng giờ</span>
                            {lateCount > 0 && <span className="text-amber-600 block font-bold">⏰ {lateCount} đi trễ</span>}
                            <span className="text-amber-500 block">🟡 {excusedCount} phép</span>
                            <span className="text-rose-500 block">🔴 {unexcusedCount} vắng</span>
                            {unselectedCount > 0 && <span className="text-slate-400 block text-[9px]">⚪ {unselectedCount} chưa chọn</span>}
                          </td>

                          {/* Calculation Method */}
                          <td className="py-3 text-center px-1">
                            <span className="text-[10px] font-bold text-slate-600 bg-slate-100 border px-1.5 py-0.5 rounded block truncate max-w-[120px]" title={stat.calcMethod}>
                              {stat.calcMethod}
                            </span>
                            <span className="text-[9px] text-slate-400 block mt-0.5 font-medium">
                              Sĩ số: {excusedCount + unexcusedCount}/{totalSessions} vắng
                            </span>
                          </td>

                          {/* Expected calculated amount */}
                          <td className="py-3 text-right font-bold text-slate-800 font-mono">
                            {calculatedAmount.toLocaleString('vi-VN')}₫
                          </td>

                          {/* REALTIME EDITABLE INPUT Actual parent Paid */}
                          <td className="py-3 px-2 text-center">
                            <div className="flex items-center gap-1.5 justify-center max-w-[130px] mx-auto">
                              <input
                                type="number"
                                step="10000"
                                placeholder="0"
                                value={typedPaid}
                                onChange={(e) => setTempPaidAmounts(prev => ({ ...prev, [student.id]: e.target.value }))}
                                className="w-full text-xs font-mono font-bold text-slate-700 px-1.5 py-1 text-center bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                              />
                            </div>
                          </td>

                          {/* Debt Badge indicators */}
                          <td className="py-3 text-center px-1">
                            {localDebt <= 0 && calculatedAmount > 0 ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 border border-emerald-100 rounded-full">
                                🟢 Đã đóng đủ
                              </span>
                            ) : localDebt === calculatedAmount ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-rose-50 text-rose-600 px-2 py-0.5 border border-rose-100 rounded-full">
                                🔴 Chưa thu ({localDebt.toLocaleString()}₫)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 border border-amber-200 rounded-full">
                                🟡 Còn nợ ({localDebt.toLocaleString()}₫)
                              </span>
                            )}
                          </td>

                          {/* Notes field + Actions */}
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                placeholder="Ghi chú đóng phí..."
                                value={typedNote}
                                onChange={(e) => setTempNotes(prev => ({ ...prev, [student.id]: e.target.value }))}
                                className="flex-1 text-[11px] text-slate-600 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveTuitionCellChange(stat.classId, student.id, calculatedAmount, paymentNotes)}
                                className={`p-1.5 rounded-lg border cursor-pointer transition-all ${
                                  hasSucceeded 
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : 'bg-slate-50 border-slate-250 text-slate-500 hover:text-indigo-600 hover:border-indigo-400'
                                }`}
                                title="Lọc lưu thông tin nợ phí học sinh này"
                              >
                                {hasSucceeded ? <Check className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </td>

                          {/* Clipboard notice message */}
                          <td className="py-3 text-right px-4 pr-1">
                            <button
                              type="button"
                              onClick={() => copyToClipboard(getTuitionMessageTemplate(stat), student.id)}
                              className={`p-1.5 rounded-lg border flex items-center justify-center gap-1.5 text-xs font-semibold select-none transition-colors ml-auto ${
                                isCopied
                                  ? 'bg-teal-50 border-teal-200 text-teal-650'
                                  : 'bg-white border-slate-200 hover:bg-slate-50 text-indigo-600'
                              }`}
                              title="Bản tin báo phụ huynh đóng học phí tự động"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3 h-3 text-teal-600" /> <span className="hidden leading-none">Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" /> <span className="hidden">Gửi tin</span>
                                </>
                              )}
                            </button>
                          </td>
                          
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="text-center py-20 text-slate-400">
                        <AlertCircle className="w-8 h-8 text-slate-350 mx-auto mb-2" />
                        <p className="text-xs">Chưa có dữ liệu học viên hoặc không có học sinh nào khớp bộ lọc tìm kiếm.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* CALCULATOR EXPLANATIONS TIPS */}
          <div className="bg-indigo-50 border border-indigo-150 p-4.5 rounded-2xl flex items-start gap-3 text-xs text-indigo-900 shadow-sm leading-relaxed">
            <span className="p-1 bg-indigo-100 text-indigo-700 rounded-lg shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4 text-indigo-600" />
            </span>
            <div className="space-y-1">
              <span className="font-bold text-slate-800">Cơ chế quản lý công nợ & doanh thu đối với Expert:</span>
              <p className="text-slate-650 leading-relaxed">
                Học phí sẽ được đối soát tự động hàng tuần dựa trên bảng điểm danh. Bạn không cần làm phép tính thủ công nữa. Một khi phụ huynh đóng một phần hoặc toàn bộ, số tiền sẽ được tự động cộng dồn vào <strong className="text-emerald-700">Tổng doanh thu đã thu</strong> của trung tâm, giúp hệ thống tính bài toán lợi nhuận chính xác tuyệt đối mà không có sai lệch.
              </p>
            </div>
          </div>

        </div>
      ) : (
        // ----------------- VIEW 2: CASHFLOW LEDGER DESK (EXISTING ORIGINAL LEDGER) -----------------
        <div className="space-y-6" id="cashflow-ledger-view-section">
          
          {/* 3 LEDGER CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* TOTAL INCOME */}
            <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm flex items-center gap-4.5 relative overflow-hidden">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl shrink-0">
                <ArrowUpRight className="w-6 h-6" />
              </div>
              <div>
                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Tổng Doanh Thu Sổ Tiền</span>
                <span className="text-2xl font-bold font-mono text-emerald-600 tracking-tight block">
                  {stats.totalIncome.toLocaleString('vi-VN')}₫
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 font-medium leading-relaxed">
                  Gồm: {stats.tuitionIncomeTotal.toLocaleString()}₫ học phí & {stats.customIncome.toLocaleString()}₫ thu ngoài
                </span>
              </div>
            </div>

            {/* TOTAL EXPENSES */}
            <div className="bg-white p-6 rounded-2xl border border-rose-100 shadow-sm flex items-center gap-4.5 relative overflow-hidden">
              <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl shrink-0">
                <ArrowDownRight className="w-6 h-6" />
              </div>
              <div>
                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Tổng Đã Chi Tiêu</span>
                <span className="text-2xl font-bold font-mono text-rose-700 tracking-tight block">
                  {stats.totalExpense.toLocaleString('vi-VN')}₫
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 font-medium">
                  Chi phí in ấn, liên hoan, dã ngoại, sách vở giáo trình...
                </span>
              </div>
            </div>

            {/* SURPLUS BALANCE */}
            <div className={`p-6 rounded-2xl border shadow-sm flex items-center gap-4.5 relative overflow-hidden transition-all ${
              stats.surplus >= 0 ? 'bg-indigo-50/40 border-indigo-100' : 'bg-amber-50/40 border-amber-100'
            }`}>
              <div className="p-3 rounded-2xl shrink-0 bg-indigo-50 text-indigo-600">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Lợi Nhuận Net khả dụng</span>
                <span className={`text-2xl font-bold font-mono tracking-tight block ${
                  stats.surplus >= 0 ? 'text-indigo-600' : 'text-rose-600'
                }`}>
                  {stats.surplus.toLocaleString('vi-VN')}₫
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 font-medium">
                  Thặng dư ròng khả dụng (Doanh thu - Chi phí)
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* LEFT INPUT FORM */}
            <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6" id="add-expense-sidebar">
              
              <div className="grid grid-cols-2 p-1 bg-slate-50 border border-slate-100 rounded-xl" id="ledger-type-switcher">
                <button
                  onClick={() => { setLedgerType('expense'); resetForm(); }}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    ledgerType === 'expense'
                      ? 'bg-rose-50 border border-rose-100 text-rose-700 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Ghi Khoản Chi
                </button>
                <button
                  onClick={() => { setLedgerType('income'); resetForm(); }}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    ledgerType === 'income'
                      ? 'bg-emerald-50 border border-emerald-100 text-emerald-700 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Ghi Khoản Thu Khác
                </button>
              </div>

              <div>
                <h3 className="font-bold text-slate-950 text-sm flex items-center gap-2">
                  <Plus className={`w-4 h-4 ${ledgerType === 'expense' ? 'text-rose-600' : 'text-emerald-600'}`} />
                  {ledgerType === 'expense' ? 'Ghi Giao Dịch Chi Tiêu' : 'Khai Báo Cân Đối Doanh Thu'}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {ledgerType === 'expense' 
                    ? 'Ghi chú các hạng mục mua sắm, chuẩn bị cơ sở vật chất, khen thưởng...'
                    : 'Thêm dòng thu ngoài (văn phòng phẩm phụ thu, giáo trình bán lẻ...)'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 font-sans" id="new-expense-form">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tên mục / nội dung *</label>
                  <input
                    type="text"
                    required
                    placeholder={ledgerType === 'expense' ? "VD: Mua bánh liên hoan Noel, In sách BT" : "VD: Tiền bán tài liệu ôn thi ĐH Lớp 11"}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-650"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Số tiền (VND) *</label>
                    <input
                      type="number"
                      required
                      min="1000"
                      step="5000"
                      placeholder="250000"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-650"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Chọn Ngày *</label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-650"
                    />
                  </div>
                </div>

                {ledgerType === 'expense' ? (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Hạng mục chi phí</label>
                    <select
                      value={categoryExp}
                      onChange={(e) => setCategoryExp(e.target.value as ExpenseCategory)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none"
                    >
                      {Object.entries(EXPENSE_CATEGORY_LABELS).map(([key, item]) => (
                        <option key={key} value={key}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Hạng mục thu nhập</label>
                    <select
                      value={categoryInc}
                      onChange={(e) => setCategoryInc(e.target.value as IncomeCategory)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none"
                    >
                      {Object.entries(INCOME_CATEGORY_LABELS).map(([key, item]) => (
                        <option key={key} value={key}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Ghi chú chi tiết (Không bắt buộc)</label>
                  <textarea
                    rows={3}
                    placeholder="Thông tin thêm phục vụ báo cáo..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none text-slate-700"
                  />
                </div>

                <button
                  type="submit"
                  className={`w-full py-2.5 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer ${
                    ledgerType === 'expense' 
                      ? 'bg-rose-600 hover:bg-rose-700' 
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  Cập nhật {ledgerType === 'expense' ? 'Khoản Chi' : 'Dòng Thu mới'}
                </button>
              </form>
            </div>

            {/* RIGHT LEDGER VIEWPORTS */}
            <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
              
              <div className="flex flex-col sm:flex-row gap-3.5 items-center justify-between border-b border-slate-50 pb-4">
                <div className="relative w-full sm:w-72">
                  <input
                    type="text"
                    placeholder="Tìm giao dịch (tên khoản chi, ghi chú)..."
                    value={ledgerSearchQuery}
                    onChange={(e) => setLedgerSearchQuery(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-600"
                  />
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0 justify-end">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as any)}
                    className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none font-medium text-slate-600"
                  >
                    <option value="all">Tất cả thu chi</option>
                    <option value="expense">Khoản chi tiêu 🔴</option>
                    <option value="income">Dòng thu ngoài 🟢</option>
                    <option value="tuition">Học phí tháng này thực thu 🎓</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto text-xs" id="ledger-table">
                {combinedLedger.length > 0 ? (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10px] font-semibold text-slate-400 uppercase tracking-wi">
                        <th className="pb-3 pr-2">Mô tả chi tiết</th>
                        <th className="pb-3 text-center">Hình thức / Danh mục</th>
                        <th className="pb-3 text-center">Ngày ghi chép</th>
                        <th className="pb-3 text-right">Số tiền VNĐ</th>
                        <th className="pb-3 text-right pr-2">Hành Động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {combinedLedger.map((item) => {
                        const isEditing = editingId === item.id;
                        const catInfo = item.type === 'expense' 
                          ? EXPENSE_CATEGORY_LABELS[item.category as ExpenseCategory] 
                          : INCOME_CATEGORY_LABELS[item.category as IncomeCategory];

                        if (isEditing) {
                          return (
                            <tr key={item.id} className="bg-indigo-50/25">
                              <td className="py-2.5">
                                <input
                                  type="text"
                                  value={editTitle}
                                  onChange={(e) => setEditTitle(e.target.value)}
                                  className="w-full text-xs px-2 py-1 border border-indigo-400 bg-white rounded"
                                />
                                <input
                                  type="text"
                                  value={editNotes}
                                  onChange={(e) => setEditNotes(e.target.value)}
                                  className="w-full text-[10px] px-2 py-0.5 border border-indigo-400 bg-white mt-1 text-slate-500 rounded"
                                  placeholder="Ghi chú thêm..."
                                />
                              </td>
                              <td className="py-2 text-center">
                                {editType === 'expense' ? (
                                  <select
                                    value={editCategoryExp}
                                    onChange={(e) => setEditCategoryExp(e.target.value as any)}
                                    className="text-[10px] px-1.5 py-1 bg-white border border-indigo-300 rounded focus:outline-none"
                                  >
                                    {Object.entries(EXPENSE_CATEGORY_LABELS).map(([k, it]) => (
                                      <option key={k} value={k}>{it.label}</option>
                                    ))}
                                  </select>
                                ) : (
                                  <select
                                    value={editCategoryInc}
                                    onChange={(e) => setEditCategoryInc(e.target.value as any)}
                                    className="text-[10px] px-1.5 py-1 bg-white border border-indigo-300 rounded focus:outline-none"
                                  >
                                    {Object.entries(INCOME_CATEGORY_LABELS).map(([k, it]) => (
                                      <option key={k} value={k}>{it.label}</option>
                                    ))}
                                  </select>
                                )}
                              </td>
                              <td className="py-2 text-center">
                                <input
                                  type="date"
                                  value={editDate}
                                  onChange={(e) => setEditDate(e.target.value)}
                                  className="text-[10px] px-1.5 py-1 bg-white border border-indigo-300 rounded"
                                />
                              </td>
                              <td className="py-2 text-right font-bold text-indigo-700">
                                <input
                                  type="number"
                                  value={editAmount}
                                  onChange={(e) => setEditAmount(e.target.value)}
                                  className="w-24 text-right text-xs px-1 py-1 border border-indigo-300 rounded font-mono"
                                />
                              </td>
                              <td className="py-2 text-right pr-2">
                                <div className="flex gap-1.5 justify-end">
                                  <button onClick={() => setEditingId(null)} className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-500">
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                  <button onClick={handleSaveEdit} className="p-1 rounded bg-indigo-600 text-white hover:bg-indigo-700">
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        }

                        return (
                          <tr key={item.id} className="hover:bg-slate-50/50">
                            <td className="py-3 px-1 pr-2">
                              <span className="font-semibold text-slate-800 block">
                                {item.title}
                              </span>
                              {item.notes && (
                                <span className="block text-[10px] text-slate-400 mt-0.5 max-w-sm whitespace-normal">
                                  {item.notes}
                                </span>
                              )}
                            </td>
                            <td className="py-3 text-center px-1">
                              {catInfo ? (
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 border rounded-full text-[10px] font-bold ${catInfo.bg} ${catInfo.text}`}>
                                  {catInfo.icon}
                                  {catInfo.label}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 border rounded-full text-[10px] font-bold bg-slate-50 text-slate-650">
                                  Chưa phân loại
                                </span>
                              )}
                            </td>
                            <td className="py-3 text-center text-slate-500 font-mono">
                              {item.date.split('-').reverse().join('/')}
                            </td>
                            <td className={`py-3 text-right font-bold font-mono text-sm pr-2 ${
                              item.type === 'expense' ? 'text-rose-600' : 'text-emerald-600'
                            }`}>
                              {item.type === 'expense' ? '-' : '+'}{item.amount.toLocaleString('vi-VN')}₫
                            </td>
                            <td className="py-3 text-right">
                              {item.type === 'tuition' ? (
                                <span className="text-[10px] text-indigo-400 italic pr-2" title="Tự động ghi nhận từ cổng đóng phí học sinh">
                                  Tự động ghi thu
                                </span>
                              ) : (
                                <div className="flex gap-1.5 justify-end items-center pr-1">
                                  <button
                                    onClick={() => startEdit(item, item.type)}
                                    className="p-1 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                                  >
                                    <Edit className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (item.type === 'expense') {
                                        onDeleteExpense(item.id);
                                      } else {
                                        handleDeleteOtherIncome(item.id);
                                      }
                                    }}
                                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                ) : (
                  <div className="text-center py-20 text-slate-450">
                    <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs">Chưa có giao dịch dòng tiền nào được lưu chéo khớp bộ lọc của bạn.</p>
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>
      )}

    </div>
  );
}
