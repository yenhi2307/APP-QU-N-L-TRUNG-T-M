/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Class, Student, ScoreRecord, ScoreCategory } from '../types';
import { Plus, Trash2, Award, TrendingUp, BookOpen, AlertCircle, Calendar, FileText, Camera, Upload, Image as ImageIcon, Eye, X, Check, Video } from 'lucide-react';

interface ProgressTrackerProps {
  classes: Class[];
  students: Student[];
  classStudents: { [classId: string]: string[] };
  scores: ScoreRecord[];
  onAddScore: (score: Omit<ScoreRecord, 'id'>) => void;
  onDeleteScore: (scoreId: string) => void;
}

export default function ProgressTracker({
  classes,
  students,
  classStudents,
  scores,
  onAddScore,
  onDeleteScore,
}: ProgressTrackerProps) {
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');
  
  const classStudentIds = classStudents[selectedClassId] || [];
  const classStudentsList = students.filter((s) => classStudentIds.includes(s.id));
  
  const [selectedStudentId, setSelectedStudentId] = useState<string>(classStudentsList[0]?.id || '');

  // Auto-sync select student if class changes
  React.useEffect(() => {
    setSelectedStudentId(classStudentsList[0]?.id || '');
  }, [selectedClassId, students]);

  // Form states for Recording score
  const [testName, setTestName] = useState('');
  const [testScore, setTestScore] = useState('');
  const [testCategory, setTestCategory] = useState<ScoreCategory>('quiz');
  const [testNotes, setTestNotes] = useState('');
  const [testDate, setTestDate] = useState(new Date().toISOString().split('T')[0]);
  const [isAddingScore, setIsAddingScore] = useState(false);

  // States for uploading/taking achievement photos
  const [achievementPhoto, setAchievementPhoto] = useState<string>('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Clean up camera stream on unmount or when camera deactivated
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleStartCamera = async () => {
    setCameraError('');
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error('Camera access failed:', err);
      setCameraError('Không thể khởi chạy máy ảnh. Bạn có thể chọn file ảnh tải lên trực tiếp.');
      setIsCameraActive(false);
    }
  };

  const handleStopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const handleCapturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      // Use original video resolution rather than styling width
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        try {
          // JPEG compression to save localStorage space (0.7 quality is standard and compact)
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          setAchievementPhoto(dataUrl);
        } catch (e) {
          console.error('Failed to convert canvas to data URL:', e);
        }
      }
      handleStopCamera();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAchievementPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Retrieve scores of the selected student sorted by date
  const studentScores = useMemo(() => {
    if (!selectedStudentId) return [];
    return scores
      .filter((s) => s.studentId === selectedStudentId && s.classId === selectedClassId)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [scores, selectedStudentId, selectedClassId]);

  // GPA metrics calculation
  const stats = useMemo(() => {
    if (studentScores.length === 0) return { gpa: 0, highest: 0, status: 'Chưa có điểm' };
    const total = studentScores.reduce((acc, curr) => acc + curr.score, 0);
    const gpa = Number((total / studentScores.length).toFixed(2));
    const highest = Math.max(...studentScores.map((s) => s.score));
    
    let status = 'Trung bình';
    if (gpa >= 9.0) status = 'Xuất sắc ⭐';
    else if (gpa >= 8.0) status = 'Giỏi 🥇';
    else if (gpa >= 6.5) status = 'Khá 👍';
    else if (gpa >= 5.0) status = 'Cần cố gắng 📝';
    else status = 'Yếu ⛔';

    return { gpa, highest, status };
  }, [studentScores]);

  // Handle Recording New Score
  const handleRecordScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testName.trim() || !testScore || !selectedStudentId || !selectedClassId) return;

    onAddScore({
      studentId: selectedStudentId,
      classId: selectedClassId,
      date: testDate,
      testName: testName,
      score: Number(testScore),
      category: testCategory,
      notes: testNotes,
      achievementPhoto: achievementPhoto || undefined,
    });

    setTestName('');
    setTestScore('');
    setTestCategory('quiz');
    setTestNotes('');
    setAchievementPhoto('');
    handleStopCamera();
    setIsAddingScore(false);
  };

  const currentStudent = students.find((s) => s.id === selectedStudentId);

  // Drawing progress line inside SVG
  const svgWidth = 500;
  const svgHeight = 200;
  const padding = 30;

  const pointsString = useMemo(() => {
    if (studentScores.length < 2) return '';
    const xStep = (svgWidth - padding * 2) / (studentScores.length - 1);
    
    return studentScores
      .map((score, index) => {
        const x = padding + index * xStep;
        // Map score 0-10 into SVG Y axis (10 at padding, 0 at height - padding)
        const y = svgHeight - padding - (score.score / 10) * (svgHeight - padding * 2);
        return `${x},${y}`;
      })
      .join(' ');
  }, [studentScores, svgWidth, svgHeight, padding]);

  const chartNodes = useMemo(() => {
    if (studentScores.length === 0) return [];
    const xStep = studentScores.length > 1 ? (svgWidth - padding * 2) / (studentScores.length - 1) : 0;
    
    return studentScores.map((score, index) => {
      const x = studentScores.length > 1 ? padding + index * xStep : svgWidth / 2;
      const y = svgHeight - padding - (score.score / 10) * (svgHeight - padding * 2);
      
      const dateFormatted = score.date.split('-').reverse().slice(0, 2).join('/'); // DD/MM

      return {
        x,
        y,
        score: score.score,
        name: score.testName,
        date: dateFormatted,
      };
    });
  }, [studentScores, svgWidth, svgHeight, padding]);

  const getCategoryLabel = (cat: ScoreCategory) => {
    switch (cat) {
      case 'quiz': return 'Từ vựng/Mini Quiz';
      case 'midterm': return 'Kiểm tra giữa kỳ';
      case 'final': return 'Thi cuối kỳ';
      case 'homework': return 'Bài tập về nhà';
      case 'skill': return 'Bài kiểm tra kỹ năng';
      default: return 'Khác';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="progress-tracker-root">
      {/* SENSITIVE HEADER CONTROLS */}
      <div className="lg:col-span-12 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6" id="progress-configs">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">1. Chọn lớp dạy để cập nhật</label>
          <select
            id="select-progress-class"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full text-sm font-semibold px-4 py-2.5 bg-slate-50 border border-slate-150 rounded-xl focus:outline-none"
          >
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>{cls.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">2. Chọn học sinh xem hồ sơ</label>
          <select
            id="select-progress-student"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            disabled={classStudentsList.length === 0}
            className="w-full text-sm font-semibold px-4 py-2.5 bg-indigo-50/50 border border-indigo-150 text-indigo-700 rounded-xl focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
          >
            {classStudentsList.length > 0 ? (
              classStudentsList.map((stu) => (
                <option key={stu.id} value={stu.id}>
                  {stu.name} {stu.active ? '' : '(Đã nghỉ)'}
                </option>
              ))
            ) : (
              <option value="">Lớp học này chưa có học sinh</option>
            )}
          </select>
        </div>
      </div>

      {/* LEFT: STUDENT STATS CARD & REAL-TIME PROGRESS CHART */}
      <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6" id="digital-gradebook-dashboard">
        {currentStudent ? (
          <>
            {/* Header Profiling */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-semibold tracking-wider text-indigo-600 uppercase bg-indigo-50 px-2.5 py-0.5 rounded">
                  Học lực học viên
                </span>
                <h3 className="font-semibold text-xl text-slate-800 mt-1 flex items-center gap-2">
                  {currentStudent.name}
                </h3>
              </div>

              {/* Badges of rank */}
              <div className="flex items-center gap-2">
                <div className="px-3.5 py-2 bg-indigo-650 text-white rounded-2xl text-center shadow-sm">
                  <div className="text-[10px] text-indigo-250 font-medium">ĐIỂM TRUNG BÌNH</div>
                  <div className="text-lg font-bold font-mono">{stats.gpa > 0 ? stats.gpa : '—'}</div>
                </div>
                <div className="px-3.5 py-2 bg-slate-50 border border-slate-100 text-slate-700 rounded-2xl text-center">
                  <div className="text-[10px] text-slate-400 font-medium">DANH HIỆU</div>
                  <div className="text-sm font-bold">{stats.status}</div>
                </div>
              </div>
            </div>

            {/* Custom SVG Line Chart */}
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-slate-400" /> Biểu đồ xu hướng điểm số (0 - 10)
              </h4>

              {studentScores.length > 0 ? (
                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex justify-center" id="svg-chart-wrapper">
                  <svg
                    viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                    className="w-full max-w-[500px] h-auto overflow-visible select-none"
                    id="progress-svg-chart"
                  >
                    {/* Background Grid Lines (10, 8, 6, 4, 2, 0) */}
                    {[10, 8, 6, 4, 2, 0].map((scoreValue) => {
                      const y = padding + ((10 - scoreValue) / 10) * (svgHeight - padding * 2);
                      return (
                        <g key={scoreValue}>
                          {/* Grid line */}
                          <line
                            x1={padding}
                            y1={y}
                            x2={svgWidth - padding}
                            y2={y}
                            className="stroke-slate-200"
                            strokeWidth={1}
                            strokeDasharray={scoreValue === 10 || scoreValue === 0 ? '' : '3,3'}
                          />
                          {/* Label value */}
                          <text
                            x={padding - 8}
                            y={y + 4}
                            textAnchor="end"
                            className="fill-slate-400 font-mono text-[9px]"
                          >
                            {scoreValue}
                          </text>
                        </g>
                      );
                    })}

                    {/* Chart Connecting Line */}
                    {studentScores.length >= 2 && (
                      <polyline
                        fill="none"
                        stroke="#4f46e5"
                        strokeWidth={3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={pointsString}
                      />
                    )}

                    {/* Interactive dots and text overlay */}
                    {chartNodes.map((node, idx) => (
                      <g key={idx} className="group cursor-pointer">
                        {/* Interactive Dot Border Hover Effect */}
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={7}
                          className="fill-white stroke-indigo-100 opacity-0 group-hover:opacity-150 transition-opacity"
                        />
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={4.5}
                          className="fill-indigo-600 stroke-white"
                          strokeWidth={1.5}
                        />
                        {/* Tooltip hovering node */}
                        <g className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <rect
                            x={node.x - 45}
                            y={node.y - 32}
                            width={90}
                            height={22}
                            rx={5}
                            className="fill-slate-800 shadow"
                          />
                          <text
                            x={node.x}
                            y={node.y - 18}
                            textAnchor="middle"
                            className="fill-white font-semibold text-[9px]"
                          >
                            {node.date}: {node.score}đ
                          </text>
                        </g>

                        {/* Dates labeling at index */}
                        <text
                          x={node.x}
                          y={svgHeight - padding + 13}
                          textAnchor="middle"
                          className="fill-slate-400 font-medium text-[8px]"
                        >
                          {node.date}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              ) : (
                <div className="bg-slate-50/50 p-12 text-center border border-dashed border-slate-250 rounded-xl text-slate-400 text-sm">
                  Chưa ghi nhận điểm thi nào để vẽ biểu đồ tiến độ. <br/>
                  Thực hiện thêm điểm ở danh sách bên dưới!
                </div>
              )}
            </div>

            {/* GPA Score Categorizations */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-emerald-50/40 rounded-xl border border-emerald-100 flex items-start gap-3">
                <Award className="w-5 h-5 text-emerald-600 mt-0.5" />
                <div>
                  <span className="block font-semibold text-slate-700 text-sm">Cao nhất:</span>
                  <span className="text-xl font-bold font-mono text-emerald-700">{stats.highest > 0 ? `${stats.highest}đ` : '—'}</span>
                </div>
              </div>
              <div className="p-4 bg-indigo-50/40 rounded-xl border border-indigo-100 flex items-start gap-3">
                <FileText className="w-5 h-5 text-indigo-600 mt-0.5" />
                <div>
                  <span className="block font-semibold text-slate-700 text-sm">Tổng số bài kiểm tra:</span>
                  <span className="text-xl font-bold font-mono text-indigo-700">{studentScores.length} bài</span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-16 text-slate-400">
            Vui lòng chọn học sinh để tiếp tục theo dõi tiến độ.
          </div>
        )}
      </div>

      {/* RIGHT: RECORD VALUE LIST & FORM INPUTS */}
      <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6" id="gradesbook-scores-log">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
          <h3 className="font-semibold text-lg text-slate-800 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Bảng điểm lịch sử ({studentScores.length})
          </h3>
          <button
            id="btn-show-record-score"
            onClick={() => setIsAddingScore(!isAddingScore)}
            disabled={!selectedStudentId}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-semibold text-xs rounded-lg transition-colors disabled:opacity-50"
            title="Nhập thêm điểm mới"
          >
            <Plus className="w-3.5 h-3.5" /> Thêm điểm
          </button>
        </div>

        {/* Dynamic add score form */}
        {isAddingScore && selectedStudentId && (
          <form onSubmit={handleRecordScore} className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-3" id="score-record-form">
            <h4 className="text-xs font-semibold text-indigo-850 uppercase tracking-wide">Nhập điểm bài kiểm tra mới</h4>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tên bài kiểm tra *</label>
                <input
                  id="input-score-test-name"
                  type="text"
                  required
                  placeholder="VD: Từ vựng Unit 7, Listening Test"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Điểm số (0-10) *</label>
                <input
                  id="input-score-value"
                  type="number"
                  required
                  min={0}
                  max={10}
                  step={0.1}
                  placeholder="VD: 8.5"
                  value={testScore}
                  onChange={(e) => setTestScore(e.target.value)}
                  className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Phân loại bài</label>
                <select
                  id="select-score-category"
                  value={testCategory}
                  onChange={(e) => setTestCategory(e.target.value as any)}
                  className="w-full text-sm px-2.5 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none"
                >
                  <option value="quiz">Từ vựng/Quiz</option>
                  <option value="homework">Bài tập về nhà</option>
                  <option value="midterm">Điểm giữa kỳ</option>
                  <option value="final">Điểm cuối kỳ</option>
                  <option value="skill">Kỹ năng (Nói/Viết)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Ngày làm bài</label>
                <input
                  id="input-score-date"
                  type="date"
                  value={testDate}
                  onChange={(e) => setTestDate(e.target.value)}
                  className="w-full text-sm px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Phản hồi của GV / Ghi chú</label>
                <textarea
                  id="textarea-score-notes"
                  rows={2}
                  placeholder="VD: Tiến bộ vượt bậc, nói to tự tin hơn..."
                  value={testNotes}
                  onChange={(e) => setTestNotes(e.target.value)}
                  className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Photo Upload & Camera Capture for Achievement Verification */}
              <div className="col-span-2 border-t border-slate-200/60 pt-3 mt-1">
                <span className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-indigo-500" />
                  Xác thực thành tích (Bằng chứng điểm số / Bài làm)
                </span>

                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {/* File Upload Button wrapper */}
                  <label className="cursor-pointer flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg text-slate-700 text-xs font-semibold transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Tải ảnh từ máy</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </label>

                  {/* Camera Toggle Button */}
                  {!isCameraActive ? (
                    <button
                      type="button"
                      onClick={handleStartCamera}
                      className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Chụp ảnh từ Camera
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStopCamera}
                      className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-700 text-xs font-semibold rounded-lg transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      Tắt máy ảnh
                    </button>
                  )}
                </div>

                {/* Camera Viewport */}
                {isCameraActive && (
                  <div className="border border-indigo-150 p-2 rounded-xl bg-slate-900 overflow-hidden relative mb-2.5">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full h-44 rounded-lg bg-black object-cover"
                    />
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleCapturePhoto}
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-lg shadow-indigo-900/45 flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Chụp chụp ảnh
                      </button>
                      <button
                        type="button"
                        onClick={handleStopCamera}
                        className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                )}

                {cameraError && (
                  <p className="text-[10px] text-amber-600 font-medium mb-2.5 leading-normal bg-amber-50 p-2 rounded border border-amber-100">{cameraError}</p>
                )}

                {/* Captured Or Uploaded Image Preview */}
                {achievementPhoto && (
                  <div className="p-2 border border-slate-100 bg-slate-50 rounded-xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <img
                        src={achievementPhoto}
                        alt="Preview"
                        className="w-12 h-12 rounded object-cover border border-slate-250 shadow-xs"
                      />
                      <div>
                        <p className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Đã lưu ảnh bằng chứng
                        </p>
                        <p className="text-[9px] text-slate-400">Hình ảnh sẽ tự đóng dấu xác thực khi nộp</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAchievementPhoto('')}
                      className="p-1 hover:bg-rose-100 text-rose-500 hover:text-rose-700 rounded transition-colors text-xs"
                      title="Xóa hình ảnh này"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleStopCamera();
                  setIsAddingScore(false);
                }}
                className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-200 rounded-lg"
              >
                Hủy
              </button>
              <button
                type="submit"
                id="btn-submit-record-score"
                className="px-4 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
              >
                Lưu điểm số
              </button>
            </div>
          </form>
        )}

        {/* Existing Scores logs */}
        <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1" id="student-scores-scroller">
          {studentScores.length > 0 ? (
            studentScores.map((sc) => (
              <div
                key={sc.id}
                className="p-4 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 flex items-start justify-between relative group"
                id={`score-item-box-${sc.id}`}
              >
                <div className="space-y-1 pr-8">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-800">{sc.testName}</span>
                    <span className="text-[9px] px-1.5 py-0.5 bg-slate-200 text-slate-600 rounded font-medium">
                      {getCategoryLabel(sc.category)}
                    </span>
                  </div>
                  
                  <div className="text-xs text-slate-500 leading-relaxed font-normal">
                    {sc.notes || 'Không ghi chú.'}
                  </div>
                  
                  <div className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-300" />
                    {sc.date.split('-').reverse().join('/')}
                  </div>

                  {sc.achievementPhoto && (
                    <div className="mt-2 text-left">
                      <button
                        type="button"
                        onClick={() => setLightboxPhoto(sc.achievementPhoto || null)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-indigo-750 bg-indigo-50/80 hover:bg-indigo-100 border border-indigo-100/60 rounded-lg transition-colors cursor-pointer"
                      >
                        <ImageIcon className="w-3 h-3 text-indigo-500" />
                        <span>Xem ảnh chứng thực</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <span className={`text-lg font-bold font-mono px-2.5 py-1.5 rounded-xl block ${
                    sc.score >= 9.0
                      ? 'bg-emerald-50 text-emerald-700'
                      : sc.score >= 7.0
                      ? 'bg-indigo-50 text-indigo-700'
                      : sc.score >= 5.0
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}>
                    {sc.score}đ
                  </span>
                </div>

                {/* Hover Delete Button */}
                <button
                  onClick={() => {
                    if (confirm(`Bạn muốn xóa điểm của bài test "${sc.testName}"?`)) {
                      onDeleteScore(sc.id);
                    }
                  }}
                  className="absolute right-2 top-2 hidden group-hover:flex p-1 rounded bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
                  title="Xóa điểm số"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-slate-400 text-sm">
              Chưa có điểm bài thi nào được ghi nhận cho học viên này.
            </div>
          )}
        </div>
      </div>

      {/* LIGHTBOX FOR FULL VIEWING OF ACHIEVEMENT PROOFS */}
      {lightboxPhoto && (
        <div className="fixed inset-0 bg-slate-950/80 z-[100] flex items-center justify-center p-4 backdrop-blur-sm" id="achievement-lightbox-wrapper">
          <div className="relative bg-white p-2 rounded-2xl max-w-2xl w-full shadow-2xl flex flex-col items-center">
            <button
              onClick={() => setLightboxPhoto(null)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-rose-100 text-rose-700 hover:bg-rose-200 transition-all flex items-center justify-center font-bold z-10 shadow-md cursor-pointer border border-rose-200"
              title="Đóng xem ảnh"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="w-full max-h-[75vh] min-h-[250px] overflow-auto flex items-center justify-center rounded-xl bg-slate-50 border border-slate-150">
              <img
                src={lightboxPhoto}
                alt="Xác thực thành tích học tập"
                className="max-w-full max-h-[70vh] object-contain block select-none"
              />
            </div>
            <div className="py-2.5 px-4 w-full text-center text-xs text-slate-500 font-medium bg-slate-50 border-t border-slate-100 rounded-b-xl flex items-center justify-between gap-3 mt-1.5">
              <span>Bằng chứng xác thực lưu trữ nội bộ</span>
              <button
                onClick={() => setLightboxPhoto(null)}
                className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 rounded-lg text-slate-700 text-[11px] font-bold transition-all cursor-pointer"
              >
                Đóng lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
