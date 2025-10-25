import React, { useState, useContext } from 'react';
import { AppContext } from '../App';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Select } from '../components/Select';
import { User, UserRole, Subject } from '../types';
import { USER_ROLES, SUBJECTS } from '../constants';

export const AuthScreen: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  
  // Login State
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Signup State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole | ''>('');
  const [subject, setSubject] = useState<Subject | ''>('');

  const [error, setError] = useState('');

  const { users, setUsers, setCurrentUser } = useContext(AppContext);
  
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const user = users.find(u => u.username === loginUsername && u.password === loginPassword);
    if (user) {
      setCurrentUser(user);
    } else {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة.');
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName || !phone || !username || !password || !role) {
      setError('يرجى ملء جميع الحقول المطلوبة.');
      return;
    }
    if (role === UserRole.TEACHER && !subject) {
      setError('يجب على المعلم اختيار مادة.');
      return;
    }
    if (users.some(u => u.username === username)) {
      setError('اسم المستخدم موجود بالفعل.');
      return;
    }
    
    // Fix: Conditionally add `subject` to the new user object only if the role is TEACHER and subject has a value.
    // This resolves the type mismatch where `subject` could be `""` which is not a valid `Subject` type.
    const newUser: User = {
      id: `user-${Date.now()}`,
      fullName,
      phone,
      username,
      password,
      role,
      ...(role === UserRole.TEACHER && subject ? { subject } : {}),
    };
    
    setUsers([...users, newUser]);
    setCurrentUser(newUser);
  };

  return (
    <div className="flex flex-col items-center justify-center px-6 py-8 mx-auto md:h-screen lg:py-0">
      <div className="w-full bg-white rounded-lg shadow md:mt-0 sm:max-w-md xl:p-0">
        <div className="p-6 space-y-4 md:space-y-6 sm:p-8">
          <h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl">
            {isLogin ? 'تسجيل الدخول إلى حسابك' : 'إنشاء حساب جديد'}
          </h1>
          {error && <p className="text-sm text-red-500 bg-red-100 p-2 rounded">{error}</p>}
          {isLogin ? (
            <form className="space-y-4 md:space-y-6" onSubmit={handleLogin}>
              <Input label="اسم المستخدم" id="login-username" type="text" value={loginUsername} onChange={e => setLoginUsername(e.target.value)} required />
              <Input label="كلمة المرور" id="login-password" type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required />
              <Button type="submit">تسجيل الدخول</Button>
            </form>
          ) : (
            <form className="space-y-4 md:space-y-6" onSubmit={handleSignup}>
              <Input label="الاسم الكامل" id="fullName" type="text" value={fullName} onChange={e => setFullName(e.target.value)} required />
              <Input 
                label="رقم الهاتف" 
                id="phone" 
                type="tel" 
                value={phone} 
                onChange={e => setPhone(e.target.value)} 
                required 
                minLength={8}
                maxLength={8}
                pattern="\d{8}"
                title="يجب أن يتكون رقم الهاتف من 8 أرقام."
              />
              <Input label="اسم المستخدم" id="username" type="text" value={username} onChange={e => setUsername(e.target.value)} required />
              <Input label="كلمة المرور" id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
              <Select label="نوع المستخدم" id="role" options={USER_ROLES} value={role} onChange={e => setRole(e.target.value as UserRole)} required />
              {role === UserRole.TEACHER && (
                <Select label="المادة" id="subject" options={SUBJECTS} value={subject} onChange={e => setSubject(e.target.value as Subject)} required />
              )}
              <Button type="submit">إنشاء حساب</Button>
            </form>
          )}
          <p className="text-sm font-light text-gray-500">
            {isLogin ? 'ليس لديك حساب؟' : 'هل لديك حساب بالفعل؟'}{' '}
            <button onClick={() => setIsLogin(!isLogin)} className="font-medium text-maroon-800 hover:underline">
              {isLogin ? 'إنشاء حساب' : 'تسجيل الدخول'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};