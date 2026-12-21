import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { ActionIcon, Text } from "@mantine/core";
import { IconLogout } from "@tabler/icons-react";
import { useData } from "@/features/data";
import { CABINET_TITLE, ROLE_LABEL } from "@/entities/user";
import { ROUTES } from "@/shared/config";
import { BrandTitle } from "@/shared/ui";

export function AppLayout() {
  const { loading, error, user, team, logout } = useData();
  const navigate = useNavigate();

  if (loading) {
    return <p className="app-status">Загрузка...</p>;
  }

  if (!user) {
    return <Navigate to={ROUTES.auth} replace />;
  }

  if (error) {
    return (
      <p className="app-status">
        Не удалось загрузить данные. Запустите бэкенд и обновите страницу.
      </p>
    );
  }

  const handleLogout = () => {
    logout();
    navigate(ROUTES.auth, { replace: true });
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__inner">
          <span className="brand">
            <BrandTitle text={CABINET_TITLE[user.role]} />
          </span>
          <div className="app-user">
            <span className="app-user__meta">
              <Text size="sm" fw={600}>
                {user.name}
              </Text>
              <Text size="xs" c="dimmed">
                {team ? `${ROLE_LABEL[user.role]} · ${team}` : ROLE_LABEL[user.role]}
              </Text>
            </span>

            <ActionIcon
              variant="subtle"
              color="accentPink"
              size="lg"
              onClick={handleLogout}
            >
              <IconLogout size={18} stroke={1.8} />
            </ActionIcon>
          </div>
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
