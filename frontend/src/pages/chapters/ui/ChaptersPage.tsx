import { Link, useParams } from 'react-router-dom';
import { Badge, Button, Text, Title } from '@mantine/core';
import {
  IconArrowLeft,
  IconBook2,
  IconFlag,
  IconPencil,
  IconPhoto,
  IconPlus,
} from '@tabler/icons-react';
import { useData } from '@/app/providers/DataProvider';
import { ChapterRow } from '@/entities/chapter';
import { PROJECT_STATUS_META } from '@/entities/project';
import { ROUTES } from '@/shared/config';

export function ChaptersPage() {
  const { projectId } = useParams();
  const { getProject, user } = useData();
  const project = getProject(projectId);
  const isEditor = user?.role === 'editor';

  if (!project) {
    return (
      <div className="page">
        <div className="empty-state">
          <IconBook2 size={30} stroke={1.5} />
          <Title order={3}>Произведение не найдено</Title>
          <Text c="dimmed">Возможно, ссылка устарела.</Text>
          <Link to={ROUTES.projects} className="empty-state__link">
            К произведениям
          </Link>
        </div>
      </div>
    );
  }

  const status = PROJECT_STATUS_META[project.status];

  return (
    <div className="page">
      <Link to={ROUTES.projects} className="breadcrumb">
        <IconArrowLeft size={14} stroke={2} />
        Все произведения
      </Link>

      <section className="project-hero">
        <div className="project-hero__cover">
          <div className="image-placeholder">
            Изображение не добавлено
          </div>
          {isEditor ? (
            <button
              type="button"
              className="project-hero__cover-edit"
            >
              <IconPhoto size={16} stroke={1.8} />
            </button>
          ) : null}
        </div>

        <div className="project-hero__body">
          <div className="project-hero__top">
            <div>
              <Text className="eyebrow">Произведение</Text>
              <Title order={1}>{project.title}</Title>
            </div>
            <Badge color={status.color} variant="light" size="lg">
              {status.label}
            </Badge>
          </div>

          <Text c="dimmed" className="project-hero__description">
            {project.description}
          </Text>

          {isEditor ? (
            <div className="project-hero__actions">
              <Button
                variant="light"
                leftSection={<IconPencil size={16} stroke={1.8} />}
              >
                Редактировать описание
              </Button>
              <Button
                variant="light"
                color="accentBlue"
                leftSection={<IconFlag size={16} stroke={1.8} />}
              >
                Изменить статус
              </Button>
              <Button leftSection={<IconPlus size={16} stroke={2} />}>
                Добавить главу
              </Button>
            </div>
          ) : null}
        </div>
      </section>

      <div className="section-head">
        <Title order={3}>Главы</Title>
        <Text size="sm" c="dimmed">
          {project.chapters.length} глав
        </Text>
      </div>

      <ul className="chapter-list">
        {project.chapters.map((chapter) => (
          <ChapterRow
            key={chapter.id}
            projectId={project.id}
            chapter={chapter}
            canDelete={isEditor}
          />
        ))}
      </ul>
    </div>
  );
}
