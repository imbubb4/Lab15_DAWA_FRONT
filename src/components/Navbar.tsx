'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type UserInfo = {
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
} | null;

export default function Navbar() {
  const [user, setUser] = useState<UserInfo>(null);
  const router = useRouter();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const readUser = () => {
      const stored = localStorage.getItem('user');
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };

    // leer al inicio
    readUser();

    // escuchar cambios de auth
    const handler = () => readUser();
    window.addEventListener('auth-changed', handler);

    return () => {
      window.removeEventListener('auth-changed', handler);
    };
  }, []);

   const handleLogout = () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    document.cookie = 'role=; Max-Age=0; path=/';
    setUser(null);

    // avisar a toda la app
    window.dispatchEvent(new Event('auth-changed'));

    router.push('/');
  };

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/" className="text-xl font-semibold text-gray-900">
            ProductStore
          </Link>

          <div className="flex gap-6 items-center">
            <Link
              href="/"
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Productos
            </Link>

            {user?.role === 'ADMIN' && (
              <Link
                href="/admin"
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                Admin
              </Link>
            )}

            {!user ? (
              <>
                <Link
                  href="/login"
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Registro
                </Link>
              </>
            ) : (
              <>
                <span className="text-sm text-gray-500">
                  {user.email} ({user.role})
                </span>
                <button
                  onClick={handleLogout}
                  className="text-gray-600 hover:text-gray-900 text-sm"
                >
                  Cerrar sesión
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
