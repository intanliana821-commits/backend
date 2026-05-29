import Link from 'next/link';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function Home() {
  const cookieStore = await cookies();
  const session = cookieStore.get('session')?.value;
  const user = await verifySession(session);

  if (user) {
    redirect('/dashboard');
  }

  return (
    <div className="container center-content animate-fade-in">
      <div className="glass-card text-center" style={{ maxWidth: '600px' }}>
        <h1 className="mb-2" style={{ fontSize: '2.5rem', fontWeight: 700 }}>
          Ungkapkan perasaan Anda dengan <span style={{ color: 'var(--primary)', fontStyle: 'italic' }}>bunga-bunga indah.</span>
        </h1>
        <p className="task-desc mb-4" style={{ fontSize: '1.1rem', color: '#4a5568' }}>
          Bloom & Co. menyediakan rangkaian bunga premium buatan tangan untuk setiap momen spesial dalam hidup Anda.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link href="/register" className="btn btn-primary" style={{ width: 'auto' }}>
            Mulai Sekarang
          </Link>
          <Link href="/login" className="btn btn-secondary" style={{ width: 'auto' }}>
            Masuk ke Akun
          </Link>
        </div>
      </div>
    </div>
  );
}
