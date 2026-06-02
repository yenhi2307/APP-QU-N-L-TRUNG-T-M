/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { INITIAL_CURRICULUMS } from '../data';
import { 
  BookOpen, Layers, Sparkles, Clipboard, Copy, Check, CheckCircle2, 
  Users, Book, Plus, Trash2, Edit, Save, ExternalLink, Calendar, 
  ArrowRight, Heart, Star, AlertCircle, Phone, ListPlus, Send, Archive, ChevronRight, Search
} from 'lucide-react';
import { Class, Student, Curriculum, LessonUnit, LessonTopic, ClassProgress } from '../types';

interface LessonPlannerProps {
  classes: Class[];
  students: Student[];
  classStudents: { [classId: string]: string[] };
}

export default function LessonPlanner({ classes, students, classStudents }: LessonPlannerProps) {
  // Navigation tabs
  // 'progress' = Bảng tiến độ 10 Lớp học;
  // 'handover' = Sổ tay giáo viên & Báo cáo PH;
  // 'curriculum' = Thư viện Giáo trình & Soạn bài
  const [plannerTab, setPlannerTab] = useState<'progress' | 'handover' | 'curriculum'>('progress');

  // --- CURRICULUMS STATE (LocalStorage or Seeded Initial data) ---
  const [curriculums, setCurriculums] = useState<Curriculum[]>(() => {
    const saved = localStorage.getItem('class_assistant_curriculums');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Sync check: ensure all system default curriculums (including Global Success 6, 7, 8, 9, 10, 11, 12) are present and updated
          let updated = false;
          INITIAL_CURRICULUMS.forEach(systemCurr => {
            const index = parsed.findIndex(c => c.id === systemCurr.id);
            if (index === -1) {
              parsed.push(systemCurr);
              updated = true;
            } else {
              // Always keep default system curriculums (IDs starting with curr_ or gs) fresh and fully loaded with units
              if (systemCurr.id.startsWith('curr_') || systemCurr.id.startsWith('gs6') || systemCurr.id.startsWith('gs7') || systemCurr.id.startsWith('gs8') || systemCurr.id.startsWith('gs9')) {
                parsed[index] = systemCurr;
                updated = true;
              }
            }
          });
          if (updated) {
            localStorage.setItem('class_assistant_curriculums', JSON.stringify(parsed));
          }
        }
        return parsed;
      } catch (e) {
        return INITIAL_CURRICULUMS;
      }
    }
    return INITIAL_CURRICULUMS;
  });

  // --- CLASS SYLLABUS PROGRESSIVE STATE ---
  const [classProgresses, setClassProgresses] = useState<{ [classId: string]: ClassProgress }>(() => {
    const saved = localStorage.getItem('class_assistant_class_progress');
    let baseProgresses: { [classId: string]: ClassProgress } = {};

    const defaultSeed: { [classId: string]: ClassProgress } = {
      'class_1': {
        classId: 'class_1',
        curriculumId: 'curr_global_success_5',
        currentUnitId: 'gs5_u1',
        currentTopicId: 'gs5_u1_t1',
        notes: 'Lớp phản xạ tốt, cần giáo viên tập trung phát âm chuẩn âm đuôi và dặn dò hoàn thành poster vẽ trường học mơ ước.',
        teacherLogs: [
          { date: '2026-05-25', teacherName: 'Ms. Lan', qualityVerdict: 'Xuất sắc', log: 'Huy và Thỏ nhớ từ vựng rất nhanh. Cả nhóm làm bài tập vẽ tranh trường học nhiệt tình.' }
        ],
        updatedAt: '2026-05-25'
      },
      'class_2': {
        classId: 'class_2',
        curriculumId: 'curr_global_success_11_adv',
        currentUnitId: 'gs11a_u1',
        currentTopicId: 'gs11a_u1_t1',
        notes: 'Học sinh lớp Quỳnh Ngân ôn tập kỹ từ vựng tính cách. Khuyến khích viết luận tranh biện Generation Gap.',
        teacherLogs: [
          { date: '2026-05-28', teacherName: 'Mr. John', qualityVerdict: 'Đạt yêu cầu', log: 'Quỳnh Ngân chưa làm đầy đủ bài tập viết đoạn văn ở nhà. Có nhắc nhở dặn lại.' }
        ],
        updatedAt: '2026-05-28'
      },
      'class_3': {
        classId: 'class_3',
        curriculumId: 'curr_global_success',
        currentUnitId: 'gs_u1',
        currentTopicId: 'gs_u1_t1',
        notes: 'Tập trung sâu chuỗi kỹ phân biệt mốc thời gian Past Simple so với trải nghiệm Present Perfect.',
        teacherLogs: [
          { date: '2026-05-29', teacherName: 'Ms. Mai', qualityVerdict: 'Xuất sắc', log: 'Hiếu làm trắc nghiệm đúng 14/15 câu. Nắm bài sâu và học hăng hái.' }
        ],
        updatedAt: '2026-05-29'
      },
      'class_4': {
        classId: 'class_4',
        curriculumId: 'curr_global_success_9',
        currentUnitId: 'gs9_u1',
        currentTopicId: 'gs9_u1_t1',
        notes: 'Tập trung bồi dưỡng kiến thức nâng cao lớp 9, khơi gợi tình cảm quê hương qua Unit 1.',
        teacherLogs: [],
        updatedAt: '2026-06-01'
      },
      'class_5': {
        classId: 'class_5',
        curriculumId: 'curr_global_success_8',
        currentUnitId: 'gs8_u1',
        currentTopicId: 'gs8_u1_t1',
        notes: 'Lớp Lên Lớp 8 học sinh năng động, tập trung học từ vựng nâng cao Unit 1.',
        teacherLogs: [],
        updatedAt: '2026-06-01'
      },
      'class_6': {
        classId: 'class_6',
        curriculumId: 'curr_global_success_9',
        currentUnitId: 'gs9_u1',
        currentTopicId: 'gs9_u1_t1',
        notes: 'Dạy sâu ngữ pháp lớp 9 chuẩn và bổ sung bài tập dặn dò chuyên sâu.',
        teacherLogs: [],
        updatedAt: '2026-06-01'
      },
      'class_7': {
        classId: 'class_7',
        curriculumId: 'curr_global_success_10',
        currentUnitId: 'gs10_u1',
        currentTopicId: 'gs10_u1_t1',
        notes: 'Học sinh mới chuyển giao lên lớp 10, củng cố nền tảng cấu trúc ngữ pháp.',
        teacherLogs: [],
        updatedAt: '2026-06-01'
      },
      'class_8': {
        classId: 'class_8',
        curriculumId: 'curr_global_success',
        currentUnitId: 'gs_u1',
        currentTopicId: 'gs_u1_t1',
        notes: 'Lớp Phú Mỹ Giỏi, tập trung khai thác kỹ đề đọc hiểu và từ vựng nâng cao.',
        teacherLogs: [],
        updatedAt: '2026-06-01'
      },
      'class_9': {
        classId: 'class_9',
        curriculumId: 'curr_global_success',
        currentUnitId: 'gs_u1',
        currentTopicId: 'gs_u1_t1',
        notes: 'Lớp Phú Mỹ Khá, tập trung lấy lại gốc ngữ pháp và luyện bài tập nền tảng.',
        teacherLogs: [],
        updatedAt: '2026-06-01'
      },
      'class_10': {
        classId: 'class_10',
        curriculumId: 'curr_global_success_12',
        currentUnitId: 'gs12_u1',
        currentTopicId: 'gs12_u1_t1',
        notes: 'Lớp Lên Lớp 12, ôn luyện toàn diện phục vụ kì thi tốt nghiệp THPT Quốc gia.',
        teacherLogs: [],
        updatedAt: '2026-06-01'
      }
    };

    if (saved) {
      try {
        baseProgresses = JSON.parse(saved);
      } catch (e) {
        baseProgresses = defaultSeed;
      }
    } else {
      baseProgresses = defaultSeed;
    }

    // Force updates to Classes according to specified student grade and textbook mapping
    const finalProgresses = { ...baseProgresses };
    const classMapping: { [classId: string]: { curriculumId: string; currentUnitId: string; currentTopicId: string } } = {
      'class_1': { curriculumId: 'curr_global_success_5', currentUnitId: 'gs5_u1', currentTopicId: 'gs5_u1_t1' },
      'class_2': { curriculumId: 'curr_global_success_11_adv', currentUnitId: 'gs11a_u1', currentTopicId: 'gs11a_u1_t1' },
      'class_3': { curriculumId: 'curr_global_success', currentUnitId: 'gs_u1', currentTopicId: 'gs_u1_t1' },
      'class_4': { curriculumId: 'curr_global_success_9', currentUnitId: 'gs9_u1', currentTopicId: 'gs9_u1_t1' },
      'class_5': { curriculumId: 'curr_global_success_8', currentUnitId: 'gs8_u1', currentTopicId: 'gs8_u1_t1' },
      'class_6': { curriculumId: 'curr_global_success_9', currentUnitId: 'gs9_u1', currentTopicId: 'gs9_u1_t1' },
      'class_7': { curriculumId: 'curr_global_success_10', currentUnitId: 'gs10_u1', currentTopicId: 'gs10_u1_t1' },
      'class_8': { curriculumId: 'curr_global_success', currentUnitId: 'gs_u1', currentTopicId: 'gs_u1_t1' },
      'class_9': { curriculumId: 'curr_global_success', currentUnitId: 'gs_u1', currentTopicId: 'gs_u1_t1' },
      'class_10': { curriculumId: 'curr_global_success_12', currentUnitId: 'gs12_u1', currentTopicId: 'gs12_u1_t1' }
    };

    Object.entries(classMapping).forEach(([classId, mapping]) => {
      if (!finalProgresses[classId]) {
        finalProgresses[classId] = {
          classId,
          curriculumId: mapping.curriculumId,
          currentUnitId: mapping.currentUnitId,
          currentTopicId: mapping.currentTopicId,
          notes: defaultSeed[classId]?.notes || 'Bản ghi tiến độ dạy học mặc định.',
          teacherLogs: [],
          updatedAt: '2026-06-01'
        };
      } else {
        // Enforce update to align with grade specification
        finalProgresses[classId] = {
          ...finalProgresses[classId],
          curriculumId: mapping.curriculumId,
          currentUnitId: mapping.currentUnitId,
          currentTopicId: mapping.currentTopicId
        };
      }
    });

    localStorage.setItem('class_assistant_class_progress', JSON.stringify(finalProgresses));
    return finalProgresses;
  });

  // Saving handlers
  const saveCurriculumsToStorage = (updated: Curriculum[]) => {
    setCurriculums(updated);
    localStorage.setItem('class_assistant_curriculums', JSON.stringify(updated));
  };

  const saveClassProgressesToStorage = (updated: { [classId: string]: ClassProgress }) => {
    setClassProgresses(updated);
    localStorage.setItem('class_assistant_class_progress', JSON.stringify(updated));
  };

  // --- STATE FOR INTERACTIVE UPDATE PROGRESS FORM ---
  const [selectedClassIdForDetail, setSelectedClassIdForDetail] = useState<string>(classes[0]?.id || '');
  const [progressSearchTerm, setProgressSearchTerm] = useState<string>('');
  const [progressBookFilter, setProgressBookFilter] = useState<string>('all');

  const [editingClassProgressId, setEditingClassProgressId] = useState<string | null>(null);
  const [formDataCurrId, setFormDataCurrId] = useState('');
  const [formDataUnitId, setFormDataUnitId] = useState('');
  const [formDataTopicId, setFormDataTopicId] = useState('');
  const [formDataNotes, setFormDataNotes] = useState('');

  // States for custom manual curriculum, unit, and topic entries ("Khác")
  const [customCurrName, setCustomCurrName] = useState('');
  const [customCurrBookType, setCustomCurrBookType] = useState('');
  const [customUnitNumber, setCustomUnitNumber] = useState('');
  const [customUnitTitle, setCustomUnitTitle] = useState('');
  const [customTopicName, setCustomTopicName] = useState('');
  const [customTopicFocus, setCustomTopicFocus] = useState('');
  const [customTopicExercises, setCustomTopicExercises] = useState('');
  const [customTopicHomework, setCustomTopicHomework] = useState('');
  const [customTopicGuide, setCustomTopicGuide] = useState('');
  const [customTopicLink, setCustomTopicLink] = useState('');

  // --- COPIED SUCCESS NOTIFICATIONS STATE ---
  const [copiedHandoverId, setCopiedHandoverId] = useState<string | null>(null);
  const [copiedZaloId, setCopiedZaloId] = useState<string | null>(null);

  // --- SELECTION STATE IN CURRICULUM EDITOR ---
  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>(curriculums[0]?.id || '');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('');
  
  // Create / Edit Curriculum states
  const [isAddingCurriculum, setIsAddingCurriculum] = useState(false);
  const [newCurrName, setNewCurrName] = useState('');
  const [newCurrBookType, setNewCurrBookType] = useState('');

  // Create Unit State
  const [isAddingUnit, setIsAddingUnit] = useState(false);
  const [newUnitNum, setNewUnitNum] = useState('Unit ');
  const [newUnitTitle, setNewUnitTitle] = useState('');

  // Create Topic State
  const [isAddingTopic, setIsAddingTopic] = useState(false);
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [newTopicName, setNewTopicName] = useState('');
  const [newTopicFocus, setNewTopicFocus] = useState('');
  const [newTopicExercises, setNewTopicExercises] = useState('');
  const [newTopicHomework, setNewTopicHomework] = useState('');
  const [newTopicGuide, setNewTopicGuide] = useState('');
  const [newTopicLink, setNewTopicLink] = useState('');

  // --- AI SUGGESTIONS FOR NEW TOPICS STATE & HANDLERS ---
  const [isSuggestingCustom, setIsSuggestingCustom] = useState(false);
  const [isSuggestingNew, setIsSuggestingNew] = useState(false);

  const handleSuggestCustomTopicQuick = async () => {
    setIsSuggestingCustom(true);
    try {
      const response = await fetch('/api/ai-suggest-topic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          curriculumName: formSelectedCurriculum?.name || customCurrName || "English Syllabus",
          bookType: formSelectedCurriculum?.bookType || customCurrBookType || "Sách giáo khoa",
          unitNumber: formSelectedUnit?.number || customUnitNumber || "Unit 1",
          unitTitle: formSelectedUnit?.title || customUnitTitle || "",
          topicName: customTopicName
        })
      });
      const data = await response.json();
      if (data.success && data.suggestion) {
        setCustomTopicName(data.suggestion.name || customTopicName || "Vocabulary & Grammar");
        setCustomTopicFocus(data.suggestion.focus || "");
        setCustomTopicExercises(data.suggestion.exercises || "");
        setCustomTopicHomework(data.suggestion.homework || "");
        setCustomTopicGuide(data.suggestion.teacherGuide || "");
      } else {
        alert(data.error || "Gặp lỗi khi tải gợi ý từ AI.");
      }
    } catch (e: any) {
      console.error(e);
      alert("Không kết nối được dịch vụ AI: " + e.message);
    } finally {
      setIsSuggestingCustom(false);
    }
  };

  const handleSuggestNewTopicMain = async () => {
    const activeUnit = activeCurriculum?.units.find(u => u.id === selectedUnitId);
    if (!activeCurriculum || !activeUnit) {
      alert("Vui lòng chọn Giáo trình và Unit trước khi gợi ý.");
      return;
    }
    setIsSuggestingNew(true);
    try {
      const response = await fetch('/api/ai-suggest-topic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          curriculumName: activeCurriculum.name,
          bookType: activeCurriculum.bookType,
          unitNumber: activeUnit.number,
          unitTitle: activeUnit.title,
          topicName: newTopicName
        })
      });
      const data = await response.json();
      if (data.success && data.suggestion) {
        setNewTopicName(data.suggestion.name || newTopicName || "Vocabulary & Practice");
        setNewTopicFocus(data.suggestion.focus || "");
        setNewTopicExercises(data.suggestion.exercises || "");
        setNewTopicHomework(data.suggestion.homework || "");
        setNewTopicGuide(data.suggestion.teacherGuide || "");
      } else {
        alert(data.error || "Gặp lỗi khi tải gợi ý từ AI.");
      }
    } catch (e: any) {
      console.error(e);
      alert("Không kết nối được dịch vụ AI: " + e.message);
    } finally {
      setIsSuggestingNew(false);
    }
  };

  // Sổ tay bàn giao (logs) form states
  const [activeHandoverClassId, setActiveHandoverClassId] = useState<string>(classes[0]?.id || '');
  const [newLogTeacher, setNewLogTeacher] = useState('');
  const [newLogVerdict, setNewLogVerdict] = useState('Đạt yêu cầu');
  const [newLogContent, setNewLogContent] = useState('');

  // Get current active curriculum inside Editor
  const activeCurriculum = useMemo(() => {
    return curriculums.find(c => c.id === selectedCurriculumId) || curriculums[0];
  }, [curriculums, selectedCurriculumId]);

  // Set default unit selection in editor screen
  React.useEffect(() => {
    if (activeCurriculum && activeCurriculum.units.length > 0) {
      setSelectedUnitId(activeCurriculum.units[0].id);
    } else {
      setSelectedUnitId('');
    }
  }, [selectedCurriculumId, activeCurriculum]);

  // Handle opening update class modal/form
  const startUpdateProgress = (classId: string) => {
    const current = classProgresses[classId] || {
      classId,
      curriculumId: '',
      currentUnitId: '',
      currentTopicId: '',
      notes: ''
    };

    let defaultCurrId = current.curriculumId;
    let defaultUnitId = current.currentUnitId;
    let defaultTopicId = current.currentTopicId;

    // Intelligent default mappings for empty curriculum values based on the Class identity (Automatic Suggestion)
    if (!defaultCurrId) {
      if (classId === 'class_10') {
        defaultCurrId = 'curr_global_success_12';
        defaultUnitId = 'gs12_u1';
        defaultTopicId = 'gs12_u1_t1';
      } else if (classId === 'class_1') {
        defaultCurrId = 'curr_global_success_5';
        defaultUnitId = 'gs5_u1';
        defaultTopicId = 'gs5_u1_t1';
      } else if (classId === 'class_2') {
        defaultCurrId = 'curr_global_success_11_adv';
        defaultUnitId = 'gs11a_u1';
        defaultTopicId = 'gs11a_u1_t1';
      } else {
        // Classes 3 to 9 all default to Global Success Unit 1
        defaultCurrId = 'curr_global_success';
        defaultUnitId = 'gs_u1';
        defaultTopicId = 'gs_u1_t1';
      }
    }

    setEditingClassProgressId(classId);
    setFormDataCurrId(defaultCurrId);
    setFormDataUnitId(defaultUnitId);
    setFormDataTopicId(defaultTopicId);
    setFormDataNotes(current.notes || '');

    // Reset all manual override custom fields
    setCustomCurrName('');
    setCustomCurrBookType('');
    setCustomUnitNumber('');
    setCustomUnitTitle('');
    setCustomTopicName('');
    setCustomTopicFocus('');
    setCustomTopicExercises('');
    setCustomTopicHomework('');
    setCustomTopicGuide('');
    setCustomTopicLink('');
  };

  // Dynamic filter for forms based on selected curriculum ID
  const formSelectedCurriculum = useMemo(() => {
    return curriculums.find(c => c.id === formDataCurrId);
  }, [curriculums, formDataCurrId]);

  const formSelectedUnit = useMemo(() => {
    if (!formSelectedCurriculum) return null;
    return formSelectedCurriculum.units.find(u => u.id === formDataUnitId);
  }, [formSelectedCurriculum, formDataUnitId]);

  // Handle saving the progress update with "Khác" (custom) creation
  const handleSaveClassProgress = (classId: string) => {
    let finalCurriculumId = formDataCurrId;
    let finalUnitId = formDataUnitId;
    let finalTopicId = formDataTopicId;
    let updatedCurrs = [...curriculums];

    // Case 1: Complete custom curriculum is created
    if (formDataCurrId === 'custom') {
      const newCurrId = 'curr_custom_' + Date.now();
      const newUnitId = 'unit_custom_' + Date.now();
      const newTopicId = 'topic_custom_' + Date.now();

      const newTopicObj: LessonTopic = {
        id: newTopicId,
        name: customTopicName.trim() || 'Chủ điểm học tự chọn',
        focus: customTopicFocus.trim() || 'Học kiến thức bồi dưỡng',
        exercises: customTopicExercises.trim() || 'Bài tập thực hành trên lớp',
        homework: customTopicHomework.trim() || 'Làm bài tập bổ sung giao thêm',
        teacherGuide: customTopicGuide.trim() || 'Giáo viên điều chỉnh giảng dạy linh hoạt',
        materialLink: customTopicLink.trim() || ''
      };

      const newUnitObj: LessonUnit = {
        id: newUnitId,
        number: customUnitNumber.trim() || 'Unit bổ sung',
        title: customUnitTitle.trim() || 'Nội dung tự soạn',
        topics: [newTopicObj]
      };

      const newCurrObj: Curriculum = {
        id: newCurrId,
        name: customCurrName.trim() || 'Giáo trình tự chọn',
        bookType: customCurrBookType.trim() || 'Tài liệu bổ sung',
        units: [newUnitObj]
      };

      updatedCurrs.push(newCurrObj);
      saveCurriculumsToStorage(updatedCurrs);

      finalCurriculumId = newCurrId;
      finalUnitId = newUnitId;
      finalTopicId = newTopicId;

    } else if (formDataUnitId === 'custom') {
      // Case 2: Existing curriculum, but custom Unit is created
      const newUnitId = 'unit_custom_' + Date.now();
      const newTopicId = 'topic_custom_' + Date.now();

      const newTopicObj: LessonTopic = {
        id: newTopicId,
        name: customTopicName.trim() || 'Chủ điểm học tự chọn',
        focus: customTopicFocus.trim() || 'Học kiến thức bồi dưỡng',
        exercises: customTopicExercises.trim() || 'Bài tập thực hành trên lớp',
        homework: customTopicHomework.trim() || 'Làm bài tập bổ sung giao thêm',
        teacherGuide: customTopicGuide.trim() || 'Giáo viên điều chỉnh giảng dạy linh hoạt',
        materialLink: customTopicLink.trim() || ''
      };

      const newUnitObj: LessonUnit = {
        id: newUnitId,
        number: customUnitNumber.trim() || 'Unit bổ sung',
        title: customUnitTitle.trim() || 'Nội dung tự soạn',
        topics: [newTopicObj]
      };

      updatedCurrs = updatedCurrs.map(c => {
        if (c.id === formDataCurrId) {
          return {
            ...c,
            units: [...c.units, newUnitObj]
          };
        }
        return c;
      });
      saveCurriculumsToStorage(updatedCurrs);

      finalUnitId = newUnitId;
      finalTopicId = newTopicId;

    } else if (formDataTopicId === 'custom') {
      // Case 3: Existing curriculum & unit, but custom Topic is created
      const newTopicId = 'topic_custom_' + Date.now();

      const newTopicObj: LessonTopic = {
        id: newTopicId,
        name: customTopicName.trim() || 'Chủ điểm học tự chọn',
        focus: customTopicFocus.trim() || 'Học kiến thức bồi dưỡng',
        exercises: customTopicExercises.trim() || 'Bài tập thực hành trên lớp',
        homework: customTopicHomework.trim() || 'Làm bài tập bổ sung giao thêm',
        teacherGuide: customTopicGuide.trim() || 'Giáo viên điều chỉnh giảng dạy linh hoạt',
        materialLink: customTopicLink.trim() || ''
      };

      updatedCurrs = updatedCurrs.map(c => {
        if (c.id === formDataCurrId) {
          return {
            ...c,
            units: c.units.map(u => {
              if (u.id === formDataUnitId) {
                return {
                  ...u,
                  topics: [...u.topics, newTopicObj]
                };
              }
              return u;
            })
          };
        }
        return c;
      });
      saveCurriculumsToStorage(updatedCurrs);

      finalTopicId = newTopicId;
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const prevEntry = classProgresses[classId] || { classId, teacherLogs: [] };
    
    const updated: { [classId: string]: ClassProgress } = {
      ...classProgresses,
      [classId]: {
        classId,
        curriculumId: finalCurriculumId,
        currentUnitId: finalUnitId,
        currentTopicId: finalTopicId,
        notes: formDataNotes,
        teacherLogs: prevEntry.teacherLogs || [],
        updatedAt: todayStr
      }
    };
    saveClassProgressesToStorage(updated);
    setEditingClassProgressId(null);
  };

  // Fast set unit when curriculum changes in dropdown
  const handleFormCurriculumChange = (currId: string) => {
    setFormDataCurrId(currId);
    
    if (currId === 'custom') {
      setFormDataUnitId('custom');
      setFormDataTopicId('custom');
      
      // Default placeholders for completely custom curriculums
      setCustomCurrName('');
      setCustomCurrBookType('');
      setCustomUnitNumber('Unit 1');
      setCustomUnitTitle('');
      setCustomTopicName('Từ vựng & Ngữ pháp');
    } else {
      const curr = curriculums.find(c => c.id === currId);
      if (curr && curr.units.length > 0) {
        setFormDataUnitId(curr.units[0].id);
        if (curr.units[0].topics.length > 0) {
          setFormDataTopicId(curr.units[0].topics[0].id);
        } else {
          setFormDataTopicId('');
        }
      } else {
        setFormDataUnitId('');
        setFormDataTopicId('');
      }
    }
  };

  // Fast set topic when unit changes in dropdown
  const handleFormUnitChange = (unitId: string) => {
    setFormDataUnitId(unitId);
    
    if (unitId === 'custom') {
      setFormDataTopicId('custom');
      setCustomUnitNumber('');
      setCustomUnitTitle('');
      setCustomTopicName('Chủ điểm học bổ sung');
    } else if (formSelectedCurriculum) {
      const unit = formSelectedCurriculum.units.find(u => u.id === unitId);
      if (unit && unit.topics.length > 0) {
        setFormDataTopicId(unit.topics[0].id);
      } else {
        setFormDataTopicId('');
      }
    }
  };

  // Add Curriculum library handler
  const handleAddCurriculum = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCurrName.trim() || !newCurrBookType.trim()) return;
    const newCurr: Curriculum = {
      id: 'curr_' + Date.now(),
      name: newCurrName,
      bookType: newCurrBookType,
      units: []
    };
    const updated = [...curriculums, newCurr];
    saveCurriculumsToStorage(updated);
    setSelectedCurriculumId(newCurr.id);
    setNewCurrName('');
    setNewCurrBookType('');
    setIsAddingCurriculum(false);
  };

  // Delete Curriculum library handler
  const handleDeleteCurriculum = (currId: string) => {
    if (confirm('Bạn có chắc muốn xóa Giáo trình này cùng toàn bộ các Unit bên trong?')) {
      const updated = curriculums.filter(c => c.id !== currId);
      saveCurriculumsToStorage(updated);
      if (selectedCurriculumId === currId) {
        setSelectedCurriculumId(updated[0]?.id || '');
      }
    }
  };

  // Add Unit into active Curriculum
  const handleAddUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnitNum.trim() || !newUnitTitle.trim() || !selectedCurriculumId) return;

    const newUnit: LessonUnit = {
      id: 'unit_' + Date.now(),
      number: newUnitNum,
      title: newUnitTitle,
      topics: []
    };

    const updated = curriculums.map(c => {
      if (c.id === selectedCurriculumId) {
        return {
          ...c,
          units: [...c.units, newUnit]
        };
      }
      return c;
    });

    saveCurriculumsToStorage(updated);
    setSelectedUnitId(newUnit.id);
    setNewUnitNum('Unit ');
    setNewUnitTitle('');
    setIsAddingUnit(false);
  };

  // Delete Unit inside active Curriculum
  const handleDeleteUnit = (unitId: string) => {
    if (confirm('Bạn có chắc muốn xóa bài/Unit này cùng toàn bộ bài học các chủ điểm bên trong?')) {
      const updated = curriculums.map(c => {
        if (c.id === selectedCurriculumId) {
          return {
            ...c,
            units: c.units.filter(u => u.id !== unitId)
          };
        }
        return c;
      });
      saveCurriculumsToStorage(updated);
      setSelectedUnitId('');
    }
  };

  // Add or Edit Lesson Topic inside selected Unit
  const handleSaveTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicName.trim() || !newTopicFocus.trim() || !selectedCurriculumId || !selectedUnitId) return;

    const updated = curriculums.map(c => {
      if (c.id === selectedCurriculumId) {
        return {
          ...c,
          units: c.units.map(u => {
            if (u.id === selectedUnitId) {
              if (editingTopicId) {
                // Edit existing
                return {
                  ...u,
                  topics: u.topics.map(t => {
                    if (t.id === editingTopicId) {
                      return {
                        ...t,
                        name: newTopicName,
                        focus: newTopicFocus,
                        exercises: newTopicExercises,
                        homework: newTopicHomework,
                        teacherGuide: newTopicGuide,
                        materialLink: newTopicLink
                      };
                    }
                    return t;
                  })
                };
              } else {
                // Add new Topic
                const newTopic: LessonTopic = {
                  id: 'topic_' + Date.now(),
                  name: newTopicName,
                  focus: newTopicFocus,
                  exercises: newTopicExercises,
                  homework: newTopicHomework,
                  teacherGuide: newTopicGuide,
                  materialLink: newTopicLink
                };
                return {
                  ...u,
                  topics: [...u.topics, newTopic]
                };
              }
            }
            return u;
          })
        };
      }
      return c;
    });

    saveCurriculumsToStorage(updated);
    // Clear states
    setNewTopicName('');
    setNewTopicFocus('');
    setNewTopicExercises('');
    setNewTopicHomework('');
    setNewTopicGuide('');
    setNewTopicLink('');
    setEditingTopicId(null);
    setIsAddingTopic(false);
  };

  // Edit topic helper triggers
  const startEditTopic = (topic: LessonTopic) => {
    setEditingTopicId(topic.id);
    setNewTopicName(topic.name);
    setNewTopicFocus(topic.focus);
    setNewTopicExercises(topic.exercises);
    setNewTopicHomework(topic.homework);
    setNewTopicGuide(topic.teacherGuide || '');
    setNewTopicLink(topic.materialLink || '');
    setIsAddingTopic(true);
  };

  // Delete topic in unit
  const handleDeleteTopic = (topicId: string) => {
    if (confirm('Xóa chủ điểm bài giảng này?')) {
      const updated = curriculums.map(c => {
        if (c.id === selectedCurriculumId) {
          return {
            ...c,
            units: c.units.map(u => {
              if (u.id === selectedUnitId) {
                return {
                  ...u,
                  topics: u.topics.filter(t => t.id !== topicId)
                };
              }
              return u;
            })
          };
        }
        return c;
      });
      saveCurriculumsToStorage(updated);
    }
  };

  // Add log to active class handover logs booklet
  const handleAddHandoverLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogTeacher.trim() || !newLogContent.trim() || !activeHandoverClassId) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const targetProgress = classProgresses[activeHandoverClassId] || {
      classId: activeHandoverClassId,
      curriculumId: '',
      currentUnitId: '',
      currentTopicId: '',
      updatedAt: todayStr
    };

    const newLog = {
      date: todayStr,
      teacherName: newLogTeacher,
      qualityVerdict: newLogVerdict,
      log: newLogContent
    };

    const updated = {
      ...classProgresses,
      [activeHandoverClassId]: {
        ...targetProgress,
        teacherLogs: [newLog, ...(targetProgress.teacherLogs || [])]
      }
    };

    saveClassProgressesToStorage(updated);
    setNewLogTeacher('');
    setNewLogContent('');
    alert('Đã lưu chép chép sổ tay bàn giao lớp thành công!');
  };

  // TEXT CONVERSION GENERATIVE HELPERS
  // Generates class teaching guide for other teachers (handover details)
  const getHandoverGuideText = (classId: string) => {
    const cls = classes.find(c => c.id === classId);
    const prog = classProgresses[classId];
    if (!cls || !prog) return 'Chưa thiết lập tiến độ cho lớp này.';

    const curr = curriculums.find(c => c.id === prog.curriculumId);
    const unit = curr?.units.find(u => u.id === prog.currentUnitId);
    const topic = unit?.topics.find(t => t.id === prog.currentTopicId);

    if (!curr || !unit || !topic) {
      return `Lớp: ${cls.name}\nHiện trạng: Sách "${prog.curriculumId || 'Chưa rõ'}" - Unit "${prog.currentUnitId || 'Chưa rõ'}".`;
    }

    return `=========================================
BẢN HƯỚNG DẪN BÀN GIAO & GIẢNG DẠY (TEACHER LESSON GUIDE)
=========================================
- LỚP HỌC: ${cls.name} (${cls.schedule})
- GIÁO TRÌNH: ${curr.name} [${curr.bookType}]
- TIẾN ĐỘ BÀI HOÀN THÀNH: ${unit.number} - ${unit.title}
- CHỦ ĐIỂM DẠY HÔM NAY: ${topic.name}

1. TRỌNG TÂM KIẾN THỨC (CORE LEARNING FOCUS):
👉 ${topic.focus}

2. BÀI TẬP THỰC HÀNH LỚP (CLASSROOM PRACTICE ACTIVITY):
👉 ${topic.exercises}

3. SỔ TAY SƯ PHẠM DÀNH CHO GIÁO VIÊN DẠY (TEACHER PEDAGOGICAL TOOLKIT):
📚 Khởi động & Trò chơi lớp: ${topic.teacherGuide || 'Tổ chức các game Flashcard hoặc đàm thoại nhóm đôi linh động.'}
🔗 Slide giáo trình / Tài liệu online tải sẵn: ${topic.materialLink || 'Chưa gắn link tài liệu'}

4. NHIỆM VỤ BÀI TẬP VỀ NHÀ GIAO HỌC SINH (HOMEWORK TASKS):
📝 ${topic.homework}

-----------------------------------------
Xin lưu ý giáo viên dạy thay hoặc trợ giảng điền chi tiết số buổi và điểm số làm bài của học sinh để đồng cập nhật giáo án!`;
  };

  // Generates copy-paste text for parent messages (Zalo Copy text)
  const getZaloNoticeText = (classId: string) => {
    const cls = classes.find(c => c.id === classId);
    const prog = classProgresses[classId];
    if (!cls || !prog) return 'Chưa cài đặt giáo trình/bài học cho lớp này.';

    const curr = curriculums.find(c => c.id === prog.curriculumId);
    const unit = curr?.units.find(u => u.id === prog.currentUnitId);
    const topic = unit?.topics.find(t => t.id === prog.currentTopicId);

    const tuitionNote = cls.isOneOnOne 
      ? 'học phí tính theo số buổi thực tế tham gia (Học 1 Kèm 1)' 
      : 'học phí tính cố định trọn gói khóa tháng';

    return `=========================================
THÔNG BÁO BÀI HỌC VÀ TIẾN ĐỘ LỚP ${cls.name.toUpperCase()}
=========================================
Kính gửi Quý Phụ huynh Lớp ${cls.name},

Hôm nay các con đã hoàn thành buổi học nghiêm túc với các cập nhật nội dung cụ thể sau:

1. TIẾN ĐỘ SÁCH & BÀI HỌC HÔM NAY:
📚 Giáo trình đang theo học: ${curr?.name || 'Chưa rõ'}
📖 Bài học (Syllabus): ${unit?.number || 'Chưa rõ'} - ${unit?.title || 'Chưa rõ'}
🎯 Chủ điểm học chi tiết: ${topic?.name || 'Chân dung bài học'}
💡 Trọng tâm: ${topic?.focus || 'Học từ vựng và cấu trúc hội thoại liên quan.'}

2. BÀI TẬP VỀ NHÀ CÁC CON CẦN HOÀN THÀNH (HOMEWORK):
📝 Nhiệm vụ dặn dò:
- ${topic?.homework || 'Làm bài tập chụp hình gửi nộp cho giáo viên.'}

3. LỜI NHẮN THÊM TỪ GIÁO VIÊN PHỤ TRÁCH:
🌟 Ghi chú: ${prog.notes || 'Nhắc nhở con nghe băng, chép từ và gửi clip thu âm giao tiếp.'}

-----------------------------------------
[Ghi chú vận hành: Lớp thuộc hình thức ${tuitionNote}.]
Kính mong quý phụ huynh đôn đốc con rèn luyện tự học ở nhà đầy đủ để rèn luyện thói quen tự lập tốt nhất!

Trân trọng cảm ơn quý phụ huynh!`;
  };

  const copyHandoverGuide = (classId: string) => {
    const text = getHandoverGuideText(classId);
    navigator.clipboard.writeText(text);
    setCopiedHandoverId(classId);
    setTimeout(() => setCopiedHandoverId(null), 2000);
  };

  const copyZaloNotice = (classId: string) => {
    const text = getZaloNoticeText(classId);
    navigator.clipboard.writeText(text);
    setCopiedZaloId(classId);
    setTimeout(() => setCopiedZaloId(null), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="lesson-planner-grand-panel">
      
      {/* SECTION 1: HEADER & PRIMARY NAVIGATION */}
      <div className="bg-gradient-to-r from-indigo-900 to-indigo-950 p-6 md:p-8 rounded-3xl text-white shadow-xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6" id="planner-hero-card">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-200 px-3 py-1 rounded-full text-xs font-bold border border-indigo-500/30">
            <Sparkles className="w-3.5 h-3.5" /> Quản Lý Hệ Thống Bài Bản
          </div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">
            Cơ Cấu Giáo Trình & Bàn Giao Giáo Án Theo Lớp
          </h2>
          <p className="text-xs md:text-sm text-indigo-200 font-normal max-w-2xl leading-relaxed">
            Thiết lập cấu trúc khoa bệ: <strong className="text-white font-semibold">Giáo trình → Phân loại sách → Unit bài học → Chủ điểm học chi tiết</strong>. Giúp bạn dễ dàng giao việc cho giáo viên đứng lớp khác giảng dạy đúng hướng, in phiếu bài tập, và báo cáo tiến bộ chân thực cho Phụ huynh.
          </p>
        </div>

        {/* Dynamic Nav Controls */}
        <div className="flex bg-indigo-950/70 p-1.5 rounded-2xl border border-indigo-800/40 w-full sm:w-auto shadow-inner">
          <button
            onClick={() => setPlannerTab('progress')}
            className={`flex-1 sm:flex-none px-4 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              plannerTab === 'progress'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-indigo-200 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="w-4 h-4" /> 1. Sơ đồ 10 Lớp Học
          </button>
          
          <button
            onClick={() => {
              setPlannerTab('handover');
              if (classes[0]) setActiveHandoverClassId(classes[0].id);
            }}
            className={`flex-1 sm:flex-none px-4 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              plannerTab === 'handover'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-indigo-200 hover:text-white hover:bg-white/5'
            }`}
          >
            <Clipboard className="w-4 h-4" /> 2. Sổ tay Bàn giao & Zalo
          </button>

          <button
            onClick={() => setPlannerTab('curriculum')}
            className={`flex-1 sm:flex-none px-4 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              plannerTab === 'curriculum'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-indigo-200 hover:text-white hover:bg-white/5'
            }`}
          >
            <BookOpen className="w-4 h-4" /> 3. Thư viện Giáo trình
          </button>
        </div>
      </div>

      {/* --- TAB 1: BẢNG SƠ ĐỒ TIẾN ĐỘ THỜI GIAN THỰC & CHI TIẾT --- */}
      {plannerTab === 'progress' && (
        <div className="space-y-8" id="progress-dashboard-view">
          
          {/* ==================== PHẦN 1: BẢNG SƠ ĐỒ TIẾN TRÌNH TRỰC QUAN (OVERVIEW TIMELINES - TOP SECTION) ==================== */}
          <div className="bg-white rounded-3xl border border-slate-150 p-6 space-y-6 shadow-3xs" id="visual-pacing-overview">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4 border-slate-100">
              <div className="text-left">
                <span className="text-[10px] font-black text-indigo-700 uppercase tracking-widest font-mono">Phần 1: Trực quan hóa tiến trình</span>
                <h3 className="text-sm font-extrabold text-slate-800 tracking-tight uppercase mt-0.5">
                  Bản Đồ Nhịp Độ & Phân Phối Giáo Trình Toàn Bộ {classes.length} Lớp Học
                </h3>
                <p className="text-xs text-slate-400 font-medium font-sans">
                  Biểu đồ tích hợp thể hiện thời gian học, tiến độ hoàn thành giáo lý và trạng thái bài học hiện thời.
                </p>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-1.5 text-xs text-emerald-850 font-bold flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Tiêu chuẩn trường Quốc tế</span>
              </div>
            </div>

            {/* Timelines Gallery Map */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="classes-timelines-map">
              {classes.map((cls) => {
                const prog = classProgresses[cls.id];
                const curr = curriculums.find(c => c.id === prog?.curriculumId);
                const unitCount = curr?.units.length || 0;
                
                const activeUnitIndex = curr?.units.findIndex(u => u.id === prog?.currentUnitId) ?? -1;
                const progressPercent = unitCount > 0 
                  ? Math.round(((activeUnitIndex + 1) / unitCount) * 100)
                  : 0;
                
                const currentUnit = curr?.units[activeUnitIndex];
                const isSelectedForEdit = selectedClassIdForDetail === cls.id;

                return (
                  <div 
                    key={cls.id}
                    onClick={() => {
                      setSelectedClassIdForDetail(cls.id);
                      // Close editing of other classes if any
                      setEditingClassProgressId(null);
                      // Smooth scroll to details
                      const el = document.getElementById("detailed-editor-anchor");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                    className={`p-4.5 rounded-2xl border transition-all cursor-pointer text-left space-y-4 group relative overflow-hidden ${
                      isSelectedForEdit 
                        ? 'border-indigo-500 bg-indigo-50/20 ring-1 ring-indigo-100 shadow-2xs' 
                        : 'border-slate-150 bg-white hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    {/* Glowing ornament for active class */}
                    {isSelectedForEdit && (
                      <div className="absolute top-0 right-0 w-1.5 h-full bg-indigo-650" />
                    )}

                    {/* Class metadata line */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          cls.level === 'Beginner' 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : cls.level === 'Intermediate' 
                            ? 'bg-blue-50 text-blue-700' 
                            : 'bg-amber-50 text-amber-700'
                        }`}>
                          {cls.level}
                        </span>
                        <h4 className="font-extrabold text-slate-800 text-sm group-hover:text-indigo-700 transition-colors">
                          {cls.name}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-medium">Lịch học: {cls.schedule}</p>
                      </div>

                      <div className="text-right">
                        <span className="text-[11px] font-extrabold text-slate-700 font-mono block">
                          {progressPercent}%
                        </span>
                        <span className="text-[9px] text-slate-400 uppercase font-bold block">Đạt Tiến độ</span>
                      </div>
                    </div>

                    {/* Active book info */}
                    <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                      <span className="text-[10px] text-slate-400 block font-mono">Giáo trình đang học:</span>
                      <span className="text-xs font-bold text-slate-750">{curr ? curr.name : 'Chưa xếp lớp dạy'}</span>
                      {currentUnit && (
                        <div className="text-[11px] text-indigo-750 font-bold mt-1 flex items-center gap-1 font-mono">
                          <Layers className="w-3.5 h-3.5" />
                          <span>🎯 {currentUnit.number}: {currentUnit.title.slice(0, 18)}...</span>
                        </div>
                      )}
                    </div>

                    {/* Visual Segmented Progress Timeline Indicator */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 font-mono">
                        <span>Unit 1</span>
                        <span>{unitCount > 0 ? `Unit ${unitCount}` : '0 Units'}</span>
                      </div>
                      
                      {/* Horizontal progress representation */}
                      <div className="flex gap-1">
                        {unitCount > 0 ? (
                          Array.from({ length: unitCount }).map((_, idx) => {
                            const isCompleted = idx < activeUnitIndex;
                            const isActive = idx === activeUnitIndex;

                            return (
                              <div 
                                key={idx}
                                className={`h-2.5 rounded-sm flex-1 transition-all ${
                                  isActive
                                    ? 'bg-indigo-600 ring-2 ring-indigo-200 animate-pulse'
                                    : isCompleted
                                    ? 'bg-emerald-500'
                                    : 'bg-slate-150'
                                }`}
                                title={`Bài ${idx + 1}`}
                              />
                            );
                          })
                        ) : (
                          <div className="h-2.5 bg-slate-100 rounded-lg w-full animate-pulse" />
                        )}
                      </div>
                    </div>

                    {/* Interactive Click Helper */}
                    <div className="flex items-center justify-between text-[10px] font-bold text-indigo-650 pt-2 border-t border-slate-100/50 group-hover:translate-x-1 transition-transform">
                      <span>Cập nhật tiến trình chi tiết lớp này</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>

                  </div>
                );
              })}
            </div>
          </div>

          <div id="detailed-editor-anchor" className="scroll-mt-6" />

          {/* ==================== PHẦN 2: BAN QUẢN TRỊ & CẬP NHẬT CHI TIẾT (BOTTOM EDIT AREA) ==================== */}
          <div className="bg-white rounded-3xl border border-slate-150 p-6 space-y-6 shadow-3xs" id="interactive-progress-sheet">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 border-slate-100">
              <div className="text-left">
                <span className="text-[10px] font-black text-indigo-750 uppercase tracking-widest font-mono">Phần 2: Quản lý chi tiết</span>
                <h3 className="text-sm font-extrabold text-slate-800 tracking-tight uppercase">
                  Ban Kiểm Soát & Phân Phối Giáo Án Chi Tiết Cho Lớp Học
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Lọc tìm kiếm lớp học, thay đổi giáo trình, cập nhật bài học hiện thời hoặc soạn bài chi tiết.
                </p>
              </div>

              {/* SEARCH BOX & CURRICULUM FILTERS */}
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:flex-none">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    placeholder="Tìm tên lớp học..."
                    value={progressSearchTerm}
                    onChange={(e) => setProgressSearchTerm(e.target.value)}
                    className="w-full md:w-48 text-xs pl-8 pr-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>

                <select
                  value={progressBookFilter}
                  onChange={(e) => setProgressBookFilter(e.target.value)}
                  className="text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none"
                >
                  <option value="all">Tất cả giáo trình</option>
                  {curriculums.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Split layout view */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 align-stretch">
              
              {/* LEFT COLUMN: CLASSES LIST */}
              <div className="lg:col-span-4 space-y-2 border-r border-slate-100 pr-0 lg:pr-6">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-left mb-2">Danh sách lớp học</span>
                <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
                  {(() => {
                    const matchedClasses = classes.filter(cls => {
                      const prog = classProgresses[cls.id];
                      
                      const matchesSearch = cls.name.toLowerCase().includes(progressSearchTerm.toLowerCase());
                      const matchesBook = progressBookFilter === 'all' || prog?.curriculumId === progressBookFilter;
                      
                      return matchesSearch && matchesBook;
                    });

                    if (matchedClasses.length > 0) {
                      return matchedClasses.map(cls => {
                        const prog = classProgresses[cls.id];
                        const curr = curriculums.find(c => c.id === prog?.curriculumId);
                        const isSelected = selectedClassIdForDetail === cls.id;

                        return (
                          <button
                            key={cls.id}
                            type="button"
                            onClick={() => {
                              setSelectedClassIdForDetail(cls.id);
                              // Close editing mode of other class if any
                              setEditingClassProgressId(null);
                            }}
                            className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                              isSelected
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-inner font-bold'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            <div className="space-y-1">
                              <span className="text-xs font-bold font-mono block">{cls.name}</span>
                              <span className={`text-[9px] block ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>
                                {curr ? curr.name : 'Chưa chọn giáo trình'}
                              </span>
                            </div>
                            <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                          </button>
                        );
                      });
                    } else {
                      return (
                        <div className="text-center py-12 bg-slate-50 border border-dashed rounded-xl text-slate-400 text-xs">
                          Không tìm thấy lớp học nào.
                        </div>
                      );
                    }
                  })()}
                </div>
              </div>

              {/* RIGHT COLUMN: INTERACTIVE CLASS EDITOR & DETAIL PANEL */}
              <div className="lg:col-span-8 text-left">
                {(() => {
                  const targetCls = classes.find(c => c.id === selectedClassIdForDetail);
                  if (!targetCls) {
                    return (
                      <div className="p-16 text-center text-slate-300 bg-slate-50 border border-dashed rounded-3xl h-full flex flex-col items-center justify-center">
                        <BookOpen className="w-10 h-10 text-slate-350 mb-2" />
                        <h5 className="font-bold text-slate-600 text-xs uppercase">Bảng điều phối chi tiết</h5>
                        <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-relaxed">
                          Chọn bất kỳ lớp học nào từ sơ đồ hoặc cột danh sách bên trái để xem tiến độ chi tiết của sách, giáo án unit, ghi chú của lớp học và lịch trình báo cáo.
                        </p>
                      </div>
                    );
                  }

                  const prog = classProgresses[targetCls.id];
                  const curr = curriculums.find(c => c.id === prog?.curriculumId);
                  const unit = curr?.units.find(u => u.id === prog?.currentUnitId);
                  const topic = unit?.topics.find(t => t.id === prog?.currentTopicId);
                  const isEditingActive = editingClassProgressId === targetCls.id;

                  const unitCount = curr?.units.length || 0;
                  const activeUnitIndex = curr?.units.findIndex(u => u.id === prog?.currentUnitId) ?? -1;
                  const progressPercent = unitCount > 0 
                    ? Math.round(((activeUnitIndex + 1) / unitCount) * 100)
                    : 0;

                  return (
                    <div className="space-y-6 animate-fadeIn" id={`interactive-detail-panel-${targetCls.id}`}>
                      
                      {/* Editor / Viewer Header */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-3 border-slate-150 gap-4">
                        <div>
                          <span className="text-[9px] font-black text-indigo-700 uppercase tracking-wider font-mono">Đang kiểm soát tiến độ lớp</span>
                          <h4 className="text-base font-black text-slate-800 font-mono mt-0.5">🏷️ {targetCls.name}</h4>
                          <p className="text-[11px] text-slate-500 font-sans font-medium">Lịch giảng: {targetCls.schedule} • Sách: <strong className="font-bold text-slate-700">{curr ? curr.name : 'Mặc định'}</strong></p>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto self-end">
                          {isEditingActive ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleSaveClassProgress(targetCls.id)}
                                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Lưu thay đổi</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingClassProgressId(null)}
                                className="flex-1 sm:flex-initial px-4 py-2 border border-slate-200 bg-white text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50 transition-colors"
                              >
                                Huỷ bỏ
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startUpdateProgress(targetCls.id)}
                              className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-colors cursor-pointer"
                            >
                              <Edit className="w-3.5 h-3.5" />
                              <span>Cập Nhật Giáo Trình</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* WORKSPACE AREA */}
                      {isEditingActive ? (
                        /* EDIT MODE FORMS */
                        <div className="space-y-4 bg-slate-50/50 p-5 rounded-2xl border border-slate-200" id="editor-form-sheet">
                          <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest font-mono block">CẤP PHÁT BÀI GIẢNG ĐIỆN TỬ</span>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Chọn Giáo Trình dạy học</label>
                              <select
                                value={formDataCurrId}
                                onChange={(e) => handleFormCurriculumChange(e.target.value)}
                                className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-100"
                              >
                                <option value="">-- Chưa chọn sách --</option>
                                {curriculums.map(c => (
                                  <option key={c.id} value={c.id}>{c.name} ({c.bookType})</option>
                                ))}
                                <option value="custom">-- Tạo giáo trình mới hoàn toàn --</option>
                              </select>
                            </div>

                            {formDataCurrId !== 'custom' && (
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Chọn Unit bài học</label>
                                <select
                                  value={formDataUnitId}
                                  onChange={(e) => handleFormUnitChange(e.target.value)}
                                  className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none"
                                >
                                  <option value="">-- Chọn Unit --</option>
                                  {formSelectedCurriculum?.units.map(u => (
                                    <option key={u.id} value={u.id}>{u.number}: {u.title}</option>
                                  ))}
                                  <option value="custom">-- Thêm Unit bài học mới --</option>
                                </select>
                              </div>
                            )}
                          </div>

                          {/* Dynamic unit adder */}
                          {formDataCurrId !== 'custom' && formDataUnitId === 'custom' && (
                            <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 space-y-2 text-xs">
                              <span className="font-bold text-indigo-800 block">Thêm bài (Unit) nhanh vào giáo trình này:</span>
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  placeholder="Mã số (Ví dụ: Unit 11)"
                                  value={customUnitNumber}
                                  onChange={(e) => setCustomUnitNumber(e.target.value)}
                                  className="px-2 py-1 bg-white border rounded text-xs focus:outline-none"
                                />
                                <input
                                  type="text"
                                  placeholder="Tiêu đề bài học..."
                                  value={customUnitTitle}
                                  onChange={(e) => setCustomUnitTitle(e.target.value)}
                                  className="px-2 py-1 bg-white border rounded text-xs focus:outline-none"
                                />
                              </div>
                            </div>
                          )}

                          {/* Topic selector */}
                          {formDataCurrId !== 'custom' && formDataUnitId && formDataUnitId !== 'custom' && (
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Chọn Chủ đề / Tiết học tiếp theo</label>
                              <select
                                value={formDataTopicId}
                                onChange={(e) => setFormDataTopicId(e.target.value)}
                                className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none"
                              >
                                <option value="">-- Chưa chỉ định bài giảng --</option>
                                {formSelectedUnit?.topics.map(t => (
                                  <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                                <option value="custom">-- Soạn chủ đề / tiết học thủ công --</option>
                              </select>
                            </div>
                          )}

                          {formDataTopicId === 'custom' && (
                            <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-200 text-xs space-y-2.5">
                              <span className="font-bold text-amber-900 block">Biên soạn Tiết Học Mới nhanh bằng tay:</span>
                              <div className="space-y-2 text-left">
                                <input
                                  type="text"
                                  placeholder="Tên chủ đề học (Ví dụ: Vocabulary - Family Relations)"
                                  value={customTopicName}
                                  onChange={(e) => setCustomTopicName(e.target.value)}
                                  className="w-full px-2.5 py-1.5 bg-white border rounded focus:outline-none"
                                />
                                <input
                                  type="text"
                                  placeholder="Kiến thức trọng tâm (Focus)..."
                                  value={customTopicFocus}
                                  onChange={(e) => setCustomTopicFocus(e.target.value)}
                                  className="w-full px-2.5 py-1.5 bg-white border rounded focus:outline-none"
                                />
                                <div className="grid grid-cols-2 gap-2">
                                  <input
                                    type="text"
                                    placeholder="Bài tập tại lớp..."
                                    value={customTopicExercises}
                                    onChange={(e) => setCustomTopicExercises(e.target.value)}
                                    className="px-2 py-1.5 bg-white border rounded focus:outline-none"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Bài tập về nhà..."
                                    value={customTopicHomework}
                                    onChange={(e) => setCustomTopicHomework(e.target.value)}
                                    className="px-2 py-1.5 bg-white border rounded focus:outline-none"
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Notes field */}
                          <div className="text-left">
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Ghi chú vận hành của lớp *</label>
                            <textarea
                              rows={25}
                              className="hidden"
                            />
                            <textarea
                              rows={2}
                              value={formDataNotes}
                              onChange={(e) => setFormDataNotes(e.target.value)}
                              className="w-full text-xs px-3.5 py-2.5 bg-white border border-slate-205 rounded-xl focus:outline-none"
                              placeholder="Trình độ phản xạ của học sinh, nhắc nhở hoặc nhiệm vụ bổ sung của trợ giảng..."
                            />
                          </div>

                        </div>
                      ) : (
                        /* DISPLAY VIEWER MODE */
                        <div className="space-y-6" id="viewer-dashboard-sheet">
                          
                          {/* Unit presentation card */}
                          <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-150 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3 text-left">
                              <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest block font-mono">BÀI HỌC HIỆN TẠI (PACE CHECKPOINT)</span>
                              <div>
                                <span className="text-[11px] font-black text-slate-450 block font-mono">{unit ? unit.number : 'Unit không xác định'}</span>
                                <h5 className="font-extrabold text-slate-800 text-sm mt-0.5">{unit ? unit.title : 'Chưa thiết lập lộ trình dạy'}</h5>
                              </div>

                              <div className="p-3 bg-white border border-slate-200 rounded-xl">
                                <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block font-sans">NỘI DUNG HIỆN TẠI</span>
                                <span className="text-xs font-bold text-slate-700 mt-1 block">⭐ {topic ? topic.name : 'Giáo án đại cương'}</span>
                              </div>
                            </div>

                            <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2 text-xs text-left">
                              <span className="text-[10px] font-extrabold text-indigo-750 font-mono block">CHI TIẾT CHỦ ĐIỂM GIẢNG DẠY (TEACHER FOCUS)</span>
                              
                              <div className="space-y-2.5 text-[11px]">
                                <div>
                                  <span className="font-bold text-slate-500 block">📚 Trọng tâm kiến thức:</span>
                                  <p className="text-slate-700 font-medium leading-relaxed mt-0.5">{topic ? topic.focus : 'Chưa có mô tả kiến thức.'}</p>
                                </div>
                                <div>
                                  <span className="font-bold text-slate-500 block">📝 Bài tập lớp / Về nhà:</span>
                                  <p className="text-slate-700 font-medium leading-relaxed mt-0.5">
                                    Lớp: {topic ? topic.exercises : 'Theo sách giáo khoa'} <br />
                                    Về nhà: <strong className="font-semibold text-slate-900">{topic ? topic.homework : 'Làm sách bài tập đầy đủ'}</strong>
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Visual progress bar */}
                          <div className="space-y-2 text-left">
                            <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-slate-400 font-mono">
                              <span>Tiến độ chương mục giáo trình</span>
                              <span>{progressPercent}% hoàn thành ({activeUnitIndex + 1}/{unitCount} units)</span>
                            </div>
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                              <div 
                                className="h-full bg-indigo-650 rounded-full transition-all duration-300" 
                                style={{ width: `${progressPercent}%` }} 
                              />
                            </div>
                          </div>

                          {/* Notes block */}
                          <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-150 space-y-1.5 text-left">
                            <h5 className="text-[10px] font-extrabold text-amber-900 uppercase tracking-wider font-mono flex items-center gap-1.5">
                              <AlertCircle className="w-4 h-4 text-amber-600" />
                              <span>Ghi chú chất lượng vận hành lớp học</span>
                            </h5>
                            <p className="text-xs text-slate-700 font-medium leading-relaxed">
                              {prog?.notes || 'Không có ghi chú bổ sung nào về chất lượng lớp học.'}
                            </p>
                          </div>

                          {/* Report & copy actions */}
                          <div className="flex gap-3 pt-1 border-t border-slate-100">
                            <button
                              onClick={() => copyHandoverGuide(targetCls.id)}
                              className={`flex-1 py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                                copiedHandoverId === targetCls.id
                                  ? 'bg-emerald-50 border-emerald-250 text-emerald-850'
                                  : 'bg-white border-slate-205 text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {copiedHandoverId === targetCls.id ? (
                                <>
                                  <Check className="w-4 h-4 text-emerald-700" /> Đã copy Giáo Án Handover
                                </>
                              ) : (
                                <>
                                  <Copy className="w-4 h-4 text-slate-550" /> Copy Giáo Án Bàn Giao
                                </>
                              )}
                            </button>
                            
                            <button
                              onClick={() => copyZaloNotice(targetCls.id)}
                              className={`flex-1 py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                                copiedZaloId === targetCls.id
                                  ? 'bg-indigo-50 border-indigo-250 text-indigo-850'
                                  : 'bg-white border-slate-205 text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {copiedZaloId === targetCls.id ? (
                                <>
                                  <Check className="w-4 h-4 text-indigo-700" /> Đã copy bài dặn dò dán Zalo
                                </>
                              ) : (
                                <>
                                  <Send className="w-4 h-4 text-slate-550" /> Copy Bài Dặn Dòn Zalo PH
                                </>
                              )}
                            </button>
                          </div>

                          {/* Handover logs list & button */}
                          <div className="space-y-3 text-left">
                            <div className="flex items-center justify-between border-b pb-2 border-slate-100">
                              <span className="text-[10px] font-bold text-slate-400 uppercase block font-mono">NHẬT KÝ BÀN GIAO GIÁO VIÊN VẬN HÀNH</span>
                              <span className="text-[9px] bg-slate-100 px-2 py-0.5 font-bold font-mono rounded text-slate-600">
                                {prog?.teacherLogs?.length || 0} bài đăng
                              </span>
                            </div>

                            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                              {prog?.teacherLogs && prog.teacherLogs.length > 0 ? (
                                prog.teacherLogs.map((log, lIdx) => (
                                  <div key={lIdx} className="p-3 bg-slate-50/80 border border-slate-205 rounded-xl space-y-1 text-xs text-left relative">
                                    <div className="flex items-center justify-between text-[10px] font-bold">
                                      <span className="text-slate-700">✍️ Giáo viên: {log.teacherName} ({log.date})</span>
                                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                                        log.qualityVerdict === 'Xuất sắc' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-blue-50 text-blue-700 border border-blue-105'
                                      }`}>{log.qualityVerdict}</span>
                                    </div>
                                    <p className="text-slate-600 font-sans tracking-tight mt-1 leading-snug">{log.log}</p>
                                  </div>
                                ))
                              ) : (
                                <div className="text-center py-6 text-slate-400 text-xs bg-slate-50 border border-dashed rounded-xl">
                                  Chưa ghi nhận nhật ký bàn giao nào cho bài học thuộc lớp này.
                                </div>
                              )}
                            </div>
                          </div>

                        </div>
                      )}

                    </div>
                  );
                })()}
              </div>

            </div>
          </div>

        </div>
      )}

      {/* --- TAB 2: SỔ TAY BÀN GIAO GIÁO VIÊN & EXPORT TIN NHẮN ZALO --- */}
      {plannerTab === 'handover' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="handover-booklet-view">
          
          {/* LEFT COLUMN: CLASS SELECTOR & HANDOVER CHRONICLES */}
          <div className="lg:col-span-5 space-y-6" id="handover-left-panel">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <div>
                <h3 className="font-bold text-sm text-slate-850 flex items-center gap-1.5">
                  <Clipboard className="w-4 h-4 text-indigo-600" /> Sổ Tay Hoạt Động & Giao Việc Lớp
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Chọn lớp để ghi nhận bàn giao buổi dạy hoặc copy tài liệu hướng dẫn.
                </p>
              </div>

              {/* Class Select Dropdown */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Chọn Lớp giảng dạy
                </label>
                <select
                  value={activeHandoverClassId}
                  onChange={(e) => setActiveHandoverClassId(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-750 focus:outline-none"
                >
                  <option value="">-- Vui lòng chọn lớp --</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.schedule})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Teacher Handover Form */}
            {activeHandoverClassId && (
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                <h4 className="font-bold text-xs text-slate-800 uppercase tracking-widest border-b border-slate-100 pb-2">
                  📝 Tạo Chép Sổ Bàn Giao Nội Bộ
                </h4>

                <form onSubmit={handleAddHandoverLog} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-1">Tên giáo viên dạy</label>
                      <input
                        type="text"
                        required
                        placeholder="Thầy John, Cô Lan..."
                        value={newLogTeacher}
                        onChange={(e) => setNewLogTeacher(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-1">Đánh giá chung</label>
                      <select
                        value={newLogVerdict}
                        onChange={(e) => setNewLogVerdict(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none"
                      >
                        <option value="Xuất sắc">Xuất sắc</option>
                        <option value="Đạt yêu cầu">Đạt yêu cầu</option>
                        <option value="Cần lưu ý thêm">Cần lưu ý thêm</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold mb-1">Nhật ký chi tiết học vấn & khuyết điểm</label>
                    <textarea
                      rows={3}
                      required
                      placeholder="VD: Các con thảo luận hăng hái, Huy làm xong bài tập tại lớp nhưng còn viết chậm. Đã nhắn Phụ huynh đôn đốc."
                      value={newLogContent}
                      onChange={(e) => setNewLogContent(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Ghi Sổ Bàn Giao
                  </button>
                </form>

                {/* Historical Handover Logs */}
                <div className="space-y-2.5 pt-3" id="log-history">
                  <h5 className="font-bold text-[10px] uppercase tracking-wider text-slate-450">
                    Lịch sử bàn giao đứng lớp
                  </h5>
                  
                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                    {classProgresses[activeHandoverClassId]?.teacherLogs?.map((log, index) => (
                      <div key={index} className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1 font-sans">
                        <div className="flex justify-between items-center text-[10px] font-bold">
                          <span className="text-indigo-700 flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> {log.date} &bull; {log.teacherName}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded-full text-[9px] ${
                            log.qualityVerdict === 'Xuất sắc'
                              ? 'bg-emerald-50 text-emerald-700'
                              : log.qualityVerdict === 'Đạt yêu cầu'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}>
                            {log.qualityVerdict}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 font-normal leading-relaxed">{log.log}</p>
                      </div>
                    ))}

                    {(!classProgresses[activeHandoverClassId]?.teacherLogs || classProgresses[activeHandoverClassId]?.teacherLogs?.length === 0) && (
                      <p className="text-xs text-slate-450 italic text-center py-4 font-normal">
                        Chưa có lịch sử bàn giao nào được chép sổ.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: PREVIEWS AND QUICK ACTIONS */}
          <div className="lg:col-span-7 space-y-6" id="handover-right-panel">
            {activeHandoverClassId ? (
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
                
                {/* 1. Classroom teaching outline block */}
                <div className="border border-slate-150 rounded-xl overflow-hidden shadow-2xs">
                  <div className="flex bg-slate-50 px-4 py-2.5 border-b border-slate-150 justify-between items-center">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase">
                      <Book className="w-3.5 h-3.5 text-indigo-600" /> Báo Cáo Giáo Án Của Giáo Viên
                    </span>
                    <button
                      onClick={() => copyHandoverGuide(activeHandoverClassId)}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border flex items-center gap-1 cursor-pointer transition-all ${
                        copiedHandoverId === activeHandoverClassId
                          ? 'bg-emerald-50 border-emerald-250 text-emerald-700'
                          : 'bg-white border-slate-205 text-indigo-600 hover:bg-slate-100 shadow-3xs'
                      }`}
                    >
                      <Copy className="w-3 h-3" /> {copiedHandoverId === activeHandoverClassId ? 'Đã sao chép!' : 'Sao chép giáo án dạy'}
                    </button>
                  </div>
                  <div className="p-4 bg-white font-mono text-[11px] text-slate-700 whitespace-pre-wrap leading-relaxed max-h-[220px] overflow-y-auto">
                    {getHandoverGuideText(activeHandoverClassId)}
                  </div>
                </div>

                {/* 2. Zalo parent copy text */}
                <div className="border border-slate-150 rounded-xl overflow-hidden shadow-2xs">
                  <div className="flex bg-indigo-50 px-4 py-2.5 border-b border-indigo-100 justify-between items-center">
                    <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5 uppercase">
                      <Send className="w-3.5 h-3.5 text-indigo-600" /> Tin nhắn dặn dò Phụ huynh (Zalo Copy-paste)
                    </span>
                    <button
                      onClick={() => copyZaloNotice(activeHandoverClassId)}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border flex items-center gap-1 cursor-pointer transition-all ${
                        copiedZaloId === activeHandoverClassId
                          ? 'bg-emerald-50 border-emerald-250 text-emerald-700 font-bold'
                          : 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-750 shadow-sm shadow-indigo-100'
                      }`}
                    >
                      <Copy className="w-3 h-3" /> {copiedZaloId === activeHandoverClassId ? 'Đã sao chép!' : 'Copy tin nhắn gửi PH'}
                    </button>
                  </div>
                  <div className="p-4 bg-white font-mono text-[11px] text-slate-700 whitespace-pre-wrap leading-relaxed max-h-[250px] overflow-y-auto">
                    {getZaloNoticeText(activeHandoverClassId)}
                  </div>
                </div>

              </div>
            ) : (
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl py-32 text-center text-xs text-slate-400 font-normal leading-relaxed">
                💡 Sử dụng bảng Dropdown bên trái lựa chọn lớp để xem, chỉnh sửa chép sổ giáo án và xuất bản tin nhắn đồng bộ gửi Phụ huynh!
              </div>
            )}
          </div>

        </div>
      )}

      {/* --- TAB 3: THƯ VIỆN GIÁO TRÌNH & SOẠN BÀI GIẢNG HỌC --- */}
      {plannerTab === 'curriculum' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="curriculum-library-view">
          
          {/* SEC 3.1: LEFT CORNER LIST OF TEXTBOOKS */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
                  <Archive className="w-4.5 h-4.5 text-indigo-600" /> Danh Mục Giáo Trình
                </h3>
                <button
                  onClick={() => setIsAddingCurriculum(!isAddingCurriculum)}
                  className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer"
                  title="Thêm Giáo Trình Mới"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add form toggles */}
              {isAddingCurriculum && (
                <form onSubmit={handleAddCurriculum} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 animate-fade-in">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Thêm giáo trình mới</h4>
                  <div className="space-y-2">
                    <input
                      type="text"
                      required
                      placeholder="Tên giáo trình (VD: Family and Friends 1)"
                      value={newCurrName}
                      onChange={(e) => setNewCurrName(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Phân loại / Trình độ (VD: Sách Lên Lớp 5 Lê Lợi)"
                      value={newCurrBookType}
                      onChange={(e) => setNewCurrBookType(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsAddingCurriculum(false)}
                      className="text-xs px-2 py-1 text-slate-550 font-medium"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs"
                    >
                      Xác nhận
                    </button>
                  </div>
                </form>
              )}

              {/* Textbooks Roster Scroller */}
              <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
                {curriculums.map(c => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSelectedCurriculumId(c.id);
                      setIsAddingTopic(false);
                      setEditingTopicId(null);
                    }}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex items-start justify-between gap-3 ${
                      selectedCurriculumId === c.id
                        ? 'bg-indigo-50 border-indigo-200 shadow-3xs'
                        : 'bg-white border-slate-100 hover:bg-slate-50 hover:border-slate-200'
                    }`}
                  >
                    <div className="space-y-1">
                      <span className="font-bold text-sm text-slate-800 block line-clamp-1 truncate">
                        {c.name}
                      </span>
                      <span className="text-[10px] text-indigo-750 bg-indigo-100/50 px-2 py-0.5 rounded-full font-semibold">
                        {c.bookType}
                      </span>
                      <p className="text-[10px] text-slate-400 font-medium">
                        Có {c.units.length} Unit tích hợp
                      </p>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCurriculum(c.id);
                      }}
                      className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      title="Xóa Giáo Trình"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* SEC 3.2: MIDDLE/RIGHT DETAIL MANAGER OF SELECTED TEXTBOOK */}
          <div className="lg:col-span-8 space-y-6" id="curriculum-editor-main-panel">
            {activeCurriculum ? (
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
                
                {/* Book Header info */}
                <div className="border-b border-dashed border-slate-150 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-900 text-lg flex items-center gap-1.5">
                      <BookOpen className="w-5 h-5 text-indigo-600" /> {activeCurriculum.name}
                    </h3>
                    <p className="text-xs text-slate-400 font-medium">
                      Phân loại: <strong className="text-slate-650 font-semibold">{activeCurriculum.bookType}</strong>
                    </p>
                  </div>

                  <button
                    onClick={() => setIsAddingUnit(!isAddingUnit)}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm shadow-indigo-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Thêm Bài học (Unit)
                  </button>
                </div>

                {/* Add Unit form toggles */}
                {isAddingUnit && (
                  <form onSubmit={handleAddUnit} className="bg-slate-50 p-4 border border-slate-200 rounded-xl space-y-3 animate-fade-in">
                    <h4 className="text-xs font-bold text-slate-805 uppercase tracking-wider">Thêm Unit Mới Của Sách</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Số Unit (VD: Unit 1)"
                        value={newUnitNum}
                        onChange={(e) => setNewUnitNum(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-205 rounded-lg focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Tiêu đề bài học (VD: Generations)"
                        value={newUnitTitle}
                        onChange={(e) => setNewUnitTitle(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-205 rounded-lg focus:outline-none col-span-2"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsAddingUnit(false)}
                        className="text-xs px-2 py-1 text-slate-500 font-semibold"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        className="px-3.5 py-1 bg-indigo-600 hover:bg-indigo-750 text-white font-bold rounded-lg text-xs"
                      >
                        Xác nhận thêm
                      </button>
                    </div>
                  </form>
                )}

                {/* Units List inside select book */}
                {activeCurriculum.units.length > 0 ? (
                  <div className="space-y-6">
                    {/* Horizontal Scroller of Units */}
                    <div className="flex gap-2.5 overflow-x-auto pb-2 border-b border-slate-100" id="editor-unit-tabs-scroller">
                      {activeCurriculum.units.map(u => (
                        <button
                          key={u.id}
                          onClick={() => {
                            setSelectedUnitId(u.id);
                            setIsAddingTopic(false);
                            setEditingTopicId(null);
                          }}
                          className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                            selectedUnitId === u.id
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                              : 'bg-slate-50 border-slate-200 text-slate-650 hover:bg-slate-100'
                          }`}
                        >
                          <span>{u.number}</span>
                          <span className="font-normal opacity-80 border-l border-white/20 pl-1.5">{u.title.slice(0, 20)}</span>
                          {selectedUnitId === u.id && (
                            <Trash2
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteUnit(u.id);
                              }}
                              className="w-3.5 h-3.5 hover:text-red-300 ml-1 flex-shrink-0 transition-colors"
                            />
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Selected Unit Topic content roster */}
                    {selectedUnitId ? (
                      <div className="space-y-5 animate-fade-in" id="unit-topics-container">
                        {/* Unit information header details */}
                        <div className="flex justify-between items-center bg-slate-50/75 p-4 rounded-xl border border-slate-100">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-450">Đang điều chỉnh</span>
                            <h4 className="font-bold text-slate-800 text-sm">
                              {activeCurriculum.units.find(u => u.id === selectedUnitId)?.number}: {activeCurriculum.units.find(u => u.id === selectedUnitId)?.title}
                            </h4>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingTopic(!isAddingTopic);
                              setEditingTopicId(null);
                              setNewTopicName('');
                              setNewTopicFocus('');
                              setNewTopicExercises('');
                              setNewTopicHomework('');
                              setNewTopicGuide('');
                              setNewTopicLink('');
                            }}
                            className="px-2.5 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 font-bold text-xs rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" /> Thêm chủ điểm học
                          </button>
                        </div>

                        {/* Add Topic form dynamic toggles */}
                        {isAddingTopic && (
                          <form onSubmit={handleSaveTopic} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4 shadow-inner text-xs" id="add-topic-form">
                            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                              <h5 className="font-bold text-slate-800 uppercase tracking-wider text-xs">
                                {editingTopicId ? '✏️ Cập Nhật Chủ Điểm Học' : '✨ Soạn Thêm Chủ Điểm Học Nhỏ'}
                              </h5>
                              <button
                                type="button"
                                onClick={handleSuggestNewTopicMain}
                                disabled={isSuggestingNew}
                                className={`px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1.5 border transition-all ${
                                  isSuggestingNew
                                    ? 'bg-slate-100 text-slate-450 border-slate-200 cursor-not-allowed'
                                    : 'bg-indigo-600 hover:bg-indigo-700 text-white border-transparent cursor-pointer shadow-xs hover:shadow-sm active:scale-95'
                                }`}
                              >
                                {isSuggestingNew ? (
                                  <>⌛ Đang tải gợi ý giáo án...</>
                                ) : (
                                  <>✨ AI Gợi ý giáo án chính xác</>
                                )}
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block font-bold text-slate-600 mb-1">Tên chủ điểm / Phân môn *</label>
                                <input
                                  type="text"
                                  required
                                  placeholder="VD: Grammar - Perfect Tenses"
                                  value={newTopicName}
                                  onChange={(e) => setNewTopicName(e.target.value)}
                                  className="w-full text-xs px-3 py-2 bg-white border border-slate-205 rounded-lg focus:outline-none text-slate-700 font-medium"
                                />
                              </div>

                              <div>
                                <label className="block font-bold text-slate-600 mb-1">Tài liệu học / Drive PDF Link</label>
                                <input
                                  type="text"
                                  placeholder="đường dẫn slide, tài liệu..."
                                  value={newTopicLink}
                                  onChange={(e) => setNewTopicLink(e.target.value)}
                                  className="w-full text-xs px-3 py-2 bg-white border border-slate-205 rounded-lg focus:outline-none text-slate-750 font-mono"
                                />
                              </div>

                              <div className="md:col-span-2">
                                <label className="block font-bold text-slate-600 mb-1">Kiến thức lý thuyết / Trọng tâm trọng điểm *</label>
                                <textarea
                                  rows={2}
                                  required
                                  placeholder="Nội dung tóm tắt lý thuyết cốt lõi để giáo viên khác nhìn vào là hiểu ngay..."
                                  value={newTopicFocus}
                                  onChange={(e) => setNewTopicFocus(e.target.value)}
                                  className="w-full text-xs px-3 py-2 bg-white border border-slate-205 rounded-lg focus:outline-none text-slate-650"
                                />
                              </div>

                              <div>
                                <label className="block font-bold text-slate-600 mb-1">Bài giảng trên lớp / Thực hành thực nghiệm</label>
                                <textarea
                                  rows={2}
                                  placeholder="Các hoat động giao tiếp đôi, trắc nghiệm nhanh, thảo luận..."
                                  value={newTopicExercises}
                                  onChange={(e) => setNewTopicExercises(e.target.value)}
                                  className="w-full text-xs px-3 py-2 bg-white border border-slate-205 rounded-lg focus:outline-none text-slate-650"
                                />
                              </div>

                              <div>
                                <label className="block font-bold text-slate-600 mb-1">Hướng dẫn sư phạm / Sổ tay game (Teacher Guide)</label>
                                <textarea
                                  rows={2}
                                  placeholder="Warm-up chơi game tranh tài nhãn dán, cách chia nhóm..."
                                  value={newTopicGuide}
                                  onChange={(e) => setNewTopicGuide(e.target.value)}
                                  className="w-full text-xs px-3 py-2 bg-white border border-slate-205 rounded-lg focus:outline-none text-slate-650"
                                />
                              </div>

                              <div className="md:col-span-2">
                                <label className="block font-bold text-indigo-700 mb-1">Sách bài tập về nhà cụ thể (Homework Tasks) *</label>
                                <input
                                  type="text"
                                  required
                                  placeholder="Ví dụ: Làm Workbook trang 9 câu 1,2,3; Chép phạt từ vựng mới 2 dòng..."
                                  value={newTopicHomework}
                                  onChange={(e) => setNewTopicHomework(e.target.value)}
                                  className="w-full text-xs px-3 py-2 bg-white border border-indigo-200 rounded-lg focus:outline-none text-indigo-900 font-medium"
                                />
                              </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-150">
                              <button
                                type="button"
                                onClick={() => {
                                  setIsAddingTopic(false);
                                  setEditingTopicId(null);
                                }}
                                className="text-xs px-3 py-1.5 text-slate-500 font-semibold"
                              >
                                Hủy bỏ
                              </button>
                              <button
                                type="submit"
                                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-750 text-white font-bold rounded-xl text-xs flex items-center gap-1 shadow-sm"
                              >
                                <Save className="w-3.5 h-3.5" /> Lưu lại
                              </button>
                            </div>
                          </form>
                        )}

                        {/* Roster list representation of topics */}
                        <div className="space-y-4" id="topics-timeline">
                          {activeCurriculum.units.find(u => u.id === selectedUnitId)?.topics.map((t, idx) => (
                            <div key={t.id} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-2xs space-y-3 hover:border-slate-200 relative">
                              
                              <div className="flex justify-between items-start gap-4">
                                <div className="space-y-1">
                                  <span className="font-mono text-[10px] font-bold text-slate-400">
                                    CHỦ ĐIỂM {idx + 1}
                                  </span>
                                  <h5 className="font-bold text-slate-800 text-sm md:text-base">
                                    {t.name}
                                  </h5>
                                </div>

                                <div className="flex gap-2">
                                  <button
                                    onClick={() => startEditTopic(t)}
                                    className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                    title="Sửa chủ điểm"
                                  >
                                    <Edit className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteTopic(t.id)}
                                    className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                    title="Xóa chủ điểm"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs text-slate-600 leading-relaxed font-normal">
                                <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-100 space-y-1">
                                  <span className="font-bold text-slate-755 text-[11px] block text-indigo-700">Trọng tâm học thuật (Focus):</span>
                                  <p>{t.focus}</p>
                                </div>

                                <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-100 space-y-1">
                                  <span className="font-bold text-slate-755 text-[11px] block text-emerald-700">Bài tập lớp (Class Act):</span>
                                  <p>{t.exercises || '— Chốt miệng cấu trúc kết hợp bốc thăm trả lời nhanh.'}</p>
                                </div>

                                <div className="bg-indigo-50/30 p-3.5 rounded-xl border border-indigo-50/50 space-y-1 md:col-span-2">
                                  <span className="font-bold text-indigo-850 text-[11px] block">Nhiệm vụ bài tập dặn về nhà (Homework):</span>
                                  <p className="font-medium text-indigo-900">{t.homework}</p>
                                </div>

                                {t.teacherGuide && (
                                  <div className="bg-slate-50/75 p-3.5 rounded-xl border border-slate-100 space-y-1 md:col-span-2">
                                    <span className="font-bold text-slate-755 text-[11px] block text-amber-700">Chỉ dụ cho giáo viên (Teacher Handover Guide):</span>
                                    <p className="italic">{t.teacherGuide}</p>
                                  </div>
                                )}

                                {t.materialLink && (
                                  <div className="md:col-span-2 pt-1">
                                    <a
                                      href={t.materialLink}
                                      target="_blank"
                                      rel="no-referrer"
                                      className="inline-flex items-center gap-1 text-[11px] text-indigo-600 font-bold hover:underline"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" /> Click mở thư mục Drive tài liệu đính kèm
                                    </a>
                                  </div>
                                )}
                              </div>

                            </div>
                          ))}

                          {activeCurriculum.units.find(u => u.id === selectedUnitId)?.topics.length === 0 && (
                            <div className="text-center py-10 text-slate-400 text-xs bg-slate-50 border rounded-xl leading-relaxed font-normal">
                              Chưa có nội dung chủ điểm học nhỏ nào được soạn. Vui lòng bấm vào nút <strong className="text-indigo-650">"+ Thêm chủ điểm học"</strong> ở góc trên để tạo các mục nhỏ gồm Từ vựng, Ngữ pháp, Bài tập dặn dò!
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-slate-50 border rounded-2xl py-24 text-center text-xs text-slate-400 font-normal">
                        💡 Vui lòng lựa chọn một bài dạy (Unit) ở thanh điều phối ngang phía trên để xem các chủ điểm bài giảng.
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-24 text-center space-y-3 bg-slate-50 border border-dashed rounded-3xl" id="empty-units-prompt">
                    <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="text-xs text-slate-400 max-w-sm mx-auto font-normal leading-relaxed">
                      Giáo trình này hiện rỗng chưa được thiết kế các Unit bài tập cụ thể. Hãy là người đầu tiên tạo bộ khung chuẩn hóa bằng cách nhấn nút "Thêm Bài học (Unit)" phía trên!
                    </p>
                  </div>
                )}

              </div>
            ) : (
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl py-32 text-center text-xs text-slate-400 font-normal">
                Sử dụng menu cột bên trái lựa chọn hoặc khởi tạo một Giáo trình tiếng Anh để tinh soạn nội dung bài giảng.
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
