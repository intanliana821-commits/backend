'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/data');
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTasks(data.tasks);
    } catch (err) {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to create task');
      }

      setTitle('');
      setDescription('');
      fetchTasks(); // Refresh list
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus pesanan ini?')) return;
    try {
      const res = await fetch(`/api/data/${id}`, { method: 'DELETE' });
      if (res.ok) fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleComplete = async (id, currentStatus) => {
    try {
      const res = await fetch(`/api/data/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_completed: !currentStatus })
      });
      if (res.ok) fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="container center-content"><div className="text-center" style={{color: 'white'}}>Memuat dasbor...</div></div>;
  }

  return (
    <div className="container animate-fade-in">
      <div className="dashboard-header mt-4">
        <h2>Pesanan Bunga Anda</h2>
        <p className="text-sm">Kelola pesanan bunga Anda</p>
      </div>

      <div className="dashboard-layout">
        <div className="glass-card" style={{ maxWidth: '100%', height: 'fit-content' }}>
          <h3 className="mb-4">Pesan Buket Baru</h3>
          
          {error && <div className="text-error mb-4">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="title">Nama Buket atau Acara</label>
              <input 
                type="text" 
                id="title" 
                className="input-field" 
                placeholder="mis. Mawar Hari Jadi"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required 
              />
            </div>

            <div className="input-group">
              <label htmlFor="description">Deskripsi (Opsional)</label>
              <textarea 
                id="description" 
                className="input-field" 
                placeholder="Tambahkan detail pesanan..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary mt-2" disabled={submitting}>
              {submitting ? 'Mengirim Pesanan...' : 'Pesan Buket'}
            </button>
          </form>
        </div>

        <div>
          <h3 className="mb-4">Daftar Pesanan Anda</h3>
          {tasks.length === 0 ? (
            <div className="glass-card text-center" style={{ padding: '3rem', maxWidth: '100%' }}>
              <h4 style={{ color: '#8b9c8a' }}>Belum ada pesanan</h4>
              <p className="text-sm mt-2">Buat pesanan buket pertama Anda melalui form di samping.</p>
            </div>
          ) : (
            <div className="task-grid">
              {tasks.map(task => (
                <div key={task.id} className={`task-card ${task.is_completed ? 'completed' : ''}`}>
                  {task.is_completed ? <span className="badge badge-completed">Selesai</span> : null}
                  <h4 className="task-title">{task.title}</h4>
                  <p className="task-desc">{task.description || 'Tidak ada deskripsi.'}</p>
                  <span className="task-date">
                    {new Date(task.created_at).toLocaleDateString()}
                  </span>

                  <div className="task-actions">
                    <button 
                      onClick={() => handleToggleComplete(task.id, task.is_completed)} 
                      className="btn-small btn-success"
                    >
                      {task.is_completed ? 'Batal' : 'Selesai'}
                    </button>
                    <button 
                      onClick={() => handleDelete(task.id)} 
                      className="btn-small btn-danger"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
