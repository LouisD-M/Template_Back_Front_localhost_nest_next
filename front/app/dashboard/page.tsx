'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Profile = {
  userId: number;
  username: string;
  role: 'admin' | 'etudiant';
};

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      router.push('/');
      return;
    }

    async function loadProfile() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          localStorage.removeItem('token');
          router.push('/');
          return;
        }

        const data = await response.json();
        setProfile(data);
      } catch (err) {
        console.error(err);
        setError('Erreur lors du chargement du profil');
      }
    }

    loadProfile();
  }, [router]);

  function handleLogout() {
    localStorage.removeItem('token');
    router.push('/');
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow">
        <h1 className="mb-6 text-2xl font-bold text-slate-800">Dashboard</h1>

        {error && <p className="text-red-600">{error}</p>}

        {!error && !profile && <p>Chargement...</p>}

        {profile && (
          <div className="space-y-3">
            <p>
              <strong>ID :</strong> {profile.userId}
            </p>
            <p>
              <strong>Utilisateur :</strong> {profile.username}
            </p>
            <p>
              <strong>Rôle :</strong> {profile.role}
            </p>

            <button
              onClick={handleLogout}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
            >
              Déconnexion
            </button>
          </div>
        )}
      </div>
    </main>
  );
}