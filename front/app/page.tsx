'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type StudentUser = {
  id: number;
  username: string;
  role: string;
};

export default function HomePage() {
  const router = useRouter();

  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminMessage, setAdminMessage] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  const [students, setStudents] = useState<StudentUser[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [studentMessage, setStudentMessage] = useState('');
  const [studentsLoading, setStudentsLoading] = useState(true);

  useEffect(() => {
  localStorage.removeItem('token');
  localStorage.removeItem('userType');
  localStorage.removeItem('selectedStudent');
}, []);

  useEffect(() => {
    async function loadStudents() {
      try {
        setStudentsLoading(true);
        setStudentMessage('');

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/users/public-students`,
        );

        if (!response.ok) {
          setStudentMessage('Impossible de charger la liste des étudiants');
          return;
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          setStudentMessage('Format de réponse invalide');
          return;
        }

        setStudents(data);
      } catch (error) {
        console.error('Erreur chargement étudiants :', error);
        setStudentMessage('Erreur de connexion au serveur');
      } finally {
        setStudentsLoading(false);
      }
    }

    loadStudents();
  }, []);

  async function handleAdminLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setAdminMessage('');
    setAdminLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: adminUsername,
            password: adminPassword,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data?.access_token) {
        setAdminMessage(data?.message || 'Identifiants invalides');
        return;
      }

      localStorage.setItem('token', data.access_token);
      localStorage.setItem('userType', 'admin');

      router.push('/dashboard');
    } catch (error) {
      console.error('Erreur login admin :', error);
      setAdminMessage('Impossible de contacter le serveur');
    } finally {
      setAdminLoading(false);
    }
  }

  function handleStudentStart() {
    setStudentMessage('');

    if (!selectedStudentId) {
      setStudentMessage('Veuillez sélectionner un étudiant');
      return;
    }

    const selectedStudent = students.find(
      (student) => student.id === Number(selectedStudentId),
    );

    if (!selectedStudent) {
      setStudentMessage('Étudiant introuvable');
      return;
    }

    localStorage.setItem('userType', 'student');
    localStorage.setItem(
      'selectedStudent',
      JSON.stringify({
        id: selectedStudent.id,
        username: selectedStudent.username,
        role: selectedStudent.role,
      }),
    );

    router.push('/exam');
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2">
        <section className="rounded-2xl bg-white p-8 shadow-lg">
          <h1 className="mb-2 text-2xl font-bold text-slate-800">
            Connexion administrateur
          </h1>
          <p className="mb-6 text-sm text-slate-500">
            Accès réservé à l’administration.
          </p>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Nom d&apos;utilisateur
              </label>
              <input
                type="text"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="admin"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Mot de passe
              </label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="Votre mot de passe"
                required
              />
            </div>

            <button
              type="submit"
              disabled={adminLoading}
              className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {adminLoading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          {adminMessage && (
            <p className="mt-4 text-sm text-red-600">{adminMessage}</p>
          )}
        </section>

        <section className="rounded-2xl bg-white p-8 shadow-lg">
          <h2 className="mb-2 text-2xl font-bold text-slate-800">
            Accès étudiant
          </h2>
          <p className="mb-6 text-sm text-slate-500">
            Sélectionnez votre nom pour commencer.
          </p>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Étudiant
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                disabled={studentsLoading}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 disabled:bg-slate-100"
              >
                <option value="">
                  {studentsLoading
                    ? 'Chargement des étudiants...'
                    : 'Sélectionnez un étudiant'}
                </option>

                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.username}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleStudentStart}
              disabled={studentsLoading}
              className="w-full rounded-lg bg-slate-800 px-4 py-2 font-semibold text-white transition hover:bg-slate-900 disabled:opacity-50"
            >
              Commencer l&apos;examen
            </button>
          </div>

          {studentMessage && (
            <p className="mt-4 text-sm text-red-600">{studentMessage}</p>
          )}
        </section>
      </div>
    </main>
  );
}