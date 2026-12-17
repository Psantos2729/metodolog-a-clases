import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider';
import { LoginPage } from '@/features/auth/LoginPage';
import { HomePage } from '@/features/home/HomePage';
import { ItemPage } from '@/features/items/ItemPage';
import { TasksPage } from '@/features/items/TasksPage';
import { LessonPage } from '@/features/lessons/LessonPage';
import { ReviewPage } from '@/features/cards/ReviewPage';
import { BoardPage } from '@/features/board/BoardPage';
import { BoardsPage } from '@/features/board/BoardsPage';
import { JournalPage } from '@/features/journal/JournalPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { SubjectPage } from '@/features/subjects/SubjectPage';
import { SubjectsPage } from '@/features/subjects/SubjectsPage';
import { Layout } from './Layout';

function Private({ bare = false }: { bare?: boolean }) {
  const { session } = useAuth();
  if (!session) return <Navigate to="/entrar" replace />;
  return bare ? <Outlet /> : <Layout />;
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <Routes>
          <Route path="/entrar" element={<LoginPage />} />
          <Route element={<Private bare />}>
            <Route path="pizarra/:id" element={<BoardPage />} />
          </Route>
          <Route element={<Private />}>
            <Route index element={<HomePage />} />
            <Route path="tareas" element={<TasksPage />} />
            <Route path="tareas/:id" element={<ItemPage />} />
            <Route path="materias" element={<SubjectsPage />} />
            <Route path="materias/:id" element={<SubjectPage />} />
            <Route path="lecciones/:id" element={<LessonPage />} />
            <Route path="repaso" element={<ReviewPage />} />
            <Route path="pizarras" element={<BoardsPage />} />
            <Route path="bitacora" element={<JournalPage />} />
            <Route path="ajustes" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
