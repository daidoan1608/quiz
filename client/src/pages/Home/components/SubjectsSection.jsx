import {
  PageEmptyState,
  PageErrorState,
  SectionLoadingState,
} from 'components/common/PageState';
import { SubjectSummaryCard } from 'components/common/SubjectSummaryCard';

export default function SubjectsSection({
  error = null,
  gridClassName = 'grid grid-cols-1 gap-6 sm:grid-cols-2',
  loading = false,
  onRetry,
  subjects,
  t,
  onSelectSubject,
}) {
  return (
    <section>
      <div className="flex items-center justify-between px-2 pb-5 pt-2">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
          {t('home.subjectsTitle')}
        </h2>
      </div>

      {loading ? (
        <div className="aura-surface-panel p-4">
          <SectionLoadingState label="Đang tải danh sách môn học..." />
        </div>
      ) : error ? (
        <PageErrorState error={error} onRetry={onRetry} />
      ) : subjects.length > 0 ? (
        <div className={gridClassName}>
          {subjects.map((subject, index) => (
            <SubjectCard
              key={subject.subjectId || subject.name || index}
              subject={subject}
              t={t}
              onClick={() => onSelectSubject(subject.subjectId)}
            />
          ))}
        </div>
      ) : (
        <PageEmptyState
          className="py-12"
          icon="menu_book"
          title={t('home.noSubjects')}
        />
      )}
    </section>
  );
}

function SubjectCard({ subject, t, onClick }) {
  return (
    <SubjectSummaryCard
      minHeightClassName="min-h-[180px]"
      onClick={onClick}
      subjectName={subject.name}
      subtitle={
        <span>
          {subject.totalChapters || 0} {t('subject.chapters', 'chương')} •{' '}
          {subject.totalQuestions || 0} {t('subject.questions', 'câu hỏi')} •{' '}
          {subject.totalExams || 0} {t('subject.examsCount', 'đề thi')}
        </span>
      }
    />
  );
}


