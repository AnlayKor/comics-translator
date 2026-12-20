export type UserRole = 'translator' | 'editor';

export interface User {
  name: string;
  role: UserRole;
  team: string;
}

export const DEMO_USERS: Record<UserRole, User> = {
  translator: { name: 'Имя переводчика', role: 'translator', team: 'Моя команда' },
  editor: { name: 'Имя редактора', role: 'editor', team: 'Моя команда' },
};

export const ROLE_LABEL: Record<UserRole, string> = {
  translator: 'Переводчик',
  editor: 'Редактор',
};

export const CABINET_TITLE: Record<UserRole, string> = {
  translator: 'Кабинет переводчика',
  editor: 'Кабинет редактора',
};
