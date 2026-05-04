import { useEffect, useState } from 'react';
import { api } from '../api';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';

export default function ActivitiesPage() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [form, setForm] = useState({
    title: '',
    type: 'coding_practice',
    difficulty: 'beginner',
    description: '',
    tags: 'javascript, developer',
    durationMinutes: 30,
  });

  const load = () => {
    api.get('/activities').then(({ data }) => setList(data));
    if (user?.role === 'student') {
      api.get('/activities/suggestions').then(({ data }) => setSuggestions(data.suggestions));
    }
  };

  useEffect(() => {
    load();
  }, [user?.role]);

  const create = async (e) => {
    e.preventDefault();
    const tags = form.tags.split(',').map((s) => s.trim()).filter(Boolean);
    await api.post('/activities', { ...form, tags });
    setForm({ ...form, title: '', description: '' });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Activities</h1>
      {user?.role === 'student' && (
        <Card title="Smart suggestions" subtitle="Ranked using your profile interests & goals">
          <ul className="space-y-3">
            {suggestions.map((a) => (
              <li key={a._id} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                <p className="font-medium">{a.title}</p>
                <p className="text-xs text-slate-500">
                  {a.type} · {a.difficulty} · match {a.matchScore}
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{a.description}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {(user?.role === 'teacher' || user?.role === 'admin') && (
        <Card title="Add activity" subtitle="Feeds the recommendation engine via tags">
          <form onSubmit={create} className="grid gap-3 md:grid-cols-2">
            <input
              required
              placeholder="Title"
              className="rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <select
              className="rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="coding_practice">Coding practice</option>
              <option value="reading">Reading</option>
              <option value="quiz">Quiz</option>
              <option value="mini_task">Mini task</option>
            </select>
            <select
              className="rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <input
              type="number"
              min={5}
              className="rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.durationMinutes}
              onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
            />
            <textarea
              placeholder="Description"
              className="md:col-span-2 min-h-[80px] rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <input
              placeholder="Tags (comma-separated)"
              className="md:col-span-2 rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
            />
            <button type="submit" className="md:col-span-2 rounded-xl bg-brand-600 py-2 font-semibold text-white">
              Create activity
            </button>
          </form>
        </Card>
      )}
      <Card title="Activity library">
        <ul className="grid gap-3 sm:grid-cols-2">
          {list.map((a) => (
            <li key={a._id} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
              <p className="font-semibold">{a.title}</p>
              <p className="text-xs uppercase text-slate-500">
                {a.type} · {a.difficulty} · {a.durationMinutes}m
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{a.description}</p>
              <p className="mt-2 text-xs text-slate-400">{(a.tags || []).join(', ')}</p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
