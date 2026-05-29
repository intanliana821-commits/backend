import db from '@/lib/db';
import { verifySession } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function DELETE(req, { params }) {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get('session')?.value;
    const payload = await verifySession(session);

    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Verify ownership
    const [rows] = await db.query('SELECT user_id FROM tasks WHERE id = ?', [id]);
    if (rows.length === 0 || rows[0].user_id !== payload.userId) {
      return NextResponse.json({ error: 'Not found or unauthorized' }, { status: 404 });
    }

    await db.query('DELETE FROM tasks WHERE id = ?', [id]);

    return NextResponse.json({ message: 'Order deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get('session')?.value;
    const payload = await verifySession(session);

    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { is_completed } = await req.json();

    // Verify ownership
    const [rows] = await db.query('SELECT user_id FROM tasks WHERE id = ?', [id]);
    if (rows.length === 0 || rows[0].user_id !== payload.userId) {
      return NextResponse.json({ error: 'Not found or unauthorized' }, { status: 404 });
    }

    await db.query('UPDATE tasks SET is_completed = ? WHERE id = ?', [is_completed ? 1 : 0, id]);

    return NextResponse.json({ message: 'Order status updated' }, { status: 200 });
  } catch (error) {
    console.error('Update error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
