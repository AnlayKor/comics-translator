import { Link, Navigate, createBrowserRouter } from 'react-router-dom';
import { Text, Title } from '@mantine/core';
import { IconRoute } from '@tabler/icons-react';
import { AppLayout } from '@/app/layouts/AppLayout';
import { AuthPage } from '@/pages/auth';
import { ChaptersPage } from '@/pages/chapters';
import { ProjectsPage } from '@/pages/projects';
import { RegisterPage } from '@/pages/register';
import { WorkspacePage } from '@/pages/workspace';
import { ROUTES, ROUTE_PATTERNS } from '@/shared/config';

function NotFoundPage() {
  return (
    <div className="app-main app-main--center">
      <div className="empty-state">
        <IconRoute size={30} stroke={1.5} />
        <Title order={3}>Страница не найдена</Title>
        <Text c="dimmed">Такого экрана в кабинете нет.</Text>
        <Link to={ROUTES.projects} className="empty-state__link">
          К произведениям
        </Link>
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to={ROUTES.projects} replace />,
  },
  {
    path: ROUTES.auth,
    element: <AuthPage />,
  },
  {
    path: ROUTES.register,
    element: <RegisterPage />,
  },
  {
    element: <AppLayout />,
    children: [
      { path: ROUTE_PATTERNS.projects, element: <ProjectsPage /> },
      { path: ROUTE_PATTERNS.chapters, element: <ChaptersPage /> },
      { path: ROUTE_PATTERNS.workspace, element: <WorkspacePage /> },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
