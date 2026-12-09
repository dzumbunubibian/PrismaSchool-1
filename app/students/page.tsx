"use client";

import { useEffect, useState } from "react";

type Student = {
  student_id: number;
  first_name: string;
  surname: string;
  age: number;
  email: string;
};

const emptyForm = {
  student_id: "",
  first_name: "",
  surname: "",
  age: "",
  email: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

export default function Page() {
  const [students, setStudents] = useState<Student[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadStudents() {
    try {
      const res = await fetch("/api/students");
      if (!res.ok) {
        setError(`Could not load students (${res.status})`);
      } else {
        setStudents(await res.json());
      }
    } catch {
      setError("Could not load students");
    }
    setLoading(false);
  }

  useEffect(() => {
    loadStudents();
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function startEdit(student: Student) {
    setEditingId(student.student_id);
    setForm({
      student_id: String(student.student_id),
      first_name: student.first_name,
      surname: student.surname,
      age: String(student.age),
      email: student.email,
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      student_id: Number(form.student_id),
      first_name: form.first_name,
      surname: form.surname,
      age: Number(form.age),
      email: form.email,
    };

    const res =
      editingId === null
        ? await fetch("/api/students", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch(`/api/students?id=${editingId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? `Request failed (${res.status})`);
      setSaving(false);
      return;
    }

    cancelEdit();
    await loadStudents();
    setSaving(false);
  }

  async function handleDelete(student_id: number) {
    if (!window.confirm("Delete this student?")) return;
    const res = await fetch(`/api/students?id=${student_id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Could not delete student");
      return;
    }
    if (editingId === student_id) cancelEdit();
    await loadStudents();
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Student Records
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, view, update and delete students.
          </p>
        </header>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            {editingId === null ? "Add student" : `Edit student #${editingId}`}
          </h2>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Student ID
              </label>
              <input
                name="student_id"
                type="number"
                value={form.student_id}
                onChange={handleChange}
                disabled={editingId !== null}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                First name
              </label>
              <input
                name="first_name"
                value={form.first_name}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Surname
              </label>
              <input
                name="surname"
                value={form.surname}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Age
              </label>
              <input
                name="age"
                type="number"
                value={form.age}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Email
              </label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div className="flex gap-3 sm:col-span-2 lg:col-span-5">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId === null
                  ? "Add student"
                  : "Save changes"}
              </button>
              {editingId !== null && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="rounded-lg bg-white px-5 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-lg font-semibold text-slate-900">All students</h2>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              {students.length} total
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">ID</th>
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium">Age</th>
                  <th className="px-6 py-3 font-medium">Email</th>
                  <th className="px-6 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
                      Loading...
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
                      No students yet. Add one above.
                    </td>
                  </tr>
                ) : (
                  students.map((s) => (
                    <tr key={s.student_id} className="transition hover:bg-slate-50">
                      <td className="px-6 py-4 font-mono text-slate-500">
                        {s.student_id}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {s.first_name} {s.surname}
                      </td>
                      <td className="px-6 py-4 text-slate-700">{s.age}</td>
                      <td className="px-6 py-4 text-slate-700">{s.email}</td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => startEdit(s)}
                            className="rounded-md px-3 py-1.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200 transition hover:bg-indigo-50"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(s.student_id)}
                            className="rounded-md px-3 py-1.5 text-xs font-medium text-red-700 ring-1 ring-red-200 transition hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}