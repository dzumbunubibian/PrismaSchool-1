
import { NextResponse } from "next/server";
import prisma from "../../../lib/prisma";

export async function GET() {
  try {
    const students = await prisma.students.findMany();

    return NextResponse.json(students);
  } catch (error) {
    console.error("GET error:", error);

    return NextResponse.json(
      { error: "Failed to fetch students" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const student = await prisma.students.create({
      data: {
        student_id: Number(data.student_id),
        first_name: data.first_name,
        surname: data.surname,
        age: Number(data.age),
        email: data.email,
      },
    });

    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    console.error("POST error:", error);

    return NextResponse.json(
      { error: "Failed to add student" },
      { status: 500 }
    );
  }
}
