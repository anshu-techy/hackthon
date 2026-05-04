import { useEffect, useState } from 'react';
import { api } from '../api';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function TimetablePage() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState({
    subject: '',
    dayOfWeek: 1,
    startTime: '09:00',
    endTime: '10:00',
    teacherId: '',
    classGroup: '',
    room: '',
  });
  const [error, setError] = useState('');

  const load = () => {
    api.get('/timetable').then(({ data }) => setRows(data));
  };

  useEffect(() => {
    load();
    if (user?.role === 'admin') {
      api.get('/admin/users?role=teacher').then(({ data }) => setTeachers(data));
    }
  }, [user?.role]);

  const canEdit = user?.role === 'teacher' || user?.role === 'admin';

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/timetable', {
        ...form,
        teacherId: user.role === 'teacher' ? undefined : form.teacherId,
        dayOfWeek: Number(form.dayOfWeek),
      });
      setForm({ ...form, subject: '', room: '' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const del = async (id) => {
    if (!confirm('Delete this slot?')) return;
    await api.delete(`/timetable/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Timetable</h1>
      {canEdit && (
        <Card title="Add class slot" subtitle="Subject, time window, teacher, and student class group">
          <form onSubmit={submit} className="grid gap-3 md:grid-cols-2">
            {error && <p className="md:col-span-2 text-sm text-red-600">{error}</p>}
            <input
              required
              placeholder="Subject"
              className="rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
            <input
              required
              placeholder="Class group (e.g. CS-2024-A)"
              className="rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.classGroup}
              onChange={(e) => setForm({ ...form, classGroup: e.target.value })}
            />
            <select
              className="rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.dayOfWeek}
              onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}
            >
              {days.map((d, i) => (
                <option key={d} value={i}>
                  {d}
                </option>
              ))}
            </select>
            <input
              type="time"
              className="rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
            />
            <input
              type="time"
              className="rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
            />
            <input
              placeholder="Room"
              className="rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.room}
              onChange={(e) => setForm({ ...form, room: e.target.value })}
            />
            {user?.role === 'admin' && (
              <select
                required
                className="rounded-xl border border-slate-200 px-3 py-2 md:col-span-2 dark:border-slate-700 dark:bg-slate-950"
                value={form.teacherId}
                onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
              >
                <option value="">Select teacher</option>
                {teachers.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} ({t.email})
                  </option>
                ))}
              </select>
            )}
            <button type="submit" className="md:col-span-2 rounded-xl bg-brand-600 py-2 font-semibold text-white">
              Save slot
            </button>
          </form>
        </Card>
      )}
      <Card title="Schedule">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="py-2 pr-3">Day</th>
                <th className="py-2 pr-3">Time</th>
                <th className="py-2 pr-3">Subject</th>
                <th className="py-2 pr-3">Teacher</th>
                <th className="py-2 pr-3">Group</th>
                {canEdit && <th className="py-2"> </th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r._id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2 pr-3">{days[r.dayOfWeek]}</td>
                  <td className="py-2 pr-3">
                    {r.startTime}–{r.endTime}
                  </td>
                  <td className="py-2 pr-3">{r.subject}</td>
                  <td className="py-2 pr-3">{r.teacherId?.name || '—'}</td>
                  <td className="py-2 pr-3">{r.classGroup}</td>
                  {canEdit && (
                    <td className="py-2">
                      <button type="button" className="text-red-600 hover:underline" onClick={() => del(r._id)}>
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
