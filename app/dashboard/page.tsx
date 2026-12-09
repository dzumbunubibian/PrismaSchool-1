import Link from "next/link";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [
    studentCount,
    teacherCount,
    ageStats,
    recentStudents,
    recentTeachers,
    subjectGroups,
  ] = await Promise.all([
    prisma.students.count(),
    prisma.teachers.count(),
    prisma.students.aggregate({ _avg: { age: true } }),
    prisma.students.findMany({ orderBy: { student_id: "desc" }, take: 5 }),
    prisma.teachers.findMany({ orderBy: { teacher_id: "desc" }, take: 5 }),
    prisma.teachers.groupBy({ by: ["subject"], _count: { _all: true } }),
  ]);

  const averageAge = ageStats._avg.age ? ageStats._avg.age.toFixed(1) : "-";
  const ratio = teacherCount > 0 ? (studentCount / teacherCount).toFixed(1) : "-";

  const subjects = subjectGroups
    .map((g) => ({ name: g.subject ?? "Unassigned", count: g._count._all }))
    .sort((a, b) => b.count - a.count);
  const maxSubject = subjects.length > 0 ? subjects[0].count : 1;

  const stats = [
    { label: "Total students", value: studentCount, accent: "bg-indigo-50 text-indigo-700" },
    { label: "Total teachers", value: teacherCount, accent: "bg-emerald-50 text-emerald-700" },
    { label: "Average student age", value: averageAge, accent: "bg-amber-50 text-amber-700" },
    { label: "Students per teacher", value: ratio, accent: "bg-sky-50 text-sky-700" },
  ];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              A quick overview of your school.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/students"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
            >
              Manage students
            </Link>
            <Link
              href="/teachers"
              className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 transition hover:bg-slate-50"
            >
              Manage teachers
            </Link>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
            >
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${stat.accent}`}
              >
                {stat.label}
              </span>
              <p className="mt-4 text-4xl font-bold text-slate-900">{stat.value}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">
              Teachers by subject
            </h2>
            {subjects.length === 0 ? (
              <p className="text-sm text-slate-500">No teachers yet.</p>
            ) : (
              <ul className="space-y-4">
                {subjects.map((s) => (
                  <li key={s.name}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium text-slate-700">{s.name}</span>
                      <span className="text-slate-500">{s.count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-indigo-500"
                        style={{ width: `${(s.count / maxSubject) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Recent students
              </h2>
              <Link
                href="/students"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                View all
              </Link>
            </div>
            {recentStudents.length === 0 ? (
              <p className="text-sm text-slate-500">No students yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentStudents.map((s) => (
                  <li key={s.student_id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {s.first_name} {s.surname}
                      </p>
                      <p className="text-xs text-slate-500">{s.email}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-600">
                      #{s.student_id}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Recent teachers</h2>
            <Link
              href="/teachers"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all
            </Link>
          </div>
          {recentTeachers.length === 0 ? (
            <p className="text-sm text-slate-500">No teachers yet.</p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {recentTeachers.map((t) => (
                <li
                  key={t.teacher_id}
                  className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200"
                >
                  <p className="text-sm font-medium text-slate-900">
                    {t.first_name} {t.surname}
                  </p>
                  <p className="mt-1 text-xs text-indigo-600">{t.subject ?? "No subject"}</p>
                  <p className="mt-1 text-xs text-slate-500">{t.email}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}