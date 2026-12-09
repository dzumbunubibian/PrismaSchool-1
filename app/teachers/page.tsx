"use client";

import { useEffect, useState } from "react";

type Teacher = {
  teacher_id: number;
  first_name: string;
  surname: string;
  subject: string;
  email: string;
};

const emptyForm = {
  teacher_id: "",
  first_name: "",
  surname: "",
  subject: "",
  email: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

export default function Page() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadTeachers() {
    const res = await fetch("/api/teachers");
    setTeachers(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    loadTeachers();
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function startEdit(teacher: Teacher) {
    setEditingId(teacher.teacher_id);
    setForm({
      teacher_id: String(teacher.teacher_id),
      first_name: teacher.first_name,
      surname: teacher.surname,
      subject: teacher.subject,
      email: teacher.email,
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
      teacher_id: Number(form.teacher_id),
      first_name: form.first_name,
      surname: form.surname,
      subject: form.subject,
      email: form.email,
    };

    const res =
      editingId === null
        ? await fetch("/api/teachers", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch(`/api/teachers?id=${editingId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong");
      setSaving(false);
      return;
    }

    cancelEdit();
    await loadTeachers();
    setSaving(false);
  }

  async function handleDelete(teacher_id: number) {
    if (!window.confirm("Delete this teacher?")) return;
    const res = await fetch(`/api/teachers?id=${teacher_id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Could not delete teacher");
      return;
    }
    if (editingId === teacher_id) cancelEdit();
    await loadTeachers();
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Teacher Records
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, view, update and delete teachers.
          </p>
        </header>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            {editingId === null ? "Add teacher" : `Edit teacher #${editingId}`}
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
                Teacher ID
              </label>
              <input
                name="teacher_id"
                type="number"
                value={form.teacher_id}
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
                Subject
              </label>
              <input
                name="subject"
                type="text"
                value={form.subject}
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
                  ? "Add teacher"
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
            <h2 className="text-lg font-semibold text-slate-900">All teachers</h2>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              {teachers.length} total
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">ID</th>
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium">Subject</th>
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
                ) : teachers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
                      No teachers yet. Add one above.
                    </td>
                  </tr>
                ) : (
                  teachers.map((s) => (
                    <tr key={s.teacher_id} className="transition hover:bg-slate-50">
                      <td className="px-6 py-4 font-mono text-slate-500">
                        {s.teacher_id}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {s.first_name} {s.surname}
                      </td>
                      <td className="px-6 py-4 text-slate-700">{s.subject}</td>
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
                            onClick={() => handleDelete(s.teacher_id)}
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