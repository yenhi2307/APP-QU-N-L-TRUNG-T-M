/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Class, Student } from '../types';
import { Plus, Trash2, Edit2, Check, X, Users, Compass, BookOpen, Clock, Phone, Heart, Sparkles } from 'lucide-react';

interface ClassManagerProps {
  classes: Class[];
  students: Student[];
  classStudents: { [classId: string]: string[] };
  onAddClass: (newClass: Omit<Class, 'id'>) => void;
  onUpdateClass: (updatedClass: Class) => void;
  onDeleteClass: (classId: string) => void;
  onAddStudent: (classId: string, student: Omit<Student, 'id'>) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (classId: string, studentId: string) => void;
  onTransferStudent: (studentId: string, fromClassId: string, toClassId: string) => void;
  selectedClassId?: string;
  setSelectedClassId?: (classId: string) => void;
}

export default function ClassManager({
  classes,
  students,
  classStudents,
  onAddClass,
  onUpdateClass,
  onDeleteClass,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onTransferStudent,
  selectedClassId: propsSelectedClassId,
  setSelectedClassId: propsSetSelectedClassId,
}: ClassManagerProps) {
  // Navigation & Editing states
  const [internalSelectedClassId, setInternalSelectedClassId] = useState<string>(classes[0]?.id || '');
  const selectedClassId = propsSelectedClassId !== undefined ? propsSelectedClassId : internalSelectedClassId;
  const setSelectedClassId = propsSetSelectedClassId !== undefined ? propsSetSelectedClassId : setInternalSelectedClassId;

  const [isAddingClass, setIsAddingClass] = useState(false);
  const [editingClassId, setEditingClassId] = useState<string | null>(null);

  // New Class Form State
  const [newClassName, setNewClassName] = useState('');
  const [newClassSchedule, setNewClassSchedule] = useState('');
  const [newClassLevel, setNewClassLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [newClassIsOneOnOne, setNewClassIsOneOnOne] = useState(false);

  // Edit Class Form State
  const [editClassName, setEditClassName] = useState('');
  const [editClassSchedule, setEditClassSchedule] = useState('');
  const [editClassLevel, setEditClassLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [editClassIsOneOnOne, setEditClassIsOneOnOne] = useState(false);

  // Student Form States
  const [isAddingStudent, setIsAddingStudent] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);

  // New Student Form State
  const [newStuName, setNewStuName] = useState('');
  const [newStuParent, setNewStuParent] = useState('');
  const [newStuPhone, setNewStuPhone] = useState('');
  const [newStuRate, setNewStuRate] = useState(150000);
  const [newStuDiscount, setNewStuDiscount] = useState(0);
  const [newStuSchool, setNewStuSchool] = useState('');
  const [newStuMaterials, setNewStuMaterials] = useState('');
  const [newStuTuitionType, setNewStuTuitionType] = useState<'session' | 'month'>('month');
  const [newStuStatus, setNewStuStatus] = useState<'active' | 'on_leave' | 'stopped'>('active');
  const [newStuStartDate, setNewStuStartDate] = useState('');

  // Edit Student Form State
  const [editStuName, setEditStuName] = useState('');
  const [editStuParent, setEditStuParent] = useState('');
  const [editStuPhone, setEditStuPhone] = useState('');
  const [editStuRate, setEditStuRate] = useState(150000);
  const [editStuDiscount, setEditStuDiscount] = useState(0);
  const [editStuActive, setEditStuActive] = useState(true);
  const [editStuSchool, setEditStuSchool] = useState('');
  const [editStuMaterials, setEditStuMaterials] = useState('');
  const [editStuTuitionType, setEditStuTuitionType] = useState<'session' | 'month'>('month');
  const [editStuClassId, setEditStuClassId] = useState('');
  const [editStuStatus, setEditStuStatus] = useState<'active' | 'on_leave' | 'stopped'>('active');
  const [editStuStartDate, setEditStuStartDate] = useState('');

  // Computed values
  const currentClass = classes.find((c) => c.id === selectedClassId);
  const currentClassStudentIds = classStudents[selectedClassId] || [];
  const currentClassStudents = students.filter((s) => currentClassStudentIds.includes(s.id));

  // Handler for adding a class
  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    onAddClass({
      name: newClassName,
      schedule: newClassSchedule || 'Chưa thiết lập lịch',
      level: newClassLevel,
      isOneOnOne: newClassIsOneOnOne,
    });
    setNewClassName('');
    setNewClassSchedule('');
    setNewClassLevel('Beginner');
    setNewClassIsOneOnOne(false);
    setIsAddingClass(false);
  };

  // Handler for starting class edits
  const startEditClass = (c: Class) => {
    setEditingClassId(c.id);
    setEditClassName(c.name);
    setEditClassSchedule(c.schedule);
    setEditClassLevel(c.level);
    setEditClassIsOneOnOne(c.isOneOnOne || false);
  };

  // Handler for saving edited class
  const handleSaveClassEdit = () => {
    if (!editClassName.trim() || !editingClassId) return;
    onUpdateClass({
      id: editingClassId,
      name: editClassName,
      schedule: editClassSchedule,
      level: editClassLevel,
      isOneOnOne: editClassIsOneOnOne,
    });
    setEditingClassId(null);
  };

  // Handler for adding student
  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStuName.trim() || !selectedClassId) return;
    onAddStudent(selectedClassId, {
      name: newStuName,
      parentName: newStuParent || 'Chưa rõ',
      parentPhone: newStuPhone || 'Chưa rõ',
      tuitionRate: Number(newStuRate) || 0,
      discount: Number(newStuDiscount) || 0,
      active: newStuStatus === 'active',
      school: newStuSchool || undefined,
      materials: newStuMaterials || undefined,
      tuitionType: newStuTuitionType,
      status: newStuStatus,
      startDate: newStuStartDate || undefined,
    });
    setNewStuName('');
    setNewStuParent('');
    setNewStuPhone('');
    setNewStuRate(150000);
    setNewStuDiscount(0);
    setNewStuSchool('');
    setNewStuMaterials('');
    setNewStuTuitionType('month');
    setNewStuStatus('active');
    setNewStuStartDate('');
    setIsAddingStudent(false);
  };

  // Handler for starting student edit
  const startEditStudent = (s: Student) => {
    setEditingStudentId(s.id);
    setEditStuName(s.name);
    setEditStuParent(s.parentName);
    setEditStuPhone(s.parentPhone);
    setEditStuRate(s.tuitionRate);
    setEditStuDiscount(s.discount);
    setEditStuActive(s.active);
    setEditStuSchool(s.school || '');
    setEditStuMaterials(s.materials || '');
    setEditStuTuitionType(s.tuitionType || 'month');
    setEditStuStatus(s.status || (s.active ? 'active' : 'stopped'));
    setEditStuStartDate(s.startDate || '');
    setEditStuClassId(selectedClassId);
  };

  // Handler for saving edited student
  const handleSaveStudentEdit = () => {
    if (!editStuName.trim() || !editingStudentId) return;
    onUpdateStudent({
      id: editingStudentId,
      name: editStuName,
      parentName: editStuParent,
      parentPhone: editStuPhone,
      tuitionRate: Number(editStuRate) || 0,
      discount: Number(editStuDiscount) || 0,
      active: editStuStatus === 'active',
      school: editStuSchool || undefined,
      materials: editStuMaterials || undefined,
      tuitionType: editStuTuitionType,
      status: editStuStatus,
      startDate: editStuStartDate || undefined,
    });
    
    if (editStuClassId && editStuClassId !== selectedClassId) {
      onTransferStudent(editingStudentId, selectedClassId, editStuClassId);
    }
    
    setEditingStudentId(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="class-manager-root">
      {/* LEFT COLUMN: Classes List */}
      <div className="lg:col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100" id="classes-sidebar">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-lg text-slate-800 flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-600" />
            Danh sách lớp học ({classes.length})
          </h3>
          <button
            id="btn-show-add-class"
            onClick={() => setIsAddingClass(!isAddingClass)}
            className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition-colors"
            title="Thêm lớp mới"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Create Class Form Inline */}
        {isAddingClass && (
          <form onSubmit={handleCreateClass} className="mb-6 p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200" id="class-creation-form">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Tạo lớp học mới</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Tên lớp học</label>
                <input
                  id="input-new-class-name"
                  type="text"
                  required
                  placeholder="VD: Tiếng Anh Lớp 5, IELTS Pro"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Lịch học</label>
                <input
                  id="input-new-class-schedule"
                  type="text"
                  placeholder="VD: Thứ 2 & 4, 18h - 19h30"
                  value={newClassSchedule}
                  onChange={(e) => setNewClassSchedule(e.target.value)}
                  className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Trình độ</label>
                <select
                  id="select-new-class-level"
                  value={newClassLevel}
                  onChange={(e) => setNewClassLevel(e.target.value as any)}
                  className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="Beginner">Beginner (Cơ bản)</option>
                  <option value="Intermediate">Intermediate (Trung cấp)</option>
                  <option value="Advanced">Advanced (Nâng cao)</option>
                </select>
              </div>
              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="checkbox-new-one-on-one"
                  checked={newClassIsOneOnOne}
                  onChange={(e) => setNewClassIsOneOnOne(e.target.checked)}
                  className="w-4 h-4 text-indigo-650 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                />
                <label htmlFor="checkbox-new-one-on-one" className="text-xs font-semibold text-slate-700 cursor-pointer select-none">
                  Dạy kèm 1-1 (Tính học phí theo buổi)
                </label>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  id="btn-cancel-add-class"
                  onClick={() => setIsAddingClass(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  id="btn-submit-add-class"
                  className="px-3 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
                >
                  Tạo lớp
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Classes List */}
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1" id="classes-scroller">
          {classes.map((cls) => {
            const isEditing = editingClassId === cls.id;
            const isSelected = selectedClassId === cls.id;
            const count = classStudents[cls.id]?.length || 0;

            if (isEditing) {
              return (
                <div key={cls.id} className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl space-y-2" id={`class-edit-box-${cls.id}`}>
                  <input
                    type="text"
                    value={editClassName}
                    onChange={(e) => setEditClassName(e.target.value)}
                    className="w-full text-sm font-medium px-2 py-1 bg-white border border-indigo-300 rounded focus:outline-none"
                  />
                  <input
                    type="text"
                    value={editClassSchedule}
                    onChange={(e) => setEditClassSchedule(e.target.value)}
                    className="w-full text-xs px-2 py-1 bg-white border border-indigo-300 rounded focus:outline-none text-slate-650"
                  />
                  <div className="flex items-center gap-2 py-1">
                    <input
                      type="checkbox"
                      id={`checkbox-edit-one-on-one-${cls.id}`}
                      checked={editClassIsOneOnOne}
                      onChange={(e) => setEditClassIsOneOnOne(e.target.checked)}
                      className="w-3.5 h-3.5 text-indigo-650 rounded border-slate-200 focus:ring-indigo-500 cursor-pointer"
                    />
                    <label htmlFor={`checkbox-edit-one-on-one-${cls.id}`} className="text-[11px] font-semibold text-slate-700 cursor-pointer select-none">
                      Kèm 1-1 (Học phí tính theo buổi)
                    </label>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <select
                      value={editClassLevel}
                      onChange={(e) => setEditClassLevel(e.target.value as any)}
                      className="text-xs px-2 py-1 bg-white border border-indigo-300 rounded focus:outline-none"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setEditingClassId(null)}
                        className="p-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-600"
                        title="Hủy"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={handleSaveClassEdit}
                        className="p-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white"
                        title="Lưu"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={cls.id}
                id={`class-item-card-${cls.id}`}
                onClick={() => setSelectedClassId(cls.id)}
                className={`relative group p-4 rounded-xl cursor-pointer border transition-all ${
                  isSelected
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                    : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg mt-0.5 ${isSelected ? 'bg-indigo-500 text-white' : 'bg-indigo-50 text-indigo-600'}`}>
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-medium text-sm leading-tight">{cls.name}</h4>
                      <p className={`text-xs mt-1 flex items-center gap-1 ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                        <Clock className="w-3 h-3 flex-shrink-0" /> {cls.schedule}
                      </p>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                          isSelected ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {cls.level}
                        </span>
                        {cls.isOneOnOne && (
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                            isSelected ? 'bg-amber-600 text-white' : 'bg-amber-100 text-amber-800'
                          }`}>
                            Kèm 1-1
                          </span>
                        )}
                        <span className={`text-[10px] ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                          {count} học sinh
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions (visible on hover) */}
                  <div className="absolute right-2 top-2 hidden group-hover:flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        startEditClass(cls);
                      }}
                      className={`p-1 rounded transition-colors ${
                        isSelected ? 'bg-indigo-500 hover:bg-indigo-400 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                      title="Sửa tên/lịch"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Bạn chắc chắn muốn xóa lớp "${cls.name}"? Tất cả học sinh sẽ được gỡ khỏi lớp này.`)) {
                          onDeleteClass(cls.id);
                          if (selectedClassId === cls.id) {
                            setSelectedClassId(classes.find(c => c.id !== cls.id)?.id || '');
                          }
                        }
                      }}
                      className={`p-1 rounded transition-colors ${
                        isSelected ? 'bg-red-500 hover:bg-red-400 text-white' : 'bg-red-50 hover:bg-red-100 text-red-600'
                      }`}
                      title="Xóa lớp học"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {classes.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-sm border border-dashed border-slate-100 rounded-2xl">
              Chưa có lớp học nào.<br/>Bấm nút (+) ở trên để tạo.
            </div>
          )}
        </div>

        {/* Hướng dẫn đặt mã số lớp theo quy chuẩn Quốc tế (VUS, ILA, British Council) */}
        <div className="mt-5 p-5 rounded-2xl border border-indigo-100 bg-gradient-to-b from-indigo-50/30 to-white text-xs leading-relaxed text-slate-650" id="class-naming-guide-widget">
          <h4 className="font-bold text-slate-800 flex items-center gap-1.5 mb-2.5 text-indigo-700">
            <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
            <span>Quy chuẩn Đặt tên Lớp Quốc tế</span>
          </h4>
          <p className="mb-3.5 text-[11px] text-slate-500 leading-normal">
            Để dễ quản lý giáo án, báo cáo và điểm danh chuyên nghiệp như các trung tâm Anh ngữ lớn (ELA, VUS, British Council), hãy thống nhất đặt tên lớp theo một trong 3 phương án chuẩn hóa dưới đây:
          </p>

          <div className="space-y-4">
            {/* Phương án 1 */}
            <div className="p-3 bg-white/70 border border-slate-100 rounded-xl">
              <span className="inline-block text-[9px] font-extrabold uppercase bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded-md mb-1.5">
                Phương án 1: Chuẩn Thuyết trình Academic (Khuyên dùng)
              </span>
              <p className="text-[11px] text-slate-600 mb-1.5">
                Cấu trúc: <strong className="text-slate-800 font-semibold">{"[Chương trình]-[Khối Học]-[Nhóm Phân Loại]"}</strong>
              </p>
              <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-mono">
                <div>
                  <span className="block font-semibold text-slate-700 font-sans">• Ký hiệu khóa học:</span>
                  <span>ESL (Tiếng Anh), IELTS, PET, KET, MATH</span>
                </div>
                <div>
                  <span className="block font-semibold text-slate-700 font-sans">• Khối học & Nhóm:</span>
                  <span>G1-G12 (Grade), A/B (Nhóm phụ)</span>
                </div>
              </div>
              <p className="mt-1.5 pt-1.5 border-t border-slate-50 text-[10px] text-slate-500">
                👉 Ví dụ: <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-bold">ESL-G9-A</code> (Lớp Tiếng Anh Học thuật Lớp 9 - Nhóm A), <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-bold">IELTS-G11-B</code>
              </p>
            </div>

            {/* Phương án 2 */}
            <div className="p-3 bg-white/70 border border-slate-100 rounded-xl">
              <span className="inline-block text-[9px] font-extrabold uppercase bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-md mb-1.5">
                Phương án 2: Tích hợp Lịch trình (British Council Style)
              </span>
              <p className="text-[11px] text-slate-600 mb-1.5">
                Cấu trúc: <strong className="text-slate-800 font-semibold">{"[Trình độ][Khối]-[Lịch học Ca]"}</strong>
              </p>
              <table className="w-full text-[10px] text-slate-500 font-mono mt-1">
                <tbody>
                  <tr>
                    <td className="pr-2 font-semibold text-slate-700 font-sans w-2/5">Ký hiệu lịch:</td>
                    <td><code>MW</code> (Thứ 2,4), <code>TTh</code> (Thứ 3,5), <code>SatA</code> (Sáng T7)</td>
                  </tr>
                  <tr>
                    <td className="pr-2 font-semibold text-slate-700 font-sans">Ký hiệu ca:</td>
                    <td><code>E</code> (Ca tối 18:00), <code>A</code> (Ca sáng), <code>P</code> (Ca chiều)</td>
                  </tr>
                </tbody>
              </table>
              <p className="mt-1.5 pt-1.5 border-t border-slate-50 text-[10px] text-slate-500">
                👉 Ví dụ: <code className="bg-slate-100 px-1 py-0.5 rounded text-amber-700 font-bold">G8-TThE</code> (Lớp khối 8, học Thứ 3,5 ca Tối - Evening), <code className="bg-slate-100 px-1 py-0.5 rounded text-amber-700 font-bold">IELTS-SatA</code> (Lớp IELTS, học Sáng Thứ Bảy)
              </p>
            </div>

            {/* Phương án 3 */}
            <div className="p-3 bg-white/70 border border-slate-100 rounded-xl">
              <span className="inline-block text-[9px] font-extrabold uppercase bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-md mb-1.5">
                Phương án 3: Chuyên biệt Cá nhân (VIP & Private Program)
              </span>
              <p className="text-[11px] text-slate-600 mb-1">
                Cấu trúc: <strong className="text-slate-800 font-semibold">{"1ON1-[Môn]-[Khối]-[Tên Học Viên]"}</strong>
              </p>
              <p className="mt-1 text-[10px] text-slate-500">
                Thích hợp xuất excel báo cáo học tập và tính học phí tự động cho riêng từng học viên.
              </p>
              <p className="mt-1.5 pt-1.5 border-t border-slate-50 text-[10px] text-slate-500">
                👉 Ví dụ: <code className="bg-slate-100 px-1 py-0.5 rounded text-emerald-700 font-bold">1ON1-MATH-G9-Quang</code> (Dạy kèm Toán lớp 9 cho bạn Quang), <code className="bg-slate-100 px-1 py-0.5 rounded text-emerald-700 font-bold">VIP-ENG-G5-An</code>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Students List in Chosen Class */}
      <div className="lg:col-span-8 space-y-6" id="students-section-container">
        {currentClass ? (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100" id="students-dashboard-card">
            {/* Header of class */}
            <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-150 gap-4 mb-6">
              <div>
                <span className="text-[10px] font-semibold tracking-wider text-indigo-600 uppercase bg-indigo-50 px-2 py-0.5 rounded">
                  Chi tiết lớp học
                </span>
                <h3 className="font-semibold text-xl text-slate-800 mt-1 flex items-center gap-2">
                  {currentClass.name}
                  <span className="text-xs font-normal text-slate-450 bg-slate-100 rounded px-2 py-0.5">
                    {currentClass.level}
                  </span>
                </h3>
                <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-slate-400" />
                  Lịch học: <span className="font-medium text-slate-700">{currentClass.schedule}</span>
                </p>
              </div>

              <button
                id="btn-show-add-student"
                onClick={() => setIsAddingStudent(!isAddingStudent)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-all shadow-sm shadow-indigo-100 self-start md:self-auto"
              >
                <Plus className="w-4 h-4" /> Thêm học sinh
              </button>
            </div>

            {/* Add Student Form Inline */}
            {isAddingStudent && (
              <form onSubmit={handleCreateStudent} className="mb-6 p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100" id="student-creation-form">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-semibold text-indigo-800 flex items-center gap-1.5">
                    <Users className="w-4 h-4" /> Thêm học sinh vào lớp {currentClass.name}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setIsAddingStudent(false)}
                    className="p-1 rounded-full text-slate-400 hover:bg-slate-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Họ tên học sinh *</label>
                    <input
                      id="input-new-stu-name"
                      type="text"
                      required
                      placeholder="VD: Nguyễn Văn A"
                      value={newStuName}
                      onChange={(e) => setNewStuName(e.target.value)}
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Tên phụ huynh</label>
                    <input
                      id="input-new-stu-parent"
                      type="text"
                      placeholder="VD: Chị Mai, Anh Bình"
                      value={newStuParent}
                      onChange={(e) => setNewStuParent(e.target.value)}
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Số điện thoại phụ huynh</label>
                    <input
                      id="input-new-stu-phone"
                      type="tel"
                      placeholder="VD: 0912xxxxxx"
                      value={newStuPhone}
                      onChange={(e) => setNewStuPhone(e.target.value)}
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Loại học phí *</label>
                    <select
                      id="select-new-stu-tuition-type"
                      value={newStuTuitionType}
                      onChange={(e) => {
                        const typeVal = e.target.value as 'session' | 'month';
                        setNewStuTuitionType(typeVal);
                        if (typeVal === 'month') {
                          setNewStuRate(900000);
                        } else {
                          setNewStuRate(300000);
                        }
                      }}
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="session">Tính theo buổi học</option>
                      <option value="month">Học phí tháng cố định</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Học phí (VNĐ) *</label>
                    <input
                      id="input-new-stu-rate"
                      type="number"
                      required
                      min={0}
                      step={1000}
                      placeholder={newStuTuitionType === 'month' ? "VD: 900000 (cố định tháng)" : "VD: 300000 (mỗi buổi)"}
                      value={newStuRate}
                      onChange={(e) => setNewStuRate(Number(e.target.value))}
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Chiết khấu/Giảm giá tháng (VNĐ)</label>
                    <input
                      id="input-new-stu-discount"
                      type="number"
                      min={0}
                      step={1000}
                      placeholder="Giảm cố định, VD: 100000"
                      value={newStuDiscount}
                      onChange={(e) => setNewStuDiscount(Number(e.target.value))}
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Trường học</label>
                    <input
                      id="input-new-stu-school"
                      type="text"
                      placeholder="VD: Lê Lợi, An Dương Vương"
                      value={newStuSchool}
                      onChange={(e) => setNewStuSchool(e.target.value)}
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Sách học / Tài liệu</label>
                    <input
                      id="input-new-stu-materials"
                      type="text"
                      placeholder="VD: Extra and Friends"
                      value={newStuMaterials}
                      onChange={(e) => setNewStuMaterials(e.target.value)}
                      className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1 font-semibold text-indigo-600">Trạng thái ban đầu *</label>
                    <select
                      id="select-new-stu-status"
                      value={newStuStatus}
                      onChange={(e) => setNewStuStatus(e.target.value as any)}
                      className="w-full text-sm px-3 py-2 bg-white border border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold text-slate-700"
                    >
                      <option value="active">🟢 Đang học</option>
                      <option value="on_leave">🟡 Tạm nghỉ (Nghỉ hè...)</option>
                      <option value="stopped">🔴 Đã nghỉ học hẳn</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1 font-semibold text-emerald-600">Thời gian bắt đầu / Học lại</label>
                    <input
                      id="input-new-stu-start-date"
                      type="date"
                      value={newStuStartDate}
                      onChange={(e) => setNewStuStartDate(e.target.value)}
                      className="w-full text-sm px-3 py-2 bg-white border border-emerald-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-700"
                    />
                  </div>
                  <div className="flex items-end justify-end pt-2 md:pt-0">
                    <button
                      type="submit"
                      id="btn-submit-add-student"
                      className="w-full md:w-auto px-5 py-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all shadow-sm cursor-pointer"
                    >
                      Thành viên mới
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Students Table */}
            <div className="overflow-x-auto shadow-sm rounded-xl border border-slate-100" id="students-table-wrapper">
              <table className="w-full text-left border-collapse" id="class-students-table">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/75 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-4 font-semibold">Tên học sinh</th>
                    <th className="py-3.5 px-3 font-semibold">Phụ huynh</th>
                    <th className="py-3.5 px-3 font-semibold">SĐT Phụ huynh</th>
                    <th className="py-3.5 px-3 font-semibold">Mức Học Phí</th>
                    <th className="py-3.5 px-3 font-semibold">Kiểu Tính</th>
                    <th className="py-3.5 px-3 font-semibold">Trường & Sách Học</th>
                    <th className="py-3.5 px-3 font-semibold">Chiết khấu</th>
                    <th className="py-3.5 px-3 font-semibold">Lớp học hiện tại</th>
                    <th className="py-3.5 px-3 font-semibold">Trạng thái</th>
                    <th className="py-3.5 px-4 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm bg-white">
                  {currentClassStudents.map((stu) => {
                    const isEditing = editingStudentId === stu.id;

                    if (isEditing) {
                      return (
                        <tr key={stu.id} className="bg-indigo-50/40" id={`student-edit-row-${stu.id}`}>
                          <td className="py-3 px-2">
                            <input
                              type="text"
                              value={editStuName}
                              onChange={(e) => setEditStuName(e.target.value)}
                              className="w-full text-sm px-2 py-1.5 bg-white border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </td>
                          <td className="py-3 px-2">
                            <input
                              type="text"
                              value={editStuParent}
                              onChange={(e) => setEditStuParent(e.target.value)}
                              className="w-full text-xs px-2 py-1.5 bg-white border border-indigo-300 rounded-lg focus:outline-none"
                            />
                          </td>
                          <td className="py-3 px-2">
                            <input
                              type="text"
                              value={editStuPhone}
                              onChange={(e) => setEditStuPhone(e.target.value)}
                              className="w-full text-xs px-2 py-1.5 bg-white border border-indigo-300 rounded-lg focus:outline-none"
                            />
                          </td>
                          <td className="py-3 px-2">
                            <input
                              type="number"
                              value={editStuRate}
                              onChange={(e) => setEditStuRate(Number(e.target.value))}
                              className="w-full text-xs px-2 py-1.5 bg-white border border-indigo-300 rounded-lg focus:outline-none"
                            />
                          </td>
                          <td className="py-3 px-2">
                            <select
                              value={editStuTuitionType}
                              onChange={(e) => setEditStuTuitionType(e.target.value as 'session' | 'month')}
                              className="text-xs px-1.5 py-1.5 bg-white border border-indigo-300 rounded-lg focus:outline-none"
                            >
                              <option value="session">Theo buổi</option>
                              <option value="month">Cố định tháng</option>
                            </select>
                          </td>
                          <td className="py-3 px-2 flex flex-col gap-1">
                            <input
                              type="text"
                              placeholder="Trường"
                              value={editStuSchool}
                              onChange={(e) => setEditStuSchool(e.target.value)}
                              className="w-full text-[11px] px-2 py-1 bg-white border border-indigo-200 rounded focus:outline-none"
                            />
                            <input
                              type="text"
                              placeholder="Sách học"
                              value={editStuMaterials}
                              onChange={(e) => setEditStuMaterials(e.target.value)}
                              className="w-full text-[11px] px-2 py-1 bg-white border border-indigo-200 rounded focus:outline-none"
                            />
                          </td>
                          <td className="py-3 px-2">
                            <input
                              type="number"
                              value={editStuDiscount}
                              onChange={(e) => setEditStuDiscount(Number(e.target.value))}
                              className="w-full text-xs px-2 py-1.5 bg-white border border-indigo-300 rounded-lg focus:outline-none"
                            />
                          </td>
                          <td className="py-3 px-2">
                            <select
                              value={editStuClassId}
                              onChange={(e) => setEditStuClassId(e.target.value)}
                              className="text-xs px-1.5 py-1.5 bg-sky-50 text-sky-800 border border-sky-300 rounded-lg focus:outline-none"
                            >
                              {classes.map((cls) => (
                                <option key={cls.id} value={cls.id}>
                                  {cls.name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-2 min-w-[125px]">
                            <div className="flex flex-col gap-1">
                              <select
                                value={editStuStatus}
                                onChange={(e) => setEditStuStatus(e.target.value as any)}
                                className="text-[11px] px-1 py-1 bg-white border border-indigo-300 rounded focus:outline-none font-semibold text-slate-700"
                              >
                                <option value="active">Đang học</option>
                                <option value="on_leave">Tạm nghỉ</option>
                                <option value="stopped">Đã nghỉ</option>
                              </select>
                              <input
                                type="date"
                                value={editStuStartDate}
                                onChange={(e) => setEditStuStartDate(e.target.value)}
                                className="w-full text-[10px] px-1 py-0.5 bg-white border border-indigo-200 rounded focus:outline-none text-slate-600 font-mono"
                                title="Ngày bắt đầu học / Học lại"
                              />
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={() => setEditingStudentId(null)}
                                className="p-1 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs flex items-center gap-0.5"
                                title="Hủy"
                              >
                                <X className="w-3.5 h-3.5" /> Hủy
                              </button>
                              <button
                                onClick={handleSaveStudentEdit}
                                className="p-1 px-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-0.5"
                                title="Lưu"
                              >
                                <Check className="w-3.5 h-3.5" /> Lưu
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={stu.id} className="hover:bg-slate-50/50 transition-colors" id={`student-row-view-${stu.id}`}>
                        <td className="py-3.5 px-4 font-semibold text-slate-800">
                          <div>
                            <span className="block">{stu.name}</span>
                            {stu.startDate && (
                              <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-100" title="Thời gian đi học lại / Bắt đầu">
                                <Clock className="w-3 h-3 text-emerald-500" />
                                <span>Học lại: {stu.startDate.split('-').reverse().join('/')}</span>
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-slate-600">
                          {stu.parentName}
                        </td>
                        <td className="py-3.5 px-3 text-xs text-slate-500 font-mono">
                          <div className="flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            <span className="select-all hover:bg-slate-100 px-1 py-0.5 rounded transition-colors" title="Bôi đen copy">
                              {stu.parentPhone}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-slate-900 font-semibold font-mono">
                          {stu.tuitionRate.toLocaleString('vi-VN')}₫
                        </td>
                        <td className="py-3.5 px-3 shadow-none">
                          <span className={`inline-flex items-center text-xs px-2 py-0.5 rounded-full font-semibold ${
                            stu.tuitionType === 'month' ? 'bg-orange-55 text-amber-700 font-semibold' : 'bg-green-55 text-emerald-700 font-semibold'
                          }`}>
                            {stu.tuitionType === 'month' ? 'Cố định tháng' : 'Theo buổi'}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex flex-col gap-0.5">
                            {stu.school ? (
                              <span className="text-xs text-indigo-700 font-medium bg-indigo-50/50 px-1.5 py-0.5 rounded w-max">
                                Trường: {stu.school}
                              </span>
                            ) : null}
                            {stu.materials ? (
                              <span className="text-xs text-slate-600 italic bg-amber-50/50 px-1.5 py-0.5 rounded w-max flex items-center gap-1">
                                Sách: {stu.materials}
                              </span>
                            ) : null}
                            {!stu.school && !stu.materials ? (
                              <span className="text-xs text-slate-400">—</span>
                            ) : null}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-slate-550 font-mono">
                          {stu.discount > 0 ? (
                            <span className="text-red-600 bg-red-50 px-1.5 py-0.5 rounded text-xs font-bold">
                              -{stu.discount.toLocaleString('vi-VN')}₫
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">Không áp dụng</span>
                          )}
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="text-xs text-indigo-800 bg-indigo-50 font-medium px-2 py-0.5 rounded-full">
                            {currentClass?.name || 'Chưa phân lớp'}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          {(() => {
                            const currentStatus = stu.status || (stu.active ? 'active' : 'stopped');
                            if (currentStatus === 'active') {
                              return (
                                <span className="inline-flex items-center text-xs px-2.5 py-0.5 rounded-full font-semibold bg-green-50 text-emerald-700 border border-green-150">
                                  Đang học
                                </span>
                              );
                            } else if (currentStatus === 'on_leave') {
                              return (
                                <span className="inline-flex items-center text-xs px-2.5 py-0.5 rounded-full font-semibold bg-amber-50 text-amber-700 border border-amber-100">
                                  Tạm nghỉ
                                </span>
                              );
                            } else {
                              return (
                                <span className="inline-flex items-center text-xs px-2.5 py-0.5 rounded-full font-semibold bg-rose-50 text-rose-550 border border-rose-100">
                                  Đã nghỉ
                                </span>
                              );
                            }
                          })()}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => startEditStudent(stu)}
                              className="p-1.5 rounded-lg border border-slate-100 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                              title="Sửa thông tin"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Bạn muốn gỡ học sinh "${stu.name}" khỏi lớp này?`)) {
                                  onDeleteStudent(currentClass.id, stu.id);
                                }
                              }}
                              className="p-1.5 rounded-lg border border-red-50 text-red-500 hover:bg-red-50 transition-colors"
                              title="Xóa khỏi lớp"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {currentClassStudents.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-slate-400">
                        <Users className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                        Chưa có học sinh nào trong lớp này.<br/>
                        Bấm nút <span className="font-semibold text-indigo-600">Thêm học sinh</span> để thêm thành viên mới.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Bottom Tip */}
            <div className="mt-8 p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-start gap-3">
              <Heart className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-slate-550 leading-relaxed">
                <span className="font-semibold text-slate-700">Mẹo dạy học: </span>
                Hãy ghi lại chính xác <span className="font-semibold">Học phí mỗi buổi</span> của từng bạn tại đây. Khi sang phần <span className="font-semibold">Điểm danh & Học phí</span>, hệ thống sẽ tự động nhân với số buổi học thực tế của tháng để ra học phí chính xác, áp dụng cả voucher/chiết khấu nếu có!
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 rounded-2xl shadow-sm border border-slate-100 text-center text-slate-400" id="empty-classes-view">
            <Users className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <h3 className="font-medium text-lg text-slate-700 mb-1">Chưa có lớp học nào được chọn</h3>
            <p className="text-sm">Vui lòng tạo lớp học mới ở cột trái hoặc chọn lớp bất kỳ để quản lý học sinh.</p>
          </div>
        )}
      </div>
    </div>
  );
}
