'use client';

import { titleFont } from '@/config/fonts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { registerUser } from '@/actions';
import { signIn } from 'next-auth/react';

export default function NewAccountPage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('Por favor, completa todos los campos');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);

    // 1. Crear el usuario en la BD mediante Server Action
    const result = await registerUser({ name, email, password });

    if (!result.ok) {
      setError(result.message || 'Error al registrar el usuario');
      setLoading(false);
      return;
    }

    // 2. Si el registro es exitoso, loguear al usuario automáticamente
    const loginResult = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    if (loginResult?.error) {
      setError('Se creó la cuenta, pero ocurrió un error al iniciar sesión automáticamente. Por favor, inicia sesión manualmente.');
      setLoading(false);
      return;
    }

    setLoading(false);
    router.replace('/');
    router.refresh();
  };

  return (
    <div className="flex flex-col min-h-screen pt-32 sm:pt-48 items-center px-4">
      <form onSubmit={onSubmit} className="flex flex-col w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        <h1 className={`${titleFont.className} text-4xl mb-5 text-center font-bold text-gray-800`}>Nueva Cuenta</h1>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-5 font-semibold text-sm text-center">
            {error}
          </div>
        )}

        <div className="flex flex-col">
          <label htmlFor="name" className="font-semibold text-gray-600 mb-1">Nombre completo</label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-5 py-2 border bg-gray-50 rounded-lg mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            type="text"
            autoComplete="name"
            required
          />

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
            autoComplete="new-password"
            required
          />

          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary py-3 rounded-lg font-bold disabled:bg-gray-400 text-lg transition-all"
          >
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>

          {/* divisor line */}
          <div className="flex items-center my-5">
            <div className="flex-1 border-t border-gray-300"></div>
            <div className="px-2 text-gray-400 font-medium">O</div>
            <div className="flex-1 border-t border-gray-300"></div>
          </div>

          <Link
            href="/auth/login" 
            className="btn-secondary text-center py-3 rounded-lg font-bold border border-gray-300 hover:bg-gray-50 transition-all"
          >
            Ingresar con una cuenta existente
          </Link>
        </div>
      </form>
    </div>
  );
}