import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PageContainer } from 'components/common/PageContainer';

export default function NotFound() {
  const { pathname } = useLocation();

  return (
    <PageContainer className="flex min-h-[65vh] items-center justify-center">
      <section className="aura-surface-panel w-full max-w-lg p-8 sm:p-10 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[var(--aura-primary-soft)] text-primary">
          <span className="material-symbols-outlined text-3xl">explore_off</span>
        </div>

        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-primary">
          Lỗi 404
        </p>

        <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
          Không tìm thấy trang
        </h1>

        <p className="mt-3 text-sm sm:text-base leading-relaxed text-gray-600 dark:text-gray-300">
          Đường dẫn{' '}
          <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-800 dark:bg-gray-700 dark:text-gray-200 break-all">
            {pathname}
          </code>{' '}
          không tồn tại hoặc đã được di chuyển.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="aura-button aura-button-primary px-5 text-sm !no-underline"
          >
            <span className="material-symbols-outlined text-lg">home</span>
            <span>Về trang chủ</span>
          </Link>
          <Link
            to="/subjects"
            className="aura-button aura-button-subtle px-5 text-sm !no-underline"
          >
            <span className="material-symbols-outlined text-lg">menu_book</span>
            <span>Xem danh sách môn học</span>
          </Link>
        </div>
      </section>
    </PageContainer>
  );
}
