const getServerMessage = (error) => {
  const responseData = error?.response?.data;
  if (typeof responseData?.detail === "string" && responseData.detail.trim()) {
    return responseData.detail;
  }
  if (typeof responseData?.message === "string" && responseData.message.trim()) {
    return responseData.message;
  }
  if (Array.isArray(responseData?.errors) && responseData.errors.length > 0) {
    return responseData.errors[0];
  }
  if (typeof responseData?.title === "string" && responseData.title.trim()) {
    return responseData.title;
  }
  if (typeof responseData === "string" && responseData.trim()) {
    return responseData;
  }
  return "";
};

export const getApiErrorMessage = (
  error,
  fallback = "Có lỗi xảy ra, vui lòng thử lại!"
) => {
  const status = error?.response?.status;
  const serverMessage = getServerMessage(error);

  if (!error?.response) {
    if (error?.code === "ECONNABORTED" || /timeout/i.test(error?.message || "")) {
      return "Máy chủ phản hồi quá lâu. Vui lòng thử lại sau giây lát!";
    }
    return "Không thể kết nối tới máy chủ. Vui lòng kiểm tra mạng và thử lại!";
  }
  if ([400, 409, 422].includes(status)) {
    return serverMessage || fallback;
  }
  if (status === 401) {
    return serverMessage || "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại!";
  }
  if (status === 403) {
    return serverMessage || "Bạn không có quyền thực hiện thao tác này!";
  }
  if (status === 404) {
    return serverMessage || "Không tìm thấy dữ liệu.";
  }
  if (status === 405) {
    return serverMessage || "Phương thức request không được hỗ trợ.";
  }
  if (status >= 500) {
    return "Hệ thống đang gặp sự cố, vui lòng thử lại sau!";
  }
  return serverMessage || fallback;
};

export const getApiErrorCode = (error) => error?.response?.data?.code || "";

/**
 * Classifies an API/network error into a structured UI descriptor so pages
 * can clearly distinguish network failures, 5xx, 404, 403, 401, and empty data.
 */
export const classifyApiError = (
  error,
  fallbackMessage = "Có lỗi xảy ra, vui lòng thử lại!"
) => {
  if (error && typeof error === "object" && error.kind && error.message) {
    return error;
  }

  const status = error?.response?.status ?? null;
  const serverMessage = getServerMessage(error);
  const isOffline =
    typeof navigator !== "undefined" && navigator.onLine === false;

  if (!error?.response) {
    if (error?.code === "ECONNABORTED" || /timeout/i.test(error?.message || "")) {
      return {
        kind: "timeout",
        status: null,
        icon: "schedule",
        title: "Kết nối quá thời gian chờ",
        message: "Máy chủ phản hồi quá lâu. Vui lòng thử lại sau giây lát.",
        canRetry: true,
      };
    }

    return {
      kind: "network",
      status: null,
      icon: "wifi_off",
      title: isOffline
        ? "Không có kết nối mạng"
        : "Không thể kết nối tới máy chủ",
      message: isOffline
        ? "Thiết bị đang ngoại tuyến. Vui lòng kiểm tra mạng rồi thử lại."
        : "Không thể liên hệ máy chủ lúc này. Vui lòng kiểm tra kết nối hoặc thử lại sau ít phút.",
      canRetry: true,
    };
  }

  if (status === 401) {
    return {
      kind: "unauthorized",
      status,
      icon: "login",
      title: "Phiên đăng nhập đã hết hạn",
      message:
        serverMessage || "Vui lòng đăng nhập lại để tiếp tục truy cập nội dung này.",
      canRetry: false,
    };
  }

  if (status === 403) {
    return {
      kind: "forbidden",
      status,
      icon: "lock",
      title: "Không có quyền truy cập",
      message:
        serverMessage || "Tài khoản của bạn không có quyền xem nội dung này.",
      canRetry: false,
    };
  }

  if (status === 404) {
    return {
      kind: "not_found",
      status,
      icon: "search_off",
      title: "Không tìm thấy dữ liệu",
      message:
        serverMessage || "Nội dung bạn tìm không tồn tại hoặc đã bị xóa.",
      canRetry: false,
    };
  }

  if (status >= 500) {
    return {
      kind: "server",
      status,
      icon: "cloud_off",
      title: "Hệ thống đang tạm thời gián đoạn",
      message:
        "Máy chủ gặp sự cố khi xử lý yêu cầu (mã lỗi " +
        status +
        "). Vui lòng thử lại sau.",
      canRetry: true,
    };
  }

  return {
    kind: "unknown",
    status,
    icon: "error",
    title: "Không thể tải dữ liệu",
    message: serverMessage || fallbackMessage,
    canRetry: true,
  };
};
