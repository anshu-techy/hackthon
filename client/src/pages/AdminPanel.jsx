import { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { api } from '../api';
import Card from '../components/Card';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function AdminPanel() {
  const [dash, setDash] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get('/dashboard/admin').then(({ data }) => setDash(data));
    api.get('/admin/users').then(({ data }) => setUsers(data));
  }, []);

  const chartData = {
    labels: (dash?.byRole || []).map((r) => r._id),
    datasets: [
      {
        label: 'Users by role',
        data: (dash?.byRole || []).map((r) => r.c),
        backgroundColor: ['#6366f1', '#22c55e', '#f97316'],
      },
    ],
  };

  const patchUser = async (id, body) => {
    await api.patch(`/admin/users/${id}`, body);
    const { data } = await api.get('/admin/users');
    setUsers(data);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin panel</h1>
      <div className="grid gap-6 md:grid-cols-3">
        <Card title="Users" subtitle="Total accounts">
          <p className="text-4xl font-bold text-brand-600">{dash?.users ?? '—'}</p>
        </Card>
        <Card title="Timetable rows" subtitle="Scheduled classes">
          <p className="text-4xl font-bold text-emerald-600">{dash?.timetables ?? '—'}</p>
        </Card>
        <Card title="Activities" subtitle="Library for smart suggestions">
          <p className="text-4xl font-bold text-amber-600">{dash?.activities ?? '—'}</p>
        </Card>
      </div>
      <Card title="Role distribution">
        <div className="max-w-md">
          <Bar data={chartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
        </div>
      </Card>
      <Card title="Users" subtitle="Assign class groups for students">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Class group</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2 pr-4">{u.name}</td>
                  <td className="py-2 pr-4">{u.email}</td>
                  <td className="py-2 pr-4">{u.role}</td>
                  <td className="py-2 pr-4">
                    <input
                      defaultValue={u.classGroup}
                      id={`cg-${u._id}`}
                      className="w-full min-w-[120px] rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </td>
                  <td className="py-2">
                    <button
                      type="button"
                      className="rounded bg-slate-900 px-2 py-1 text-xs text-white dark:bg-white dark:text-slate-900"
                      onClick={() => {
                        const el = document.getElementById(`cg-${u._id}`);
                        patchUser(u._id, { classGroup: el.value });
                      }}
                    >
                      Save
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
