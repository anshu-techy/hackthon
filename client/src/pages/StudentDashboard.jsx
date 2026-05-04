import { useEffect, useState } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { api } from '../api';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function StudentDashboard() {
  const { user, refreshUser } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/student')
      .then(({ data: d }) => setData(d))
      .catch((e) => setError(e.response?.data?.message || 'Failed to load'));
  }, []);

  const attended = data?.classes?.filter((c) => c.attendanceMarked).length || 0;
  const total = data?.classes?.length || 0;
  const missed = Math.max(0, total - attended);

  const chartData = {
    labels: ['Marked', 'Not marked'],
    datasets: [
      {
        data: total ? [attended, missed] : [1, 0],
        backgroundColor: ['#4f46e5', '#e2e8f0'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Student dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400">Personalized routine from timetable, attendance, and free time.</p>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Today at a glance" subtitle={data?.headline}>
          {data && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-3xl font-bold text-brand-600">{data.stats.totalClassesToday}</p>
                <p className="text-sm text-slate-500">Classes today</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-emerald-600">{data.stats.attendedMarked}</p>
                <p className="text-sm text-slate-500">Attendance marks today</p>
              </div>
            </div>
          )}
        </Card>
        <Card title="Attendance mix (today)" subtitle="Based on class slots vs marks">
          <div className="mx-auto max-w-[220px]">
            <Doughnut data={chartData} options={{ plugins: { legend: { position: 'bottom' } } }} />
          </div>
        </Card>
      </div>

      <Card title="Class schedule today" subtitle="Live checklist for QR attendance">
        {!data?.classes?.length && <p className="text-slate-500">No classes for your group today.</p>}
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {(data?.classes || []).map((c) => (
            <li key={c._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <p className="font-medium">{c.subject}</p>
                <p className="text-sm text-slate-500">
                  {c.startTime}–{c.endTime} · {c.teacherId?.name || 'Teacher'}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  c.attendanceMarked ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
                }`}
              >
                {c.attendanceMarked ? 'Marked' : 'Pending'}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Free slots" subtitle="Computed gaps inside the default 09:00–17:00 window">
          <ul className="space-y-2">
            {(data?.freeSlots || []).length === 0 && <li className="text-slate-500">No free gaps or no classes.</li>}
            {(data?.freeSlots || []).map((f, i) => (
              <li key={i} className="rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800">
                {f.start} – {f.end}
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Suggested activities" subtitle="Matched to your interests & goals">
          <ul className="space-y-3">
            {(data?.fillIns || []).map(({ activity, suggestedSlot }, i) => (
              <li key={activity._id || i} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                <p className="font-medium">{activity.title}</p>
                <p className="text-xs uppercase text-slate-500">
                  {activity.type?.replace('_', ' ')} · {activity.difficulty}
                  {activity.matchScore != null && ` · score ${activity.matchScore}`}
                </p>
                {suggestedSlot && (
                  <p className="mt-1 text-sm text-brand-600 dark:text-brand-400">
                    Suggested window: {suggestedSlot.start}–{suggestedSlot.end}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Profile" subtitle="Update class group & preferences">
        <ProfileMini user={user} onSaved={refreshUser} />
      </Card>
    </div>
  );
}

function ProfileMini({ user, onSaved }) {
  const [classGroup, setClassGroup] = useState(user?.classGroup ?? '');
  const [interests, setInterests] = useState((user?.interests || []).join(', '));
  const [goals, setGoals] = useState((user?.goals || []).join(', '));
  const [mockBio, setMockBio] = useState(user?.mockBiometricEnabled || false);
  const [msg, setMsg] = useState('');

  const save = async () => {
    setMsg('');
    await api.patch('/auth/me', {
      classGroup,
      interests: interests.split(',').map((s) => s.trim()).filter(Boolean),
      goals: goals.split(',').map((s) => s.trim()).filter(Boolean),
      mockBiometricEnabled: mockBio,
    });
    await onSaved();
    setMsg('Saved.');
  };

  return (
    <div className="space-y-3 text-sm">
      <div>
        <label className="mb-1 block font-medium">Class group</label>
        <input className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" value={classGroup} onChange={(e) => setClassGroup(e.target.value)} />
      </div>
      <div>
        <label className="mb-1 block font-medium">Interests (comma)</label>
        <input className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" value={interests} onChange={(e) => setInterests(e.target.value)} />
      </div>
      <div>
        <label className="mb-1 block font-medium">Goals (comma)</label>
        <input className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" value={goals} onChange={(e) => setGoals(e.target.value)} />
      </div>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={mockBio} onChange={(e) => setMockBio(e.target.checked)} />
        Require mock face + proximity on scan
      </label>
      <button type="button" onClick={save} className="rounded-lg bg-slate-900 px-4 py-2 text-white dark:bg-white dark:text-slate-900">
        Save profile
      </button>
      {msg && <p className="text-emerald-600">{msg}</p>}
    </div>
  );
}
