import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ActionIcon,
  Badge,
  Button,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import {
  IconArrowLeft,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconMinus,
  IconPhoto,
  IconPlus,
  IconSearch,
  IconSend,
  IconTrash,
  IconUpload,
} from '@tabler/icons-react';
import { useData } from '@/app/providers/DataProvider';
import {
  CHAPTER_STATUS_META,
  countTranslatedPages,
} from '@/entities/chapter';
import { TermList } from '@/entities/term';
import { BlockCard } from '@/entities/text-block';
import { ROUTES } from '@/shared/config';

export function WorkspacePage() {
  const { projectId, chapterId } = useParams();
  const {
    user,
    terms,
    getProject,
    setOriginal,
    setTranslation,
    setComment,
    addBlock,
    removeLastBlock,
    addPage,
    deletePage,
    updatePageImage,
    updateChapter,
    flushSaves,
  } = useData();
  const imageInput = useRef<HTMLInputElement>(null);

  const [pageIndex, setPageIndex] = useState(0);

  const project = getProject(projectId);
  const chapter = project?.chapters.find((item) => String(item.id) === chapterId);

  if (!project || !chapter) {
    return (
      <div className="page">
        <div className="empty-state">
          <IconPhoto size={30} stroke={1.5} />
          <Title order={3}>Глава не найдена</Title>
          <Text c="dimmed">Проверьте ссылку или вернитесь к произведениям.</Text>
          <Link to={ROUTES.projects} className="empty-state__link">
            К произведениям
          </Link>
        </div>
      </div>
    );
  }

  const safeIndex = Math.min(pageIndex, chapter.pages.length - 1);
  const page = chapter.pages[safeIndex];
  const isEditor = user?.role === 'editor';
  const status = CHAPTER_STATUS_META[chapter.status];

  const goToPage = (nextIndex: number) => setPageIndex(nextIndex);

  const handlePageImageChange = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updatePageImage(page.id, String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleTranslationChange = (blockId: string, value: string) => {
    setTranslation(project.id, chapter.id, page.id, blockId, value);
  };

  return (
    <div className="workspace">
      <div className="workspace__bar">
        <div className="workspace__bar-main">
          <Link to={ROUTES.chapters(project.id)} className="breadcrumb">
            <IconArrowLeft size={14} stroke={2} />
            К главам
          </Link>
          <div>
            <Text className="eyebrow">{project.title}</Text>
            <Title order={2}>
              Глава {chapter.number}. {chapter.title}
            </Title>
          </div>
        </div>

        <div className="workspace__bar-meta">
          <Badge color={status.color} variant="light">
            {status.label}
          </Badge>
          <Text size="sm" c="dimmed">
            {countTranslatedPages(chapter)} из {chapter.pages.length} страниц
            переведено
          </Text>
        </div>
      </div>

      <div className="workspace__grid">
        <aside className="workspace__left panel">
          <div className="panel__head">
            <Text className="panel-title">Страница</Text>
          </div>

          <div className="page-view">
            {page.image ? <img src={page.image} alt={`Страница ${page.number}`} /> : null}
          </div>

          <div className="page-view__nav">
            <ActionIcon
              variant="default"
              size="lg"
              disabled={safeIndex === 0}
              onClick={() => goToPage(safeIndex - 1)}
            >
              <IconChevronLeft size={18} stroke={2} />
            </ActionIcon>
            <Text className="page-view__label">
              Страница {page.number} из {chapter.pages.length}
            </Text>
            <ActionIcon
              variant="default"
              size="lg"
              disabled={safeIndex >= chapter.pages.length - 1}
              onClick={() => goToPage(safeIndex + 1)}
            >
              <IconChevronRight size={18} stroke={2} />
            </ActionIcon>
          </div>

          {isEditor ? (
            <div className="panel__tools">
              <Button
                variant="light"
                size="xs"
                leftSection={<IconPlus size={14} stroke={2} />}
                onClick={async () => {
                  const previousCount = chapter.pages.length;
                  await addPage(chapter.id);
                  setPageIndex(previousCount);
                }}
              >
                Добавить страницу
              </Button>
              <Button
                variant="light"
                color="accentPink"
                size="xs"
                leftSection={<IconTrash size={14} stroke={1.8} />}
                onClick={() => deletePage(chapter.id, page.id)}
              >
                Удалить страницу
              </Button>
              <Button
                variant="default"
                size="xs"
                leftSection={<IconUpload size={14} stroke={1.8} />}
                onClick={() => imageInput.current?.click()}
              >
                Загрузить изображение
              </Button>
              <input
                ref={imageInput}
                type="file"
                accept="image/*"
                hidden
                onChange={(event) => handlePageImageChange(event.target.files?.[0])}
              />
            </div>
          ) : null}
        </aside>

        <section className="workspace__center panel">
          <div className="panel__head">
            <Text className="panel-title">Блоки страницы</Text>
            <div className="panel__tools-row">
              <Button
                variant="light"
                color="accentPink"
                size="compact-sm"
                leftSection={<IconMinus size={14} stroke={2} />}
                disabled={page.blocks.length === 0}
                onClick={() => removeLastBlock(page.id)}
              >
                Удалить блок
              </Button>
              <Button
                size="compact-sm"
                leftSection={<IconPlus size={14} stroke={2} />}
                onClick={() => addBlock(page.id)}
              >
                Добавить блок
              </Button>
            </div>
          </div>

          <div className="blocks">
            {page.blocks.map((block, index) => (
              <BlockCard
                key={block.id}
                block={block}
                index={index}
                isEditor={isEditor}
                onOriginalChange={(value) =>
                  setOriginal(project.id, chapter.id, page.id, block.id, value)
                }
                onTranslationChange={(value) =>
                  handleTranslationChange(block.id, value)
                }
                onCommentChange={(value) =>
                  setComment(project.id, chapter.id, page.id, block.id, value)
                }
              />
            ))}
          </div>

          <div className="workspace__actions">
            <div className="workspace__action-group">
              <Button
                leftSection={<IconCheck size={16} stroke={2} />}
                onClick={flushSaves}
              >
                Сохранить перевод
              </Button>
              {!isEditor ? (
                <Button
                  variant="light"
                  color="accentBlue"
                  leftSection={<IconSend size={16} stroke={1.8} />}
                  onClick={() => updateChapter(chapter.id, 'review')}
                >
                  Отправить на проверку
                </Button>
              ) : null}
            </div>

            {isEditor ? (
              <Button
                color="accentGreen"
                leftSection={<IconCheck size={16} stroke={2} />}
                onClick={() => updateChapter(chapter.id, 'done')}
              >
                Принять главу
              </Button>
            ) : null}
          </div>
        </section>

        <aside className="workspace__right panel">
          <div className="panel__head">
            <Text className="panel-title">Словарь</Text>
          </div>

          <TextInput
            placeholder="Поиск по словарю"
            leftSection={<IconSearch size={16} stroke={1.8} />}
            size="sm"
          />

          <TermList terms={terms} />
        </aside>
      </div>
    </div>
  );
}
