import { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../api';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';

export default function TeacherDashboard() {
  const { token } = useAuth();
  const { socket, connected } = useSocket(token);
  const [dash, setDash] = useState(null);
  const [timetable, setTimetable] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [session, setSession] = useState(null);
  const [roster, setRoster] = useState(null);
  const [toast, setToast] = useState([]);

  useEffect(() => {
    api.get('/dashboard/teacher').then(({ data }) => setDash(data));
    api.get('/timetable').then(({ data }) => setTimetable(data));
  }, []);

  useEffect(() => {
    if (!socket || !session?.session?.id) return undefined;
    socket.emit('join_session', { sessionId: session.session.id });

    const onMark = (payload) => {
      setToast((t) => [{ id: Date.now(), text: `${payload.studentId?.name || 'Student'} marked present` }, ...t].slice(0, 5));
      refreshRoster(session.session.id);
    };
    socket.on('attendance_marked', onMark);
    return () => {
      socket.emit('leave_session', { sessionId: session.session.id });
      socket.off('attendance_marked', onMark);
    };
  }, [socket, session?.session?.id]);

  useEffect(() => {
    if (!socket) return undefined;
    const onN = (n) => {
      setToast((t) => [{ id: Date.now(), text: n.message }, ...t].slice(0, 5));
    };
    socket.on('notification', onN);
    return () => socket.off('notification', onN);
  }, [socket]);

  const refreshRoster = async (sessionId) => {
    const { data } = await api.get(`/attendance/session/${sessionId}`);
    setRoster(data);
  };

  const startSession = async () => {
    if (!selectedSlot) return;
    const { data } = await api.post('/attendance/session', { timetableId: selectedSlot });
    setSession(data);
    setRoster(null);
    await refreshRoster(data.session.id);
  };

  const exportCsv = async () => {
    if (!session?.session?.id) return;
    const res = await api.get(`/attendance/session/${session.session.id}/export`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-${session.session.id}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const slotOptions = useMemo(() => timetable, [timetable]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Teacher dashboard</h1>
          <p className="text-slate-600 dark:text-slate-400">
            WebSocket: {connected ? 'connected' : 'connecting…'} · Sessions started today: {dash?.sessionsStarted ?? '—'}
          </p>
        </div>
      </div>

      {toast.length > 0 && (
        <div className="fixed bottom-4 right-4 z-30 max-w-sm space-y-2">
          {toast.map((t) => (
            <div key={t.id} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg dark:bg-white dark:text-slate-900">
              {t.text}
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Start attendance session" subtitle="Generates QR + live roster via Socket.io">
          <div className="space-y-3">
            <select
              className="w-full rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              value={selectedSlot}
              onChange={(e) => setSelectedSlot(e.target.value)}
            >
              <option value="">Select timetable slot</option>
              {slotOptions.map((row) => (
                <option key={row._id} value={row._id}>
                  {row.subject} · day {row.dayOfWeek} · {row.startTime}-{row.endTime} · {row.classGroup}
                </option>
              ))}
            </select>
            <button type="button" onClick={startSession} className="rounded-xl bg-brand-600 px-4 py-2 font-semibold text-white">
              Generate QR session
            </button>
          </div>
          {session && (
            <div className="mt-6 flex flex-col items-center gap-4 border-t border-slate-100 pt-6 dark:border-slate-800">
              <QRCodeSVG value={session.scanUrl} size={200} level="M" />
              <p className="break-all text-center text-xs text-slate-500">{session.scanUrl}</p>
              <button type="button" onClick={exportCsv} className="text-sm font-medium text-brand-600">
                Export attendance CSV
              </button>
            </div>
          )}
        </Card>

        <Card title="Live roster" subtitle="Present / absent updates in real time">
          {!roster && <p className="text-slate-500">Start a session to see students.</p>}
          {roster && (
            <ul className="max-h-[480px] space-y-2 overflow-y-auto">
              {roster.roster?.map(({ student, status }) => (
                <li
                  key={student._id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm dark:border-slate-800"
                >
                  <span>{student.name}</span>
                  <span className={status === 'present' ? 'font-semibold text-emerald-600' : 'text-slate-400'}>{status}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Today&apos;s slots" subtitle="From your timetable">
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {(dash?.todaySlots || []).map((s) => (
            <li key={s._id} className="py-2 text-sm">
              <span className="font-medium">{s.subject}</span> · {s.startTime}–{s.endTime} · {s.classGroup}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
