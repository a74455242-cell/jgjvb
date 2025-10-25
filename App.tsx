import React, { useEffect, useMemo } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { User, UserRole, Student, Class, Infraction, Subject, InfractionStatus } from './types';
import { AuthScreen } from './screens/AuthScreen';
import { AdminDashboard } from './screens/AdminDashboard';
import { TeacherDashboard } from './screens/TeacherDashboard';
import { SupervisorDashboard } from './screens/SupervisorDashboard';
import { GuardianDashboard } from './screens/GuardianDashboard';

export const AppContext = React.createContext<any>(null);

const App: React.FC = () => {
  const [users, setUsers] = useLocalStorage<User[]>('users', []);
  const [students, setStudents] = useLocalStorage<Student[]>('students', []);
  const [classes, setClasses] = useLocalStorage<Class[]>('classes', []);
  const [infractions, setInfractions] = useLocalStorage<Infraction[]>('infractions', []);
  const [currentUser, setCurrentUser] = useLocalStorage<User | null>('currentUser', null);

  useEffect(() => {
    // Seed initial data if none exists to demonstrate persistence
    if (users.length === 0 && classes.length === 0 && students.length === 0) {
      // USERS
      const adminUser: User = { id: 'admin-1', fullName: 'المدير العام', phone: '0500000000', username: 'admin', password: 'password', role: UserRole.ADMIN };
      const teacherUser: User = { id: 'teacher-1', fullName: 'أستاذ علي', phone: '0511111111', username: 'teacher', password: 'password', role: UserRole.TEACHER, subject: Subject.MATH };
      const supervisorUser: User = { id: 'supervisor-1', fullName: 'مشرف خالد', phone: '0522222222', username: 'supervisor', password: 'password', role: UserRole.SUPERVISOR };
      const guardianUser: User = { id: 'guardian-1', fullName: 'والد محمد', phone: '0533333333', username: 'guardian', password: 'password', role: UserRole.GUARDIAN };
      setUsers([adminUser, teacherUser, supervisorUser, guardianUser]);

      // CLASSES
      const newClass: Class = { id: 'class-1', name: 'الصف الأول الابتدائي', teacherId: teacherUser.id };
      setClasses([newClass]);
      
      // STUDENTS
      const newStudent: Student = { id: 'student-1', name: 'الطالب محمد', personalId: '30012345678', classId: newClass.id, guardianId: guardianUser.id };
      setStudents([newStudent]);

      // INFRACTIONS
      const newInfraction: Infraction = {
        id: 'infraction-1',
        title: 'تأخر عن الحصة',
        description: 'تأخر الطالب عن حصة الرياضيات لمدة 10 دقائق.',
        studentId: newStudent.id,
        teacherId: teacherUser.id,
        classId: newClass.id,
        date: new Date().toISOString(),
        status: InfractionStatus.PENDING,
        viewedByGuardian: false,
      };
      setInfractions([newInfraction]);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  const appContextValue = useMemo(() => ({
      users, setUsers,
      students, setStudents,
      classes, setClasses,
      infractions, setInfractions,
      currentUser, setCurrentUser
  }), [users, setUsers, students, setStudents, classes, setClasses, infractions, setInfractions, currentUser, setCurrentUser]);


  const handleLogout = () => {
    setCurrentUser(null);
  };

  const renderDashboard = () => {
    if (!currentUser) return null;

    switch (currentUser.role) {
      case UserRole.ADMIN:
        return <AdminDashboard />;
      case UserRole.TEACHER:
        return <TeacherDashboard />;
      case UserRole.SUPERVISOR:
        return <SupervisorDashboard />;
      case UserRole.GUARDIAN:
        return <GuardianDashboard />;
      default:
        return <p>دور المستخدم غير معروف.</p>;
    }
  };

  return (
    <AppContext.Provider value={appContextValue}>
      <div className="bg-gray-50 min-h-screen">
        {currentUser && (
          <header className="bg-white shadow-md">
            <nav className="container mx-auto px-6 py-3 flex justify-between items-center">
              <h1 className="text-xl font-bold text-maroon-800">نظام متابعة السلوك</h1>
              <div className="flex items-center">
                <span className="text-gray-700 mx-4">مرحباً, {currentUser.fullName} ({currentUser.role})</span>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded"
                >
                  تسجيل الخروج
                </button>
              </div>
            </nav>
          </header>
        )}
        <main className="container mx-auto px-6 py-8">
          {currentUser ? renderDashboard() : <AuthScreen />}
        </main>
      </div>
    </AppContext.Provider>
  );
};

export default App;