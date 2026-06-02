import React, { useState, useMemo } from 'react';
import { Class, Student, AttendanceRecord, AttendanceStatus, TuitionPayment, ScoreRecord, Expense } from '../types';
import { 
  FileText, 
  Download, 
  Printer, 
  Calendar, 
  CheckSquare, 
  BarChart3, 
  TrendingUp, 
  BookOpen, 
  AlertCircle, 
  Clock, 
  Filter, 
  CheckCircle2, 
  Award, 
  Maximize2,
  Minimize2,
  FileSpreadsheet
} from 'lucide-react';

interface ReportExporterProps {
  classes: Class[];
  students: Student[];
  classStudents: { [classId: string]: string[] };
  attendance: AttendanceRecord[];
  scores: ScoreRecord[];
  tuitionPayments: TuitionPayment[];
  expenses: Expense[];
  teacherName: string;
}

export default function ReportExporter({
  classes,
  students,
  classStudents,
  attendance,
  scores,
  tuitionPayments,
  expenses,
  teacherName
}: ReportExporterProps) {
  // --- STATE FOR FILTERS ---
  const [reportPeriod, setReportPeriod] = useState<'day' | 'month' | 'year' | 'custom'>('month');
  
  const todayStr = useMemo(() => {
    const d = new Date();
    // Use 2026-06-01 to match system local time context
    return "2026-06-01";
  }, []);

  const currentMonthStr = useMemo(() => "2026-06", []);
  const currentYearStr = useMemo(() => "2026", []);

  const [selectedDay, setSelectedDay] = useState<string>(todayStr);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthStr);
  const [selectedYear, setSelectedYear] = useState<string>(currentYearStr);
  const [startDate, setStartDate] = useState<string>("2026-05-01");
  const [endDate, setEndDate] = useState<string>("2026-06-01");

  const [selectedClassId, setSelectedClassId] = useState<string>('all');

  // Toggle report contents
  const [includeAttendance, setIncludeAttendance] = useState<boolean>(true);
  const [includeScores, setIncludeScores] = useState<boolean>(true);
  const [includeFinance, setIncludeFinance] = useState<boolean>(true);
  const [includePedagogical, setIncludePedagogical] = useState<boolean>(true);

  // Full Screen Preview
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);

  // Parse Class Progress & Handover notes from localStorage
  const classProgressRecords = useMemo(() => {
    try {
      const saved = localStorage.getItem('class_assistant_class_progress');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  }, [isPreviewOpen]);

  // Determine actual dates in selection
  const periodLabel = useMemo(() => {
    if (reportPeriod === 'day') {
      return `Ngày ${selectedDay.split('-').reverse().join('/')}`;
    }
    if (reportPeriod === 'month') {
      return `Tháng ${selectedMonth.split('-').reverse().join('/')}`;
    }
    if (reportPeriod === 'year') {
      return `Năm ${selectedYear}`;
    }
    return `Từ ${startDate.split('-').reverse().join('/')} đến ${endDate.split('-').reverse().join('/')}`;
  }, [reportPeriod, selectedDay, selectedMonth, selectedYear, startDate, endDate]);

  const filterDates = useMemo(() => {
    return {
      match: (dateStr: string) => {
        if (!dateStr) return false;
        if (reportPeriod === 'day') {
          return dateStr === selectedDay;
        }
        if (reportPeriod === 'month') {
          return dateStr.substring(0, 7) === selectedMonth;
        }
        if (reportPeriod === 'year') {
          return dateStr.substring(0, 4) === selectedYear;
        }
        // Custom
        return dateStr >= startDate && dateStr <= endDate;
      }
    };
  }, [reportPeriod, selectedDay, selectedMonth, selectedYear, startDate, endDate]);

  // --- DERIVE FILTERED DATA ---
  const activeClasses = useMemo(() => {
    if (selectedClassId === 'all') return classes;
    return classes.filter(c => c.id === selectedClassId);
  }, [classes, selectedClassId]);

  const reportData = useMemo(() => {
    const res: any[] = [];

    activeClasses.forEach((cls) => {
      const studentIds = classStudents[cls.id] || [];
      const clsStudents = students.filter(s => studentIds.includes(s.id));

      // 1. Attendance for this class in this period
      const clsAttendance = attendance.filter(a => a.classId === cls.id && filterDates.match(a.date));
      
      const attendanceStats: { [studentId: string]: { present: number; late: number; excused: number; unexcused: number; unselected: number; total: number } } = {};
      clsStudents.forEach(s => {
        attendanceStats[s.id] = { present: 0, late: 0, excused: 0, unexcused: 0, unselected: 0, total: 0 };
      });

      clsAttendance.forEach(record => {
        clsStudents.forEach(s => {
          const status = record.records[s.id] || 'unselected';
          attendanceStats[s.id].total++;
          if (status === 'present') {
            attendanceStats[s.id].present++;
          } else if (status === 'late') {
            attendanceStats[s.id].late++;
            attendanceStats[s.id].present++; // Late still counts as present session
          } else if (status === 'absent_excused') {
            attendanceStats[s.id].excused++;
          } else if (status === 'absent_no_excuse') {
            attendanceStats[s.id].unexcused++;
          } else {
            attendanceStats[s.id].unselected++;
          }
        });
      });

      // Assemble list of late occurrences with dates for notifications
      const lateOccurrences: Array<{ studentName: string; date: string }> = [];
      clsAttendance.forEach(record => {
        clsStudents.forEach(s => {
          const status = record.records[s.id];
          if (status === 'late') {
            lateOccurrences.push({
              studentName: s.name,
              date: record.date.split('-').reverse().join('/')
            });
          }
        });
      });

      // 2. Scores for this class in this period
      const clsScores = scores.filter(s => s.classId === cls.id && filterDates.match(s.date));
      const studentScores: { [studentId: string]: { list: number[]; avg: number; quizCount: number; testCount: number } } = {};
      clsStudents.forEach(s => {
        studentScores[s.id] = { list: [], avg: 0, quizCount: 0, testCount: 0 };
      });

      clsScores.forEach(scoreRec => {
        if (studentScores[scoreRec.studentId]) {
          studentScores[scoreRec.studentId].list.push(scoreRec.score);
          if (scoreRec.category === 'quiz' || scoreRec.category === 'homework') {
            studentScores[scoreRec.studentId].quizCount++;
          } else {
            studentScores[scoreRec.studentId].testCount++;
          }
        }
      });

      clsStudents.forEach(s => {
        const scoreStats = studentScores[s.id];
        if (scoreStats.list.length > 0) {
          const sum = scoreStats.list.reduce((acc, val) => acc + val, 0);
          scoreStats.avg = Math.round((sum / scoreStats.list.length) * 10) / 10;
        } else {
          scoreStats.avg = -1; // No score
        }
      });

      // 3. Tuition Ledger for this class
      // Because tuition payment is stored monthly (YYYY-MM), we can map filter representation:
      let classTuitionCollected = 0;
      let classTuitionUnpaid = 0;

      clsStudents.forEach(s => {
        if (cls.isOneOnOne) {
          // Calculation based on sessions
          const sessionsNum = attendanceStats[s.id].present;
          const totalAmount = sessionsNum * s.tuitionRate - s.discount;
          const finalAmount = Math.max(0, totalAmount);
          // Check if paid in this month
          const paymentMonthKey = reportPeriod === 'month' ? selectedMonth : todayStr.substring(0, 7);
          const payment = tuitionPayments.find(p => p.classId === cls.id && p.studentId === s.id && p.month === paymentMonthKey);
          if (payment?.isPaid) {
            classTuitionCollected += payment.calculatedAmount || finalAmount;
          } else {
            classTuitionUnpaid += finalAmount;
          }
        } else {
          // Group fixed fees
          const paymentMonthKey = reportPeriod === 'month' ? selectedMonth : todayStr.substring(0, 7);
          const payment = tuitionPayments.find(p => p.classId === cls.id && p.studentId === s.id && p.month === paymentMonthKey);
          if (payment) {
            if (payment.isPaid) {
              classTuitionCollected += payment.calculatedAmount;
            } else {
              classTuitionUnpaid += payment.calculatedAmount;
            }
          } else {
            // Unrecorded payment default to base tuitionRate
            classTuitionUnpaid += s.tuitionRate - s.discount;
          }
        }
      });

      // 4. Pedagogical Progress
      let progresses = null;
      if (classProgressRecords) {
        if (Array.isArray(classProgressRecords)) {
          progresses = classProgressRecords.find((p: any) => p && (p.classId === cls.id || p.id === cls.id));
        } else if (typeof classProgressRecords === 'object') {
          progresses = classProgressRecords[cls.id];
          if (!progresses) {
            const values = Object.values(classProgressRecords);
            progresses = values.find((p: any) => p && (p.classId === cls.id || p.id === cls.id));
          }
        }
      }

      res.push({
        classInfo: cls,
        students: clsStudents,
        attendanceStats,
        lateOccurrences,
        scores: clsScores,
        studentScores,
        tuitionCollected: classTuitionCollected,
        tuitionUnpaid: classTuitionUnpaid,
        progress: progresses,
        totalSessions: clsAttendance.length
      });
    });

    // Classroom financial expenses in selected period
    const periodExpenses = expenses.filter(e => filterDates.match(e.date));
    const totalExpensesAmount = periodExpenses.reduce((sum, item) => sum + item.amount, 0);

    let totalCollected = 0;
    let totalUnpaid = 0;
    res.forEach(item => {
      totalCollected += item.tuitionCollected;
      totalUnpaid += item.tuitionUnpaid;
    });

    return {
      classesReports: res,
      expenses: periodExpenses,
      totalExpensesAmount,
      totalCollected,
      totalUnpaid,
      netProfit: totalCollected - totalExpensesAmount
    };
  }, [
    activeClasses,
    classStudents,
    students,
    attendance,
    scores,
    tuitionPayments,
    expenses,
    filterDates,
    reportPeriod,
    selectedMonth,
    classProgressRecords,
    todayStr
  ]);

  // --- ACTIONS: WORD EXPORT (.doc format) ---
  const handleExportWord = () => {
    let htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>Báo cáo hoạt động học tập ${periodLabel}</title>
        <style>
          body { font-family: 'Arial', sans-serif; line-height: 1.5; color: #333333; padding: 20px; }
          .header { text-align: center; border-bottom: 3px double #1e3a8a; padding-bottom: 10px; margin-bottom: 25px; }
          .title { font-size: 24px; font-weight: bold; color: #1e3a8a; margin: 0; }
          .subtitle { font-size: 14px; color: #666666; margin: 5px 0 0 0; }
          .section-title { font-size: 16px; font-weight: bold; color: #1e3a8a; border-left: 5px solid #1e3a8a; padding-left: 10px; margin-top: 25px; margin-bottom: 12px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
          th { background-color: #f1f5f9; border: 1px solid #cbd5e1; padding: 8px; font-weight: bold; text-align: left; color: #1e293b; }
          td { border: 1px solid #cbd5e1; padding: 8px; vertical-align: top; }
          .card { background-color: #fafafa; border: 1px solid #e2e8f0; border-radius: 6px; padding: 15px; margin-bottom: 15px; }
          .badge-present { color: #15803d; font-weight: bold; }
          .badge-late { color: #b45309; font-weight: bold; }
          .badge-absent { color: #be123c; font-weight: bold; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .footer { margin-top: 40px; text-align: right; font-style: italic; font-size: 12px; }
          .sig-box { margin-top: 40px; float: right; text-align: center; width: 250px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">BÁO CÁO CHI TIẾT TÌNH HÌNH LỚP HỌC</div>
          <div class="subtitle">Chu kỳ báo cáo: ${periodLabel}</div>
          <div class="subtitle">Giáo viên phụ trách: ${teacherName} &bull; Hệ thống EduHome Pro Suite</div>
        </div>

        <div class="card">
          <strong>TÓM TẮT THỐNG KÊ TOÀN DIỆN:</strong><br/>
          - Số lượng lớp học khảo sát: ${reportData.classesReports.length} lớp học.<br/>
          ${includeFinance ? `
          - Tổng thu học phí thực tế: ${reportData.totalCollected.toLocaleString()} đ.<br/>
          - Tổng thu học phí còn dư (chưa đóng): ${reportData.totalUnpaid.toLocaleString()} đ.<br/>
          - Tổng chi hoạt động lớp học: ${reportData.totalExpensesAmount.toLocaleString()} đ.<br/>
          - Lợi nhuận ròng thực hiện: ${reportData.netProfit.toLocaleString()} đ.<br/>
          ` : ''}
        </div>
    `;

    // Loop through classes and append content
    reportData.classesReports.forEach((repo: any) => {
      htmlContent += `
        <div class="section-title">Lớp: ${repo.classInfo.name} (${repo.classInfo.schedule} - Level: ${repo.classInfo.level})</div>
        <p>Sĩ số lớp: <strong>${repo.students.length} học viên</strong> &bull; Tổng số buổi học diễn ra trong kỳ: <strong>${repo.totalSessions} buổi</strong></p>
      `;

      if (includeAttendance && repo.students.length > 0) {
        htmlContent += `
          <h3>1. Báo Cáo Điểm Danh Học Viên</h3>
          <table>
            <thead>
              <tr>
                <th>Học sinh</th>
                <th>Phụ huynh</th>
                <th>Đi học (Có mặt)</th>
                <th>Đi trễ (⏰)</th>
                <th>Nghỉ có phép (🟡)</th>
                <th>Nghỉ không phép (🔴)</th>
                <th>Nghỉ tạm thời (⚪)</th>
              </tr>
            </thead>
            <tbody>
        `;
        repo.students.forEach((s: Student) => {
          const stats = repo.attendanceStats[s.id] || { present: 0, late: 0, excused: 0, unexcused: 0, unselected: 0, total: 0 };
          const lateCount = stats.late || 0;
          const onTimeCount = stats.present - lateCount;
          htmlContent += `
            <tr>
              <td><strong>${s.name}</strong></td>
              <td>${s.parentName} (${s.parentPhone})</td>
              <td class="text-center badge-present">${onTimeCount}</td>
              <td class="text-center badge-late">${lateCount}</td>
              <td class="text-center" style="color: #d97706;">${stats.excused}</td>
              <td class="text-center badge-absent">${stats.unexcused}</td>
              <td class="text-center" style="color: #64748b;">${stats.unselected}</td>
            </tr>
          `;
        });
        htmlContent += `
            </tbody>
          </table>
        `;

        if (repo.lateOccurrences.length > 0) {
          htmlContent += `
            <p>🚨 <strong>Danh sách các buổi học sinh đi trễ cần nhắc nhở kỷ luật:</strong><br/>
            ${repo.lateOccurrences.map((l: any) => `&bull; Học sinh <strong>${l.studentName}</strong> đi muộn ngày ${l.date}`).join('<br/>')}
            </p>
          `;
        }
      }

      if (includeScores && repo.students.length > 0) {
        htmlContent += `
          <h3>2. Báo Cáo Kết Quả Học Tập & Bảng Điểm</h3>
          <table>
            <thead>
              <tr>
                <th>Học sinh</th>
                <th>Điểm trung bình kỳ</th>
                <th>Số bài kiểm tra miệng / Quiz</th>
                <th>Nhận xét đánh giá năng lực</th>
              </tr>
            </thead>
            <tbody>
        `;
        repo.students.forEach((s: Student) => {
          const scoreStats = repo.studentScores[s.id] || { avg: -1, quizCount: 0, testCount: 0 };
          const roundedAvg = scoreStats.avg;
          let rankLabel = 'Chưa làm kiểm tra';
          let color = '#64748b';
          if (roundedAvg >= 8.5) { rankLabel = '🥇 Xuất sắc'; color = '#15803d'; }
          else if (roundedAvg >= 7.5) { rankLabel = '🟢 Giỏi'; color = '#16a34a'; }
          else if (roundedAvg >= 5.0) { rankLabel = '🟡 Trung bình - Khá'; color = '#d97706'; }
          else if (roundedAvg >= 0) { rankLabel = '🔴 Cần nỗ lực bổ trợ'; color = '#be123c'; }

          htmlContent += `
            <tr>
              <td><strong>${s.name}</strong></td>
              <td class="text-center" style="font-weight: bold; color: ${color}; font-size: 14px;">
                ${roundedAvg >= 0 ? `${roundedAvg} / 10` : '—'}
              </td>
              <td class="text-center">${scoreStats.quizCount + scoreStats.testCount} bài</td>
              <td><span style="color: ${color}; font-weight: bold;">${rankLabel}</span>. Học tập tích cực, duy trì sĩ số và ý thức làm bài tập đều đặn.</td>
            </tr>
          `;
        });
        htmlContent += `
            </tbody>
          </table>
        `;
      }

      if (includePedagogical && repo.progress) {
        htmlContent += `
          <h3>3. Tiến Độ Giáo Trình & Báo Cáo Giáo Án</h3>
          <div class="card">
            - Giáo trình sử dụng: <strong>${repo.progress.curriculumId || 'Friends Global'}</strong><br/>
            - Bài học hiện tại: <strong>Unit ${repo.progress.currentUnitId || '1'} - ${repo.progress.currentTopicId || 'Chủ điểm đàm thoại cơ bản'}</strong><br/>
            - Hướng phát triển: Lớp tiếp cận tốt, cải thiện rõ rệt phát âm, hoàn thiện đúng hẹn học trình.<br/>
            ${repo.progress.notes ? `- Nhận xét lưu ý: <em>"${repo.progress.notes}"</em><br/>` : ''}
          </div>
        `;
      }
    });

    if (includeFinance && reportData.expenses.length > 0) {
      htmlContent += `
        <div class="section-title">Nhật ký thu chi & Chi tiêu quỹ lớp</div>
        <table>
          <thead>
            <tr>
              <th>Ngày chi</th>
              <th>Nội dung chi tiêu</th>
              <th>Phân loại</th>
              <th>Số tiền</th>
              <th>Ghi chú</th>
            </tr>
          </thead>
          <tbody>
      `;
      reportData.expenses.forEach((e: Expense) => {
        let catLabel = e.category === 'party' ? 'Liên hoan' :
                       e.category === 'books' ? 'Sách giáo trình' :
                       e.category === 'rewards' ? 'Khen thưởng' : 'Chi phí khác';
        htmlContent += `
          <tr>
            <td>${e.date.split('-').reverse().join('/')}</td>
            <td><strong>${e.title}</strong></td>
            <td>${catLabel}</td>
            <td class="text-right" style="color: #be123c;">-${e.amount.toLocaleString()} đ</td>
            <td>${e.notes || ''}</td>
          </tr>
        `;
      });
      htmlContent += `
          </tbody>
        </table>
      `;
    }

    htmlContent += `
        <div class="footer">
          <p>Báo cáo tạo tự động ngày ${new Date().toLocaleDateString('vi-VN')} vào lúc ${new Date().toLocaleTimeString('vi-VN')}</p>
          <div class="sig-box">
            Giáo viên phụ trách ký tên<br/><br/><br/><br/>
            <strong>${teacherName}</strong>
          </div>
        </div>
      </body>
      </html>
    `;

    // Trigger download of Word-readable application/msword type file directly
    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bao_Cao_EduHome_${reportPeriod}_${selectedMonth || selectedYear}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // --- ACTIONS: EXCEL EXPORT (.csv format) ---
  const handleExportExcel = () => {
    let csvRows: string[] = [];
    
    // Add Report Header
    csvRows.push(`EduHome Pro Teacher Suite - BÁO CÁO CHI TIẾT TÌNH HÌNH LỚP HỌC`);
    csvRows.push(`Chu kỳ báo cáo:;${periodLabel}`);
    csvRows.push(`Giáo viên phụ trách:;${teacherName}`);
    csvRows.push(`Ngày xuất file:;${new Date().toLocaleDateString('vi-VN')} ${new Date().toLocaleTimeString('vi-VN')}`);
    csvRows.push(``); // Blank space

    // Financial Recap
    csvRows.push(`TỔNG HỢP DOANH THU & CHI TIÊU TOÀN PHẦN`);
    csvRows.push(`Số lượng lớp học khảo sát:;${reportData.classesReports.length} lớp`);
    if (includeFinance) {
      csvRows.push(`Tổng doanh thu học phí đã đóng thực tế (đ):;${reportData.totalCollected}`);
      csvRows.push(`Tổng học phí dư luận/Chưa hoàn tất đóng học (đ):;${reportData.totalUnpaid}`);
      csvRows.push(`Tổng chi phí quỹ & hoạt động ngoại khóa (đ):;${reportData.totalExpensesAmount}`);
      csvRows.push(`Lợi nhuận kinh tế thực hiện ròng (đ):;${reportData.netProfit}`);
    }
    csvRows.push(``);

    // Dynamic Class details
    reportData.classesReports.forEach((repo: any) => {
      csvRows.push(`========================================================================`);
      csvRows.push(`LỚP HỌC: ${repo.classInfo.name.toUpperCase()} (Lịch học: ${repo.classInfo.schedule})`);
      csvRows.push(`Sĩ số:;${repo.students.length} học viên; Tổng số buổi đã học diễn ra:;${repo.totalSessions} buổi`);
      csvRows.push(``);

      // Attendance sheet
      if (includeAttendance && repo.students.length > 0) {
        csvRows.push(`BẢNG THỐNG KÊ CHI TIẾT ĐIỂM DANH HỌC VIÊN TRONG KỲ`);
        csvRows.push(`ID Học Sinh;Tên Học viên;Phụ Huynh;Số điện thoại;Số buổi đúng giờ;Số buổi trễ giờ;Vắng có phép;Vắng không phép;Chưa chọn (học sinh xin nghỉ)`);
        
        repo.students.forEach((s: Student) => {
          const stats = repo.attendanceStats[s.id] || { present: 0, late: 0, excused: 0, unexcused: 0, unselected: 0, total: 0 };
          const lateCount = stats.late || 0;
          const onTimeCount = stats.present - lateCount;
          csvRows.push(`${s.id};${s.name};${s.parentName};${s.parentPhone};${onTimeCount};${lateCount};${stats.excused};${stats.unexcused};${stats.unselected}`);
        });
        csvRows.push(``);

        // Late comers summary list
        if (repo.lateOccurrences.length > 0) {
          csvRows.push(`DANH SÁCH CÁC NGÀY ĐI KIỂM SOÁT MUỘN (ĐI TRỄ):`);
          repo.lateOccurrences.forEach((l: any) => {
            csvRows.push(`Học viên:;${l.studentName};đi muộn vào ngày học:;${l.date}`);
          });
          csvRows.push(``);
        }
      }

      // Scores sheet
      if (includeScores && repo.students.length > 0) {
        csvRows.push(`BẢNG TOÀN DIỆN KẾT QUẢ ĐIỂM SỐ & XẾP LOẠI HỌC LỰC`);
        csvRows.push(`Tên Học viên;Điểm số trung bình (Thang 10);Xếp hạng học lực kì này`);
        
        repo.students.forEach((s: Student) => {
          const scoreStats = repo.studentScores[s.id] || { avg: -1, quizCount: 0, testCount: 0 };
          const roundedAvg = scoreStats.avg;
          let rankLabel = 'Chưa kiểm tra';
          if (roundedAvg >= 8.5) rankLabel = 'Xuất sắc';
          else if (roundedAvg >= 7.5) rankLabel = 'Giỏi';
          else if (roundedAvg >= 5.0) rankLabel = 'Trung bình Khá';
          else if (roundedAvg >= 0) rankLabel = 'Cần bù đắp kiến thức';

          csvRows.push(`${s.name};${roundedAvg >= 0 ? roundedAvg : 'Chưa nhập'};${rankLabel}`);
        });
        csvRows.push(``);
      }

      // Pedagogical summary check
      if (includePedagogical && repo.progress) {
        csvRows.push(`BÁO CÁO TIẾN ĐỘ GIÁO TRÌNH LỚP HỌC`);
        csvRows.push(`Mã giáo trình:;${repo.progress.curriculumId || 'Chưa định nghĩa'}`);
        csvRows.push(`Unit học hiện tại:;Unit ${repo.progress.currentUnitId || '1'} (Part: ${repo.progress.currentTopicId || 'Mặc định'})`);
        if (repo.progress.notes) {
          csvRows.push(`Nội dung dặn dò chi tiết:;"${repo.progress.notes.replace(/\n/g, ' ')}"`);
        }
        csvRows.push(``);
      }
    });

    // Expenses accounting csv rows
    if (includeFinance && reportData.expenses.length > 0) {
      csvRows.push(`NỘI DUNG CHI TIÊU QUỸ LỚP HỌC TRONG KỲ`);
      csvRows.push(`Mã chi tiêu;Ngày chi;Nội dung chi;Phân loại;Số tiền (đ);Nhận xét ghi chú`);
      reportData.expenses.forEach((e: Expense) => {
        let catLabel = e.category === 'party' ? 'Liên hoan' :
                       e.category === 'books' ? 'Sách giáo trình' :
                       e.category === 'rewards' ? 'Khen thưởng' : 'Khác';
        csvRows.push(`${e.id};${e.date.split('-').reverse().join('/')};${e.title};${catLabel};-${e.amount};${e.notes || ''}`);
      });
      csvRows.push(``);
    }

    // Convert with appropriate UTF-8 encoding (and BOM so Microsoft Excel processes Vietnamese accents correctly)
    const csvContent = "\uFEFF" + csvRows.join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bao_Cao_EduHome_${reportPeriod}_${selectedMonth || selectedYear}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // --- ACTIONS: PRINT / PDF PREVIEW WRAPPERS ---
  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-8" id="report-exporter-root-container">
      {/* EXPORT CONTROL PANEL WIZARD CARD */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6" id="exporter-controls-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-100 gap-4">
          <div>
            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
              <FileSpreadsheet className="w-5.5 h-5.5 text-indigo-600 animate-pulse" />
              Trung tâm Báo cáo & Xuất file Đa định dạng
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Dễ dàng tạo các tệp thống kê chuyên nghiệp chi tiết từng lớp học để in ấn PDF, gửi quản lý cơ sở, hoặc lưu trữ chỉnh sửa bảng điểm trên Excel/Word.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={handleExportExcel}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              title="Xuất file bảng tính Excel để dễ dàng xử lý điểm số học phí"
            >
              <Download className="w-4 h-4" />
              Xuất Excel (.csv)
            </button>
            <button
              onClick={handleExportWord}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              title="Xuất file văn bản Microsoft Word hỗ trợ chỉnh sửa định dạng và in ấn báo cáo"
            >
              <Download className="w-4 h-4" />
              Xuất Word (.doc)
            </button>
            <button
              onClick={() => setIsPreviewOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Xem bản in PDF
            </button>
          </div>
        </div>

        {/* CONTROLS EXPANDED CONFIGURATIONS */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* FILTER DATES FIELDSET - Column 1 */}
          <div className="md:col-span-5 bg-slate-50/60 p-4.5 rounded-2xl border border-slate-150 space-y-4">
            <span className="text-[10.5px] font-black text-slate-400 uppercase tracking-widest block flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-indigo-500" /> 1. Định hình khung thời gian thống kê:
            </span>

            {/* Selector range buttons */}
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'day', label: 'Hôm nay' },
                { id: 'month', label: 'Tháng' },
                { id: 'year', label: 'Năm' },
                { id: 'custom', label: 'Tự chọn' }
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => setReportPeriod(p.id as any)}
                  className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                    reportPeriod === p.id 
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Inputs based on selection */}
            <div className="space-y-3 pt-1">
              {reportPeriod === 'day' && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Chọn ngày báo cáo:</label>
                  <input
                    type="date"
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold cursor-pointer"
                  />
                </div>
              )}

              {reportPeriod === 'month' && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Chọn tháng báo cáo:</label>
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold cursor-pointer"
                  />
                </div>
              )}

              {reportPeriod === 'year' && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Chọn năm lưu trữ:</label>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold cursor-pointer"
                  >
                    <option value="2026">Năm 2026 (Hiện tại)</option>
                    <option value="2025">Năm 2025</option>
                    <option value="2024">Năm 2024</option>
                  </select>
                </div>
              )}

              {reportPeriod === 'custom' && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Từ ngày:</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl font-medium cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Đến ngày:</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl font-medium cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {/* Class filtering row inside timer */}
              <div>
                <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">2. Chọn phạm vi lớp học:</label>
                <select
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-indigo-750 focus:ring-2 focus:ring-indigo-550 cursor-pointer"
                >
                  <option value="all">📂 Tất cả các lớp ({classes.length} lớp học)</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>
                      🏫 Lớp {c.name} ({c.schedule})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* SCOPE SELECTIONS / INCLUDE FIELDS - Column 2 */}
          <div className="md:col-span-4 bg-slate-50/60 p-4.5 rounded-2xl border border-slate-150 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-[10.5px] font-black text-slate-400 uppercase tracking-widest block flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-indigo-500" /> 3. Các đầu mục báo cáo đính kèm:
              </span>

              <div className="space-y-2.5 pt-1">
                <label className="flex items-center gap-2.5 text-xs text-slate-700 font-semibold cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeAttendance}
                    onChange={(e) => setIncludeAttendance(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-550 cursor-pointer"
                  />
                  Sổ điểm danh (Có mặt, Trễ học, Tạm ngưng)
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 font-semibold cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeScores}
                    onChange={(e) => setIncludeScores(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-550 cursor-pointer"
                  />
                  Bảng điểm trung bình & Học lực tuần/tháng
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 font-semibold cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeFinance}
                    onChange={(e) => setIncludeFinance(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-550 cursor-pointer"
                  />
                  Tài chính (Quỹ thu học phí & Chi tiêu lớp)
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 font-semibold cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includePedagogical}
                    onChange={(e) => setIncludePedagogical(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-550 cursor-pointer"
                  />
                  Tiến trình bài giảng & Hướng giáo trình
                </label>
              </div>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-[10.5px] text-amber-850 flex items-start gap-1 w-full">
              <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <p className="leading-relaxed text-slate-600">
                <strong className="text-amber-800">Khám phá thông thái</strong>: File Excel được tối ưu hóa đặc biệt với dải Byte BOM tiếng Việt để bạn mở trực diện trên Microsoft Excel không bị lỗi phông chữ!
              </p>
            </div>
          </div>

          {/* REAL TIME METRICS STATS CARD PREVIEW - Column 3 */}
          <div className="md:col-span-3 bg-indigo-50/70 p-4.5 rounded-2xl border border-indigo-100 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest block">Xem nhanh chỉ số kỳ:</span>
              <p className="text-xs text-slate-450 mt-0.5 leading-none">Phạm vi: {periodLabel}</p>

              <div className="space-y-3 mt-4">
                <div className="flex justify-between items-end border-b border-indigo-100 pb-1.5">
                  <span className="text-xs text-slate-500 font-semibold">Khảo sát:</span>
                  <span className="text-sm font-black text-indigo-900">{reportData.classesReports.length} lớp học</span>
                </div>
                {includeFinance && (
                  <>
                    <div className="flex justify-between items-end border-b border-indigo-100 pb-1.5">
                      <span className="text-xs text-slate-500 font-semibold">Học phí đã thu:</span>
                      <span className="text-sm font-black text-emerald-700">+{reportData.totalCollected.toLocaleString()}₫</span>
                    </div>
                    <div className="flex justify-between items-end border-b border-indigo-100 pb-1.5">
                      <span className="text-xs text-slate-500 font-semibold">Học phí chưa đóng:</span>
                      <span className="text-xs font-bold text-indigo-700">{reportData.totalUnpaid.toLocaleString()}₫</span>
                    </div>
                    <div className="flex justify-between items-end border-b border-indigo-100 pb-1.5">
                      <span className="text-xs text-slate-500 font-semibold">Chi tiêu hoạt động:</span>
                      <span className="text-sm font-black text-rose-600">-${reportData.totalExpensesAmount.toLocaleString()}₫</span>
                    </div>
                    <div className="flex justify-between items-end">
                      <span className="text-xs text-indigo-900 font-black">Lợi nhuận ròng:</span>
                      <span className="text-sm font-black text-indigo-700 bg-white/80 px-1.5 py-0.5 rounded border border-indigo-200">
                        {reportData.netProfit.toLocaleString()}₫
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              className="w-full mt-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-1 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Bật Xem Trước Báo Cáo
            </button>
          </div>
        </div>
      </div>

      {/* DETAILED STATS IN-APP PREVIEW ROW */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 block" id="in-app-data-preview-cards">
        <h4 className="font-bold text-xs text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-1.5">
          📊 Tổng quan dữ liệu nằm trong tệp báo cáo ({periodLabel}):
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reportData.classesReports.map((repo: any) => (
            <div key={repo.classInfo.id} className="bg-white p-5 rounded-xl border border-slate-100 hover:shadow-xs transition-shadow">
              <div className="flex items-start justify-between border-b border-slate-50 pb-3 mb-3">
                <div>
                  <h5 className="font-bold text-sm text-slate-800">🏫 Lớp {repo.classInfo.name}</h5>
                  <p className="text-[11px] text-slate-400 mt-0.5">Sỹ số gốc: {repo.students.length} học viên &bull; {repo.totalSessions} buổi thống kê</p>
                </div>
                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 border border-indigo-100 rounded">
                  {repo.classInfo.level}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 mb-3.5">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-center">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Học phí tháng</span>
                  <span className="text-xs font-black text-slate-700 mt-1 block">
                    {repo.tuitionCollected > 0 ? `+${(repo.tuitionCollected / 1000000).toFixed(1)}M` : `0₫`}
                  </span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-center">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Đi trễ (⏰)</span>
                  <span className="text-xs font-black text-amber-600 mt-1 block">
                    {repo.lateOccurrences.length} lượt trễ
                  </span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-center">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Điểm TB Lớp</span>
                  <span className="text-xs font-black text-emerald-600 mt-1 block">
                    {(() => {
                      let validCount = 0;
                      let sum = 0;
                      Object.keys(repo.studentScores).forEach(sid => {
                        const scoreObj = repo.studentScores[sid];
                        if (scoreObj && scoreObj.avg >= 0) {
                          sum += scoreObj.avg;
                          validCount++;
                        }
                      });
                      return validCount > 0 ? (sum / validCount).toFixed(1) : '—';
                    })()}
                  </span>
                </div>
              </div>

              {/* Late comers specific warnings to message parents */}
              {repo.lateOccurrences.length > 0 && (
                <div className="p-3 bg-rose-50/50 border border-rose-100 rounded-lg text-[11px] text-slate-600 space-y-1">
                  <span className="font-bold text-rose-700 flex items-center gap-1.5">
                    🚨 Lưu ý học sinh đi trễ ({repo.lateOccurrences.length} buổi):
                  </span>
                  <ul className="list-disc list-inside text-slate-550 pl-0.5 space-y-0.5">
                    {repo.lateOccurrences.map((l: any, idx: number) => (
                      <li key={idx} className="truncate">
                        Bạn <strong className="text-slate-800">{l.studentName}</strong> đi trễ ngày {l.date} (Kỷ luật nhắc nhở).
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* PRINT-READY MODAL PREVIEW OVERLAY */}
      {isPreviewOpen && (
        <div className="fixed inset-0 bg-slate-905/70 z-9999 backdrop-blur-sm flex justify-center items-center p-4 md:p-8 overflow-y-auto no-print" id="print-overlay-preview">
          <div className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col max-h-[90vh]">
            {/* Modal action bar header */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-indigo-600" />
                <h4 className="font-bold text-slate-800 text-sm">Xem trước bản in Báo Cáo ({periodLabel})</h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrintPDF}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Kích hoạt In ấn / In sang PDF
                </button>
                <button
                  onClick={() => setIsPreviewOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 bg-white border border-slate-200 rounded-lg transition-all cursor-pointer"
                  title="Đóng bản xem trước"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Document container representing physical A4 paper flow */}
            <div className="flex-1 overflow-y-auto p-8 bg-slate-100 flex justify-center" id="paper-flow-viewport">
              <div className="w-[100%] max-w-[210mm] bg-white border border-slate-300 shadow-lg p-10 font-sans text-slate-800 text-xs text-left leading-relaxed min-h-[297mm] h-fit" id="printable-area-inner">
                
                {/* Printable Header row */}
                <div className="border-b-4 border-double border-indigo-900 pb-4 mb-6 flex justify-between items-start">
                  <div>
                    <h2 className="text-lg font-black text-indigo-900 tracking-tight">HỆ THỐNG GIÁO DỤC EDUHOME PRO</h2>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black mt-0.5">Học tập hiệu quả - Thống kê vẹn toàn</p>
                    <p className="text-[11px] text-slate-500 mt-2">Giáo viên: <strong>{teacherName}</strong></p>
                  </div>
                  <div className="text-right">
                    <h3 className="text-sm font-black text-slate-700 uppercase">BÁO CÁO HOẠT ĐỘNG CHI TIẾT</h3>
                    <p className="text-[11px] text-slate-500 mt-1">Giai đoạn: <strong>{periodLabel}</strong></p>
                    <p className="text-[10px] text-slate-400 mt-1">Xuất ngày: {new Date().toLocaleDateString('vi-VN')} {new Date().toLocaleTimeString('vi-VN')}</p>
                  </div>
                </div>

                {/* Statistics Box */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Số lượng lớp</span>
                    <strong className="text-sm text-slate-800">{reportData.classesReports.length} lớp học</strong>
                  </div>
                  {includeFinance && (
                    <>
                      <div>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Doanh thu thu</span>
                        <strong className="text-sm text-emerald-600">+{reportData.totalCollected.toLocaleString()}₫</strong>
                      </div>
                      <div>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Chi tiêu quỹ</span>
                        <strong className="text-sm text-rose-600">-${reportData.totalExpensesAmount.toLocaleString()}₫</strong>
                      </div>
                      <div>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Lợi nhuận ròng</span>
                        <strong className="text-sm text-indigo-700">{reportData.netProfit.toLocaleString()}₫</strong>
                      </div>
                    </>
                  )}
                </div>

                {/* Looped classes for printing */}
                <div className="space-y-6">
                  {reportData.classesReports.map((repo: any) => (
                    <div key={repo.classInfo.id} className="space-y-4">
                      <div className="border-b border-slate-300 pb-1.5">
                        <h4 className="text-xs font-bold text-indigo-900 uppercase">
                          🏫 Lớp học: {repo.classInfo.name} ({repo.classInfo.schedule} - Level: {repo.classInfo.level})
                        </h4>
                        <p className="text-[10px] text-slate-450 mt-0.5">Sỹ số sỹ số: {repo.students.length} học sinh &bull; Tổng số buổi học diễn ra trong kỳ: {repo.totalSessions} buổi</p>
                      </div>

                      {/* Print Attendance */}
                      {includeAttendance && repo.students.length > 0 && (
                        <div className="space-y-1.5">
                          <h5 className="font-bold text-[10px] text-slate-450 uppercase tracking-wider">1. Sổ Thống Kê Điểm Danh</h5>
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-slate-100 text-slate-700 font-bold border border-slate-200">
                                <th className="p-1 px-2 border">Học viên</th>
                                <th className="p-1 px-2 border">Thông tin phụ huynh</th>
                                <th className="p-1 px-2 border text-center">Đúng giờ Check</th>
                                <th className="p-1 px-2 border text-center">⏰ Trễ</th>
                                <th className="p-1 px-2 border text-center">🟡 Phép</th>
                                <th className="p-1 px-2 border text-center">🔴 Vắng</th>
                                <th className="p-1 px-2 border text-center">⚪ Chưa</th>
                              </tr>
                            </thead>
                            <tbody>
                              {repo.students.map((s: Student) => {
                                const stats = repo.attendanceStats[s.id] || { present: 0, late: 0, excused: 0, unexcused: 0, unselected: 0, total: 0 };
                                const lateCount = stats.late || 0;
                                const onTimeCount = stats.present - lateCount;
                                return (
                                  <tr key={s.id} className="border hover:bg-slate-50/50">
                                    <td className="p-1 px-2 border font-bold text-slate-800">
                                      <span>{s.name}</span>
                                      {s.status === 'on_leave' && (
                                        <span className="text-[9px] font-bold text-amber-700 bg-amber-50 px-1 py-0.5 rounded border border-amber-100/60 ml-1 font-sans">
                                          Tạm nghỉ
                                        </span>
                                      )}
                                    </td>
                                    <td className="p-1 px-2 border text-slate-500">{s.parentName} ({s.parentPhone})</td>
                                    <td className="p-1 px-2 border text-center text-emerald-700 font-bold">{onTimeCount} b</td>
                                    <td className="p-1 px-2 border text-center text-amber-600 font-bold">{lateCount > 0 ? `${lateCount} b` : '0'}</td>
                                    <td className="p-1 px-2 border text-center text-amber-500">{stats.excused} b</td>
                                    <td className="p-1 px-2 border text-center text-rose-600 font-bold">{stats.unexcused} b</td>
                                    <td className="p-1 px-2 border text-center text-slate-400">{stats.unselected}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>

                          {repo.lateOccurrences.length > 0 && (
                            <div className="bg-amber-50/60 p-2 border border-slate-200 rounded text-[10px] text-slate-600 mt-1">
                              <strong>⏰ Cảnh báo học sinh đến trễ lớp:</strong> Các ngày đi học muộn bao gồm: {repo.lateOccurrences.map((l: any, index: number) => (
                                <span key={index} className="inline-block mr-2">&bull; {l.studentName} ({l.date})</span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Print Scores */}
                      {includeScores && repo.students.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          <h5 className="font-bold text-[10px] text-slate-450 uppercase tracking-wider">2. Thành tích Điểm Số & Đánh Giá Học Lực</h5>
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-slate-100 text-slate-700 font-bold border border-slate-200">
                                <th className="p-1 px-2 border">Học viên</th>
                                <th className="p-1 px-2 border text-center">Điểm Trung Bình (TB)</th>
                                <th className="p-1 px-2 border text-center">Xếp Loại Học Lực Thang Chuẩn</th>
                                <th className="p-1 px-2 border">Tổng số bài kiểm tra diễn ra</th>
                              </tr>
                            </thead>
                            <tbody>
                              {repo.students.map((s: Student) => {
                                const scoreStats = repo.studentScores[s.id] || { avg: -1, quizCount: 0, testCount: 0 };
                                const roundedAvg = scoreStats.avg;
                                let rankLabel = 'Chưa có điểm';
                                let textColor = 'text-slate-450';
                                if (roundedAvg >= 8.5) { rankLabel = '🥇 Xuất sắc / Tiên phong'; textColor = 'text-emerald-700 font-bold'; }
                                else if (roundedAvg >= 7.5) { rankLabel = '🟢 Giỏi / Tiếp thu tốt'; textColor = 'text-green-600 font-bold'; }
                                else if (roundedAvg >= 5.0) { rankLabel = '🟡 Khá / Còn thiếu tập trung'; textColor = 'text-amber-600'; }
                                else if (roundedAvg >= 0) { rankLabel = '🔴 Cần nỗ lực bổ trợ / Kèm cặp'; textColor = 'text-rose-600 font-bold'; }

                                return (
                                  <tr key={s.id} className="border">
                                    <td className="p-1 px-2 border font-bold text-slate-800">
                                      <span>{s.name}</span>
                                      {s.status === 'on_leave' && (
                                        <span className="text-[9px] font-bold text-amber-700 bg-amber-50 px-1 py-0.5 rounded border border-amber-100/60 ml-1 font-sans">
                                          Tạm nghỉ
                                        </span>
                                      )}
                                    </td>
                                    <td className="p-1 px-2 border text-center text-sm font-black text-indigo-750">
                                      {roundedAvg >= 0 ? `${roundedAvg}d` : '—'}
                                    </td>
                                    <td className={`p-1 px-2 border text-center ${textColor}`}>
                                      {rankLabel}
                                    </td>
                                    <td className="p-1 px-2 border text-slate-500">
                                      {scoreStats.quizCount + scoreStats.testCount} bài kiểm tra kì
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* Print Pedagogics / Curriculum details */}
                      {includePedagogical && repo.progress && (
                        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded text-[10px] text-slate-650">
                          📌 <strong>Tiến độ giáo trình</strong>: Giáo trình bộ sách {repo.progress.curriculumId || 'Friends Global'} đang giảng dạy đến <strong className="text-indigo-900">Unit {repo.progress.currentUnitId || '1'} (Chủ điểm: {repo.progress.currentTopicId || 'Mặc định'})</strong>. 
                          {repo.progress.notes && <span className="block mt-1 italic text-slate-500">Ghi chú hướng học: "{repo.progress.notes}"</span>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Print Expenses Ledger */}
                {includeFinance && reportData.expenses.length > 0 && (
                  <div className="space-y-2 mt-6">
                    <div className="border-b border-slate-300 pb-1">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hạ mục: Nhật ký chi tiêu & Quỹ phòng phục vụ học sinh</h4>
                    </div>
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="bg-slate-50 text-slate-700 font-bold border border-slate-200">
                          <th className="p-1 px-2 border">Ngày chi</th>
                          <th className="p-1 px-2 border">Hạ mục nội dung</th>
                          <th className="p-1 px-2 border">Phân loại chi</th>
                          <th className="p-1 px-2 border text-right">Số tiền VNĐ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.expenses.map((e: Expense) => {
                          let catLabel = e.category === 'party' ? 'Liên hoan' :
                                         e.category === 'books' ? 'Sách giáo trình' :
                                         e.category === 'rewards' ? 'Khen thưởng' : 'Phát sinh';
                          return (
                            <tr key={e.id} className="border">
                              <td className="p-1 px-2 border">{e.date.split('-').reverse().join('/')}</td>
                              <td className="p-1 px-2 border font-medium text-slate-800">{e.title}</td>
                              <td className="p-1 px-2 border text-slate-500">{catLabel}</td>
                              <td className="p-1 px-2 border text-right text-rose-600 font-semibold">-${e.amount.toLocaleString()}đ</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Printable Footer Signature Block */}
                <div className="mt-12 pt-6 border-t border-slate-200 flex justify-between items-start text-[10px] text-slate-400">
                  <span>Trang 1 / 1 &bull; Bản in EduHome Pro</span>
                  <div className="text-center w-48 text-slate-700">
                    Ký nhận / Xác thực của Giáo viên<br/>
                    <em className="text-[9px] text-slate-400 font-serif block mt-1">(Ký ghi rõ họ tên)</em>
                    <br/><br/><br/><br/>
                    <strong className="text-slate-900 border-t border-slate-300 pt-1 block">{teacherName}</strong>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
