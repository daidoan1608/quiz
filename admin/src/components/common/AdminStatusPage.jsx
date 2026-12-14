import React from "react";
import { Button, Result } from "antd";
import { useLocation, useNavigate } from "react-router-dom";

export default function AdminStatusPage({
  fallbackPath = "/",
  status = "404",
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isForbidden = status === "403";

  return (
    <div style={{ padding: "48px 16px" }}>
      <Result
        status={isForbidden ? "403" : "404"}
        title={
          isForbidden
            ? "403 - Không có quyền truy cập"
            : "404 - Không tìm thấy trang"
        }
        subTitle={
          isForbidden
            ? "Tài khoản quản trị của bạn chưa được cấp quyền truy cập mục này."
            : `Đường dẫn "${pathname}" không tồn tại trong hệ thống quản trị.`
        }
        extra={
          <Button
            type="primary"
            onClick={() => navigate(fallbackPath || "/", { replace: true })}
          >
            Quay về trang chính
          </Button>
        }
      />
    </div>
  );
}
