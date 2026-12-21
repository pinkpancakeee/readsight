import { HashRouter, Link, Route, Routes } from 'react-router-dom';
import { Home } from './pages/Home';
import { StudentJoin } from './pages/StudentJoin';
import { ReadingSession } from './pages/ReadingSession';
import { TeacherHome } from './pages/TeacherHome';
import { ClassDashboard } from './pages/ClassDashboard';
import { StudentDetail } from './pages/StudentDetail';
import { Lab } from './pages/Lab';

export function App() {
  return (
    <HashRouter>
      <header className="top">
        <Link to="/" className="logo"><span>📖</span> ReadAloud Coach</Link>
        <nav className="row small">
          <Link to="/student">Student</Link>
          <Link to="/teacher">Teacher</Link>
          <Link to="/lab">Validation lab</Link>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/student" element={<StudentJoin />} />
        <Route path="/student/:code" element={<StudentJoin />} />
        <Route path="/read/:classId/:studentId" element={<ReadingSession />} />
        <Route path="/teacher" element={<TeacherHome />} />
        <Route path="/teacher/class/:classId" element={<ClassDashboard />} />
        <Route path="/teacher/class/:classId/student/:studentId" element={<StudentDetail />} />
        <Route path="/lab" element={<Lab />} />
      </Routes>
    </HashRouter>
  );
}
