import prisma from "./lib/prisma";

async function createStudent() {
    const student = await prisma.students.create({
        data: {
            student_id:102,
            first_name: "Elvis",
           surname: "Moyo",
            age: 29,
            email: "elvis@gmail.com"
        }
    });

    console.log("Student created:", student);
}

createStudent();