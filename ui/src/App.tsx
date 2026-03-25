import { BrowserRouter, Routes, Route } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import CreateTaskPage from './pages/CreateTaskPage';
import TaskDetailPage from './pages/TaskDetailPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* UC-006 — Project Progress Summary */}
        <Route path="/" element={<DashboardPage />} />
        {/* UC-001 / UC-002 — Task Creation & Assignment */}
        <Route path="/tasks/new" element={<CreateTaskPage />} />
        {/* UC-003 / UC-004 — Task Detail, Dependencies & Status */}
        <Route path="/tasks/:id" element={<TaskDetailPage />} />
      </Routes>
    </BrowserRouter>
  );
}
