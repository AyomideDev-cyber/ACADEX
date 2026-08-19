import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { ManagedStudent, RegistrationStatus, StudentFilters } from '@/features/students/types';

const studentsCollection = collection(db, 'students');

function asStudent(data: Record<string, unknown>, id: string): ManagedStudent {
  return {
    id,
    userId: typeof data.userId === 'string' ? data.userId : undefined,
    matricNumber: String(data.matricNumber ?? ''),
    firstName: String(data.firstName ?? ''),
    lastName: String(data.lastName ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    department: String(data.department ?? ''),
    faculty: String(data.faculty ?? ''),
    level: String(data.level ?? ''),
    currentSemester: String(data.currentSemester ?? ''),
    registrationStatus: String(data.registrationStatus ?? 'Pending') as RegistrationStatus,
    parent: {
      name: String((data.parent as Record<string, unknown> | undefined)?.name ?? data.guardianName ?? ''),
      phone: String((data.parent as Record<string, unknown> | undefined)?.phone ?? data.guardianPhone ?? ''),
      email: String((data.parent as Record<string, unknown> | undefined)?.email ?? ''),
      relationship: String((data.parent as Record<string, unknown> | undefined)?.relationship ?? 'Guardian'),
      address: String((data.parent as Record<string, unknown> | undefined)?.address ?? ''),
    },
    academicHistory: Array.isArray(data.academicHistory) ? (data.academicHistory as ManagedStudent['academicHistory']) : [],
    dateCreated: String(data.dateCreated ?? ''),
  };
}

export async function fetchStudents(): Promise<ManagedStudent[]> {
  const snapshot = await getDocs(query(studentsCollection, orderBy('dateCreated', 'desc')));
  return snapshot.docs.map((studentDoc) => asStudent(studentDoc.data(), studentDoc.id));
}

export async function fetchStudentById(studentId: string): Promise<ManagedStudent | null> {
  const snapshot = await getDoc(doc(db, 'students', studentId));
  return snapshot.exists() ? asStudent(snapshot.data(), snapshot.id) : null;
}

export function filterStudents(students: ManagedStudent[], filters: StudentFilters) {
  const term = filters.search.trim().toLowerCase();

  return students.filter((student) => {
    const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
    const matchesSearch =
      !term ||
      fullName.includes(term) ||
      student.email.toLowerCase().includes(term) ||
      student.matricNumber.toLowerCase().includes(term) ||
      student.parent.name.toLowerCase().includes(term);
    const matchesDepartment = filters.department === 'All' || student.department === filters.department;
    const matchesLevel = filters.level === 'All' || student.level === filters.level;
    const matchesStatus = filters.status === 'All' || student.registrationStatus === filters.status;

    return matchesSearch && matchesDepartment && matchesLevel && matchesStatus;
  });
}

export async function bulkDeleteStudents(studentIds: string[]) {
  const batch = writeBatch(db);
  studentIds.forEach((studentId) => batch.delete(doc(db, 'students', studentId)));
  await batch.commit();
}

export async function importStudents(students: Omit<ManagedStudent, 'id'>[]) {
  await Promise.all(
    students.map((student) =>
      addDoc(studentsCollection, {
        ...student,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    ),
  );
}

export async function createStudent(student: Omit<ManagedStudent, 'id'>) {
  const studentRef = await addDoc(studentsCollection, {
    ...student,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return studentRef.id;
}

export async function updateStudent(studentId: string, student: Partial<Omit<ManagedStudent, 'id'>>) {
  await updateDoc(doc(db, 'students', studentId), {
    ...student,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteStudent(studentId: string) {
  await deleteDoc(doc(db, 'students', studentId));
}

export function parseStudentCsv(csv: string): Omit<ManagedStudent, 'id'>[] {
  const [headerLine, ...lines] = csv.trim().split(/\r?\n/);
  const headers = headerLine.split(',').map((header) => header.trim());

  return lines
    .filter(Boolean)
    .map((line) => {
      const values = line.split(',').map((value) => value.trim());
      const row = headers.reduce<Record<string, string>>((acc, header, index) => {
        acc[header] = values[index] ?? '';
        return acc;
      }, {});

      return {
        matricNumber: row.matricNumber,
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
        phone: row.phone,
        department: row.department,
        faculty: row.faculty,
        level: row.level,
        currentSemester: row.currentSemester,
        registrationStatus: (row.registrationStatus || 'Pending') as RegistrationStatus,
        parent: {
          name: row.parentName,
          phone: row.parentPhone,
          email: row.parentEmail,
          relationship: row.parentRelationship || 'Guardian',
          address: row.parentAddress,
        },
        academicHistory: [],
        dateCreated: new Date().toISOString(),
      };
    });
}
