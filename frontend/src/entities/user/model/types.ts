export type UserRole = "translator" | "editor";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  team: string;
}

export const ROLE_LABEL: Record<UserRole, string> = {
  translator: "Переводчик",
  editor: "Редактор",
};

export const CABINET_TITLE: Record<UserRole, string> = {
  translator: "Кабинет переводчика",
  editor: "Кабинет редактора",
};
