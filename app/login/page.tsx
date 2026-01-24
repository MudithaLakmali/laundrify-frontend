'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/navbar';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement login logic
    console.log('Login:', { email, password, role });
    // Redirect based on role
    router.push(`/${role}/dashboard`);
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex items-center justify-center bg-[#B1CBC9] text-[#102D1F] py-20">
        <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
          <h1 className="text-3xl font-bold mb-6 text-center font-[Changa_One]">Login</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]"
              />
            </div>
            <div>
              <label htmlFor="role" className="block text-sm font-medium mb-1">Role</label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#102D1F]"
              >
                <option value="customer">Customer</option>
                <option value="driver">Driver</option>
                <option value="laundry">Laundry</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2 bg-[#102D1F] text-white rounded-md hover:opacity-90 transition"
            >
              Login
            </button>
          </form>
          <p className="mt-4 text-center text-sm">
            Don't have an account? <a href="/signup" className="text-[#143F62] hover:underline">Sign up</a>
          </p>
        </div>
      </main>
    </>
  );
}