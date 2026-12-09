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
  const teachers = await prisma.teachers.findMany({
    orderBy: { teacher_id: "asc" },
  });
  return NextResponse.json(teachers);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const teacher = await prisma.teachers.create({
      data: {
        teacher_id: body.teacher_id,
        first_name: body.first_name,
        surname: body.surname,
        subject: body.subject,
        email: body.email,
      },
    });
    return NextResponse.json(teacher, { status: 201 });
  } catch (error) {
    if (errorCode(error) === "P2002") {
      return NextResponse.json(
        { error: "A teacher with that ID or email already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Failed to create teacher" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const id = getId(request);
  if (id === null) {
    return NextResponse.json({ error: "Missing teacher id" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const teacher = await prisma.teachers.update({
      where: { teacher_id: id },
      data: {
        first_name: body.first_name,
        surname: body.surname,
        subject: body.subject,
        email: body.email,
      },
    });
    return NextResponse.json(teacher);
  } catch (error) {
    if (errorCode(error) === "P2025") {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }
    if (errorCode(error) === "P2002") {
      return NextResponse.json({ error: "That email is already in use" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to update teacher" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const id = getId(request);
  if (id === null) {
    return NextResponse.json({ error: "Missing teacher id" }, { status: 400 });
  }

  try {
    await prisma.teachers.delete({ where: { teacher_id: id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (errorCode(error) === "P2025") {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to delete teacher" }, { status: 500 });
  }
}