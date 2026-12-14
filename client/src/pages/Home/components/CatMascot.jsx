import React, { useCallback, useMemo, useState } from 'react';

const getShortName = (fullName = '') => {
  const trimmed = fullName.trim();
  if (!trimmed) return '';
  const parts = trimmed.split(/\s+/);
  return parts[parts.length - 1];
};

const buildNaturalMessages = ({
  attempts = [],
  fullName = '',
  isLoggedIn = false,
  learningStats,
  subjects = [],
}) => {
  const messages = [];
  const name = getShortName(fullName);
  const callName = name ? `${name} ơi` : 'Bạn ơi';
  const hour = new Date().getHours();

  const latestAttempt = attempts[0];
  if (isLoggedIn && latestAttempt) {
    const examTitle = latestAttempt.title || latestAttempt.examTitle || 'bài thi';
    messages.push({
      text: `${callName}, bài "${examTitle}" vẫn đang chờ bạn làm nốt kìa. Quay lại hoàn thành luôn cho nóng nhé!`,
      actionLabel: 'Làm tiếp bài này',
      actionType: 'continueAttempt',
      payload: latestAttempt,
    });
  }

  const weakSubject = learningStats?.weakSubjects?.[0];
  if (isLoggedIn && weakSubject?.subjectName) {
    const avg = Math.round(weakSubject.averageScore || 0);
    const matchedSubject = subjects.find(
      (s) => s.name?.toLowerCase() === weakSubject.subjectName?.toLowerCase()
    );
    const subjectId = weakSubject.subjectId || matchedSubject?.subjectId;
    messages.push({
      text: `Mình thấy ${weakSubject.subjectName} đang khoảng ${avg} điểm. Làm nhanh 10 câu để gỡ lại điểm môn này không?`,
      actionLabel: `Ôn ${weakSubject.subjectName}`,
      actionType: subjectId ? 'selectSubject' : 'start',
      payload: subjectId,
    });
  }

  if (isLoggedIn && (learningStats?.streak || 0) >= 2) {
    messages.push({
      text: `Xịn quá ${name || 'bạn'} ơi, giữ được chuỗi ${learningStats.streak} ngày học liền rồi! Hôm nay làm thêm 1 bài ngắn cho khỏi đứt mạch nhé.`,
      actionLabel: 'Luyện nhanh 1 bài',
      actionType: 'start',
    });
  }

  if (hour >= 23 || hour < 5) {
    messages.push({
      text: `${callName}, khuya rồi đó. Ôn nốt vài câu rồi đi ngủ sớm, mai đầu óc tỉnh táo nhớ bài lâu hơn nhiều.`,
    });
  } else if (hour >= 5 && hour < 11) {
    messages.push({
      text: `Chào buổi sáng${name ? ` ${name}` : ''}! Làm nhẹ 10 câu khởi động đầu ngày cho tỉnh táo nào.`,
      actionLabel: !latestAttempt ? 'Bắt đầu ngay' : undefined,
      actionType: !latestAttempt ? 'start' : undefined,
    });
  }

  if (!isLoggedIn) {
    const featured = subjects[0];
    messages.push({
      text: featured
        ? `Chưa biết bắt đầu từ đâu à? Thử mở ${featured.name} làm vài câu khởi động xem sao!`
        : 'Chào bạn mới! Chọn một môn bên dưới để thử sức với bộ câu hỏi ôn thi VNUA nhé.',
      actionLabel: featured ? `Thử ${featured.name}` : 'Xem các môn học',
      actionType: featured ? 'selectSubject' : 'start',
      payload: featured?.subjectId,
    });
  } else if ((learningStats?.totalAttempts || 0) === 0 && !latestAttempt) {
    const featured = subjects[0];
    messages.push({
      text: `${callName}, hôm nay mình thử sức với ${featured ? featured.name : 'một môn bất kỳ'} trước nhé? Làm xong mình sẽ tổng hợp điểm yếu cho bạn.`,
      actionLabel: featured ? `Mở ${featured.name}` : 'Chọn môn học',
      actionType: featured ? 'selectSubject' : 'start',
      payload: featured?.subjectId,
    });
  }

  messages.push(
    {
      text: 'Gặp câu nào phân vân cứ bấm "Giải thích bằng AI", đọc đúng 3 ý là nhớ luôn từ khóa.',
    },
    {
      text: 'Học mỗi ngày 15 phút đều đặn đỡ áp lực hơn cày đêm sát ngày thi nhiều lắm đó.',
    },
    {
      text: 'Mỏi mắt thì đứng dậy uống ngụm nước rồi quay lại chiến tiếp nhé!',
    }
  );

  return messages;
};

export default function CatMascot({
  attempts = [],
  fullName = '',
  isLoggedIn = false,
  learningStats,
  onContinueAttempt,
  onSelectSubject,
  onStart,
  subjects = [],
  t,
}) {
  const messages = useMemo(
    () =>
      buildNaturalMessages({
        attempts,
        fullName,
        isLoggedIn,
        learningStats,
        subjects,
      }),
    [attempts, fullName, isLoggedIn, learningStats, subjects]
  );

  const [index, setIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const current = messages[index % messages.length] || messages[0];

  const nextMessage = useCallback(() => {
    setIsAnimating(true);
    setIndex((prev) => (prev + 1) % messages.length);
    window.setTimeout(() => setIsAnimating(false), 240);
  }, [messages.length]);

  const handleActionClick = (event) => {
    event.stopPropagation();
    if (!current?.actionType) return;
    if (current.actionType === 'continueAttempt' && current.payload) {
      onContinueAttempt?.(current.payload);
    } else if (current.actionType === 'selectSubject' && current.payload) {
      onSelectSubject?.(current.payload);
    } else {
      onStart?.();
    }
  };

  return (
    <div className="flex w-full items-start gap-3.5 rounded-2xl border border-[var(--aura-border)]/75 bg-[var(--aura-canvas)] p-4 sm:p-5 dark:bg-gray-800/60">
      <button
        type="button"
        onClick={nextMessage}
        title="Chọc mèo đổi câu"
        className={`relative shrink-0 rounded-full focus:outline-none ${
          isAnimating ? 'aura-tap-pop' : ''
        }`}
      >
        <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-orange-200/90 bg-orange-50 transition-transform duration-200 hover:scale-105 dark:border-orange-500/30 dark:bg-orange-100">
          <picture>
            <source srcSet="/images/cat_mascot.webp" type="image/webp" />
            <img
              src="/images/cat_mascot.gif"
              alt="Cat Mascot"
              width={52}
              height={52}
              className="h-12 w-12 object-cover mix-blend-multiply"
              decoding="async"
              loading="lazy"
            />
          </picture>
        </div>
        <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-gray-800" />
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-gray-900 dark:text-white">
            {t?.('home.hero.mascotName') || 'Mèo Trợ Lý'}
          </span>
          <button
            type="button"
            onClick={nextMessage}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-gray-400 transition-colors hover:bg-gray-200/60 hover:text-gray-700 dark:hover:bg-gray-700 dark:hover:text-gray-200"
            title="Xem lời nhắn khác"
          >
            <span className="material-symbols-outlined text-sm">refresh</span>
          </button>
        </div>

        <p className="mt-1.5 text-sm leading-relaxed text-gray-700 dark:text-gray-200">
          {current.text}
        </p>

        {current.actionLabel && (
          <button
            type="button"
            onClick={handleActionClick}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 dark:bg-primary/15 dark:text-blue-300 dark:hover:bg-primary/25"
          >
            <span>{current.actionLabel}</span>
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        )}
      </div>
    </div>
  );
}
