import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import HomeRedirect from './pages/HomeRedirect';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminPanel from './pages/AdminPanel';
import TimetablePage from './pages/TimetablePage';
import ActivitiesPage from './pages/ActivitiesPage';
import ScanPage from './pages/ScanPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<HomeRedirect />} />
          <Route
            path="/student"
            element={
              <RoleRoute roles={['student']}>
                <StudentDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/teacher"
            element={
              <RoleRoute roles={['teacher']}>
                <TeacherDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <RoleRoute roles={['admin']}>
                <AdminPanel />
              </RoleRoute>
            }
          />
          <Route path="/timetable" element={<TimetablePage />} />
          <Route path="/activities" element={<ActivitiesPage />} />
          <Route path="/scan" element={<ScanPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
