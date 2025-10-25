import React, { useContext, useMemo } from 'react';
import { AppContext } from '../App';
import { Infraction, InfractionStatus } from '../types';

export const GuardianDashboard: React.FC = () => {
    const { currentUser, infractions, setInfractions, students, users, classes } = useContext(AppContext);
    
    const myChildren = useMemo(() => students.filter(s => s.guardianId === currentUser.id), [students, currentUser.id]);
    const myChildrenIds = useMemo(() => myChildren.map(child => child.id), [myChildren]);
    
    const myChildrenInfractions = useMemo(() => 
        infractions.filter(inf => 
            myChildrenIds.includes(inf.studentId) && inf.status === InfractionStatus.APPROVED
        ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), 
    [infractions, myChildrenIds]);

    const markAsRead = (infractionId: string) => {
        setInfractions(infractions.map(inf =>
            inf.id === infractionId ? { ...inf, viewedByGuardian: true } : inf
        ));
    };

    const getChildName = (studentId: string) => myChildren.find(c => c.id === studentId)?.name || 'ابني/ابنتي';
    const getClassName = (classId: string) => classes.find(c => c.id === classId)?.name || 'غير معروف';
    const getTeacherName = (teacherId: string) => users.find(u => u.id === teacherId)?.fullName || 'غير معروف';

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">مخالفات الأبناء</h2>
            {myChildrenInfractions.length === 0 ? (
                <div className="bg-white p-6 rounded-lg shadow text-center">
                    <p className="text-gray-600">لا توجد مخالفات مسجلة على أبنائك.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {myChildrenInfractions.map(inf => (
                        <div key={inf.id} className={`p-6 rounded-lg shadow ${inf.viewedByGuardian ? 'bg-white' : 'bg-maroon-50 border-maroon-200 border'}`}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                                        inf.level === 'الدرجة الرابعة' ? 'bg-red-100 text-red-800' :
                                        inf.level === 'الدرجة الثالثة' ? 'bg-orange-100 text-orange-800' :
                                        inf.level === 'الدرجة الثانية' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                                    }`}>{inf.level}</span>
                                    <h3 className="text-xl font-bold mt-2">{inf.title} - ({getChildName(inf.studentId)})</h3>
                                </div>
                                {!inf.viewedByGuardian && (
                                    <button onClick={() => markAsRead(inf.id)} className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 text-sm">
                                        وضع علامة كمقروء
                                    </button>
                                )}
                            </div>
                            <p className="text-gray-700 mt-2">{inf.description}</p>
                            <div className="mt-4 pt-4 border-t border-gray-200 text-sm text-gray-500 flex flex-wrap gap-x-6 gap-y-2">
                                <span><strong>التاريخ:</strong> {new Date(inf.date).toLocaleDateString('ar-EG')}</span>
                                <span><strong>الصف:</strong> {getClassName(inf.classId)}</span>
                                <span><strong>المعلم:</strong> {getTeacherName(inf.teacherId)}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};