import './globals.css';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Bloom & Co. - Rangkaian Bunga',
  description: 'Buket dan rangkaian bunga premium.',
};

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const session = cookieStore.get('session')?.value;
  const user = await verifySession(session);

  return (
    <html lang="en">
      <body>
        <nav className="navbar">
          <Link href="/" className="navbar-brand">
            Bloom & Co.
          </Link>
          <div className="nav-links">
            {user ? (
              <>
                <Link href="/dashboard" className="nav-link">Dasbor</Link>
                <form action={async () => {
                  'use server';
                  const cookieStore = await cookies();
                  cookieStore.delete('session');
                  redirect('/login');
                }}>
                  <button type="submit" className="nav-btn">Keluar</button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" className="nav-link">Masuk</Link>
                <Link href="/register" className="nav-btn">Daftar</Link>
              </>
            )}
          </div>
        </nav>
        <main>
          {children}
        </main>
      </body>
    </html>
  );
}
