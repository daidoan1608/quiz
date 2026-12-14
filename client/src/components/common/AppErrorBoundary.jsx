import React from 'react';

const isChunkLoadError = (error) => {
  const message = String(error?.message || '');
  return (
    error?.name === 'ChunkLoadError' ||
    /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk/i.test(
      message
    )
  );
};

export class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Unhandled UI error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.assign('/');
  };

  render() {
    const { error } = this.state;

    if (!error) {
      return this.props.children;
    }

    const chunkFailed = isChunkLoadError(error);

    return (
      <div className="aura-page flex items-center justify-center px-4 py-12">
        <section
          className="aura-surface-panel w-full max-w-lg p-8 text-center"
          role="alert"
        >
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
            <span className="material-symbols-outlined text-3xl">
              {chunkFailed ? 'wifi_off' : 'bug_report'}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
            {chunkFailed
              ? 'Không thể tải tài nguyên trang'
              : 'Đã xảy ra sự cố hiển thị'}
          </h1>

          <p className="mt-2 text-sm sm:text-base leading-relaxed text-gray-600 dark:text-gray-300">
            {chunkFailed
              ? 'Kết nối mạng bị gián đoạn hoặc ứng dụng vừa được cập nhật phiên bản mới. Vui lòng tải lại trang.'
              : 'Một lỗi ngoài dự kiến vừa xảy ra. Bạn có thể tải lại trang hoặc quay về trang chủ.'}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="aura-button aura-button-primary px-5 text-sm"
            >
              <span className="material-symbols-outlined text-lg">refresh</span>
              <span>Tải lại trang</span>
            </button>
            <button
              type="button"
              onClick={this.handleGoHome}
              className="aura-button aura-button-subtle px-5 text-sm"
            >
              <span className="material-symbols-outlined text-lg">home</span>
              <span>Về trang chủ</span>
            </button>
          </div>
        </section>
      </div>
    );
  }
}
