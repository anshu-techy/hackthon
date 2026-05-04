import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';

export default function ScanPage() {
  const { user, refreshUser } = useAuth();
  const [params] = useSearchParams();
  const tokenFromQr = params.get('token') || '';
  const [manualToken, setManualToken] = useState('');
  const [mockFace, setMockFace] = useState(true);
  const [mockNear, setMockNear] = useState(true);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const effectiveToken = useMemo(() => tokenFromQr || manualToken, [tokenFromQr, manualToken]);

  const mark = async () => {
    setMsg('');
    setErr('');
    try {
      await api.post('/attendance/mark', {
        token: effectiveToken,
        mockFaceOk: mockFace,
        mockProximityOk: mockNear,
      });
      setMsg('Attendance recorded successfully.');
    } catch (e) {
      setErr(e.response?.data?.message || 'Could not mark attendance');
    }
  };

  if (user?.role !== 'student') {
    return (
      <Card title="Scanner" subtitle="Only students mark attendance from QR">
        <p className="text-slate-600 dark:text-slate-400">Switch to a student account to use this page.</p>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-bold">Attendance scanner</h1>
      <Card title="Session token" subtitle="Opened automatically when scanning the teacher QR">
        <input
          className="mb-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          placeholder="Paste token if not in URL"
          value={manualToken}
          onChange={(e) => setManualToken(e.target.value)}
          disabled={!!tokenFromQr}
        />
        {user?.mockBiometricEnabled && (
          <div className="mb-4 space-y-2 rounded-lg bg-amber-50 p-3 text-sm dark:bg-amber-950/30">
            <p className="font-medium text-amber-800 dark:text-amber-200">Mock biometric checks enabled on your profile</p>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={mockFace} onChange={(e) => setMockFace(e.target.checked)} />
              Mock face match OK
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={mockNear} onChange={(e) => setMockNear(e.target.checked)} />
              Mock proximity OK
            </label>
          </div>
        )}
        <button
          type="button"
          disabled={!effectiveToken}
          onClick={mark}
          className="w-full rounded-xl bg-brand-600 py-2.5 font-semibold text-white disabled:opacity-50"
        >
          Mark attendance
        </button>
        {msg && <p className="mt-3 text-emerald-600">{msg}</p>}
        {err && <p className="mt-3 text-red-600">{err}</p>}
        <button type="button" className="mt-4 text-sm text-brand-600" onClick={() => refreshUser()}>
          Refresh profile
        </button>
      </Card>
    </div>
  );
}
