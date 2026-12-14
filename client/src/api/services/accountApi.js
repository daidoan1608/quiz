import { authAxios } from "../axiosConfig";
import { getResponseData } from './apiResponse';

const OVERVIEW_CACHE_TTL_MS = 60_000;
const overviewCache = new Map();
const overviewInFlight = new Map();

const extractAvatarUrl = (response) => {
  const data = getResponseData(response, {});
  return response?.data?.avatarUrl || data?.avatarUrl || (typeof data === "string" ? data : "");
};

export const accountApi = {
  invalidateOverviewCache(userId) {
    if (userId) {
      overviewCache.delete(String(userId));
    } else {
      overviewCache.clear();
    }
  },

  async getOverview(userId, { forceRefresh = false } = {}) {
    const cacheKey = String(userId);
    const now = Date.now();

    if (!forceRefresh) {
      const cached = overviewCache.get(cacheKey);
      if (cached && now - cached.timestamp < OVERVIEW_CACHE_TTL_MS) {
        return cached.data;
      }

      const pending = overviewInFlight.get(cacheKey);
      if (pending) {
        return pending;
      }
    }

    const request = Promise.all([
      authAxios.get(`users/${userId}`),
      authAxios.get(`users/${userId}/user-exams`),
      authAxios.get(`users/${userId}/exam-attempts/in-progress`).catch(() => ({ data: { data: [] } })),
    ])
      .then(([userResponse, examsResponse, inProgressResponse]) => {
        const result = {
          user: getResponseData(userResponse, {}),
          exams: getResponseData(examsResponse, []),
          inProgressAttempts: getResponseData(inProgressResponse, []),
        };
        overviewCache.set(cacheKey, { data: result, timestamp: Date.now() });
        return result;
      })
      .finally(() => {
        overviewInFlight.delete(cacheKey);
      });

    overviewInFlight.set(cacheKey, request);
    return request;
  },

  updateProfile(userId, payload) {
    return authAxios.patch(`users/${userId}`, payload).then((response) => {
      accountApi.invalidateOverviewCache(userId);
      return getResponseData(response, payload);
    });
  },

  changePassword(userId, values) {
    return authAxios.patch(`users/${userId}/password`, values).then((response) => getResponseData(response, response?.data));
  },

  uploadAvatar(formData) {
    return authAxios
      .put("/users/me/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((response) => {
        accountApi.invalidateOverviewCache();
        return extractAvatarUrl(response);
      });
  },
};
