import { useEffect } from 'react';
import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Home } from './pages/Home';
import { StudentJoin } from './pages/StudentJoin';
import { ReadingSession } from './pages/ReadingSession';
import { TeacherHome } from './pages/TeacherHome';
import { ClassDashboard } from './pages/ClassDashboard';
import { StudentDetail } from './pages/StudentDetail';
import { NewProfile, EditCharacter } from './pages/ProfileMaker';
import { StudentHome } from './pages/StudentHome';
import { FamilyReport } from './pages/FamilyReport';
import { Lab } from './pages/Lab';
import { Library, PassageDetail } from './pages/Library';
import { AddPassage } from './pages/AddPassage';

function TopBar() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  if (pathname === '/') return null;
  return (
    <header className="top">
      <Link to="/" className="logo">
        <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 9c6-2 11-1 16 3v22c-5-4-10-5-16-3Z" fill="#fff" /><path d="M36 9c-6-2-11-1-16 3v22c5-4 10-5 16-3Z" fill="#fff" opacity=".8" /><circle cx="20" cy="7" r="3.2" fill="#fff" /></svg>
        Readsight
      </Link>
      <nav className="row small">
        <NavLink to="/student">Student</NavLink>
        <NavLink to="/library">Library</NavLink>
        <NavLink to="/teacher">Teachers and tutors</NavLink>
        <NavLink to="/lab">Validation lab</NavLink>
      </nav>
    </header>
  );
}

export function App() {
  return (
    <HashRouter>
      <TopBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/student" element={<StudentJoin />} />
        <Route path="/student/:code" element={<StudentJoin />} />
        <Route path="/student/:code/new" element={<NewProfile />} />
        <Route path="/me/:classId/:studentId" element={<StudentHome />} />
        <Route path="/me/:classId/:studentId/character" element={<EditCharacter />} />
        <Route path="/read/:classId/:studentId" element={<ReadingSession />} />
        <Route path="/teacher" element={<TeacherHome />} />
        <Route path="/teacher/class/:classId" element={<ClassDashboard />} />
        <Route path="/teacher/class/:classId/student/:studentId" element={<StudentDetail />} />
        <Route path="/teacher/class/:classId/student/:studentId/report" element={<FamilyReport />} />
        <Route path="/library" element={<Library />} />
        <Route path="/library/new" element={<AddPassage />} />
        <Route path="/library/edit/:id" element={<AddPassage />} />
        <Route path="/library/:id" element={<PassageDetail />} />
        <Route path="/lab" element={<Lab />} />
      </Routes>
    </HashRouter>
  );
}
