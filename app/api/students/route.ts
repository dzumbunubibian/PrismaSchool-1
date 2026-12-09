import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

function getId(request: Request) {
  const raw = new URL(request.url).searchParams.get("id");
  if (raw === null) return null;
  const id = Number(raw);
  return Number.isInteger(id) ? id : null;
}

function errorCode(error: unknown) {
  return (error as { code?: string }).code;
}

export async function GET() {
  const students = await prisma.students.findMany({
    orderBy: { student_id: "asc" },
  });
  return NextResponse.json(students);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const student = await prisma.students.create({
      data: {
        student_id: body.student_id,
        first_name: body.first_name,
        surname: body.surname,
        age: body.age,
        email: body.email,
      },
    });
    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    if (errorCode(error) === "P2002") {
      return NextResponse.json(
        { error: "A student with that ID or email already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Failed to create student" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const id = getId(request);
  if (id === null) {
    return NextResponse.json({ error: "Missing student id" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const student = await prisma.students.update({
      where: { student_id: id },
      data: {
        first_name: body.first_name,
        surname: body.surname,
        age: body.age,
        email: body.email,
      },
    });
    return NextResponse.json(student);
  } catch (error) {
    if (errorCode(error) === "P2025") {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    if (errorCode(error) === "P2002") {
      return NextResponse.json({ error: "That email is already in use" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to update student" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const id = getId(request);
  if (id === null) {
    return NextResponse.json({ error: "Missing student id" }, { status: 400 });
  }

  try {
    await prisma.students.delete({ where: { student_id: id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (errorCode(error) === "P2025") {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to delete student" }, { status: 500 });
  }
}