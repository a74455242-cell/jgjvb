import React, { useState, useContext, useMemo } from 'react';
import { AppContext } from '../App';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Select } from '../components/Select';
import { Infraction, InfractionStatus, InfractionLevel } from '../types';
import { INFRACTION_LEVELS, INFRACTION_CLASSIFICATIONS } from '../constants';
import { PledgeReport } from '../components/PledgeReport';

export const SupervisorDashboard: React.FC = () => {
    const { currentUser, infractions, setInfractions, users, students, classes } = useContext(AppContext);
    const [selectedInfraction, setSelectedInfraction] = useState<Infraction | null>(null);
    const [level, setLevel] = useState<InfractionLevel | ''>('');
    const [standardizedTitle, setStandardizedTitle] = useState('');
    const [showGlobalGuide, setShowGlobalGuide] = useState(false);
    const [reportInfractionId, setReportInfractionId] = useState<string | null>(null);

    const openReviewModal = (infraction: Infraction) => {
        setSelectedInfraction(infraction);
        setLevel(infraction.level || '');
        setStandardizedTitle('');
    };

    const closeReviewModal = () => {
        setSelectedInfraction(null);
        setLevel('');
        setStandardizedTitle('');
    };

    const handleApprove = () => {
        if (selectedInfraction && level && standardizedTitle) {
            setInfractions(infractions.map(inf =>
                inf.id === selectedInfraction.id
                    ? { 
                        ...inf, 
                        status: InfractionStatus.APPROVED, 
                        level: level, 
                        supervisorId: currentUser.id,
                        title: standardizedTitle,
                      }
                    : inf
            ));
            closeReviewModal();
        }
    };

    const getUserNameById = (id: string) => users.find(u => u.id === id)?.fullName || 'غير معروف';
    const getStudentNameById = (id: string) => students.find(s => s.id === id)?.name || 'غير معروف';
    const getClassNameById = (id: string) => classes.find(c => c.id === id)?.name || 'غير معروف';

    const pendingInfractions = infractions.filter(inf => inf.status === InfractionStatus.PENDING);
    const approvedInfractions = infractions.filter(inf => inf.status === InfractionStatus.APPROVED);

    const numberToOrdinalArabic = (num: number): string => {
        const ordinals: { [key: number]: string } = {
            1: 'الأولى',
            2: 'الثانية',
            3: 'الثالثة',
            4: 'الرابعة',
            5: 'الخامسة',
        };
        return ordinals[num] || num.toString();
    };

    const getInfractionOccurrence = (infractionToCount: Infraction): number => {
        const studentInfractionsOfSameType = infractions
            .filter(inf => inf.studentId === infractionToCount.studentId && inf.title === infractionToCount.title && inf.status === InfractionStatus.APPROVED)
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
        const occurrenceIndex = studentInfractionsOfSameType.findIndex(inf => inf.id === infractionToCount.id);
        
        return occurrenceIndex + 1;
    };

    const handleSendWhatsApp = (infraction: Infraction) => {
        const student = students.find(s => s.id === infraction.studentId);
        if (!student) return;
    
        const guardian = users.find(u => u.id === student.guardianId);
        if (!guardian || !guardian.phone) {
            alert('لم يتم العثور على رقم هاتف ولي الأمر.');
            return;
        }
    
        const studentName = student.name;
        const className = getClassNameById(infraction.classId);
        const date = new Date(infraction.date).toLocaleDateString('ar-EG');
        const level = infraction.level || 'غير محدد';
        const title = infraction.title;
        const teacher = users.find(u => u.id === infraction.teacherId);
        const subject = teacher?.subject || 'حصة غير محددة';
        
        const occurrenceCount = getInfractionOccurrence(infraction);
        const occurrenceText = numberToOrdinalArabic(occurrenceCount);
    
        const message = `ولي امر الطالب (${studentName}) المقيد بصف (${className}) نبلغكم اليوم (${date}) بشأن ارتكاب نجلكم مخالفة سلوكية من مخالفات الدرجة (${level}) وهي (${title}) للمرة (${occurrenceText}) في حصة (${subject}) وعليه نرجو منكم التكرم بحث نجلكم علي الالتزام بسياسة التقويم السلوكي وعدم تكرار المخالفة المذكورة. مدرسة مسيعيد للبنين`;
    
        const phoneNumber = guardian.phone.replace(/^0+/, ''); 
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    
        window.open(whatsappUrl, '_blank');
    };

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
    }, [reportInfractionId, infractions, students, classes, users]);


    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                 <h2 className="text-2xl font-bold">لوحة تحكم المشرف</h2>
                 <Button 
                    type="button" 
                    variant="secondary" 
                    onClick={() => setShowGlobalGuide(!showGlobalGuide)}
                    className="w-auto px-4 py-2"
                >
                    {showGlobalGuide ? 'إخفاء' : 'عرض'} دليل تصنيف المخالفات
                </Button>
            </div>
            
            {showGlobalGuide && (
                <div className="mb-8 p-4 border rounded-lg bg-gray-50 max-h-96 overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    {INFRACTION_LEVELS.map(level => (
                        <div key={level}>
                        <h5 className="font-bold bg-gray-200 p-2 rounded-t-md sticky top-0">{level}</h5>
                        <ul className="list-decimal list-inside p-2 border border-t-0 rounded-b-md bg-white space-y-2">
                            {(INFRACTION_CLASSIFICATIONS as any)[level].map((item: string, index: number) => (
                            <li key={index}>{item}</li>
                            ))}
                        </ul>
                        </div>
                    ))}
                    </div>
                </div>
            )}
            
            {/* Pending Infractions */}
            <div className="bg-white p-6 rounded-lg shadow mb-8">
                <h3 className="text-lg font-semibold mb-4">مخالفات قيد المراجعة ({pendingInfractions.length})</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3">الطالب</th>
                                <th scope="col" className="px-6 py-3">المخالفة</th>
                                <th scope="col" className="px-6 py-3">المعلم</th>
                                <th scope="col" className="px-6 py-3">التاريخ</th>
                                <th scope="col" className="px-6 py-3">الإجراء</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pendingInfractions.map(inf => (
                                <tr key={inf.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4">{getStudentNameById(inf.studentId)}</td>
                                    <td className="px-6 py-4 font-medium text-gray-900">{inf.title}</td>
                                    <td className="px-6 py-4">{getUserNameById(inf.teacherId)}</td>
                                    <td className="px-6 py-4">{new Date(inf.date).toLocaleDateString('ar-EG')}</td>
                                    <td className="px-6 py-4">
                                        <Button onClick={() => openReviewModal(inf)} className="w-auto px-3 py-1">مراجعة</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {pendingInfractions.length === 0 && <p className="text-center p-4 text-gray-500">لا توجد مخالفات للمراجعة.</p>}
                </div>
            </div>

            {/* Approved Infractions */}
            <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4">المخالفات المعتمدة</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                             <tr>
                                <th scope="col" className="px-6 py-3">الطالب</th>
                                <th scope="col" className="px-6 py-3">المخالفة</th>
                                <th scope="col" className="px-6 py-3">المستوى</th>
                                <th scope="col" className="px-6 py-3">اطلاع ولي الأمر</th>
                                <th scope="col" className="px-6 py-3">الإجراء</th>
                            </tr>
                        </thead>
                        <tbody>
                             {approvedInfractions.map(inf => (
                                <tr key={inf.id} className="bg-white border-b">
                                    <td className="px-6 py-4">{getStudentNameById(inf.studentId)}</td>
                                    <td className="px-6 py-4 font-medium text-gray-900">{inf.title}</td>
                                    <td className="px-6 py-4">{inf.level}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${inf.viewedByGuardian ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {inf.viewedByGuardian ? 'تم الاطلاع' : 'لم يتم الاطلاع'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleSendWhatsApp(inf)}
                                                className="w-auto px-3 py-1 text-white font-medium rounded-lg text-sm text-center bg-green-500 hover:bg-green-600 focus:outline-none focus:ring-4 focus:ring-green-300"
                                            >
                                                ارسال واتساب
                                            </button>
                                            <button
                                                onClick={() => setReportInfractionId(inf.id)}
                                                className="w-auto px-3 py-1 text-white font-medium rounded-lg text-sm text-center bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300"
                                            >
                                                طباعة تعهّد
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {approvedInfractions.length === 0 && <p className="text-center p-4 text-gray-500">لا توجد مخالفات معتمدة.</p>}
                </div>
            </div>

            {/* Review Modal */}
            <Modal isOpen={!!selectedInfraction} onClose={closeReviewModal} title="مراجعة مخالفة">
                {selectedInfraction && (
                    <div className="space-y-4">
                        <p><strong>الطالب:</strong> {getStudentNameById(selectedInfraction.studentId)}</p>
                        <p><strong>الصف:</strong> {getClassNameById(selectedInfraction.classId)}</p>
                        <p><strong>المعلم:</strong> {getUserNameById(selectedInfraction.teacherId)}</p>
                        <p><strong>العنوان الأصلي:</strong> {selectedInfraction.title}</p>
                        <p><strong>الوصف:</strong> {selectedInfraction.description}</p>
                        <hr />
                        <Select 
                            label="1. اختر درجة المخالفة" 
                            id="infraction-level" 
                            options={INFRACTION_LEVELS} 
                            value={level} 
                            onChange={e => {
                                setLevel(e.target.value as InfractionLevel)
                                setStandardizedTitle('');
                            }} 
                            required 
                        />
                        {level && Array.isArray((INFRACTION_CLASSIFICATIONS as any)[level]) && (
                            <Select 
                                label="2. اختر المخالفة القياسية" 
                                id="standardized-title" 
                                options={(INFRACTION_CLASSIFICATIONS as any)[level]}
                                value={standardizedTitle}
                                onChange={e => setStandardizedTitle(e.target.value)}
                                required
                            />
                        )}
                        <Button onClick={handleApprove} disabled={!level || !standardizedTitle}>موافقة واعتماد</Button>
                    </div>
                )}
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