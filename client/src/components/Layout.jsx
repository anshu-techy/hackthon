import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-brand-600 text-white'
      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
  }`;

export default function Layout() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const [notifs, setNotifs] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const { data } = await api.get('/notifications');
        if (!cancelled) setNotifs(data);
      } catch {
        /* ignore */
      }
    }
    load();
    const t = setInterval(load, 60000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, []);

  const unread = notifs.filter((n) => !n.read).length;

  const markAllRead = async () => {
    await api.post('/notifications/read-all');
    const { data } = await api.get('/notifications');
    setNotifs(data);
  };

  const nav = [];
  if (user?.role === 'student') {
    nav.push(
      { to: '/student', label: 'Dashboard' },
      { to: '/timetable', label: 'Timetable' },
      { to: '/activities', label: 'Activities' },
      { to: '/scan', label: 'Scan QR' }
    );
  } else if (user?.role === 'teacher') {
    nav.push(
      { to: '/teacher', label: 'Dashboard' },
      { to: '/timetable', label: 'Timetable' },
      { to: '/activities', label: 'Activities' }
    );
  } else if (user?.role === 'admin') {
    nav.push(
      { to: '/admin', label: 'Admin' },
      { to: '/timetable', label: 'Timetable' },
      { to: '/activities', label: 'Activities' }
    );
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="text-lg font-bold text-brand-600 dark:text-brand-400">
            Smart Curriculum
          </Link>
          <nav className="flex flex-wrap items-center gap-1">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} className={linkClass}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowNotifs((s) => !s)}
              className="relative rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium dark:border-slate-700"
            >
              Alerts
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] text-white">
                  {unread}
                </span>
              )}
            </button>
            {showNotifs && (
              <div className="absolute right-0 top-full z-40 mt-2 w-80 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-xl dark:border-slate-700 dark:bg-slate-900">
                <div className="mb-2 flex justify-between">
                  <span className="font-semibold">Notifications</span>
                  <button type="button" className="text-xs text-brand-600" onClick={markAllRead}>
                    Mark all read
                  </button>
                </div>
                <ul className="space-y-2">
                  {notifs.length === 0 && <li className="text-slate-500">No notifications yet.</li>}
                  {notifs.map((n) => (
                    <li key={n._id} className={`rounded-lg border px-2 py-2 text-xs ${n.read ? 'border-slate-100 opacity-70' : 'border-brand-200 bg-brand-50 dark:border-brand-900 dark:bg-brand-950/40'}`}>
                      {n.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button
              type="button"
              onClick={toggle}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium dark:border-slate-700"
              aria-label="Toggle dark mode"
            >
              {dark ? 'Light' : 'Dark'}
            </button>
            <span className="hidden text-sm text-slate-500 sm:inline dark:text-slate-400">{user?.name}</span>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
