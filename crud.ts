import prisma from "./lib/prisma";

type StudentInput = {
  student_id: number;
  first_name: string;
  surname: string;
  age: number;
  email: string;
};

export async function createStudent(data: StudentInput) {
  const student = await prisma.students.create({ data });
  console.log("Created:", student);
  return student;
}

export async function getAllStudents() {
  const students = await prisma.students.findMany({
    orderBy: { student_id: "asc" },
  });
  console.log("All students:", students);
  return students;
}

export async function getStudentById(student_id: number) {
  const student = await prisma.students.findUnique({
    where: { student_id },
  });
  console.log(student ? "Found:" : "Not found:", student ?? student_id);
  return student;
}

export async function updateStudent(
  student_id: number,
  data: Partial<Omit<StudentInput, "student_id">>
) {
  const student = await prisma.students.update({
    where: { student_id },
    data,
  });
  console.log("Updated:", student);
  return student;
}

export async function deleteStudent(student_id: number) {
  const student = await prisma.students.delete({
    where: { student_id },
  });
  console.log("Deleted:", student);
  return student;
}

async function main() {
  await createStudent({
    student_id: 102,
    first_name: "Elvis",
    surname: "Moyo",
    age: 29,
    email: "elvis@gmail.com",
  });

  await getAllStudents();
  await getStudentById(102);
  await updateStudent(102, { age: 30, email: "elvis.moyo@gmail.com" });
  await getStudentById(102);
  await deleteStudent(102);
  await getAllStudents();
}

main()
  .catch((error) => {
    console.error("Error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });