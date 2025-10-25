import React from 'react';
import { Infraction, Student, Class, User } from '../types';

interface PledgeReportProps {
  infraction: Infraction;
  student: Student;
  classInfo: Class;
  teacher: User;
  guardian: User;
  supervisor: User;
  occurrence: number;
}

export const PledgeReport: React.FC<PledgeReportProps> = ({ infraction, student, classInfo, teacher, guardian, supervisor, occurrence }) => {
    
    const editableStyle = "p-1 bg-yellow-100 rounded focus:outline-blue-300 focus:bg-blue-100 min-w-[100px] inline-block";
    const cellStyle = "border border-black p-2 text-center";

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

    const today = new Date();
    
    return (
        <div className="bg-white p-6 max-w-4xl mx-auto text-black border-2 border-black" dir="rtl">
            <header className="flex justify-between items-start mb-4">
                <div className="text-center text-xs w-1/3">
                    <p className="font-bold">وزارة التربية والتعليم والتعليم العالي</p>
                    <p>Ministry of Education and Higher Education</p>
                </div>
                <div className="text-center text-xs w-1/3">
                    {/* Placeholder for Logo */}
                </div>
                <div className="text-center text-xs w-1/3">
                    <p className="font-bold">مدرسة مسيعيد الابتدائية الاعدادية الثانوية للبنين</p>
                    <p>Mesaieed Primary Preparatory Secondary School for Boys</p>
                    <p className="font-bold mt-2">العام الدراسي 2024/2025</p>
                </div>
            </header>
            
            <h1 className="text-2xl font-bold text-center my-4 border-2 border-black p-2">تعهد طالب</h1>
            
            <table className="w-full border-collapse border border-black mb-4 text-sm">
                <tbody>
                    <tr>
                        <td className={`${cellStyle} font-bold w-1/4`}>اليوم</td>
                        <td className={`${cellStyle} w-1/4`}>
                            <span contentEditable={true} suppressContentEditableWarning={true} className={editableStyle}>
                                {new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(today)}
                            </span>
                        </td>
                        <td className={`${cellStyle} font-bold w-1/4`}>التاريخ</td>
                        <td className={`${cellStyle} w-1/4`}>
                            <span contentEditable={true} suppressContentEditableWarning={true} className={editableStyle}>
                                {today.toLocaleDateString('ar-EG').replace(/\//g, ' / ')}
                            </span>
                        </td>
                    </tr>
                </tbody>
            </table>
            
            <table className="w-full border-collapse border border-black mb-4 text-sm">
                <thead>
                    <tr>
                        <th colSpan={4} className={`${cellStyle} bg-gray-200 font-bold`}>بيانات الطالب</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className={`${cellStyle} font-bold w-[15%]`}>اسم الطالب</td>
                        <td colSpan={3} className={`${cellStyle}`}>
                            <span contentEditable={true} suppressContentEditableWarning={true} className={`${editableStyle} w-full text-right`}>{student.name}</span>
                        </td>
                    </tr>
                    <tr>
                        <td className={`${cellStyle} font-bold`}>الصف</td>
                        <td className={`${cellStyle} w-[35%]`}>
                            <span contentEditable={true} suppressContentEditableWarning={true} className={editableStyle}>{classInfo.name}</span>
                        </td>
                        <td className={`${cellStyle} font-bold w-[15%]`}>الشعبة</td>
                        <td className={`${cellStyle} w-[35%]`}>
                             <span contentEditable={true} suppressContentEditableWarning={true} className={`${editableStyle} w-full`}>&nbsp;</span>
                        </td>
                    </tr>
                    <tr>
                        <td className={`${cellStyle} font-bold`}>الرقم الشخصي</td>
                        <td colSpan={3} className={`${cellStyle} `}>
                           <div className="flex justify-around items-center" dir="ltr">
                            {Array.from(student.personalId).map((digit, index) => (
                                <div key={index} className="w-6 h-7 border border-black flex items-center justify-center font-mono">{digit}</div>
                            ))}
                           </div>
                        </td>
                    </tr>
                </tbody>
            </table>

            <table className="w-full border-collapse border border-black mb-4 text-sm">
                <thead>
                    <tr>
                        <th colSpan={6} className={`${cellStyle} bg-gray-200 font-bold`}>بيانات المخالفة</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className={`${cellStyle} font-bold w-[15%]`}>نوع المخالفة</td>
                        <td colSpan={5} className={`${cellStyle}`}>
                            <span contentEditable={true} suppressContentEditableWarning={true} className={`${editableStyle} w-full text-right`}>{infraction.title}</span>
                        </td>
                    </tr>
                    <tr>
                        <td className={`${cellStyle} font-bold`}>درجة المخالفة</td>
                        <td className={`${cellStyle}`}>
                           <span contentEditable={true} suppressContentEditableWarning={true} className={editableStyle}>{infraction.level}</span>
                        </td>
                        <td className={`${cellStyle} font-bold`}>المادة</td>
                        <td className={`${cellStyle}`}>
                           <span contentEditable={true} suppressContentEditableWarning={true} className={editableStyle}>{teacher.subject}</span>
                        </td>
                        <td className={`${cellStyle} font-bold`}>المخالفة للمرة</td>
                         <td className={`${cellStyle}`}>
                            <span contentEditable={true} suppressContentEditableWarning={true} className={editableStyle}>{numberToOrdinalArabic(occurrence)}</span>
                        </td>
                    </tr>
                </tbody>
            </table>

            <div className="border border-black p-2 mb-4 text-sm">
                 <p>أتعهد أنا الطالب: <span contentEditable={true} suppressContentEditableWarning={true} className={editableStyle}>{student.name}</span> بالالتزام الكامل للوائح ونظم المدرسة وعدم تكرار المخالفات التي سبق وفعلت بيانها. وفي حالة تكرار ذلك سوف تقوم إدارة المدرسة باتخاذ الإجراءات المتبعة حسب اللوائح والقوانين الخاصة بسياسة التقويم السلوكي المطبقة بوزارة التربية والتعليم والتعليم العالي.</p>
            </div>

            <table className="w-full border-collapse border border-black mb-4 text-sm">
                 <thead>
                    <tr>
                        <th className={`${cellStyle} bg-gray-200 font-bold`}>الاجراءات الوقائية التي تم اتخاذها مع الطالب</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className={`${cellStyle} h-24 align-top`}>
                           <p contentEditable={true} suppressContentEditableWarning={true} className={`${editableStyle} w-full text-right`}>- تنبيه الطالب شفهياً من قبل المعلم والمشرف</p>
                           <p contentEditable={true} suppressContentEditableWarning={true} className={`${editableStyle} w-full mt-2 text-right`}>- التوجيه الجمعي للطلاب في الطابور والصفوف</p>
                        </td>
                    </tr>
                </tbody>
            </table>

            <table className="w-full border-collapse border border-black mb-4 text-sm">
                <tbody>
                    <tr>
                        <td className={`${cellStyle} font-bold w-1/3`}>توقيع الطالب</td>
                        <td className={`${cellStyle} font-bold w-1/3`}>ولي الأمر</td>
                        <td className={`${cellStyle} font-bold w-1/3`}>توقيع المشرف</td>
                    </tr>
                    <tr>
                        <td className={`${cellStyle} h-20 text-center align-bottom pb-2`}>
                            <span contentEditable={true} suppressContentEditableWarning={true} className={`${editableStyle} w-full block mb-1`}>&nbsp;</span>
                            <label className="text-xs">{student.name}</label>
                        </td>
                        <td className={`${cellStyle} text-center align-bottom pb-2`}>
                            <p className="mb-2 text-xs">
                                رقم الجوال: <span contentEditable={true} suppressContentEditableWarning={true} className={editableStyle}>{guardian.phone}</span>
                            </p>
                            <span contentEditable={true} suppressContentEditableWarning={true} className={`${editableStyle} w-full block mb-1`}>&nbsp;</span>
                            <label className="text-xs">{guardian.fullName}</label>
                        </td>
                        <td className={`${cellStyle} text-center align-bottom pb-2`}>
                            <span contentEditable={true} suppressContentEditableWarning={true} className={`${editableStyle} w-full block mb-1`}>&nbsp;</span>
                            <label className="text-xs">{supervisor.fullName}</label>
                        </td>
                    </tr>
                </tbody>
            </table>
            
            <table className="w-full border-collapse border border-black text-sm">
                <tbody>
                     <tr>
                        <td className={`${cellStyle} text-right w-1/2`}>
                            <p className="font-bold">القائم بعمل منسق شؤون الطلاب: <span contentEditable={true} suppressContentEditableWarning={true} className="font-normal">عبدالرحمن فولي أحمد</span></p>
                        </td>
                        <td className={`${cellStyle} text-right w-1/2`}>
                             <p className="font-bold">النائب الإداري: <span contentEditable={true} suppressContentEditableWarning={true} className="font-normal">أحمد العمادي</span></p>
                        </td>
                    </tr>
                </tbody>
            </table>

            <footer className="text-center text-xs mt-6 text-gray-600 space-y-2">
                <div className="w-full h-1 bg-yellow-400"></div>
                <div className="w-full h-0.5 bg-maroon-800"></div>
                <p className="font-bold text-maroon-800 pt-2">الميثاق الأخلاقي للمعلم ركيزة تعلم رئيسية لمدرسة مسيعيد.</p>
                <p>الرسالة: ترسيخ بيئة تعليمية شاملة ومبتكرة تلبي القيم والأخلاق وتؤهل المتعلم بمهارات عالمية، لإعداد جيل واع قادر على بناء مجتمع متقدم واقتصاد مزدهر.</p>
            </footer>
        </div>
    );
};