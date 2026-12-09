
"use client";

import { useEffect, useState, type FormEvent } from "react";

type Student = {
  student_id: number;
  first_name: string;
  surname: string;
  age: number;
  email: string;
};

export default function Home() {
  const [students, setStudents] = useState<Student[]>([]);
  const [studentId, setStudentId] = useState("");
  const [firstName, setFirstName] = useState("");
  const [surname, setSurname] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const API_URL = "http://localhost:5000/api/students";

  async function loadStudents() {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to load students");
      }

      const data = await response.json();
      setStudents(data);
    } catch (err) {
      setError("Could not connect to the backend.");
      console.error(err);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  async function addStudent(e: any) {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          student_id: Number(studentId),
          first_name: firstName,
          surname: surname,
          age: Number(age),
          email: email,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add student");
      }

      setStudentId("");
      setFirstName("");
      setSurname("");
      setAge("");
      setEmail("");

      await loadStudents();
    } catch (err) {
      setError("Could not add student. Check your backend.");
      console.error(err);
    }
  }

  return (
    <main>
      <h1>Student Management</h1>

      <form onSubmit={addStudent}>
        <input
          type="number"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          placeholder="Student ID"
          required
        />

        <input
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          placeholder="First Name"
          required
        />

        <input
          value={surname}
          onChange={(e) => setSurname(e.target.value)}
          placeholder="Surname"
          required
        />

        <input
          type="number"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          placeholder="Age"
          required
        />

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
        />

        <button type="submit">Add Student</button>
      </form>

      {error && <p>{error}</p>}

      <h2>Students List</h2>

      {students.map((student) => (
        <div key={student.student_id}>
          <h3>{student.first_name} {student.surname}</h3>
          <p>Student ID: {student.student_id}</p>
          <p>Age: {student.age}</p>
          <p>Email: {student.email}</p>
          <hr />
        </div>
      ))}
    </main>
  );
}
