import { CLIENT_API_ROOT } from 'config/env';

const DEFAULT_API_ROOT = "";
const DEFAULT_AVATAR_URL = "/images/default_avatar.svg";

export const getApiRoot = () => CLIENT_API_ROOT || DEFAULT_API_ROOT;

export const isAbsoluteUrl = (url) => /^(?:https?:\/\/|data:|blob:)/i.test(url || "");

export const resolveMediaUrl = (url, baseUrl) => {
  if (!url) return "";
  if (url === "/avatars/default.png" || url.endsWith("/avatars/default.png")) {
    return DEFAULT_AVATAR_URL;
  }
  if (isAbsoluteUrl(url)) return url;
  const effectiveBaseUrl = baseUrl || getApiRoot();
  return `${effectiveBaseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
};
