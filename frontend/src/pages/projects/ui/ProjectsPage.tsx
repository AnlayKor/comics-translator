import { Button, Text, TextInput, Title } from '@mantine/core';
import { IconPlus, IconSearch } from '@tabler/icons-react';
import { useData } from '@/features/data';
import { ProjectCard } from '@/entities/project';

export function ProjectsPage() {
  const { projects, user, addProject, deleteProject } = useData();
  const isEditor = user?.role === 'editor';

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <Text className="eyebrow">Кабинет переводчика</Text>
          <Title order={1}>Произведения</Title>
          <Text c="dimmed" mt={6}>
            {isEditor
              ? 'Управляйте произведениями и переходите к главам.'
              : 'Выберите произведение, чтобы перейти к главам.'}
          </Text>
        </div>

        {isEditor ? (
          <Button leftSection={<IconPlus size={16} stroke={2} />} onClick={addProject}>
            Добавить произведение
          </Button>
        ) : null}
      </header>

      <div className="toolbar">
        <TextInput
          className="toolbar__search"
          placeholder="Поиск по названию"
          leftSection={<IconSearch size={16} stroke={1.8} />}
        />
      </div>

      {projects.length === 0 ? (
        <p className="empty-note">Пока нет произведений</p>
      ) : (
        <div className="project-grid">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isEditor={isEditor}
              onDelete={() => deleteProject(project.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
