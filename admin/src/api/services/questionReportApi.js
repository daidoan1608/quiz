import { authAxios } from "../axiosConfig";

const unwrap = (response, fallback) => response?.data?.data ?? fallback;

export const questionReportApi = {
  getReports({ status, reason, keyword, page = 0, size = 20 } = {}) {
    return authAxios
      .get("/admin/question-reports", {
        params: {
          status: status || undefined,
          reason: reason || undefined,
          keyword: keyword?.trim() || undefined,
          page,
          size,
        },
      })
      .then((response) => unwrap(response, { content: [], totalElements: 0 }));
  },

  getSummary() {
    return authAxios
      .get("/admin/question-reports/summary")
      .then((response) => unwrap(response, { open: 0, resolved: 0, rejected: 0, total: 0 }));
  },

  updateStatus(id, { status, adminNote }) {
    return authAxios
      .patch(`/admin/question-reports/${id}/status`, {
        status,
        adminNote: adminNote?.trim() || null,
      })
      .then((response) => unwrap(response, null));
  },
};
