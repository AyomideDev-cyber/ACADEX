export type RegistrationStatus = 'Registered' | 'Pending' | 'Suspended' | 'Graduated';

export interface ParentInfo {
  name: string;
  phone: string;
  email: string;
  relationship: string;
  address: string;
}

export interface AcademicRecord {
  session: string;
  semester: string;
  level: string;
  gpa: number;
  cgpa: number;
  status: string;
}

export interface ManagedStudent {
  id: string;
  userId?: string;
  matricNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  faculty: string;
  level: string;
  currentSemester: string;
  registrationStatus: RegistrationStatus;
  parent: ParentInfo;
  academicHistory: AcademicRecord[];
  dateCreated: string;
}

export interface StudentFilters {
  search: string;
  department: string;
  level: string;
  status: 'All' | RegistrationStatus;
}
