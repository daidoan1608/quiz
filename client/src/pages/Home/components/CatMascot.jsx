import React, { useCallback, useMemo, useState } from 'react';

const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Chào buổi sáng';
  if (hour >= 12 && hour < 18) return 'Chào buổi chiều';
  if (hour >= 18 && hour < 22) return 'Chào buổi tối';
  return 'Khuya rồi đấy';
};

const getShortName = (fullName = '') => {
  const trimmed = fullName.trim();
  if (!trimmed) return '';
  const parts = trimmed.split(/\s+/);
  return parts[parts.length - 1];
};

const buildContextualTips = ({
  attempts = [],
  fullName = '',
  isLoggedIn = false,
  learningStats,
  subjects = [],
}) => {
  const tips = [];
  const greeting = getTimeGreeting();
  const shortName = getShortName(fullName);
  const namePrefix = shortName ? `${greeting}, ${shortName}! ` : `${greeting}! `;
  const hour = new Date().getHours();

  const latestAttempt = attempts[0];
  if (isLoggedIn && latestAttempt) {
    const examTitle = latestAttempt.title || latestAttempt.examTitle || 'bài thi';
    tips.push({
      tag: 'Đang làm dở',
      text: `${namePrefix}Bạn còn "${examTitle}" đang làm dở kìa, vào hoàn thành nốt kẻo quên nhé.`,
      actionLabel: 'Tiếp tục ngay',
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
    tips.push({
      tag: 'Gợi ý ôn tập',
      text: `Môn ${weakSubject.subjectName} đang trung bình ${avg} điểm. Ôn nhanh 10 câu để kéo điểm lên nào!`,
      actionLabel: matchedSubject ? 'Ôn môn này' : 'Chọn môn học',
      actionType: matchedSubject ? 'selectSubject' : 'start',
      payload: matchedSubject?.subjectId,
    });
  }

  if (isLoggedIn && (learningStats?.streak || 0) >= 2) {
    tips.push({
      tag: `Chuỗi ${learningStats.streak} ngày`,
      text: `Giữ phong độ rất tốt! Bạn đã học liên tiếp ${learningStats.streak} ngày, làm thêm 1 bài ngắn để nối dài streak nhé.`,
      actionLabel: 'Luyện ngay',
      actionType: 'start',
    });
  }

  if (hour >= 23 || hour < 5) {
    tips.push({
      tag: 'Nhắc nhẹ',
      text: `${namePrefix}Ôn thêm vài câu nữa rồi nghỉ ngơi sớm để não kịp ghi nhớ kiến thức nhé.`,
    });
  }

  if (!isLoggedIn) {
    const featuredSubject = subjects[0];
    tips.push({
      tag: 'Bắt đầu nhanh',
      text: `${greeting}! Chọn một môn học để thi thử ngay, hoặc đăng nhập để mình theo dõi lộ trình ôn tập cho bạn.`,
      actionLabel: featuredSubject ? `Thử ${featuredSubject.name}` : 'Khám phá môn học',
      actionType: featuredSubject ? 'selectSubject' : 'start',
      payload: featuredSubject?.subjectId,
    });
  } else if ((learningStats?.totalAttempts || 0) === 0 && !latestAttempt) {
    const featuredSubject = subjects[0];
    tips.push({
      tag: 'Khởi động',
      text: `${namePrefix}Hôm nay mình khởi động bằng 10 câu trắc nghiệm làm nóng tinh thần nhé?`,
      actionLabel: featuredSubject ? `Học ${featuredSubject.name}` : 'Chọn môn học',
      actionType: featuredSubject ? 'selectSubject' : 'start',
      payload: featuredSubject?.subjectId,
    });
  }

  tips.push(
    {
      tag: 'Mẹo học',
      text: 'Gặp câu làm sai, bấm "Giải thích bằng AI" ngay để nắm từ khóa cốt lõi và tránh bẫy lần sau.',
    },
    {
      tag: 'Mẹo thi',
      text: 'Ôn theo từng chương nhỏ 10–15 câu mỗi ngày hiệu quả hơn học dồn trước ngày thi rất nhiều.',
    },
    {
      tag: 'Động viên',
      text: 'Đừng so sánh với người khác, chỉ cần hôm nay làm chắc hơn hôm qua một chút là đủ!',
    }
  );

  return tips;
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
  const tips = useMemo(
    () =>
      buildContextualTips({
        attempts,
        fullName,
        isLoggedIn,
        learningStats,
        subjects,
      }),
    [attempts, fullName, isLoggedIn, learningStats, subjects]
  );

  const [tipIndex, setTipIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const currentTip = tips[tipIndex % tips.length] || tips[0];

  const pokeCat = useCallback(() => {
    setIsAnimating(true);
    setTipIndex((prev) => (prev + 1) % tips.length);
    window.setTimeout(() => setIsAnimating(false), 260);
  }, [tips.length]);

  const handleActionClick = (event) => {
    event.stopPropagation();
    if (!currentTip?.actionType) return;
    if (currentTip.actionType === 'continueAttempt' && currentTip.payload) {
      onContinueAttempt?.(currentTip.payload);
    } else if (currentTip.actionType === 'selectSubject' && currentTip.payload) {
      onSelectSubject?.(currentTip.payload);
    } else {
      onStart?.();
    }
  };

  return (
    <div
      onClick={pokeCat}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pokeCat();
        }
      }}
      className="group relative flex w-full cursor-pointer flex-col gap-4 rounded-2xl border border-[var(--aura-border)]/80 bg-[var(--aura-canvas)] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 dark:bg-gray-800/70"
    >
      <div className="flex items-center gap-3.5">
        <div className={`relative shrink-0 ${isAnimating ? 'aura-tap-pop' : ''}`}>
          <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-orange-200 bg-orange-50 dark:border-orange-500/30 dark:bg-orange-100">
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
          <span className="absolute bottom-0 right-0 block h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 dark:border-gray-800" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">
              {t?.('home.hero.mascotName') || 'Mèo Trợ Lý'}
            </h3>
            <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
              {currentTip.tag}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            Nhấn để xem gợi ý khác ({(tipIndex % tips.length) + 1}/{tips.length})
          </p>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-200">
        “{currentTip.text}”
      </p>

      {currentTip.actionLabel && (
        <div className="flex items-center justify-between border-t border-[var(--aura-border)]/60 pt-3">
          <button
            type="button"
            onClick={handleActionClick}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <span>{currentTip.actionLabel}</span>
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
          <span className="text-[11px] text-gray-400 dark:text-gray-500">
            Gợi ý theo tiến độ
          </span>
        </div>
      )}
    </div>
  );
}
