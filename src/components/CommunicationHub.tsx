/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Class, Student, AttendanceRecord, ScoreRecord, TuitionPayment } from '../types';
import { Mail, MessageSquare, Copy, Check, Info, FileText, Send, UserCheck, ShieldAlert } from 'lucide-react';

interface CommunicationHubProps {
  classes: Class[];
  students: Student[];
  classStudents: { [classId: string]: string[] };
  scores: ScoreRecord[];
  attendance: AttendanceRecord[];
  tuitionPayments: TuitionPayment[];
}

export default function CommunicationHub({
  classes,
  students,
  classStudents,
  scores,
  attendance,
  tuitionPayments,
}: CommunicationHubProps) {
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');

  const classStudentIds = classStudents[selectedClassId] || [];
  const currentClassStudents = students.filter((s) => classStudentIds.includes(s.id) && s.active);

  const [selectedStudentId, setSelectedStudentId] = useState<string>(currentClassStudents[0]?.id || '');
  const [notificationType, setNotificationType] = useState<'attendance' | 'grades' | 'tuition' | 'encouragement' | 'custom'>('grades');
  const [messageTone, setMessageTone] = useState<'warm' | 'professional' | 'serious'>('warm');
  const [customText, setCustomText] = useState('');
  const [copied, setCopied] = useState(false);

  // Sync selectedStudentId when selected class changes
  React.useEffect(() => {
    setSelectedStudentId(currentClassStudents[0]?.id || '');
  }, [selectedClassId, students]);

  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  // Auto-derived statistics of the selected student for the present month
  const derivedStats = useMemo(() => {
    if (!selectedStudentId || !selectedClassId) return null;

    const currentYearMonth = new Date().toISOString().substring(0, 7); // YYYY-MM
    
    // 1. Last recorded score
    const studentScores = scores
      .filter((s) => s.studentId === selectedStudentId && s.classId === selectedClassId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const lastScore = studentScores[0] || null;

    // 2. Attendance rates in current month
    const monthRecords = attendance.filter((a) => {
      if (a.classId !== selectedClassId) return false;
      return a.date.substring(0, 7) === currentYearMonth;
    });

    let present = 0;
    let excused = 0;
    let absent = 0;
    monthRecords.forEach((r) => {
      const state = r.records[selectedStudentId];
      if (state === 'present') present++;
      else if (state === 'absent_excused') excused++;
      else if (state === 'absent_no_excuse') absent++;
    });

    // 3. Tuition due
    const savedPay = tuitionPayments.find(
      (p) =>
        p.classId === selectedClassId &&
        p.studentId === selectedStudentId &&
        p.month === currentYearMonth
    );
    
    const calculatedPay = savedPay ? savedPay.calculatedAmount : (present + absent) * (selectedStudent?.tuitionRate || 150000);
    const isPaid = savedPay ? savedPay.isPaid : false;

    return {
      lastScore,
      present,
      excused,
      absent,
      totalSessions: monthRecords.length,
      tuitionDue: calculatedPay,
      isPaid,
      monthLabel: currentYearMonth.split('-').reverse().join('/'),
    };
  }, [selectedStudentId, selectedClassId, scores, attendance, tuitionPayments, selectedStudent]);

  // Message composer engine
  const composedMessage = useMemo(() => {
    if (!selectedStudent) return 'Vui lòng chọn học sinh để tạo tin nhắn.';

    const studentName = selectedStudent.name;
    const parentName = selectedStudent.parentName;
    const isSelfStudy = parentName === 'Chính chủ';

    const greeting = isSelfStudy
      ? `Chào bạn ${studentName},`
      : `Dạ em chào ${parentName} bé ${studentName} ạ,`;

    const signoff = `\n\nMọi thông tin đóng góp phụ huynh có thể liên hệ trực tiếp với em ạ. Chúc gia đình mình tuần mới nhiều niềm vui!\nThân gửi, giáo viên tiếng Anh của con.`;

    switch (notificationType) {
      case 'attendance': {
        const dateStr = new Date().toLocaleDateString('vi-VN');
        if (messageTone === 'serious') {
          return `${greeting}

Hôm nay ngày ${dateStr}, em xin thông báo bé ${studentName} đã nghỉ học không lý do và không phép. Trước buổi học em chưa nhận được thông tin xin phép nghỉ từ gia đình. 

Phụ huynh vui lòng liên hệ lại với em để xác nhận tình hình của bé nhằm tránh hổng kiến thức buổi học ngày hôm nay. Em cảm ơn ạ!`;
        }
        if (messageTone === 'professional') {
          return `${greeting}

Em xin gửi lịch báo cáo điểm danh ngày ${dateStr} của lớp học. 
Hôm nay bé ${studentName} đã tham gia chuyên cần, đi học đúng giờ và mang đầy đủ sách vở bài tập về nhà. Điểm danh: [CÓ MẶT].

Cảm ơn phụ huynh đã phối hợp đôn đốc bé!`;
        }
        return `${greeting}

Hôm nay bé ${studentName} đi học rất ngoan và chăm chỉ tham gia phát biểu xây dựng bài ạ. Con hòa đồng tốt và hiểu bài rất nhanh. 

Hẹn gặp con vào buổi học tiếp theo nhé ạ!`;
      }

      case 'grades': {
        if (!derivedStats?.lastScore) {
          return `${greeting}

Em xin thông báo hiện con đang học tập rất tích lũy định kỳ, tuy nhiên chưa có dữ liệu điểm kiểm tra mới trong tháng này. 

Em sẽ gửi bảng điểm và bài kiểm tra đánh giá chất lượng cho phụ huynh ngay khi con hoàn thành bài quý tiếp theo ạ.`;
        }

        const score = derivedStats.lastScore.score;
        const testName = derivedStats.lastScore.testName;
        const comment = derivedStats.lastScore.notes || 'Con làm bài cẩn thận và hiểu bài.';

        if (messageTone === 'serious') {
          return `${greeting}

Em xin gửi kết quả thi bài "${testName}" vừa qua của con. Con đạt ${score}/10 điểm. 

Ở bài kiểm tra này, điểm số của con chưa đạt kỳ vọng do con còn một vài lỗi hổng kiến thức lớn và chưa ôn bài kỹ ở nhà. Em rất mong phụ huynh nhắc nhở con dành tối thiểu 15-20 phút tự học mỗi ngày để củng cố lại bài học cũ.`;
        }

        if (messageTone === 'professional') {
          return `${greeting}

Em xin gửi kết quả đánh giá năng lực định kỳ của học viên ${studentName} trong kỳ học này:
- Bài kiểm tra: ${testName}
- Điểm đánh giá: ${score}/10 điểm
- Nhận xét chi tiết: ${comment}

Nhìn chung, con xếp loại học lực tốt, phát huy tốt từ vựng và ngữ pháp cấu trúc bài đã học. Em xin gửi kèm tin nhắn để phụ huynh tiện nắm bắt.`;
        }

        // Default Tone Warm
        return `${greeting}

Hôm nay con có tin vui gửi bố mẹ đây ạ! Bé ${studentName} vừa đạt điểm số rất cao trong bài kiểm tra "${testName}" vừa rồi với điểm số ${score}/10 điểm! 🥰

${comment}
Con học rất thông minh và chăm chỉ, cả lớp hôm nay đều khen ngợi tinh thần học tập của con. Bố mẹ thưởng cho con nhé ạ!`;
      }

      case 'tuition': {
        const limitStr = new Date();
        limitStr.setDate(limitStr.getDate() + 5);
        const limitLabel = limitStr.toLocaleDateString('vi-VN');
        const dueVal = derivedStats?.tuitionDue || 0;
        const monthLabel = derivedStats?.monthLabel || '';

        if (messageTone === 'serious') {
          return `${greeting}

Em xin phép nhắc lịch nộp học phí tháng ${monthLabel} của học viên ${studentName} vẫn chưa được hoàn thành. 
Số học phí cần thanh toán là: ${dueVal.toLocaleString()} VNĐ.

Kính mong phụ huynh vui lòng thanh toán trước ngày ${limitLabel} để em tổng kết sổ sách lớp dạy nhé ạ. Em cảm ơn phụ huynh nhiều!`;
        }

        return `${greeting}

Em xin gửi thông báo cập nhật công nợ học phí khóa học tiếng Anh tháng ${monthLabel} của con ạ.
- Tổng học phí: ${dueVal.toLocaleString()} VNĐ
- Trạng thái thanh toán: ${derivedStats?.isPaid ? 'ĐÃ THU (Quý phụ huynh đã đóng đủ)' : 'CHƯA THANH TOÁN'}

${derivedStats?.isPaid ? 'Em đã nhận đủ học phí của con. Cảm ơn phụ huynh đã đóng sớm!' : 'Phụ huynh vui lòng gửi đóng học phí bằng hình thức chuyển khoản qua tài khoản của giáo viên dạy. Chúc con học tốt!'}`;
      }

      case 'encouragement': {
        return `${greeting}

Em viết tin này để dành lời khen ngợi đặc biệt cho bé ${studentName} trong suốt quá trình học tập dạo gần đây. Con có thái độ học tập rất chủ động, chuẩn bị bài kỹ và luôn hăng hái xung phong dịch bài.

Tuy thi thoảng còn đôi chút rụt rè ở bài tập Nói (Speaking) nhưng con đang tiến bộ từng ngày rất đáng quý. Rất mong phụ huynh ở nhà cùng động viên động lực rèn luyện để con ngày càng tự tin hơn nhé bố mẹ!`;
      }

      case 'custom': {
        return `${greeting}

${customText || '[Phụ huynh vui lòng tự soạn nội dung tin nhắn bổ sung tại cột trái]'}`;
      }

      default:
        return 'Vui lòng chọn loại tin nhắn để tạo truyền đạt.';
    }
  }, [selectedStudent, notificationType, messageTone, customText, derivedStats]);

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(composedMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'attendance': return <UserCheck className="w-5 h-5 text-emerald-600" />;
      case 'grades': return <FileText className="w-5 h-5 text-indigo-600" />;
      case 'tuition': return <MessageSquare className="w-5 h-5 text-amber-600" />;
      default: return <Mail className="w-5 h-5 text-purple-600" />;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="communication-hub-root">
      {/* LEFT PANEL: CHOOSE STUDENT & CUSTOM OPTIONS */}
      <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6" id="comms-config-sidebar">
        <div>
          <h3 className="font-semibold text-slate-800 text-sm mb-3">1. Chọn lớp & học viên</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-450 font-medium mb-1">Lớp dạy</label>
              <select
                id="comms-select-class"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full text-sm font-semibold px-3 py-2 bg-slate-50 border border-slate-150 rounded-lg focus:outline-none"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-450 font-medium mb-1">Học viên đích</label>
              <select
                id="comms-select-student"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                disabled={currentClassStudents.length === 0}
                className="w-full text-sm font-semibold px-3 py-2 bg-slate-50 border border-slate-150 rounded-lg focus:outline-none disabled:opacity-50"
              >
                {currentClassStudents.length > 0 ? (
                  currentClassStudents.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.parentName})</option>
                  ))
                ) : (
                  <option value="">Lớp này chưa có học sinh</option>
                )}
              </select>
            </div>
          </div>
        </div>

        {/* NOTIFICATION TYPE SELECTOR */}
        <div className="space-y-3 pt-3 border-t border-slate-100">
          <h3 className="font-semibold text-slate-800 text-sm">2. Chủ đề thông báo</h3>
          <div className="grid grid-cols-2 gap-2" id="notification-type-buttons">
            {[
              { id: 'grades', label: 'Điểm số & Nhận xét', color: 'border-indigo-100 font-semibold' },
              { id: 'attendance', label: 'Điểm danh hàng ngày', color: 'border-emerald-100' },
              { id: 'tuition', label: 'Nhắc học phí', color: 'border-amber-100' },
              { id: 'encouragement', label: 'Khen ngợi & Cổ vũ', color: 'border-pink-100' },
              { id: 'custom', label: 'Tự biên soạn tự do', color: 'border-slate-100' }
            ].map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => setNotificationType(type.id as any)}
                className={`p-2.5 text-xs text-left border rounded-xl transition-all cursor-pointer ${
                  notificationType === type.id
                    ? 'bg-indigo-600 border-indigo-600 text-white font-bold shadow-sm'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-650'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* TONE CONTROLLER */}
        <div className="space-y-3 pt-3 border-t border-slate-100">
          <h3 className="font-semibold text-slate-800 text-sm">3. Lựa chọn văn phong (Tone)</h3>
          <div className="flex bg-slate-100 p-1 rounded-xl" id="tone-selectors">
            {[
              { id: 'warm', label: '🧸 Ấm áp & Gần gũi' },
              { id: 'professional', label: '👔 Chuyên nghiệp' },
              { id: 'serious', label: '🚨 Nhắc nhở/Khẩn' }
            ].map((tone) => (
              <button
                key={tone.id}
                type="button"
                onClick={() => setMessageTone(tone.id as any)}
                className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${
                  messageTone === tone.id
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tone.label}
              </button>
            ))}
          </div>
        </div>

        {/* CUSTOM TEXT AREA IN CASE OF CUSTOM SELECTOR */}
        {notificationType === 'custom' && (
          <div className="space-y-2 pt-3 border-t border-slate-100">
            <label className="block text-xs font-semibold text-slate-600">Nội dung tin nhắn bổ sung của bạn:</label>
            <textarea
              id="comms-custom-textarea"
              rows={3}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Nhập bất cứ lời nhắn nào bạn muốn soạn gửi phụ huynh xe ôm..."
              className="w-full text-xs p-3 bg-slate-50 border border-slate-250 rounded-xl focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* RIGHT PANEL: COMPILED AUTO FILL MESSAGES */}
      <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6" id="composed-message-viewer">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 bg-white">
          <div className="flex items-center gap-2">
            {getNotificationIcon(notificationType)}
            <div>
              <h3 className="font-semibold text-base text-slate-800">Thông điệp mẫu gửi Zalo/SMS</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Tự động hoàn thành theo thông tin của học sinh</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyMessage}
            id="btn-copy-messaging"
            className={`px-4 py-2 text-xs font-bold rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer shadow-sm ${
              copied
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-indigo-600 border-indigo-650 text-white hover:bg-indigo-750'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" /> Đã sao chép tin nhắn
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" /> Copy Lời nhắn
              </>
            )}
          </button>
        </div>

        {/* Display Message Content */}
        {selectedStudent ? (
          <div className="space-y-4">
            <div className="p-5 bg-slate-50/50 border border-slate-150 rounded-2xl font-normal text-sm leading-relaxed text-slate-800 relative whitespace-pre-wrap font-sans">
              {composedMessage}
            </div>

            {/* Quick action warnings */}
            <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-2 text-xs text-amber-800">
              <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Cách gửi đi: </span>
                Bấm <span className="font-bold">Copy Lời nhắn</span> ở góc phải, sau đó dán (Ctrl+V) thẳng vào khung chat Zalo/SMS với phụ huynh để gửi đi cực kỳ chuyên nghiệp và nhanh gọn!
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400 text-sm">
            Vui lòng tạo lớp học và chọn một học sinh bất kỳ ở cột bên trái để hiển thị thông báo.
          </div>
        )}
      </div>
    </div>
  );
}
