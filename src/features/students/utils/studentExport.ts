import type { ManagedStudent } from '@/features/students/types';

export function exportStudentsCsv(students: ManagedStudent[], filename = 'students.csv') {
  const headers = ['Matric Number', 'Name', 'Email', 'Phone', 'Department', 'Faculty', 'Level', 'Status', 'Parent'];
  const rows = students.map((student) => [
    student.matricNumber,
    `${student.firstName} ${student.lastName}`,
    student.email,
    student.phone,
    student.department,
    student.faculty,
    student.level,
    student.registrationStatus,
    student.parent.name,
  ]);
  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export async function exportStudentProfilePdf(student: ManagedStudent) {
  const { default: jsPDF } = await import('jspdf');
  const pdf = new jsPDF();

  pdf.setFontSize(18);
  pdf.text('Acadex Student Profile', 20, 22);
  pdf.line(20, 28, 190, 28);

  const fields = [
    ['Name', `${student.firstName} ${student.lastName}`],
    ['Matric Number', student.matricNumber],
    ['Email', student.email],
    ['Phone', student.phone],
    ['Department', student.department],
    ['Faculty', student.faculty],
    ['Level', student.level],
    ['Registration Status', student.registrationStatus],
    ['Parent/Guardian', student.parent.name],
    ['Parent Phone', student.parent.phone],
    ['Parent Email', student.parent.email],
    ['Parent Address', student.parent.address],
  ];

  fields.forEach(([label, value], index) => {
    const y = 42 + index * 9;
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${label}:`, 20, y);
    pdf.setFont('helvetica', 'normal');
    pdf.text(value, 72, y);
  });

  pdf.setFont('helvetica', 'bold');
  pdf.text('Academic History', 20, 160);
  pdf.setFont('helvetica', 'normal');
  student.academicHistory.forEach((record, index) => {
    pdf.text(`${record.session} ${record.semester} - ${record.level} - GPA ${record.gpa} - CGPA ${record.cgpa}`, 20, 172 + index * 8);
  });

  pdf.save(`${student.matricNumber}-profile.pdf`);
}

export function printStudentProfile() {
  window.print();
}
