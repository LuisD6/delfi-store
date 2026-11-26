'use client';

import { titleFont } from '@/config/fonts';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { signIn } from 'next-auth/react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallback = searchParams.get('callbackUrl') || '/';
  const callbackUrl = rawCallback.startsWith('/') && !rawCallback.startsWith('//') ? rawCallback : '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Por favor, ingresa tu correo y contraseña');
      return;
    }

    setLoading(true);

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError('Correo o contraseña incorrectos');
      setLoading(false);
      return;
    }

    setLoading(false);
    router.replace(callbackUrl);
    router.refresh();
  };

  return (
    <div className="flex flex-col min-h-screen pt-32 sm:pt-48 items-center px-4">
      <form onSubmit={onSubmit} className="flex flex-col w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        <h1 className={`${titleFont.className} text-4xl mb-5 text-center font-bold text-gray-800`}>Ingresar</h1>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-5 font-semibold text-sm text-center">
            {error}
          </div>
        )}

        <div className="flex flex-col">
          <label htmlFor="email" className="font-semibold text-gray-600 mb-1">Correo electrónico</label>
          <input
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-5 py-2 border bg-gray-50 rounded-lg mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            type="email"
            autoComplete="email"
            required
          />

          <label htmlFor="password" className="font-semibold text-gray-600 mb-1">Contraseña</label>
          <input
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-5 py-2 border bg-gray-50 rounded-lg mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            type="password"
            autoComplete="current-password"
            required
          />

          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary py-3 rounded-lg font-bold disabled:bg-gray-400 text-lg transition-all"
          >
            {loading ? 'Cargando...' : 'Ingresar'}
          </button>

          {/* divisor line */}
          <div className="flex items-center my-5">
            <div className="flex-1 border-t border-gray-300"></div>
            <div className="px-2 text-gray-400 font-medium">O</div>
            <div className="flex-1 border-t border-gray-300"></div>
          </div>

          <Link
            href="/auth/new-account" 
            className="btn-secondary text-center py-3 rounded-lg font-bold border border-gray-300 hover:bg-gray-50 transition-all"
          >
            Crear una nueva cuenta
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Cargando...</div>}>
      <LoginForm />
    </Suspense>
  );
}