import React, { useState, useContext, useMemo } from 'react';
import { AppContext } from '../App';
import { Button } from '../components/Button';
import { Select } from '../components/Select';
import { Input } from '../components/Input';
import { Infraction, InfractionStatus } from '../types';

export const TeacherDashboard: React.FC = () => {
  const { currentUser, classes, students, infractions, setInfractions } = useContext(AppContext);
  
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [infractionTitle, setInfractionTitle] = useState('');
  const [infractionDescription, setInfractionDescription] = useState('');
  const [message, setMessage] = useState('');

  const teacherClasses = useMemo(() => classes.filter(c => c.teacherId === currentUser.id), [classes, currentUser.id]);
  const classStudents = useMemo(() => students.filter(s => s.classId === selectedClassId), [students, selectedClassId]);

  const handleClassChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedClassId(e.target.value);
    setSelectedStudentId(''); // Reset student selection when class changes
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    if (!selectedClassId || !selectedStudentId || !infractionTitle || !infractionDescription) {
        setMessage('يرجى ملء جميع الحقول.');
        return;
    }

    const newInfraction: Infraction = {
      id: `infraction-${Date.now()}`,
      title: infractionTitle,
      description: infractionDescription,
      studentId: selectedStudentId,
      teacherId: currentUser.id,
      classId: selectedClassId,
      date: new Date().toISOString(),
      status: InfractionStatus.PENDING,
      viewedByGuardian: false,
    };

    setInfractions([...infractions, newInfraction]);
    setMessage('تم تسجيل المخالفة بنجاح.');
    
    // Reset form
    setSelectedClassId('');
    setSelectedStudentId('');
    setInfractionTitle('');
    setInfractionDescription('');
  };
  
  const getStudentNameById = (id: string) => students.find(s => s.id === id)?.name || 'غير معروف';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-6">تسجيل مخالفة جديدة</h2>
        {message && <p className="text-sm text-green-700 bg-green-100 p-3 rounded mb-4">{message}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="اختر الصف"
            id="class-select"
            value={selectedClassId}
            onChange={handleClassChange}
            options={teacherClasses.map(c => c.id)}
            displayOptions={teacherClasses.map(c => c.name)}
            required
          />

          {selectedClassId && (
            <Select
              label="اختر الطالب"
              id="student-select"
              value={selectedStudentId}
              onChange={e => setSelectedStudentId(e.target.value)}
              options={classStudents.map(s => s.id)}
              displayOptions={classStudents.map(s => s.name)}
              required
            />
          )}

          <Input label="عنوان المخالفة" id="infraction-title" value={infractionTitle} onChange={e => setInfractionTitle(e.target.value)} required />
          
          <div>
            <label htmlFor="infraction-desc" className="block mb-2 text-sm font-medium text-gray-900">شرح المخالفة</label>
            <textarea id="infraction-desc" rows={4} value={infractionDescription} onChange={e => setInfractionDescription(e.target.value)} className="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-maroon-600 focus:border-maroon-600" required></textarea>
          </div>

          <Button type="submit">تسجيل المخالفة</Button>
        </form>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">المخالفات التي سجلتها</h3>
        <ul className="space-y-3 max-h-96 overflow-y-auto">
           {infractions.filter(inf => inf.teacherId === currentUser.id).map(inf => (
             <li key={inf.id} className="p-3 bg-gray-100 rounded">
                <p className="font-bold">{inf.title}</p>
                <p className="text-sm text-gray-600">الطالب: {getStudentNameById(inf.studentId)}</p>
                <p className={`text-sm font-semibold ${inf.status === InfractionStatus.APPROVED ? 'text-green-600' : 'text-yellow-600'}`}>
                  الحالة: {inf.status}
                </p>
             </li>
           ))}
        </ul>
      </div>
    </div>
  );
};