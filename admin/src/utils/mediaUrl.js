import { ADMIN_API_ROOT } from "../config/env";

export const getApiRoot = () => ADMIN_API_ROOT;

export const isAbsoluteUrl = (url) => /^(?:https?:\/\/|data:|blob:)/i.test(url || "");

export const resolveMediaUrl = (url, baseUrl) => {
  if (!url) return "";
  if (isAbsoluteUrl(url)) return url;
  const effectiveBaseUrl = baseUrl || getApiRoot();
  return `${effectiveBaseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
};
