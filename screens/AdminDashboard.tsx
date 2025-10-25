import React, { useState, useContext, useMemo, useCallback } from 'react';
import { AppContext } from '../App';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { UserRole, Class, Student, InfractionLevel, InfractionStatus, Infraction } from '../types';
import { INFRACTION_LEVELS } from '../constants';
import { PledgeReport } from '../components/PledgeReport';


export const AdminDashboard: React.FC = () => {
  const { users, classes, setClasses, students, setStudents, infractions, setInfractions } = useContext(AppContext);
  const [isClassModalOpen, setClassModalOpen] = useState(false);
  const [isStudentModalOpen, setStudentModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [infractionToDeleteId, setInfractionToDeleteId] = useState<string | null>(null);
  const [reportInfractionId, setReportInfractionId] = useState<string | null>(null);


  // Form states
  const [className, setClassName] = useState('');
  const [classTeacherId, setClassTeacherId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentPersonalId, setStudentPersonalId] = useState('');
  const [studentClassId, setStudentClassId] = useState('');
  const [studentGuardianPhone, setStudentGuardianPhone] = useState('');
  const [studentModalError, setStudentModalError] = useState('');


  // Filter states
  const [filterStudentId, setFilterStudentId] = useState('');
  const [filterClassId, setFilterClassId] = useState('');
  const [filterLevel, setFilterLevel] = useState<InfractionLevel | ''>('');

  const teachers = useMemo(() => users.filter(u => u.role === UserRole.TEACHER), [users]);

  const filteredInfractions = useMemo(() => {
    return infractions.filter(inf => {
      if (filterStudentId && inf.studentId !== filterStudentId) {
        return false;
      }
      if (filterClassId && inf.classId !== filterClassId) {
        return false;
      }
      if (filterLevel && inf.level !== filterLevel) {
        return false;
      }
      return true;
    });
  }, [infractions, filterStudentId, filterClassId, filterLevel]);


  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (className && classTeacherId) {
      const newClass: Class = {
        id: `class-${Date.now()}`,
        name: className,
        teacherId: classTeacherId
      };
      setClasses([...classes, newClass]);
      setClassName('');
      setClassTeacherId('');
      setClassModalOpen(false);
    }
  };
  
  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setStudentModalError('');
    if (studentName && studentPersonalId && studentClassId && studentGuardianPhone) {
      const guardian = users.find(u => u.phone === studentGuardianPhone && u.role === UserRole.GUARDIAN);

      if (!guardian) {
        setStudentModalError('لم يتم العثور على ولي أمر برقم الهاتف هذا. يرجى التأكد من أن ولي الأمر مسجل في النظام.');
        return;
      }

      const newStudent: Student = {
        id: `student-${Date.now()}`,
        name: studentName,
        personalId: studentPersonalId,
        classId: studentClassId,
        guardianId: guardian.id,
      };
      setStudents([...students, newStudent]);
      setStudentName('');
      setStudentPersonalId('');
      setStudentClassId('');
      setStudentGuardianPhone('');
      setStudentModalOpen(false);
    }
  };

  const openDeleteConfirmation = (id: string) => {
    setInfractionToDeleteId(id);
    setDeleteModalOpen(true);
  };

  const closeDeleteConfirmation = () => {
    setInfractionToDeleteId(null);
    setDeleteModalOpen(false);
  };

  const handleDeleteConfirm = () => {
      if (infractionToDeleteId) {
          setInfractions(infractions.filter(inf => inf.id !== infractionToDeleteId));
          closeDeleteConfirmation();
      }
  };

  const getUserNameById = (id: string) => users.find(u => u.id === id)?.fullName || 'غير معروف';
  const getStudentNameById = (id: string) => students.find(s => s.id === id)?.name || 'غير معروف';
  const getClassNameById = (id: string) => classes.find(c => c.id === id)?.name || 'غير معروف';
  
  const openStudentModal = () => {
    setStudentModalError('');
    setStudentModalOpen(true);
  };

  const closeStudentModal = () => {
    setStudentModalError('');
    setStudentModalOpen(false);
  };

  const handleExportCSV = () => {
    if (filteredInfractions.length === 0) {
        alert('لا توجد بيانات لتصديرها.');
        return;
    }

    const escapeCSV = (str: string | undefined | null) => {
        if (str === null || str === undefined) return '';
        const s = String(str);
        if (s.search(/("|,|\n)/g) >= 0) {
            return `"${s.replace(/"/g, '""')}"`;
        }
        return s;
    };

    const headers = [
        'اسم الطالب', 'الصف', 'عنوان المخالفة', 'وصف المخالفة',
        'المستوى', 'الحالة', 'التاريخ', 'المعلم', 'المشرف'
    ];

    const csvContent = [
        headers.join(','),
        ...filteredInfractions.map(inf => {
            const row = [
                escapeCSV(getStudentNameById(inf.studentId)),
                escapeCSV(getClassNameById(inf.classId)),
                escapeCSV(inf.title),
                escapeCSV(inf.description),
                escapeCSV(inf.level),
                escapeCSV(inf.status),
                escapeCSV(new Date(inf.date).toLocaleDateString('ar-EG')),
                escapeCSV(getUserNameById(inf.teacherId)),
                escapeCSV(inf.supervisorId ? getUserNameById(inf.supervisorId) : 'لم يعتمد')
            ];
            return row.join(',');
        })
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `تقرير-المخالفات-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
    const getInfractionOccurrence = useCallback((infractionToCount: Infraction): number => {
        const studentInfractionsOfSameType = infractions
            .filter(inf => inf.studentId === infractionToCount.studentId && inf.title === infractionToCount.title && inf.status === InfractionStatus.APPROVED)
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
        const occurrenceIndex = studentInfractionsOfSameType.findIndex(inf => inf.id === infractionToCount.id);
        
        return occurrenceIndex + 1;
    }, [infractions]);

  const reportData = useMemo(() => {
        if (!reportInfractionId) return null;
        
        const infraction = infractions.find(i => i.id === reportInfractionId);
        if (!infraction || !infraction.supervisorId) return null;
        
        const student = students.find(s => s.id === infraction.studentId);
        if (!student) return null;

        const classInfo = classes.find(c => c.id === student.classId);
        const teacher = users.find(u => u.id === infraction.teacherId);
        const guardian = users.find(u => u.id === student.guardianId);
        const supervisor = users.find(u => u.id === infraction.supervisorId);
        
        if (!classInfo || !teacher || !guardian || !supervisor) return null;
        
        const occurrence = getInfractionOccurrence(infraction);

        return { infraction, student, classInfo, teacher, guardian, supervisor, occurrence };
    }, [reportInfractionId, infractions, students, classes, users, getInfractionOccurrence]);


  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">لوحة تحكم المدير</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Classes Management */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">إدارة الصفوف</h3>
            <Button onClick={() => setClassModalOpen(true)} className="w-auto px-4 py-2">إضافة صف</Button>
          </div>
          <ul className="space-y-2">
            {classes.map(c => (
              <li key={c.id} className="p-3 bg-gray-50 rounded flex justify-between">
                <span>{c.name}</span>
                <span className="text-gray-500">المعلم: {getUserNameById(c.teacherId)}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Students Management */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">إدارة الطلاب</h3>
            <Button onClick={openStudentModal} className="w-auto px-4 py-2">إضافة طالب</Button>
          </div>
          <ul className="space-y-2">
            {students.map(s => (
              <li key={s.id} className="p-3 bg-gray-50 rounded">
                <div className="flex justify-between items-center">
                    <span className="font-semibold">{s.name}</span>
                    <span className="text-gray-500 text-sm">الصف: {getClassNameById(s.classId)}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">الرقم الشخصي: {s.personalId}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

       {/* All Infractions */}
       <div className="bg-white p-6 rounded-lg shadow mt-8">
          <h3 className="text-lg font-semibold mb-4">جميع المخالفات</h3>
          
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 p-4 border rounded-lg bg-gray-50 items-end">
            <div>
              <Select 
                label="تصفية حسب الطالب" 
                id="filter-student" 
                options={students.map(s => s.id)}
                displayOptions={students.map(s => s.name)}
                value={filterStudentId} 
                onChange={e => setFilterStudentId(e.target.value)}
              />
            </div>
            <div>
              <Select 
                label="تصفية حسب الصف" 
                id="filter-class" 
                options={classes.map(c => c.id)}
                displayOptions={classes.map(c => c.name)}
                value={filterClassId} 
                onChange={e => setFilterClassId(e.target.value)}
              />
            </div>
            <div>
              <Select 
                label="تصفية حسب المستوى" 
                id="filter-level" 
                options={INFRACTION_LEVELS}
                value={filterLevel} 
                onChange={e => setFilterLevel(e.target.value as InfractionLevel | '')}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
                <Button 
                    variant="secondary" 
                    onClick={() => {
                        setFilterStudentId('');
                        setFilterClassId('');
                        setFilterLevel('');
                    }}
                    className="w-full"
                >
                    مسح
                </Button>
                 <Button 
                    variant="primary" 
                    onClick={handleExportCSV}
                    className="w-full"
                >
                    تصدير CSV
                </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                    <tr>
                        <th scope="col" className="px-6 py-3">الطالب</th>
                        <th scope="col" className="px-6 py-3">الصف</th>
                        <th scope="col" className="px-6 py-3">المخالفة</th>
                        <th scope="col" className="px-6 py-3">المستوى</th>
                        <th scope="col" className="px-6 py-3">الحالة</th>
                        <th scope="col" className="px-6 py-3">الإجراء</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredInfractions.map(inf => (
                        <tr key={inf.id} className="bg-white border-b hover:bg-gray-50">
                            <td className="px-6 py-4">{getStudentNameById(inf.studentId)}</td>
                            <td className="px-6 py-4">{getClassNameById(inf.classId)}</td>
                            <td className="px-6 py-4 font-medium text-gray-900">{inf.title}</td>
                            <td className="px-6 py-4">{inf.level || '-'}</td>
                            <td className="px-6 py-4">{inf.status}</td>
                            <td className="px-6 py-4">
                               <div className="flex items-center gap-2">
                                {inf.status === InfractionStatus.APPROVED && (
                                    <button onClick={() => setReportInfractionId(inf.id)} className="w-auto px-3 py-1 text-white font-medium rounded-lg text-sm text-center bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300">
                                      تعهّد
                                    </button>
                                )}
                                <Button onClick={() => openDeleteConfirmation(inf.id)} variant="danger" className="w-auto px-3 py-1">حذف</Button>
                               </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {filteredInfractions.length === 0 && <p className="text-center p-4 text-gray-500">لا توجد مخالفات تطابق معايير التصفية.</p>}
          </div>
       </div>

      {/* Add Class Modal */}
      <Modal isOpen={isClassModalOpen} onClose={() => setClassModalOpen(false)} title="إضافة صف جديد">
        <form onSubmit={handleAddClass} className="space-y-4">
          <Input label="اسم الصف" id="class-name" value={className} onChange={e => setClassName(e.target.value)} required />
          <Select label="اختر المعلم" id="class-teacher" options={teachers.map(t => t.id)} displayOptions={teachers.map(t => t.fullName)} value={classTeacherId} onChange={e => setClassTeacherId(e.target.value)} required />
          <Button type="submit">إضافة</Button>
        </form>
      </Modal>

      {/* Add Student Modal */}
      <Modal isOpen={isStudentModalOpen} onClose={closeStudentModal} title="إضافة طالب جديد">
        <form onSubmit={handleAddStudent} className="space-y-4">
          {studentModalError && <p className="text-sm text-red-500 bg-red-100 p-2 rounded">{studentModalError}</p>}
          <Input label="اسم الطالب" id="student-name" value={studentName} onChange={e => setStudentName(e.target.value)} required />
          <Input 
            label="الرقم الشخصي" 
            id="student-personal-id" 
            type="text" 
            value={studentPersonalId} 
            onChange={e => setStudentPersonalId(e.target.value)} 
            required 
            minLength={11}
            maxLength={11}
            pattern="\d{11}"
            title="يجب أن يتكون الرقم الشخصي من 11 رقمًا."
          />
          <Select label="اختر الصف" id="student-class" options={classes.map(c => c.id)} displayOptions={classes.map(c => c.name)} value={studentClassId} onChange={e => setStudentClassId(e.target.value)} required />
          <Input 
            label="رقم هاتف ولي الأمر" 
            id="student-guardian-phone" 
            type="tel" 
            value={studentGuardianPhone} 
            onChange={e => setStudentGuardianPhone(e.target.value)} 
            placeholder="xxxxxxxx" 
            required
            minLength={8}
            maxLength={8}
            pattern="\d{8}"
            title="يجب أن يتكون رقم الهاتف من 8 أرقام."
          />
          <Button type="submit">إضافة</Button>
        </form>
      </Modal>
      
      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={closeDeleteConfirmation} title="تأكيد الحذف">
          <div className="text-center">
            <svg aria-hidden="true" className="mx-auto mb-4 text-gray-400 w-14 h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <h3 className="mb-5 text-lg font-normal text-gray-500">هل أنت متأكد من رغبتك في حذف هذه المخالفة؟ لا يمكن التراجع عن هذا الإجراء.</h3>
            <div className="flex justify-center gap-4">
              <Button onClick={closeDeleteConfirmation} variant="secondary" className="w-auto px-6 py-2">
                إلغاء
              </Button>
              <Button onClick={handleDeleteConfirm} variant="danger" className="w-auto px-6 py-2">
                نعم, حذف
              </Button>
            </div>
          </div>
        </Modal>

      {/* Pledge Report Modal */}
      <Modal isOpen={!!reportData} onClose={() => setReportInfractionId(null)} title="طباعة تعهد طالب">
        {reportData && (
            <>
                <div id="pledge-report-container" className="max-h-[70vh] overflow-y-auto bg-gray-100 p-4">
                    <PledgeReport {...reportData} />
                </div>
                <div className="flex justify-end gap-4 p-4 border-t no-print">
                    <Button onClick={() => setReportInfractionId(null)} variant="secondary" className="w-auto">إغلاق</Button>
                    <Button onClick={() => window.print()} className="w-auto">طباعة</Button>
                </div>
            </>
        )}
      </Modal>
    </div>
  );
};