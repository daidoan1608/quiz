import { authAxios, publicAxios } from "../axiosConfig";
import { getResponseData, normalizeList } from './apiResponse';

const PUBLIC_CACHE_TTL_MS = 60_000;
const publicCache = new Map();
const publicInFlight = new Map();

const fetchWithCache = (key, fetcher) => {
  const cached = publicCache.get(key);
  if (cached && Date.now() - cached.timestamp < PUBLIC_CACHE_TTL_MS) {
    return Promise.resolve(cached.data);
  }

  const pending = publicInFlight.get(key);
  if (pending) {
    return pending;
  }

  const request = fetcher()
    .then((data) => {
      publicCache.set(key, { data, timestamp: Date.now() });
      return data;
    })
    .finally(() => {
      publicInFlight.delete(key);
    });

  publicInFlight.set(key, request);
  return request;
};

export const subjectApi = {
  getPublicSubjects() {
    return fetchWithCache('public:subjects', () =>
      publicAxios
        .get("/public/subjects")
        .then((response) => normalizeList(getResponseData(response, [])))
    );
  },

  getRandomPublicSubjects(limit = 4) {
    return fetchWithCache(`public:subjects:random:${limit}`, () =>
      publicAxios
        .get("/public/subjects/random", { params: { limit } })
        .then((response) => normalizeList(getResponseData(response, [])))
    );
  },

  getPublicCategories() {
    return fetchWithCache('public:categories', () =>
      publicAxios
        .get("/public/categories")
        .then((response) => normalizeList(getResponseData(response, [])))
    );
  },

  getPublicSubject(subjectId) {
    return publicAxios.get(`public/subjects/${subjectId}`).then((response) => getResponseData(response, null));
  },

  getInProgressAttempts(userId) {
    if (!userId) return Promise.resolve([]);
    return authAxios
      .get(`users/${userId}/exam-attempts/in-progress`)
      .then((response) => normalizeList(getResponseData(response, [])));
  },
};
