/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Class, Student, AttendanceRecord, AttendanceStatus, TuitionPayment } from '../types';
import { 
  Check, 
  X, 
  Calendar, 
  DollarSign, 
  Send, 
  Copy, 
  AlertCircle, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  UserCheck, 
  RotateCcw, 
  HelpCircle, 
  History,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Filter,
  Search,
  BookOpen
} from 'lucide-react';

interface AttendanceTrackerProps {
  classes: Class[];
  students: Student[];
  classStudents: { [classId: string]: string[] };
  attendance: AttendanceRecord[];
  tuitionPayments: TuitionPayment[];
  onSaveAttendance: (classId: string, date: string, records: { [studentId: string]: AttendanceStatus }) => void;
  onUpdatePaymentStatus: (classId: string, studentId: string, month: string, isPaid: boolean, notes: string) => void;
  selectedClassId?: string;
  setSelectedClassId?: (classId: string) => void;
}

export default function AttendanceTracker({
  classes,
  students,
  classStudents,
  attendance,
  tuitionPayments,
  onSaveAttendance,
  onUpdatePaymentStatus,
  selectedClassId: propsSelectedClassId,
  setSelectedClassId: propsSetSelectedClassId,
}: AttendanceTrackerProps) {
  
  // Default base config to align preloaded mock records in May 2026
  const currentLocalDateStr = '2026-05-29'; 
  const currentMonthStr = '2026-05';

  const [internalSelectedClassId, setInternalSelectedClassId] = useState<string>(classes[0]?.id || 'all');
  const selectedClassId = propsSelectedClassId !== undefined ? propsSelectedClassId : internalSelectedClassId;
  const setSelectedClassId = propsSetSelectedClassId !== undefined ? propsSetSelectedClassId : setInternalSelectedClassId;

  const [currentWeekBaseDate, setCurrentWeekBaseDate] = useState<string>(currentLocalDateStr);
  const [attendanceSearch, setAttendanceSearch] = useState<string>('');

  // Floating selector card state
  const [activeCellPopup, setActiveCellPopup] = useState<{ studentId: string; date: string } | null>(null);

  // VIEW STATES FOR DETAILED TASKS (Phần 2)
  const [bottomActiveTab, setBottomActiveTab] = useState<'ledger' | 'makeup' | 'search'>('ledger');
  const [historicalFilterStatus, setHistoricalFilterStatus] = useState<AttendanceStatus | 'all'>('all');
  const [historicalSearchTerm, setHistoricalSearchTerm] = useState<string>('');
  const [globalSearchTerm, setGlobalSearchTerm] = useState<string>('');

  const [attendanceMode, setAttendanceMode] = useState<'standard' | 'makeup'>('standard');
  const [makeupStudentId, setMakeupStudentId] = useState<string>('');
  const [makeupDate, setMakeupDate] = useState<string>(currentLocalDateStr);
  const [makeupStatus, setMakeupStatus] = useState<AttendanceStatus>('present');
  const [selectedHistoricalDate, setSelectedHistoricalDate] = useState<string | null>(null);

  // Monday-to-Sunday Date calculation of a target base date
  const getWeekDates = (baseDateStr: string) => {
    const d = new Date(baseDateStr);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    const monday = new Date(d.setDate(diff));
    
    const dates: string[] = [];
    for (let i = 0; i < 7; i++) {
      const nextDay = new Date(monday);
      nextDay.setDate(monday.getDate() + i);
      dates.push(nextDay.toISOString().split('T')[0]);
    }
    return dates;
  };

  const weekDates = useMemo(() => {
    return getWeekDates(currentWeekBaseDate);
  }, [currentWeekBaseDate]);

  const handlePrevWeek = () => {
    const d = new Date(currentWeekBaseDate);
    d.setDate(d.getDate() - 7);
    setCurrentWeekBaseDate(d.toISOString().split('T')[0]);
  };

  const handleNextWeek = () => {
    const d = new Date(currentWeekBaseDate);
    d.setDate(d.getDate() + 7);
    setCurrentWeekBaseDate(d.toISOString().split('T')[0]);
  };

  const handleResetToCurrent = () => {
    setCurrentWeekBaseDate(currentLocalDateStr);
  };

  // Student Roster mapping
  const classStudentIds = useMemo(() => {
    if (selectedClassId === 'all') return [];
    return classStudents[selectedClassId] || [];
  }, [classStudents, selectedClassId]);

  const activeStudents = useMemo(() => {
    if (selectedClassId === 'all') return [];
    return students.filter(
      (s) => classStudentIds.includes(s.id) && s.active
    ).filter(s => s.name.toLowerCase().includes(attendanceSearch.toLowerCase()));
  }, [students, classStudentIds, selectedClassId, attendanceSearch]);

  const onLeaveStudents = useMemo(() => {
    if (selectedClassId === 'all') return [];
    return students.filter(
      (s) => classStudentIds.includes(s.id) && (s.status === 'on_leave')
    );
  }, [students, classStudentIds, selectedClassId]);

  // Handle individual Matrix cell status updates
  const handleSaveCellAttendance = (date: string, studentId: string, status: AttendanceStatus) => {
    if (selectedClassId === 'all') return;

    // Retrieve previous records if any on this date
    const existingRec = attendance.find(a => a.classId === selectedClassId && a.date === date);
    const currentRecords = existingRec ? { ...existingRec.records } : {};

    // Initialize unselected for students not in records to preserve alignment
    if (!existingRec) {
      const idsRaw = classStudents[selectedClassId] || [];
      const classStus = students.filter(s => idsRaw.includes(s.id) && s.active);
      classStus.forEach(s => {
        currentRecords[s.id] = 'unselected';
      });
    }

    currentRecords[studentId] = status;
    onSaveAttendance(selectedClassId, date, currentRecords);
    setActiveCellPopup(null);
  };

  // Helper labels for week dates
  const VIETNAMESE_WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  // Helper mapping of attendance stats icons
  const STATUS_CONFIG: Record<AttendanceStatus, { label: string; icon: string; text: string; bg: string }> = {
    present: { label: 'Có mặt', icon: '🟢', text: 'text-emerald-700 font-bold', bg: 'bg-emerald-50 hover:bg-emerald-100' },
    late: { label: 'Đi trễ', icon: '⏰', text: 'text-amber-600 font-bold', bg: 'bg-amber-50 hover:bg-amber-100' },
    absent_excused: { label: 'Vắng phép', icon: '🟡', text: 'text-yellow-600 font-semibold', bg: 'bg-yellow-50 hover:bg-yellow-100' },
    absent_no_excuse: { label: 'Không phép', icon: '🔴', text: 'text-rose-600 font-bold', bg: 'bg-rose-50 hover:bg-rose-100' },
    unselected: { label: 'Chưa học', icon: '➕', text: 'text-slate-400 font-normal', bg: 'bg-slate-50 hover:bg-slate-100/80 border border-dashed border-slate-200' },
  };

  // Historic Dates recorded in this month
  const recordedHistoricalRecords = useMemo(() => {
    if (selectedClassId === 'all') return [];
    return attendance
      .filter((a) => a.classId === selectedClassId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [attendance, selectedClassId]);

  return (
    <div className="space-y-8 font-sans" id="attendance-tracker-canvas">
      
      {/* CLASS AND BOARD CONTROLS */}
      <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-xs flex flex-col md:flex-row items-center justify-between gap-5" id="attendance-dashboard-filter">
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          <div className="min-w-[200px] w-full sm:w-auto">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Chọn Lớp Điểm Danh</label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full text-xs font-semibold px-4.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600 cursor-pointer text-slate-705"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  🏷️ {cls.name} ({cls.schedule})
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-[220px] flex-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tìm học viên trong lớp</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="w-4 h-4 text-slate-450" />
              </span>
              <input
                type="text"
                placeholder="Tìm nhanh học sinh..."
                value={attendanceSearch}
                onChange={(e) => setAttendanceSearch(e.target.value)}
                className="w-full text-xs pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="bg-indigo-50 border border-indigo-150 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs text-indigo-900 md:max-w-md w-full">
          <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
          <p className="leading-snug">
            Sử dụng <strong>Bảng Điểm Danh Đa Ngày</strong> bên dưới để nhấp chọn bất kỳ ngày nào trong tuần của học viên mà không cần đổi ngày hay lưu thủ công!
          </p>
        </div>
      </div>

      {/* ----------------- PHẦN 1: BẢNG ĐIỂM DANH NHANH ĐA NGÀY (TOP SECTION) ----------------- */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6" id="weekly-rapid-board">
        
        {/* HEADER CONTROLS */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-55 pb-4">
          <div className="text-left space-y-1">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600" />
              BẢNG ĐIỂM DANH THEO TUẦN (MỚI & NHANH NHẤT)
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              Nhấp trực tiếp vào ô tương ứng để thay đổi trạng thái của học viên tức thì.
            </p>
          </div>

          {/* WEEK SELECTOR */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 p-1 rounded-xl">
            <button
              onClick={handlePrevWeek}
              className="p-1 px-2.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-white cursor-pointer active:scale-95 transition-all"
              title="Tuần trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-700 px-2 font-mono">
              {weekDates[0].split('-').reverse().slice(0, 2).join('/')} - {weekDates[6].split('-').reverse().join('/')}
            </span>
            <button
              onClick={handleNextWeek}
              className="p-1 px-2.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-white cursor-pointer active:scale-95 transition-all"
              title="Tuần sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetToCurrent}
              className="p-1 px-2 text-[10px] font-bold text-indigo-650 bg-white hover:bg-indigo-50 border border-slate-150 rounded-lg cursor-pointer ml-1"
              title="Về lại tuần hiện tại"
            >
              Hiện tại
            </button>
          </div>
        </div>

        {/* ATTENDANCE MATRIX */}
        {selectedClassId === 'all' ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400">
            <AlertCircle className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
            <p className="text-xs font-semibold">Vui lòng chọn một lớp cụ thể để sử dụng Bảng Điểm Danh Đa Ngày.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-center border-collapse text-xs" id="attendance-matrix-table">
              <thead>
                <tr className="border-b border-slate-150 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">
                  <th className="py-3 px-4 text-left min-w-[180px] bg-slate-50/50 rounded-l-xl">Học viên</th>
                  {weekDates.map((dateStr, idx) => {
                    const isTodayLocal = dateStr === currentLocalDateStr;
                    return (
                      <th 
                        key={dateStr} 
                        className={`py-3 px-1 text-center font-mono ${
                          isTodayLocal ? 'bg-indigo-50/70 text-indigo-700 rounded-xs border-x border-indigo-200 font-bold' : ''
                        }`}
                      >
                        <span className="block text-slate-450 text-[9px]">{VIETNAMESE_WEEKDAYS[idx]}</span>
                        <span className="block text-slate-850 text-xs mt-0.5">{dateStr.split('-').reverse().slice(0, 2).join('/')}</span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {activeStudents.length > 0 ? (
                  activeStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-slate-55/35">
                      
                      {/* Left student name */}
                      <td className="py-3 px-4 text-left font-semibold text-slate-700" id={`student-row-${student.id}`}>
                        {student.name}
                        <span className="block text-[9px] text-slate-400 font-normal mt-0.5">
                          Đơn giá: {student.tuitionRate.toLocaleString('vi-VN')}₫ • {student.school || 'Trường tự do'}
                        </span>
                      </td>

                      {/* 7 Columns cell matrix */}
                      {weekDates.map((dateStr) => {
                        const rec = attendance.find(a => a.classId === selectedClassId && a.date === dateStr);
                        const status: AttendanceStatus = rec?.records[student.id] || 'unselected';
                        const cfg = STATUS_CONFIG[status];
                        const isPopupOpen = activeCellPopup?.studentId === student.id && activeCellPopup?.date === dateStr;

                        return (
                          <td 
                            key={dateStr} 
                            className="py-3 px-1 cursor-pointer select-none relative"
                            onClick={() => {
                              if (isPopupOpen) {
                                setActiveCellPopup(null);
                              } else {
                                setActiveCellPopup({ studentId: student.id, date: dateStr });
                              }
                            }}
                          >
                            <div className={`p-2 rounded-xl text-center leading-none transition-all flex flex-col items-center justify-center gap-1 mx-auto max-w-[70px] ${cfg.bg}`}>
                              <span className="text-sm shrink-0">{cfg.icon}</span>
                              <span className={`text-[8px] uppercase tracking-wide truncate max-w-full ${cfg.text}`}>
                                {cfg.label}
                              </span>
                            </div>

                            {/* Floating Micro Selector Popup Overlay */}
                            {isPopupOpen && (
                              <div 
                                className="absolute left-1/2 bottom-full z-40 mb-1.5 -translate-x-1/2 bg-white border border-slate-205 rounded-xl p-2 shadow-xl flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {Object.entries(STATUS_CONFIG).map(([statName, val]) => (
                                  <button
                                    key={statName}
                                    type="button"
                                    onClick={() => handleSaveCellAttendance(dateStr, student.id, statName as AttendanceStatus)}
                                    className="p-1 px-2 hover:bg-slate-50 text-[10px] font-bold rounded-lg transition-transform hover:scale-105 active:scale-95 flex items-center gap-1 shrink-0"
                                    title={val.label}
                                  >
                                    <span>{val.icon}</span>
                                    <span className="hidden sm:inline text-slate-655">{val.label}</span>
                                  </button>
                                ))}
                                <button
                                  type="button"
                                  onClick={() => setActiveCellPopup(null)}
                                  className="p-1 text-slate-400 hover:text-slate-600 ml-1 rounded-sm border border-slate-100 hover:bg-slate-50"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            )}

                          </td>
                        );
                      })}

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center py-10 text-slate-400">
                      <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs">Không tìm thấy học sinh đang học hoạt động trong lớp này.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* ----------------- PHẦN 2: CÁC TÁC VỤ CHI TIẾT & TRA CỨU HỌC VIÊN (BOTTOM SECTION) ----------------- */}
      <div className="bg-white rounded-3xl border border-slate-150 shadow-xs p-6 space-y-6" id="attendance-workspace-tabs">
        
        {/* TABS CONTROLS */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b pb-4 border-slate-150 gap-4">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
              <History className="w-5 h-5 col-indigo-600" />
            </span>
            <div>
              <h4 className="text-xs font-bold text-slate-800 tracking-tight uppercase">VÙNG TÁC VỤ CHUYÊN NGHIỆP TRUNG TÂM</h4>
              <p className="text-[11px] text-slate-400 font-medium font-sans">Chọn tab bên dưới để sử dụng sổ nhật lý điểm danh, tra cứu hoặc ghi bù lẻ học viên.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-50 border border-slate-200/60 rounded-2xl w-full md:w-auto">
            <button
              type="button"
              onClick={() => setBottomActiveTab('ledger')}
              className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all active:scale-95 cursor-pointer ${
                bottomActiveTab === 'ledger'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Nhật Ký & Báo Cáo Ngày</span>
            </button>
            <button
              type="button"
              onClick={() => setBottomActiveTab('makeup')}
              className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all active:scale-95 cursor-pointer ${
                bottomActiveTab === 'makeup'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Ghi Học Bù Lẻ</span>
            </button>
            <button
              type="button"
              onClick={() => setBottomActiveTab('search')}
              className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all active:scale-95 cursor-pointer ${
                bottomActiveTab === 'search'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Tra Cứu Học Viên Xuyên Lớp</span>
            </button>
          </div>
        </div>

        {/* TAB CONTENTS */}
        
        {/* TAB 1: SỔ NHẬT KÝ & BỘ LỌC BÁO CÁO */}
        {bottomActiveTab === 'ledger' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="attendance-detailed-ledger-tab">
            {/* Left column: Quick log lists selector */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Chọn ngày chụp điểm danh</span>
                <span className="text-[10px] font-bold text-indigo-650 bg-indigo-50 px-2.5 py-0.5 rounded-full font-mono">
                  {recordedHistoricalRecords.length} ngày đã chụp
                </span>
              </div>

              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {recordedHistoricalRecords.length > 0 ? (
                  recordedHistoricalRecords.map((item) => {
                    const totalAttended = Object.values(item.records).filter(st => st === 'present' || st === 'late').length;
                    const totalAbsent = Object.values(item.records).filter(st => st === 'absent_excused' || st === 'absent_no_excuse').length;
                    const isSelected = selectedHistoricalDate === item.date;

                    return (
                      <button
                        key={`${item.classId}-${item.date}`}
                        onClick={() => {
                          setSelectedHistoricalDate(isSelected ? null : item.date);
                          setHistoricalFilterStatus('all'); // reset filter status on change
                          setHistoricalSearchTerm('');
                        }}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                          isSelected 
                            ? 'bg-indigo-50 border-indigo-300 text-indigo-750 shadow-2xs' 
                            : 'bg-white border-slate-150 hover:bg-slate-50 text-slate-755'
                        }`}
                      >
                        <div className="space-y-1">
                          <span className="font-bold text-slate-800 font-mono text-xs block">
                            📅 Ngày {item.date.split('-').reverse().join('/')}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium block">
                            Lớp: <span className="font-semibold text-slate-600">{classes.find(c => c.id === item.classId)?.name || 'Lớp học'}</span>
                          </span>
                        </div>
                        <div className="text-right text-[10px] font-bold font-mono space-y-1">
                          <span className="text-emerald-700 block bg-emerald-50 px-2 py-1 rounded-lg">🟢 {totalAttended} Đi học</span>
                          <span className="text-rose-700 block bg-rose-50 px-2 py-1 rounded-lg">🔴 {totalAbsent} Vắng</span>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-205 rounded-2xl text-slate-400 text-xs">
                    <History className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
                    Không tìm thấy dữ liệu điểm danh đã lưu nào cho lớp này.
                  </div>
                )}
              </div>
            </div>

            {/* Right column: Interactive Ledger Daily Viewer & Status Filter */}
            <div className="lg:col-span-7 space-y-4">
              {selectedHistoricalDate ? (
                (() => {
                  const targetRec = recordedHistoricalRecords.find(r => r.date === selectedHistoricalDate);
                  if (!targetRec) return null;

                  // Get list of student objects in the record
                  const studentsInRecord = Object.keys(targetRec.records).map(stuId => {
                    const studentObj = students.find(s => s.id === stuId);
                    const statusVal = targetRec.records[stuId] as AttendanceStatus;
                    return {
                      id: stuId,
                      name: studentObj?.name || stuId,
                      school: studentObj?.school || 'Trường tự do',
                      tuitionRate: studentObj?.tuitionRate || 0,
                      phoneNumber: studentObj?.parentPhone || 'Trực tiếp',
                      status: statusVal,
                    };
                  });

                  // Calculate counters for stats badges
                  const countAll = studentsInRecord.length;
                  const countPresent = studentsInRecord.filter(s => s.status === 'present').length;
                  const countLate = studentsInRecord.filter(s => s.status === 'late').length;
                  const countExcused = studentsInRecord.filter(s => s.status === 'absent_excused').length;
                  const countUnexcused = studentsInRecord.filter(s => s.status === 'absent_no_excuse').length;

                  // Apply search and status filters
                  const filteredRecordList = studentsInRecord.filter(s => {
                    const matchSearch = s.name.toLowerCase().includes(historicalSearchTerm.toLowerCase());
                    const matchStatus = historicalFilterStatus === 'all' || s.status === historicalFilterStatus;
                    return matchSearch && matchStatus;
                  });

                  // WhatsApp/Zalo Report template generator
                  const handleCopyDailyZaloReport = () => {
                    const classNameVal = classes.find(c => c.id === targetRec.classId)?.name || 'Lớp';
                    const readableDate = selectedHistoricalDate.split('-').reverse().join('/');
                    let text = `📢 BÁO CÁO ĐIỂM DANH LỚP SỸ SỐ [${classNameVal}] - NGÀY ${readableDate}\n`;
                    text += `-----------------------------------------\n`;
                    text += `📌 Tổng số học sinh: ${countAll} học viên\n`;
                    text += `✅ Có mặt: ${countPresent}\n`;
                    text += `⏰ Đi muộn: ${countLate}\n`;
                    text += `🟡 Vắng phép: ${countExcused}\n`;
                    text += `🔴 Vắng không phép: ${countUnexcused}\n`;
                    text += `-----------------------------------------\n`;
                    text += `📋 DANH SÁCH CHI TIẾT PHÁT SINH:\n`;
                    
                    const absentStus = studentsInRecord.filter(s => s.status.startsWith('absent') || s.status === 'late');
                    if (absentStus.length > 0) {
                      absentStus.forEach((s, idx) => {
                        const label = s.status === 'late' ? '⏰ Đi muộn' : s.status === 'absent_excused' ? '🟡 Vắng phép' : '🔴 Không phép';
                        text += `${idx + 1}. Học sinh ${s.name}: ${label}\n`;
                      });
                    } else {
                      text += `🎉 100% Học sinh đi học chuyên cần đầy đủ!\n`;
                    }
                    text += `\nTrân trọng thông báo tới toàn thể phụ huynh! ❤️`;

                    navigator.clipboard.writeText(text);
                    alert("Đã sao chép báo cáo điểm danh Zalo của ngày " + readableDate + " thành công!");
                  };

                  return (
                    <div className="bg-slate-50/50 rounded-2xl border border-slate-150 p-5 space-y-4 shadow-2xs animation-fadeIn" id="daily-ledger-detail-panel">
                      
                      {/* Details Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-3 border-slate-200/80 gap-3">
                        <div>
                          <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest font-mono">Đang xem báo cáo ngày</span>
                          <h4 className="text-sm font-black text-slate-800 font-mono mt-0.5">📅 {selectedHistoricalDate.split('-').reverse().join('/')}</h4>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleCopyDailyZaloReport}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 font-bold text-[11px] rounded-lg border border-indigo-150 hover:bg-indigo-100 transition-all active:scale-95 cursor-pointer"
                            title="Sao chép báo cáo để gửi qua Zalo, WhatsApp, Messenger..."
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Báo cáo Zalo</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedHistoricalDate(null)}
                            className="text-xs font-bold text-rose-500 hover:text-rose-700 px-2"
                          >
                            Đóng ✕
                          </button>
                        </div>
                      </div>

                      {/* Filter Badges Row */}
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Lọc theo trạng thái báo cáo</span>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            onClick={() => setHistoricalFilterStatus('all')}
                            className={`px-2.5 py-1.5 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                              historicalFilterStatus === 'all'
                                ? 'bg-slate-800 text-white border-slate-800 shadow-xs'
                                : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-205'
                            }`}
                          >
                            Tất cả ({countAll})
                          </button>
                          <button
                            onClick={() => setHistoricalFilterStatus('present')}
                            className={`px-2.5 py-1.5 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                              historicalFilterStatus === 'present'
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-150 hover:bg-emerald-100'
                            }`}
                          >
                            🟢 Có mặt ({countPresent})
                          </button>
                          <button
                            onClick={() => setHistoricalFilterStatus('late')}
                            className={`px-2.5 py-1.5 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                              historicalFilterStatus === 'late'
                                ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                                : 'bg-amber-50 text-amber-700 border-amber-150 hover:bg-amber-100'
                            }`}
                          >
                            ⏰ Đi trễ ({countLate})
                          </button>
                          <button
                            onClick={() => setHistoricalFilterStatus('absent_excused')}
                            className={`px-2.5 py-1.5 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                              historicalFilterStatus === 'absent_excused'
                                ? 'bg-yellow-500 text-white border-yellow-500 shadow-xs'
                                : 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-105'
                            }`}
                          >
                            🟡 Vắng phép ({countExcused})
                          </button>
                          <button
                            onClick={() => setHistoricalFilterStatus('absent_no_excuse')}
                            className={`px-2.5 py-1.5 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                              historicalFilterStatus === 'absent_no_excuse'
                                ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                                : 'bg-rose-50 text-rose-700 border-rose-150 hover:bg-rose-100'
                            }`}
                          >
                            🔴 Không phép ({countUnexcused})
                          </button>
                        </div>
                      </div>

                      {/* Internal quick search inside selected date list */}
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-450">
                          <Search className="w-3.5 h-3.5" />
                        </span>
                        <input
                          type="text"
                          placeholder="Lọc tên học sinh ngày hôm nay..."
                          value={historicalSearchTerm}
                          onChange={(e) => setHistoricalSearchTerm(e.target.value)}
                          className="w-full text-xs pl-8 pr-3.5 py-2.5 bg-white border border-slate-205 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-55"
                        />
                      </div>

                      {/* Display students on this date */}
                      <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                        {filteredRecordList.length > 0 ? (
                          filteredRecordList.map((st) => {
                            const cfg = STATUS_CONFIG[st.status];
                            return (
                              <div key={st.id} className="flex items-center justify-between text-xs p-2.5 border border-slate-200/60 bg-white rounded-xl shadow-3xs group">
                                <div className="space-y-0.5 text-left">
                                  <span className="font-bold text-slate-800">{st.name}</span>
                                  <span className="block text-[9px] text-slate-400 font-medium">SĐT: {st.phoneNumber} • {st.school}</span>
                                </div>
                                
                                {/* Quick status updates on the fly! */}
                                <div className="flex items-center gap-2">
                                  <select
                                    value={st.status}
                                    onChange={(e) => handleSaveCellAttendance(selectedHistoricalDate, st.id, e.target.value as AttendanceStatus)}
                                    className="bg-slate-50 border border-slate-200 text-[10px] font-bold rounded px-1.5 py-0.5 text-slate-705 focus:outline-none cursor-pointer"
                                  >
                                    <option value="present">🟢 Có mặt</option>
                                    <option value="late">⏰ Đi trễ</option>
                                    <option value="absent_excused">🟡 Vắng phép</option>
                                    <option value="absent_no_excuse">🔴 Không phép</option>
                                    <option value="unselected">➕ Chưa học</option>
                                  </select>

                                  <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${cfg.text} bg-slate-50 border border-slate-100 hidden sm:inline-block`}>
                                    {cfg.icon} {cfg.label}
                                  </span>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-center py-6 text-slate-450 text-xs">
                            Không có học viên nào khớp với bộ lọc.
                          </div>
                        )}
                      </div>

                    </div>
                  );
                })()
              ) : (
                <div className="flex flex-col items-center justify-center py-16 bg-slate-50/50 border border-dashed border-slate-200 rounded-3xl text-slate-400 text-center px-4 self-stretch h-full min-h-[300px]">
                  <Calendar className="w-10 h-10 text-indigo-400 mb-2 shrink-0 animate-pulse" />
                  <h5 className="font-bold text-slate-600 text-xs uppercase mb-1">Báo cáo & Sổ điểm danh ngày</h5>
                  <p className="text-[11px] text-slate-450 max-w-sm leading-relaxed font-medium">
                    Vui lòng <strong>chọn một ngày đã chụp điểm danh</strong> bên trái để xem sỹ số học viên thực tế, lọc tìm kiếm học viên theo trạng thái, chỉnh sửa trạng thái điểm danh tức thì hoặc gửi báo cáo sỹ số qua Zalo!
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Ghi Điểm Danh học bù lẻ */}
        {bottomActiveTab === 'makeup' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animation-fadeIn" id="attendance-makeup-workspace-tab">
            
            {/* Form */}
            <div className="lg:col-span-12 space-y-4">
              <div className="p-4 bg-emerald-50 text-emerald-850 text-xs border border-emerald-100 rounded-2xl flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <div className="space-y-1 text-left">
                  <span className="font-bold">Học Bù / Điểm danh ngẫu nhiên ngoài lịch thường nhật</span>
                  <p className="leading-relaxed text-slate-655 font-medium">
                    Cho phép giáo viên nhanh chóng chèn bù điểm danh cho một học sinh bất kỳ vào bất kỳ ngày nào trong năm học mà không cần tạo lịch lớp bổ sung.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="text-left">
                  <label className="block text-xs font-semibold text-slate-650 mb-1">Lựa chọn học sinh học bù lẻ *</label>
                  <select
                    value={makeupStudentId}
                    onChange={(e) => setMakeupStudentId(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-205 rounded-xl focus:outline-none focus:bg-white"
                  >
                    <option value="">-- Chọn học sinh toàn diện --</option>
                    {students.filter(s => s.active).map(st => {
                      const parentClsName = classes.find(c => classStudents[c.id]?.includes(st.id))?.name || 'Vãng lai';
                      return (
                        <option key={st.id} value={st.id}>{st.name} (Lớp: {parentClsName})</option>
                      );
                    })}
                  </select>
                </div>

                <div className="text-left">
                  <label className="block text-xs font-semibold text-slate-655 mb-1">Ngày tham gia học bù *</label>
                  <input
                    type="date"
                    value={makeupDate}
                    onChange={(e) => setMakeupDate(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-205 rounded-xl focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t pt-4 border-slate-100 text-left">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-600">Trạng thái điểm danh học bù</label>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(STATUS_CONFIG).filter(([k]) => k !== 'unselected').map(([k, v]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setMakeupStatus(k as AttendanceStatus)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer active:scale-95 transition-all flex items-center gap-1 ${
                          makeupStatus === k
                            ? 'bg-indigo-650 border-indigo-600 text-white shadow-xs'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span>{v.icon}</span> <span>{v.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!makeupStudentId) {
                      alert("Vui lòng lựa chọn 1 học sinh.");
                      return;
                    }
                    // Find a class this student belongs to, to save the record under that class!
                    const classIdWithStu = Object.keys(classStudents).find(cid => classStudents[cid]?.includes(makeupStudentId));
                    if (!classIdWithStu) {
                      alert("Không thể tìm thấy lớp chính của học viên này. Hãy đăng ký lớp học cho học viên trước.");
                      return;
                    }

                    // Retrieve previous records if any on this date
                    const existingRec = attendance.find(a => a.classId === classIdWithStu && a.date === makeupDate);
                    const currentRecords = existingRec ? { ...existingRec.records } : {};

                    currentRecords[makeupStudentId] = makeupStatus;
                    onSaveAttendance(classIdWithStu, makeupDate, currentRecords);
                    
                    alert(`Đã hoàn tất lưu học bù cho học viên (${students.find(s=>s.id===makeupStudentId)?.name}) ngày ${makeupDate}!`);
                    setMakeupStudentId('');
                  }}
                  className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs shrink-0 self-end transition-all active:scale-95 cursor-pointer"
                >
                  Ghi danh học bù
                </button>
              </div>

              {/* On-leave block inside makeup */}
              {onLeaveStudents.length > 0 && (
                <div className="mt-4 p-4.5 bg-amber-50/50 rounded-2xl border border-amber-100 text-left" id="on-leave-students-tracker-sidebar">
                  <h5 className="text-[11px] font-bold text-amber-900 uppercase tracking-wide flex items-center gap-1.5 mb-2">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Học viên tạm nghỉ dài hạn ({onLeaveStudents.length})</span>
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px] text-slate-705">
                    {onLeaveStudents.map((stu) => (
                      <div key={stu.id} className="p-2.5 bg-white border border-amber-100/50 rounded-xl flex items-center justify-between">
                        <span className="font-bold text-slate-800">{stu.name}</span>
                        <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">Nghỉ hè</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: TRA CỨU HỌC VIÊN TOÀN TRUNG TÂM */}
        {bottomActiveTab === 'search' && (
          <div className="space-y-4 animation-fadeIn text-left" id="attendance-global-search-tab">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-3 border-slate-100">
              <div>
                <h5 className="text-xs font-bold text-slate-850 uppercase tracking-wider">Tra cứu học sinh xuyên tất cả lớp học</h5>
                <span className="text-[11px] text-slate-400 mt-0.5 block font-medium">Nhập tên bất kỳ học viên nào để xem chi tiết buổi học, tình trạng điểm danh tháng qua và thông tin liên hệ.</span>
              </div>
              
              <div className="relative min-w-[280px]">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-450">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Nhập tên học sinh toàn hệ thống..."
                  value={globalSearchTerm}
                  onChange={(e) => setGlobalSearchTerm(e.target.value)}
                  className="w-full text-xs pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-205 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-100"
                />
              </div>
            </div>

            {/* Results */}
            {globalSearchTerm.trim().length > 0 ? (
              (() => {
                const matchedList = students.filter(s => s.name.toLowerCase().includes(globalSearchTerm.toLowerCase()));
                if (matchedList.length > 0) {
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {matchedList.map(st => {
                        // Find class
                        const targetClassId = Object.keys(classStudents).find(cid => classStudents[cid]?.includes(st.id)) || '';
                        const targetClass = classes.find(c => c.id === targetClassId);

                        // Calculate attendance counters for this student in all records
                        let presentsCount = 0;
                        let latesCount = 0;
                        let excusedCount = 0;
                        let unexcusedCount = 0;

                        attendance.forEach(rec => {
                          const status = rec.records[st.id];
                          if (status === 'present') presentsCount++;
                          else if (status === 'late') latesCount++;
                          else if (status === 'absent_excused') excusedCount++;
                          else if (status === 'absent_no_excuse') unexcusedCount++;
                        });

                        return (
                          <div key={st.id} className="bg-slate-50/55 p-4.5 rounded-2xl border border-slate-200/85 hover:bg-slate-50 transition-all flex flex-col justify-between gap-4">
                            <div className="flex items-start justify-between">
                              <div className="space-y-1">
                                <span className={`inline-block text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                                  st.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                                }`}>
                                  {st.active ? '🟢 Đang Học' : '🟡 Nghỉ Hè'}
                                </span>
                                <h6 className="font-extrabold text-slate-800 text-sm mt-1">{st.name}</h6>
                                <p className="text-[10px] text-slate-450 font-medium">🏫 {st.school || 'Trường tự do'} • SĐT: <span className="font-bold text-slate-700">{st.parentPhone || 'Trực tiếp'}</span></p>
                              </div>

                              <div className="text-right">
                                <span className="text-[9px] font-bold text-slate-450 block uppercase font-mono">Lớp Sinh Hoạt</span>
                                <span className="text-xs font-bold text-indigo-750 block bg-indigo-50 px-2.5 py-1 rounded-xl border border-indigo-105 mt-1 cursor-pointer hover:bg-indigo-100 transition-colors" onClick={() => {
                                  if (targetClassId) {
                                    setSelectedClassId(targetClassId);
                                    setBottomActiveTab('ledger');
                                  }
                                }}>
                                  {targetClass ? `🏷️ ${targetClass.name}` : 'Chưa xếp lớp'}
                                </span>
                              </div>
                            </div>

                            {/* Stat counts row */}
                            <div className="bg-white border border-slate-205 p-3 rounded-xl">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-2 font-mono">Thống Kê Chuyên Cần Toàn Gian</span>
                              <div className="grid grid-cols-4 divide-x divide-slate-100 text-center">
                                <div>
                                  <span className="block text-xs font-black text-emerald-600 font-mono">{presentsCount}</span>
                                  <span className="block text-[8px] text-slate-400 font-bold uppercase mt-0.5">Có mặt</span>
                                </div>
                                <div>
                                  <span className="block text-xs font-black text-amber-500 font-mono">{latesCount}</span>
                                  <span className="block text-[8px] text-slate-400 font-bold uppercase mt-0.5">Đi trễ</span>
                                </div>
                                <div>
                                  <span className="block text-xs font-black text-yellow-500 font-mono">{excusedCount}</span>
                                  <span className="block text-[8px] text-slate-400 font-bold uppercase mt-0.5">Có phép</span>
                                </div>
                                <div>
                                  <span className="block text-xs font-black text-rose-500 font-mono">{unexcusedCount}</span>
                                  <span className="block text-[8px] text-slate-400 font-bold uppercase mt-0.5">Vắng</span>
                                </div>
                              </div>
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  );
                } else {
                  return (
                    <div className="text-center py-10 text-slate-450 text-xs">
                      Không tìm thấy học sinh nào khớp với từ khoá "<strong>{globalSearchTerm}</strong>".
                    </div>
                  );
                }
              })()
            ) : (
              <div className="text-center py-12 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs">
                💡 Hãy nhập tên học sinh vào ô tìm kiếm ở trên để tra tra cứu tức thì hồ sơ học viên trên tất cả lớp!
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
