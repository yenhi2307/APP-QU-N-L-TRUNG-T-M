/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Class, Student, TuitionPayment } from '../types';

export interface ParsedSheetData {
  classes: Class[];
  students: Student[];
  classStudents: { [classId: string]: string[] };
  tuitionPayments: TuitionPayment[];
  rawLineCount: number;
  totalSum: number;
}

/**
 * Parses raw CSV exported from the teacher's revenue tracking Google Sheet
 * @param csvText The text-based CSV data
 */
export function parseGoogleSheetCSV(csvText: string): ParsedSheetData {
  const lines = csvText.split(/\r?\n/);
  const parsedClasses: Class[] = [];
  const parsedStudents: Student[] = [];
  const parsedClassStudents: { [classId: string]: string[] } = {};
  const parsedTuitionPayments: TuitionPayment[] = [];
  
  const classIdMap = new Map<string, string>();
  const studentIdMap = new Map<string, string>();

  let lastClassName = '';
  // Used to track line index for debugging
  let rawLineCount = 0;
  let totalSum = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    rawLineCount++;

    // Parse comma-separated line, handling enclosed double quotes
    const cells: string[] = [];
    let insideQuote = false;
    let currentCell = '';
    
    for (let charIndex = 0; charIndex < line.length; charIndex++) {
      const char = line[charIndex];
      if (char === '"') {
        insideQuote = !insideQuote;
      } else if (char === ',' && !insideQuote) {
        cells.push(currentCell.trim());
        currentCell = '';
      } else {
        currentCell += char;
      }
    }
    cells.push(currentCell.trim());

    if (cells.length < 4) continue;

    // Extracted columns map to indices:
    // idx 1: Group (e.g. "Tutor Online" or "Nhóm 1")
    // idx 2: Class Name (e.g. "THCS", "Lớp 4", "10 SG")
    // idx 3: Student Name (e.g. "Thảo", "QUỲNH NGÂN")
    // idx 4: Start Date (e.g. "31/7/2025")
    // idx 5: End Date (e.g. "1/10/2025")
    // idx 6: Payment Date (e.g. "15/2/2026")
    // idx 7: Amount (e.g. "400.000" or "2.600.000")
    // idx 8: Notes (e.g. "Vo thu thao")
    // idx 9: Signature confirm (e.g. "TM")

    const group = cells[1]?.replace(/^"|"$/g, '').trim() || '';
    let className = cells[2]?.replace(/^"|"$/g, '').trim() || '';
    const studentName = cells[3]?.replace(/^"|"$/g, '').trim() || '';
    const startDate = cells[4]?.replace(/^"|"$/g, '').trim() || '';
    const endDate = cells[5]?.replace(/^"|"$/g, '').trim() || '';
    const paymentDate = cells[6]?.replace(/^"|"$/g, '').trim() || '';
    const amountStr = cells[7]?.replace(/^"|"$/g, '').trim() || '';
    const note = cells[8]?.replace(/^"|"$/g, '').trim() || '';
    const signature = cells[9]?.replace(/^"|"$/g, '').trim() || '';

    // Inherit class name from preceding rows (classic spreadsheet grouping)
    if (!className && studentName && lastClassName) {
      className = lastClassName;
    }

    if (className) {
      lastClassName = className;
    }

    // Skip headers and irrelevant lines
    if (
      className.includes('Khóa tháng') || 
      studentName.includes('Ngày bắt đầu') || 
      studentName.includes('Học sinh') || 
      className.includes('Lớp học') || 
      studentName === 'Tên học sinh' ||
      studentName === 'Ký tên xác nhận' ||
      className === '10 SG' && studentName === 'QUỲNH NGÂN' && amountStr === ''
    ) {
      continue;
    }

    const cleanStudentName = studentName.replace(/"/g, '').trim();
    const cleanClassName = className.replace(/"/g, '').trim();

    if (!cleanStudentName || cleanStudentName.toLowerCase() === 'khóa tháng' || cleanStudentName.toLowerCase() === 'ngày bắt đầu') {
      continue;
    }

    // Deduplicate and process the Class model
    let classId = '';
    const classKey = cleanClassName.toLowerCase();
    if (cleanClassName) {
      if (!classIdMap.has(classKey)) {
        classId = `class_${classIdMap.size + 1}`;
        let level: 'Beginner' | 'Intermediate' | 'Advanced' = 'Intermediate';
        
        const lowerName = cleanClassName.toLowerCase();
        if (lowerName.includes('kid') || lowerName.includes('lớp 4') || lowerName.includes('thỏ')) {
          level = 'Beginner';
        } else if (lowerName.includes('starter') || lowerName.includes('ielts') || lowerName.includes('11') || lowerName.includes('12')) {
          level = 'Advanced';
        }

        parsedClasses.push({
          id: classId,
          name: cleanClassName,
          schedule: group ? `Lớp ${group} (${cleanClassName})` : `Lớp học riêng`,
          level
        });
        classIdMap.set(classKey, classId);
        parsedClassStudents[classId] = [];
      } else {
        classId = classIdMap.get(classKey)!;
      }
    } else {
      // Catch-all Class
      const fallbackKey = 'lớp khác';
      if (!classIdMap.has(fallbackKey)) {
        classId = 'class_other';
        parsedClasses.push({
          id: classId,
          name: 'Lớp Khác / Gia Sư Tự Do',
          schedule: 'Lịch học linh động',
          level: 'Intermediate'
        });
        classIdMap.set(fallbackKey, classId);
        parsedClassStudents[classId] = [];
      } else {
        classId = classIdMap.get(fallbackKey)!;
      }
    }

    // Clean monetary value (e.g. "2.600.000" -> 2600000)
    const rawNumStr = amountStr.replace(/\./g, '').replace(/,/g, '').trim();
    const parsedAmount = parseInt(rawNumStr, 10) || 0;

    if (parsedAmount > 0) {
      totalSum += parsedAmount;
    }

    // Deduplicate Student model inside scope of class
    const studentKey = `${cleanStudentName.toLowerCase()}_${classId}`;
    let studentId = '';
    if (!studentIdMap.has(studentKey)) {
      studentId = `std_${parsedStudents.length + 1}`;
      parsedStudents.push({
        id: studentId,
        name: cleanStudentName,
        parentName: 'Phụ huynh bạn ' + cleanStudentName,
        parentPhone: '09' + Math.floor(10000000 + Math.random() * 90000000), // Random phone for realistic demo
        tuitionRate: parsedAmount, // Seed tuition session level matching amount
        discount: 0,
        active: true
      });
      studentIdMap.set(studentKey, studentId);
      
      if (!parsedClassStudents[classId]) {
        parsedClassStudents[classId] = [];
      }
      parsedClassStudents[classId].push(studentId);
    } else {
      studentId = studentIdMap.get(studentKey)!;
    }

    // Deduce payment month (YYYY-MM) from Dates
    let monthStr = '2026-03'; // default fallback corresponding to user's entries
    const lookupDate = paymentDate || startDate;
    if (lookupDate) {
      const dateParts = lookupDate.split('/');
      if (dateParts.length >= 2) {
        let mm = dateParts[1].padStart(2, '0');
        let yyyy = dateParts.length === 3 ? dateParts[2] : '2026';
        if (yyyy.length === 2) yyyy = '20' + yyyy; // clean YY and make YYYY
        // Guard month ranges
        const mNum = parseInt(mm, 10);
        if (mNum >= 1 && mNum <= 12) {
          monthStr = `${yyyy}-${mm}`;
        }
      }
    }

    // Add tuition payment record
    if (parsedAmount > 0) {
      const paymentId = `${classId}_${studentId}_${monthStr}`;
      // Prevent duplicate overrides
      if (!parsedTuitionPayments.some(p => p.id === paymentId)) {
        parsedTuitionPayments.push({
          id: paymentId,
          classId,
          studentId,
          month: monthStr,
          isPaid: true,
          paidDate: paymentDate ? paymentDate.split('/').reverse().join('-') : undefined,
          actualSessions: 4, // Average sessions per module block
          calculatedAmount: parsedAmount,
          notes: [note, signature, group].filter(Boolean).join(' • ') || 'Nhập từ Google Sheets Doanh thu'
        });
      }
    }
  }

  return {
    classes: parsedClasses,
    students: parsedStudents,
    classStudents: parsedClassStudents,
    tuitionPayments: parsedTuitionPayments,
    rawLineCount,
    totalSum
  };
}
