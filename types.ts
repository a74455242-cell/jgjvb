
export enum UserRole {
  ADMIN = 'مدير',
  TEACHER = 'معلم',
  SUPERVISOR = 'مشرف',
  GUARDIAN = 'ولي امر',
}

export enum Subject {
  PHYSICS = 'فيزياء',
  CHEMISTRY = 'كيمياء',
  BIOLOGY = 'احياء',
  MATH = 'رياضيات',
  SCIENCE = 'علوم',
  GENERAL_SCIENCE = 'علوم عامه',
  SOCIAL_STUDIES = 'دراسات اجتماعيه',
  PHYSICAL_EDUCATION = 'التربيه البدنيه',
  ISLAMIC_EDUCATION = 'التربيه الاسلاميه',
  LIFE_SKILLS = 'المهارات الحياتيه',
}

export enum InfractionLevel {
  LEVEL_1 = 'الدرجة الأولى',
  LEVEL_2 = 'الدرجة الثانية',
  LEVEL_3 = 'الدرجة الثالثة',
  LEVEL_4 = 'الدرجة الرابعة',
}

export enum InfractionStatus {
  PENDING = 'قيد المراجعة',
  APPROVED = 'معتمدة',
}

export interface User {
  id: string;
  fullName: string;
  phone: string;
  username: string;
  password?: string; // Should not be stored in localStorage long-term in a real app
  role: UserRole;
  subject?: Subject; // Only for teachers
}

export interface Student {
  id: string;
  name: string;
  personalId: string;
  classId: string;
  guardianId: string;
}

export interface Class {
  id: string;
  name: string;
  teacherId: string;
}

export interface Infraction {
  id: string;
  title: string;
  description: string;
  studentId: string;
  teacherId: string;
  classId: string;
  date: string;
  status: InfractionStatus;
  level?: InfractionLevel;
  supervisorId?: string;
  viewedByGuardian: boolean;
}