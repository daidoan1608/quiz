import React from 'react';
import CatMascot from './CatMascot';

export default function HeroSection({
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
  return (
    <section className="rounded-3xl border border-[var(--aura-border)]/80 bg-[var(--aura-surface)] px-6 py-10 sm:px-10 sm:py-12 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_12px_28px_-12px_rgba(15,23,42,0.08)] dark:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.45)] flex flex-col lg:flex-row items-center gap-10">
      <div className="flex-1 flex flex-col gap-5 text-center lg:text-left">
        <span className="inline-flex items-center gap-2 mx-auto lg:mx-0 w-fit text-xs font-semibold uppercase tracking-wider text-primary">
          <span className="material-symbols-outlined text-base">school</span>
          {t('home.hero.badge')}
        </span>

        <h1 className="text-gray-900 dark:text-white text-3xl sm:text-5xl font-black leading-[1.15] tracking-[-0.02em]">
          {t('home.hero.title')}
        </h1>

        <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg max-w-xl leading-relaxed mx-auto lg:mx-0">
          {t('home.hero.slogan')}
        </p>

        <div className="flex flex-wrap gap-3 justify-center lg:justify-start pt-1">
          <button
            type="button"
            onClick={onStart}
            className="aura-button aura-button-primary px-6 py-3 text-sm font-semibold"
          >
            {t('home.hero.start')}
          </button>
        </div>
      </div>

      <div className="w-full lg:w-[24rem] shrink-0">
        <CatMascot
          attempts={attempts}
          fullName={fullName}
          isLoggedIn={isLoggedIn}
          learningStats={learningStats}
          onContinueAttempt={onContinueAttempt}
          onSelectSubject={onSelectSubject}
          onStart={onStart}
          subjects={subjects}
          t={t}
        />
      </div>
    </section>
  );
}
