import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Button,
  PasswordInput,
  SegmentedControl,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { IconArrowRight, IconLock, IconMail, IconUsers } from '@tabler/icons-react';
import { useData } from '@/features/data';
import { CABINET_TITLE, type UserRole } from '@/entities/user';
import { ROUTES } from '@/shared/config';
import { BrandTitle } from '@/shared/ui';

export function AuthPage() {
  const [role, setRole] = useState<UserRole>('translator');
  const [teamName, setTeamName] = useState('');
  const [teamError, setTeamError] = useState<string | null>(null);
  const { login } = useData();
  const navigate = useNavigate();

  const handleRoleChange = (value: string) => {
    setRole(value as UserRole);
    setTeamName('');
    setTeamError(null);
  };

  const handleLogin = () => {
    if (role === 'translator' && teamName.trim().length === 0) {
      setTeamError('Введите название команды');
      return;
    }
    login(role);
    navigate(ROUTES.projects, { replace: true });
  };

  return (
    <div className="auth">
      <div className="auth__card">
        <BrandTitle text={CABINET_TITLE[role]} />

        <Title order={1} className="auth__title">
          Вход в кабинет
        </Title>
        <Text c="dimmed" mt={8}>
          Выберите роль и войдите в кабинет.
        </Text>

        <div className="auth__form">
          <div className="auth__field">
            <Text className="field-label">Роль</Text>
            <SegmentedControl
              fullWidth
              value={role}
              onChange={handleRoleChange}
              data={[
                { label: 'Переводчик', value: 'translator' },
                { label: 'Редактор', value: 'editor' },
              ]}
            />
          </div>

          {role === 'translator' ? (
            <TextInput
              label="Название команды"
              placeholder="Команда"
              leftSection={<IconUsers size={16} stroke={1.8} />}
              value={teamName}
              onChange={(event) => {
                setTeamName(event.currentTarget.value);
                setTeamError(null);
              }}
              error={teamError}
            />
          ) : null}

          <TextInput
            label="E-mail"
            placeholder="you@example.com"
            leftSection={<IconMail size={16} stroke={1.8} />}
          />
          <PasswordInput
            label="Пароль"
            placeholder="Ваш пароль"
            leftSection={<IconLock size={16} stroke={1.8} />}
          />

          <Button
            size="md"
            fullWidth
            onClick={handleLogin}
            rightSection={<IconArrowRight size={16} stroke={2} />}
          >
            Войти
          </Button>
        </div>

        <Text size="sm" c="dimmed" className="auth__footer">
          Нет аккаунта? <Link to={ROUTES.register} className="auth__link">Зарегистрироваться</Link>
        </Text>
      </div>
    </div>
  );
}
