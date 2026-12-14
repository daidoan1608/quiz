import React from "react";
import { Button, Result } from "antd";

const isChunkLoadError = (error) => {
  const message = String(error?.message || "");
  return (
    error?.name === "ChunkLoadError" ||
    /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk/i.test(
      message
    )
  );
};

export class AdminErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Unhandled Admin UI error:", error, errorInfo);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const chunkFailed = isChunkLoadError(error);

    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          background: "var(--admin-bg)",
        }}
      >
        <Result
          status={chunkFailed ? "warning" : "500"}
          title={
            chunkFailed
              ? "Không thể tải tài nguyên trang"
              : "Đã xảy ra sự cố hiển thị"
          }
          subTitle={
            chunkFailed
              ? "Kết nối mạng bị gián đoạn hoặc hệ thống vừa được cập nhật. Vui lòng tải lại trang."
              : "Một lỗi ngoài dự kiến vừa xảy ra. Vui lòng tải lại trang hoặc quay về trang tổng quan."
          }
          extra={[
            <Button
              key="reload"
              type="primary"
              onClick={() => window.location.reload()}
            >
              Tải lại trang
            </Button>,
            <Button key="home" onClick={() => window.location.assign("/")}>
              Về trang chủ
            </Button>,
          ]}
        />
      </div>
    );
  }
}
