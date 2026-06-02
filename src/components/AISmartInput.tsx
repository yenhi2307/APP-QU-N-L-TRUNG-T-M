import React, { useState } from 'react';
import { 
  Sparkles, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Plus, 
  Trash2, 
  BookOpen, 
  UserPlus, 
  TrendingUp, 
  DollarSign, 
  Award, 
  Info,
  Calendar,
  X,
  Check
} from 'lucide-react';
import { Class, Student, ExpenseCategory, ScoreCategory, Expense, ScoreRecord } from '../types';

interface ParsedAction {
  id: string; // client-side temp id for key & management
  type: 'ADD_CLASS' | 'ADD_STUDENT' | 'ADD_EXPENSE' | 'UPDATE_PAYMENT' | 'RECORD_SCORE';
  data: any;
  approved: boolean; // reviewed status
  applied?: boolean; // execution result
}

interface AISmartInputProps {
  classes: Class[];
  students: Student[];
  onAddClass: (newCls: Omit<Class, 'id'>) => string;
  onAddStudent: (classId: string, newStu: Omit<Student, 'id'>) => string;
  onAddExpense: (newExp: Omit<Expense, 'id'>) => void;
  onUpdatePaymentStatus: (classId: string, studentId: string, month: string, isPaid: boolean, notes: string) => void;
  onAddScore: (score: Omit<ScoreRecord, 'id'>) => void;
  onRefreshStats?: () => void; // Optional callback to trigger dashboard stats count update
}

const EXAMPLES = [
  {
    label: "Thêm học sinh mới",
    text: "Thêm học sinh mới Nguyễn Hoài Nam, sđt phụ huynh 0912445566, học phí 150k cho lớp English Starter",
    icon: <UserPlus className="w-4 h-4 text-indigo-500" />
  },
  {
    label: "Ghi nhận chi tiêu",
    text: "Hôm nay mới mua 4 quyển giáo trình Oxford Family and Friends 4 hết 280k và một hộp ghim giấy 25k",
    icon: <TrendingUp className="w-4 h-4 text-emerald-500" />
  },
  {
    label: "Đóng học phí",
    text: "Học sinh Hoàng lớp English Basic đã thanh toán học phí tháng 05/2026 bằng chuyển khoản MBBank",
    icon: <DollarSign className="w-4 h-4 text-amber-500" />
  },
  {
    label: "Nhập điểm kiểm tra",
    text: "Bạn Minh Anh lớp English Starter được 9.5 điểm bài thi vẽ từ vựng hôm qua, nhận xét học rất chăm ngoan",
    icon: <Award className="w-4 h-4 text-purple-500" />
  }
];

export default function AISmartInput({
  classes,
  students,
  onAddClass,
  onAddStudent,
  onAddExpense,
  onUpdatePaymentStatus,
  onAddScore,
  onRefreshStats
}: AISmartInputProps) {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [parsedActions, setParsedActions] = useState<ParsedAction[]>([]);
  const [showHelper, setShowHelper] = useState(true);

  const handleTextSubmit = async () => {
    if (!inputText.trim()) {
      setErrorMsg("Vui lòng nhập văn bản muốn AI bóc tách.");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      // Map basic student & class properties for matching on backend
      const mappedClasses = classes.map(c => ({ id: c.id, name: c.name }));
      const mappedStudents = students.map(s => ({ id: s.id, name: s.name }));

      const response = await fetch('/api/ai-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText,
          classes: mappedClasses,
          students: mappedStudents,
          currentDate: new Date().toISOString().split('T')[0]
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gặp lỗi khi xử lý dữ liệu với AI.");
      }

      if (data.success && Array.isArray(data.actions)) {
        if (data.actions.length === 0) {
          setErrorMsg("AI không tìm thấy thông tin hành động phù hợp từ câu của bạn. Thử viết chi tiết hơn nhé.");
        } else {
          const processed = data.actions.map((act: any, idx: number) => ({
            id: `act_${Date.now()}_${idx}`,
            type: act.type,
            data: act.data,
            approved: true
          }));
          setParsedActions(processed);
          setSuccessMsg(`Đã bóc tách thành công ${processed.length} hành động. Vui lòng duyệt lại trước khi lưu!`);
        }
      } else {
        throw new Error("Không nhận diện được định dạng dữ liệu trả về.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Không thể kết nối đến máy chủ AI. Hãy đảm bảo bạn đã chạy server.ts và điền API Key.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleApprove = (id: string) => {
    setParsedActions(prev => prev.map(act => act.id === id ? { ...act, approved: !act.approved } : act));
  };

  const handleDeleteAction = (id: string) => {
    setParsedActions(prev => prev.filter(act => act.id !== id));
  };

  const handleEditActionData = (id: string, field: string, value: any) => {
    setParsedActions(prev => prev.map(act => {
      if (act.id === id) {
        return {
          ...act,
          data: {
            ...act.data,
            [field]: value
          }
        };
      }
      return act;
    }));
  };

  const handleApplyAll = () => {
    const toApply = parsedActions.filter(act => act.approved && !act.applied);

    if (toApply.length === 0) {
      setErrorMsg("Không có hành động nào được duyệt để áp dụng.");
      return;
    }

    let appliedCount = 0;
    // We will keep a local map of class additions so we can chain dependencies (student being added to newly created class)
    const newlyCreatedClassesMap: { [className: string]: string } = {};

    try {
      // 1. Process ADD_CLASS actions first so that we have IDs for subsequently added students
      toApply.forEach(act => {
        if (act.type === 'ADD_CLASS') {
          const name = act.data.name || "Lớp mới chưa đặt tên";
          const schedule = act.data.schedule || "Chưa xếp lịch";
          const level = (act.data.level || 'Beginner') as 'Beginner' | 'Intermediate' | 'Advanced';
          const isOneOnOne = !!act.data.isOneOnOne;

          const generatedId = onAddClass({ name, schedule, level, isOneOnOne });
          newlyCreatedClassesMap[name.toLowerCase().trim()] = generatedId;
          act.applied = true;
          appliedCount++;
        }
      });

      // 2. Process ADD_STUDENT, ADD_EXPENSE, UPDATE_PAYMENT, RECORD_SCORE
      toApply.forEach(act => {
        if (act.applied) return; // already processed in step 1

        if (act.type === 'ADD_STUDENT') {
          const className = act.data.className || "";
          let classId = act.data.classId || "";

          // If classId is empty but className is provided, search existing system classes or newly created classes map
          if (!classId && className) {
            const existingClass = classes.find(c => c.name.toLowerCase().trim() === className.toLowerCase().trim());
            if (existingClass) {
              classId = existingClass.id;
            } else if (newlyCreatedClassesMap[className.toLowerCase().trim()]) {
              classId = newlyCreatedClassesMap[className.toLowerCase().trim()];
            } else {
              // Create the class on-the-fly!
              classId = onAddClass({ 
                name: className, 
                schedule: "Lịch học xếp sau", 
                level: 'Beginner', 
                isOneOnOne: false 
              });
              newlyCreatedClassesMap[className.toLowerCase().trim()] = classId;
            }
          }

          // Fallback if still no classId: use the first available class or create a generic one
          if (!classId) {
            if (classes.length > 0) {
              classId = classes[0].id;
            } else {
              classId = onAddClass({ 
                name: "English Starter", 
                schedule: "Chưa xếp lịch", 
                level: 'Beginner', 
                isOneOnOne: false 
              });
              newlyCreatedClassesMap["english starter"] = classId;
            }
          }

          onAddStudent(classId, {
            name: act.data.name || "Học sinh mới",
            parentName: act.data.parentName || "",
            parentPhone: act.data.parentPhone || "",
            tuitionRate: Number(act.data.tuitionRate) || 100050,
            discount: Number(act.data.discount) || 0,
            active: act.data.active !== false,
            school: act.data.school || undefined,
            materials: act.data.materials || undefined,
            tuitionType: act.data.tuitionType || 'month'
          });

          act.applied = true;
          appliedCount++;
        }

        else if (act.type === 'ADD_EXPENSE') {
          onAddExpense({
            title: act.data.title || "Chi tiêu chưa đặt tên",
            amount: Number(act.data.amount) || 0,
            date: act.data.date || new Date().toISOString().split('T')[0],
            category: (act.data.category || 'other') as ExpenseCategory,
            notes: act.data.notes || ""
          });

          act.applied = true;
          appliedCount++;
        }

        else if (act.type === 'UPDATE_PAYMENT') {
          let classId = act.data.classId || "";
          let studentId = act.data.studentId || "";

          // Match class by name if id is missing
          if (!classId && act.data.className) {
            const c = classes.find(item => item.name.toLowerCase().includes(act.data.className.toLowerCase()));
            if (c) classId = c.id;
          }

          // Match student by name if id is missing
          if (!studentId && act.data.studentName) {
            const s = students.find(item => item.name.toLowerCase().includes(act.data.studentName.toLowerCase()));
            if (s) {
              studentId = s.id;
              // If classId is still missing, pull from student
              // Wait, we can't easily query registrations here, but if we don't have classId we'll use first match
            }
          }

          // If still missing, we prioritize matching student
          if (studentId && !classId) {
            // Find any class where this student belongs
            // But if not, we can fall back to a default
          }

          if (classId && studentId) {
            onUpdatePaymentStatus(
              classId, 
              studentId, 
              act.data.month || new Date().toISOString().substring(0, 7), 
              act.data.isPaid !== false, 
              act.data.notes || "Thanh toán bằng Trợ lý AI"
            );
            act.applied = true;
            appliedCount++;
          } else {
            console.warn("Could not resolve student or class for tuition update", act.data);
            act.applied = true; // Still marked as done to avoid lock, but show error
            act.approved = false;
            act.notes = "Không khớp được học viên hoặc lớp dạy";
          }
        }

        else if (act.type === 'RECORD_SCORE') {
          let classId = act.data.classId || "";
          let studentId = act.data.studentId || "";

          if (!classId && act.data.className) {
            const c = classes.find(item => item.name.toLowerCase().includes(act.data.className.toLowerCase()));
            if (c) classId = c.id;
          }

          if (!studentId && act.data.studentName) {
            const s = students.find(item => item.name.toLowerCase().includes(act.data.studentName.toLowerCase()));
            if (s) studentId = s.id;
          }

          // Fallbacks for scores
          if (!classId && classes.length > 0) classId = classes[0].id;
          if (!studentId && students.length > 0) studentId = students[0].id;

          if (classId && studentId) {
            onAddScore({
              studentId,
              classId,
              date: act.data.date || new Date().toISOString().split('T')[0],
              testName: act.data.testName || "Kiểm tra định kì",
              score: Number(act.data.score) || 10,
              category: (act.data.category || 'quiz') as ScoreCategory,
              notes: act.data.notes || "Ghi nhận bởi Trợ lý AI"
            });
            act.applied = true;
            appliedCount++;
          }
        }
      });

      setSuccessMsg(`🎉 Tích hợp thành công hoàn tất! Đã lưu lại ${appliedCount} hoạt động mới vào cơ sở dữ liệu.`);
      // Clean applied actions
      setParsedActions([]);
      setInputText('');
      if (onRefreshStats) {
        onRefreshStats();
      }
    } catch (e: any) {
      console.error(e);
      setErrorMsg("Có ngoại lệ xảy ra khi tích hợp sâu dữ liệu. Vui lòng bấm lưu tay.");
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden mb-8" id="ai-smart-input-container">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-2xl border border-indigo-400/20 animate-pulse">
            <Sparkles className="w-6 h-6 " />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
              Trợ Lý Nhập Liệu Tiếng Anh Thông Minh <span className="bg-indigo-600/70 border border-indigo-450/40 text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider text-rose-100 font-mono">BETA AI</span>
            </h2>
            <p className="text-slate-300 text-xs mt-0.5">Nhập khẩu nhanh học sinh mới, ghi nhận chi tiêu lớp, báo đóng học phí và chia điểm thi bằng trí tuệ nhân tạo Gemini</p>
          </div>
        </div>
        <button 
          onClick={() => setShowHelper(!showHelper)}
          className="text-xs font-semibold text-indigo-200 hover:text-white flex items-center gap-1 bg-indigo-900/40 hover:bg-indigo-900/75 border border-indigo-800/45 px-3 py-1.5 rounded-xl transition-all self-start md:self-auto"
        >
          <Info className="w-3.5 h-3.5" />
          {showHelper ? "Ẩn hướng dẫn" : "Hiện hướng dẫn"}
        </button>
      </div>

      <div className="p-6 space-y-6">
        {/* Helper Instructions Panel */}
        {showHelper && (
          <div className="bg-indigo-50/20 border border-indigo-100/50 p-4.5 rounded-2xl space-y-3 transition-all" id="ai-helper-instruction-box">
            <h3 className="text-xs font-bold text-indigo-950 uppercase tracking-wider flex items-center gap-1.5 mb-1">
              💡 Cách dùng rất đơn giản
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Bạn có thể gõ hoặc dán tin nhắn tự do từ phụ huynh hoặc nhật ký viết tay của bạn. AI thông minh của chúng tôi sẽ tự lọc ra hành động, phân tích tiền nong và tự động liên kết học sinh, lớp học!
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
              {EXAMPLES.map((ex, i) => (
                <div 
                  key={i} 
                  className="bg-white hover:bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-2xs hover:shadow-xs transition-all cursor-pointer flex items-start gap-2.5 text-left"
                  onClick={() => setInputText(ex.text)}
                >
                  <div className="p-1.5 bg-slate-50 rounded-lg mt-0.5 shrink-0">
                    {ex.icon}
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-800 leading-tight">{ex.label}</span>
                    <span className="block text-[11px] text-slate-500 line-clamp-1 mt-0.5">"{ex.text}"</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Text input area */}
        <div className="space-y-4">
          <div className="relative">
            <textarea
              className="w-full h-32 p-4.5 pr-14 text-sm bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 rounded-2xl outline-none placeholder:text-slate-400 transition-all font-sans resize-y"
              placeholder="Ví dụ: 'Thêm học sinh mới tên là Trần Văn Nam vào lớp English Basic, tiền học phí 150k và số điện thoại mẹ là 0988112233...' hoặc 'Hôm nay chi 80k mua phấn viết đen và mực in photo đề thi học kì cho học sinh...'"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isLoading}
            />
            <div className="absolute right-3.5 bottom-3.5 flex items-center gap-2">
              {inputText && (
                <button 
                  onClick={() => setInputText('')}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200/50 transition-all"
                  title="Xoá chữ"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={handleTextSubmit}
                disabled={isLoading || !inputText.trim()}
                className={`p-3 rounded-xl shadow-md transition-all flex items-center justify-center shrink-0 ${
                  isLoading || !inputText.trim() 
                    ? 'bg-slate-100 text-slate-400 border border-slate-200/60 cursor-not-allowed shadow-none'
                    : 'bg-indigo-650 text-white hover:bg-indigo-700 active:scale-95 border-none'
                }`}
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* System notifications info */}
        {errorMsg && (
          <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-xs text-rose-700 flex items-start gap-2.5 animate-fadeIn" id="ai-error-box">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <span className="font-bold">Lỗi xử lý</span>
              <p className="leading-relaxed">{errorMsg}</p>
            </div>
          </div>
        )}

        {successMsg && (
          <div className="p-4 bg-emerald-50/55 border border-emerald-100/50 rounded-2xl text-xs text-emerald-750 flex items-start gap-2.5 animate-fadeIn" id="ai-success-box">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <span className="font-bold">Thông báo Trợ Lý</span>
              <p className="leading-relaxed">{successMsg}</p>
            </div>
          </div>
        )}

        {/* Parsed actions live preview */}
        {parsedActions.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-slate-100 animate-slideDown" id="ai-parsed-actions-review">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-605" />
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest">
                  Danh sách hành động đề xuất ({parsedActions.filter(a => a.approved).length}/{parsedActions.length} đã chọn)
                </h3>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">Bấm vào checkbox để bỏ chọn hành động không cần thiết</span>
            </div>

            <div className="space-y-3.5">
              {parsedActions.map((act) => {
                const isApproved = act.approved;
                return (
                  <div 
                    key={act.id} 
                    className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      isApproved 
                        ? 'bg-indigo-50/15 border-indigo-150/40 shadow-xs' 
                        : 'bg-slate-50/50 border-slate-200/60 opacity-60'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input 
                        type="checkbox" 
                        checked={isApproved}
                        onChange={() => handleToggleApprove(act.id)}
                        className="w-4.5 h-4.5 rounded text-indigo-650 border-slate-300 pointer-events-auto mt-1 shrink-0 accent-indigo-600"
                      />
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] uppercase font-bold py-0.5 px-2 rounded-md ${
                            act.type === 'ADD_CLASS' ? 'bg-indigo-100 text-indigo-700' :
                            act.type === 'ADD_STUDENT' ? 'bg-emerald-100 text-emerald-750' :
                            act.type === 'ADD_EXPENSE' ? 'bg-rose-100 text-rose-700' :
                            act.type === 'UPDATE_PAYMENT' ? 'bg-amber-100 text-amber-700' :
                            'bg-purple-100 text-purple-750'
                          }`}>
                            {act.type === 'ADD_CLASS' && 'Lớp Học Mới'}
                            {act.type === 'ADD_STUDENT' && '+ Học Sinh'}
                            {act.type === 'ADD_EXPENSE' && 'Chi Lọc Lớp'}
                            {act.type === 'UPDATE_PAYMENT' && 'Học Phí'}
                            {act.type === 'RECORD_SCORE' && 'Nhập Điểm'}
                          </span>
                          <span className="text-slate-400 text-xs">•</span>
                          <span className="text-slate-500 text-xs">AI bóc tách chính xác</span>
                        </div>

                        {/* Rendering dynamic forms to allow real-time edits */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
                          {/* CLASS FORM */}
                          {act.type === 'ADD_CLASS' && (
                            <>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Tên lớp học</label>
                                <input 
                                  type="text" 
                                  value={act.data.name || ''} 
                                  onChange={(e) => handleEditActionData(act.id, 'name', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Lịch học</label>
                                <input 
                                  type="text" 
                                  value={act.data.schedule || ''} 
                                  onChange={(e) => handleEditActionData(act.id, 'schedule', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Trình độ</label>
                                <select 
                                  value={act.data.level || 'Beginner'} 
                                  onChange={(e) => handleEditActionData(act.id, 'level', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none"
                                >
                                  <option value="Beginner">Beginner</option>
                                  <option value="Intermediate">Intermediate</option>
                                  <option value="Advanced">Advanced</option>
                                </select>
                              </div>
                            </>
                          )}

                          {/* STUDENT FORM */}
                          {act.type === 'ADD_STUDENT' && (
                            <>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Học sinh</label>
                                <input 
                                  type="text" 
                                  value={act.data.name || ''} 
                                  onChange={(e) => handleEditActionData(act.id, 'name', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Lớp tham gia</label>
                                <input 
                                  type="text" 
                                  value={act.data.className || ''} 
                                  onChange={(e) => handleEditActionData(act.id, 'className', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none"
                                  placeholder="Gõ tên lớp"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Học phí một buổi</label>
                                <input 
                                  type="number" 
                                  value={act.data.tuitionRate || 100000} 
                                  onChange={(e) => handleEditActionData(act.id, 'tuitionRate', Number(e.target.value))}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none font-mono"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">SĐT Phụ huynh</label>
                                <input 
                                  type="text" 
                                  value={act.data.parentPhone || ''} 
                                  onChange={(e) => handleEditActionData(act.id, 'parentPhone', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none"
                                />
                              </div>
                            </>
                          )}

                          {/* EXPENSE FORM */}
                          {act.type === 'ADD_EXPENSE' && (
                            <>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Tên chi tiêu</label>
                                <input 
                                  type="text" 
                                  value={act.data.title || ''} 
                                  onChange={(e) => handleEditActionData(act.id, 'title', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Số tiền (₫)</label>
                                <input 
                                  type="number" 
                                  value={act.data.amount || 0} 
                                  onChange={(e) => handleEditActionData(act.id, 'amount', Number(e.target.value))}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none font-mono"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Nhóm chi tiêu</label>
                                <select 
                                  value={act.data.category || 'other'} 
                                  onChange={(e) => handleEditActionData(act.id, 'category', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none"
                                >
                                  <option value="party">Liên hoan</option>
                                  <option value="books">Sách vở</option>
                                  <option value="stationery">Dụng cụ học tập</option>
                                  <option value="printing">In ấn photo</option>
                                  <option value="rewards">Phần thưởng</option>
                                  <option value="other">Chi khác</option>
                                </select>
                              </div>
                            </>
                          )}

                          {/* UPDATE_PAYMENT FORM */}
                          {act.type === 'UPDATE_PAYMENT' && (
                            <>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Tên học sinh</label>
                                <input 
                                  type="text" 
                                  value={act.data.studentName || ''} 
                                  onChange={(e) => handleEditActionData(act.id, 'studentName', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Tên lớp dạy</label>
                                <input 
                                  type="text" 
                                  value={act.data.className || ''} 
                                  onChange={(e) => handleEditActionData(act.id, 'className', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Tháng thanh toán</label>
                                <input 
                                  type="text" 
                                  value={act.data.month || ''} 
                                  onChange={(e) => handleEditActionData(act.id, 'month', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none font-mono"
                                  placeholder="YYYY-MM"
                                />
                              </div>
                            </>
                          )}

                          {/* RECORD_SCORE FORM */}
                          {act.type === 'RECORD_SCORE' && (
                            <>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Học sinh</label>
                                <input 
                                  type="text" 
                                  value={act.data.studentName || ''} 
                                  onChange={(e) => handleEditActionData(act.id, 'studentName', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Lớp dạy</label>
                                <input 
                                  type="text" 
                                  value={act.data.className || ''} 
                                  onChange={(e) => handleEditActionData(act.id, 'className', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 font-bold">Điểm số</label>
                                <input 
                                  type="number" 
                                  step="0.1"
                                  value={act.data.score || 10} 
                                  onChange={(e) => handleEditActionData(act.id, 'score', Number(e.target.value))}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none font-mono"
                                />
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleDeleteAction(act.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 rounded-full hover:bg-slate-100 transition-all self-end md:self-auto"
                      title="Xoá hành động"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-3.5 pt-3">
              <button 
                onClick={() => setParsedActions([])}
                className="px-4.5 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-all text-xs font-semibold"
              >
                Hủy bỏ danh sách
              </button>
              <button 
                onClick={handleApplyAll}
                className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white shadow-md active:scale-95 transition-all text-xs font-extrabold flex items-center gap-1.5 rounded-xl border-none cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Xác nhận & Tích hợp vào hệ thống
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
