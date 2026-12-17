import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider';
import { LoginPage } from '@/features/auth/LoginPage';
import { HomePage } from '@/features/home/HomePage';
import { ItemPage } from '@/features/items/ItemPage';
import { TasksPage } from '@/features/items/TasksPage';
import { LessonPage } from '@/features/lessons/LessonPage';
import { ReviewPage } from '@/features/cards/ReviewPage';
import { SubjectPage } from '@/features/subjects/SubjectPage';
import { SubjectsPage } from '@/features/subjects/SubjectsPage';
import { Layout } from './Layout';

function Private() {
  const { session } = useAuth();
  if (!session) return <Navigate to="/entrar" replace />;
  return <Layout />;
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <Routes>
          <Route path="/entrar" element={<LoginPage />} />
          <Route element={<Private />}>
            <Route index element={<HomePage />} />
            <Route path="tareas" element={<TasksPage />} />
            <Route path="tareas/:id" element={<ItemPage />} />
            <Route path="materias" element={<SubjectsPage />} />
            <Route path="materias/:id" element={<SubjectPage />} />
            <Route path="lecciones/:id" element={<LessonPage />} />
            <Route path="repaso" element={<ReviewPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
