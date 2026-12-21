import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge, Button, Textarea, Text, Title } from '@mantine/core';
import {
  IconArrowLeft,
  IconBook2,
  IconFlag,
  IconPencil,
  IconPhoto,
  IconPlus,
} from '@tabler/icons-react';
import { useData } from '@/features/data';
import { ChapterRow } from '@/entities/chapter';
import { PROJECT_STATUS_META } from '@/entities/project';
import { ROUTES } from '@/shared/config';

export function ChaptersPage() {
  const { projectId } = useParams();
  const { user, getProject, deleteChapter, updateProject, addChapter } = useData();
  const [editingDescription, setEditingDescription] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState('');
  const coverInput = useRef<HTMLInputElement>(null);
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

  const handleCoverChange = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateProject(project.id, { cover: String(reader.result) });
    reader.readAsDataURL(file);
  };

  const saveDescription = () => {
    updateProject(project.id, { description: descriptionDraft });
    setEditingDescription(false);
  };

  return (
    <div className="page">
      <Link to={ROUTES.projects} className="breadcrumb">
        <IconArrowLeft size={14} stroke={2} />
        Все произведения
      </Link>

      <section className="project-hero">
        {project.cover || isEditor ? (
          <div className="project-hero__cover">
          {project.cover ? <img src={project.cover} alt="" /> : null}
          {isEditor ? (
            <>
              <button
                type="button"
                className="project-hero__cover-edit"
                onClick={() => coverInput.current?.click()}
              >
                <IconPhoto size={16} stroke={1.8} />
              </button>
              <input
                ref={coverInput}
                type="file"
                accept="image/*"
                hidden
                onChange={(event) => handleCoverChange(event.target.files?.[0])}
              />
            </>
          ) : null}
        </div>
      ) : null}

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

          {editingDescription ? (
            <Textarea
              value={descriptionDraft}
              onChange={(event) => setDescriptionDraft(event.currentTarget.value)}
              autosize
              minRows={2}
              maxRows={6}
              className="project-hero__description-editor"
            />
          ) : (
            <Text c="dimmed" className="project-hero__description">
              {project.description}
            </Text>
          )}

          {isEditor ? (
            <div className="project-hero__actions">
              {editingDescription ? (
                <Button onClick={saveDescription}>Сохранить описание</Button>
              ) : (
                <Button
                  variant="light"
                  leftSection={<IconPencil size={16} stroke={1.8} />}
                  onClick={() => {
                    setDescriptionDraft(project.description);
                    setEditingDescription(true);
                  }}
                >
                  Редактировать описание
                </Button>
              )}
              <Button
                variant="light"
                color="accentBlue"
                leftSection={<IconFlag size={16} stroke={1.8} />}
                onClick={() =>
                  updateProject(project.id, {
                    status: project.status === 'done' ? 'in-progress' : 'done',
                  })
                }
              >
                Изменить статус
              </Button>
              <Button leftSection={<IconPlus size={16} stroke={2} />} onClick={() => addChapter(project.id)}>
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

      {project.chapters.length === 0 ? (
        <p className="empty-note">В произведении пока нет глав</p>
      ) : (
        <ul className="chapter-list">
          {project.chapters.map((chapter) => (
            <ChapterRow
              key={chapter.id}
              projectId={project.id}
              chapter={chapter}
              canDelete={isEditor}
              onDelete={() => deleteChapter(project.id, chapter.id)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
