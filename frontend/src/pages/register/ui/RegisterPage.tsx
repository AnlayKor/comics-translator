import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Button,
  PasswordInput,
  SegmentedControl,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { IconArrowRight, IconLock, IconMail, IconUsers } from '@tabler/icons-react';
import { CABINET_TITLE, type UserRole } from '@/entities/user';
import { ROUTES } from '@/shared/config';
import { BrandTitle } from '@/shared/ui';

export function RegisterPage() {
  const [role, setRole] = useState<UserRole>('translator');
  const [teamName, setTeamName] = useState('');
  const [teamError, setTeamError] = useState<string | null>(null);

  const handleRoleChange = (value: string) => {
    setRole(value as UserRole);
    setTeamName('');
    setTeamError(null);
  };

  const handleRegister = () => {
    if (role === 'editor' && teamName.trim().length === 0) {
      setTeamError('Введите название команды');
    }
  };

  return (
    <div className="auth">
      <div className="auth__card">
        <BrandTitle text={CABINET_TITLE[role]} />

        <Title order={1} className="auth__title">
          Регистрация
        </Title>
        <Text c="dimmed" mt={8}>
          Выберите роль и заполните данные.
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

          {role === 'editor' ? (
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

          <TextInput label="Имя" placeholder="Как вас зовут" />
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
            onClick={handleRegister}
            rightSection={<IconArrowRight size={16} stroke={2} />}
          >
            Зарегистрироваться
          </Button>
        </div>

        <Text size="sm" c="dimmed" className="auth__footer">
          Уже есть аккаунт? <Link to={ROUTES.auth} className="auth__link">Войти</Link>
        </Text>
      </div>
    </div>
  );
}
