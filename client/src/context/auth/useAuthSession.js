import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { appMessage } from 'utils/appMessage';
import { accountApi } from 'api/services/accountApi';
import { authApi } from 'api/services/authApi';
import { cacheUser, clearAuthStorage } from 'api/http/authStorage';
import { setStorageItem, storageKeys } from 'utils/storage';
import { AUTH_EMPTY_STATE, isClientUser, mapUserToAuthState } from './authState';
import {
  clearExplicitLogoutMark,
  createAuthStateFromUser,
  hydrateAuthSession,
  markExplicitLogout,
} from './authSession';

export const useAuthSession = () => {
  const [authState, setAuthState] = useState(AUTH_EMPTY_STATE);
  const [loading, setLoading] = useState(true);
  const logoutTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (logoutTimeoutRef.current) {
        window.clearTimeout(logoutTimeoutRef.current);
        logoutTimeoutRef.current = null;
      }
    };
  }, []);

  const clearSessionState = useCallback(() => {
    clearAuthStorage();
    accountApi.invalidateOverviewCache();
    setAuthState(AUTH_EMPTY_STATE);
  }, []);

  const applyUserSession = useCallback((userData) => {
    cacheUser(userData);
    setAuthState(mapUserToAuthState(userData));
  }, []);

  useEffect(() => {
    let mounted = true;

    const hydrateCurrentUserState = async () => {
      try {
        const currentUser = await hydrateAuthSession(authApi);
        if (mounted) {
          setAuthState(createAuthStateFromUser(currentUser));
        }
      } catch (error) {
        if (mounted) {
          clearSessionState();
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    hydrateCurrentUserState();

    return () => {
      mounted = false;
    };
  }, [clearSessionState]);

  const login = useCallback(
    (userId, fullNameValue, avatarUrlValue) => {
      if (logoutTimeoutRef.current) {
        window.clearTimeout(logoutTimeoutRef.current);
        logoutTimeoutRef.current = null;
      }
      clearExplicitLogoutMark();

      const userData =
        typeof userId === 'object'
          ? userId
          : { userId, fullName: fullNameValue, avatarUrl: avatarUrlValue };

      if (!isClientUser(userData)) {
        clearSessionState();
        appMessage.error(
          'Tài khoản quản trị không có quyền truy cập trang người dùng!'
        );
        return false;
      }

      applyUserSession(userData);
      appMessage.success('Đăng nhập thành công!');
      return true;
    },
    [applyUserSession, clearSessionState]
  );

  const updateAvatar = useCallback((newAvatarUrl) => {
    setStorageItem(storageKeys.avatarUrl, newAvatarUrl || '');
    setAuthState((prev) => ({
      ...prev,
      avatarUrl: newAvatarUrl || '',
    }));
  }, []);

  const updateFullName = useCallback((newFullName) => {
    if (!newFullName) return;
    setStorageItem(storageKeys.fullName, newFullName);
    setAuthState((prev) => ({
      ...prev,
      fullName: newFullName,
    }));
  }, []);

  const markHasPassword = useCallback(() => {
    setStorageItem(storageKeys.hasPassword, 'true');
    setAuthState((prev) => ({
      ...prev,
      hasPassword: true,
    }));
  }, []);

  const logout = useCallback(async () => {
    if (logoutTimeoutRef.current) {
      window.clearTimeout(logoutTimeoutRef.current);
      logoutTimeoutRef.current = null;
    }
    markExplicitLogout();
    try {
      await authApi.logout();
    } catch (error) {
      // Clear client state even if the server session is already expired.
    }

    clearSessionState();
    appMessage.success('Đăng xuất thành công!');
    logoutTimeoutRef.current = window.setTimeout(() => {
      clearExplicitLogoutMark();
      logoutTimeoutRef.current = null;
    }, 1500);
  }, [clearSessionState]);

  return useMemo(
    () => ({
      ...authState,
      loading,
      login,
      logout,
      markHasPassword,
      updateAvatar,
      updateFullName,
    }),
    [
      authState,
      loading,
      login,
      logout,
      markHasPassword,
      updateAvatar,
      updateFullName,
    ]
  );
};

