'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('admin@test.com');
    const [password, setPassword] = useState('123456');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Si ya es ADMIN, mándalo a /admin
    useEffect(() => {
        if (typeof document === 'undefined') return;

        const role = document.cookie
            .split('; ')
            .find((c) => c.startsWith('role='))
            ?.split('=')[1];

        if (role === 'ADMIN') {
            router.push('/admin');
        }
    }, [router]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok || !data.success) {
                setError(data.message || 'Error al iniciar sesión');
                return;
            }

            const { token, user } = data.data;

            // Guardar token y usuario
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            // Cookie con rol (para middleware)
            document.cookie = `role=${user.role}; path=/`;
            // Avisa al Navbar que cambió la sesión
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new Event('auth-changed'));
            }
            // Redirigir según rol
            if (user.role === 'ADMIN') {
                router.push('/admin');
            } else {
                router.push('/');
            }
        } catch (err) {
            setError('Error de red');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto px-4 py-12">
            <h1 className="text-2xl font-bold mb-6">Iniciar sesión</h1>

            {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="email" className="block text-sm font-medium mb-1">
                        Correo
                    </label>
                    <input
                        id="email"
                        type="email"
                        required
                        className="w-full px-3 py-2 border rounded-md text-gray-900"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@test.com"
                    />
                </div>

                <div>
                    <label htmlFor="password" className="block text-sm font-medium mb-1">
                        Contraseña
                    </label>
                    <input
                        id="password"
                        type="password"
                        required
                        className="w-full px-3 py-2 border rounded-md text-gray-900"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gray-900 text-white py-2 rounded-md hover:bg-gray-800 disabled:opacity-60"
                >
                    {loading ? 'Ingresando...' : 'Ingresar'}
                </button>

                <p className="text-sm text-gray-600 mt-2">
                    ¿No tienes cuenta?{' '}
                    <a href="/register" className="text-gray-900 underline">
                        Regístrate
                    </a>
                </p>
            </form>
        </div>
    );
}
