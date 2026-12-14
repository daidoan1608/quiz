import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  clearAuthStorage,
  publicAxios,
  setExplicitLogoutInProgress,
} from "../api/axiosConfig";
import PageLoading from "../components/common/PageLoading";
import {
  canGlobal as policyCanGlobal,
  canMenu as policyCanMenu,
  canOnSubject as policyCanOnSubject,
  canAnySubject as policyCanAnySubject,
  canAny as policyCanAny,
  getAllowedSubjectIds as policyGetAllowedSubjectIds,
  normalizeCapabilities,
} from "../utils/adminAccessPolicy";
import { getFirstAllowedAdminPath } from "../utils/adminNavigationPolicy";
import { appMessage } from "../utils/ui/messageService";

const AuthContext = createContext();

const cacheAdminUser = (userData) => {
  if (!userData) return;
  localStorage.setItem("userId", userData.userId || "");
  localStorage.setItem("role", userData.role || "");
  localStorage.setItem("username", userData.username || "");
  localStorage.setItem("fullName", userData.fullName || userData.username || "Admin");
  localStorage.setItem("avatarUrl", userData.avatarUrl || "");
};

const isAdminUser = (userData) => ["ADMIN", "MOD"].includes(userData?.role);

const hasCachedSession = () => Boolean(localStorage.getItem("userId"));

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [capabilities, setCapabilities] = useState(normalizeCapabilities());
  const [loading, setLoading] = useState(true);
  const logoutTimeoutRef = useRef(null);

  const applyCapabilities = useCallback((currentUser) => {
    const nextCapabilities = normalizeCapabilities(currentUser?.capabilities);
    setCapabilities(nextCapabilities);
    return nextCapabilities;
  }, []);

  useEffect(() => {
    return () => {
      if (logoutTimeoutRef.current) {
        window.clearTimeout(logoutTimeoutRef.current);
        logoutTimeoutRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const hydrateCurrentUser = async () => {
      try {
        let response;
        try {
          response = await publicAxios.get("/auth/me");
        } catch (error) {
          if (error?.response?.status !== 401 || !hasCachedSession()) {
            return;
          }
          await publicAxios.post("/auth/refresh");
          response = await publicAxios.get("/auth/me");
        }
        const currentUser = response?.data?.data;
        if (!mounted || !currentUser?.userId) return;
        const nextCapabilities = normalizeCapabilities(currentUser?.capabilities);
        const nextCanMenu = (menu) => policyCanMenu(currentUser, nextCapabilities, menu);
        const firstAllowedPath = getFirstAllowedAdminPath(currentUser, nextCanMenu);
        if (!isAdminUser(currentUser) || !firstAllowedPath) {
          await publicAxios.post("/auth/logout").catch(() => {});
          clearAuthStorage();
          if (!mounted) return;
          setIsLoggedIn(false);
          setUser(null);
          setCapabilities(normalizeCapabilities());
          return;
        }

        cacheAdminUser(currentUser);
        setCapabilities(nextCapabilities);
        setIsLoggedIn(true);
        setUser(currentUser);
      } catch (error) {
        clearAuthStorage();
        if (!mounted) return;
        setIsLoggedIn(false);
        setUser(null);
        setCapabilities(normalizeCapabilities());
      } finally {
        if (mounted) setLoading(false);
      }
    };

    hydrateCurrentUser();
    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback((userId, role, username, fullName) => {
    if (logoutTimeoutRef.current) {
      window.clearTimeout(logoutTimeoutRef.current);
      logoutTimeoutRef.current = null;
    }
    setExplicitLogoutInProgress(false);

    const userData =
      typeof userId === "object" ? userId : { userId, role, username, fullName };

    if (!isAdminUser(userData)) {
      publicAxios.post("/auth/logout").catch(() => {});
      clearAuthStorage();
      setIsLoggedIn(false);
      setUser(null);
      setCapabilities(normalizeCapabilities());
      appMessage.error("Tài khoản người dùng không có quyền truy cập trang quản trị!");
      return false;
    }

    const nextCapabilities = normalizeCapabilities(userData?.capabilities);
    const nextCanMenu = (menu) => policyCanMenu(userData, nextCapabilities, menu);
    const firstAllowedPath = getFirstAllowedAdminPath(userData, nextCanMenu);
    if (!firstAllowedPath) {
      publicAxios.post("/auth/logout").catch(() => {});
      clearAuthStorage();
      setIsLoggedIn(false);
      setUser(null);
      setCapabilities(normalizeCapabilities());
      appMessage.error("Tài khoản MOD chưa được gán quyền truy cập trang quản trị.");
      return false;
    }

    cacheAdminUser(userData);
    setIsLoggedIn(true);
    setUser(userData);
    setCapabilities(nextCapabilities);
    navigate(firstAllowedPath, { replace: true });
    return true;
  }, [navigate]);

  const logout = useCallback(async () => {
    if (logoutTimeoutRef.current) {
      window.clearTimeout(logoutTimeoutRef.current);
      logoutTimeoutRef.current = null;
    }
    setExplicitLogoutInProgress(true);
    try {
      await publicAxios.post("/auth/logout");
    } catch (error) {
      // Clear client state even if the server session is already expired.
    } finally {
      clearAuthStorage();
      setIsLoggedIn(false);
      setUser(null);
      setCapabilities(normalizeCapabilities());
      appMessage.success("Đăng xuất thành công!");
      navigate("/login", { replace: true });
      logoutTimeoutRef.current = window.setTimeout(() => {
        setExplicitLogoutInProgress(false);
        logoutTimeoutRef.current = null;
      }, 1000);
    }
  }, [navigate]);

  const clearSession = useCallback(() => {
    clearAuthStorage();
    setIsLoggedIn(false);
    setUser(null);
    setCapabilities(normalizeCapabilities());
  }, []);

  const canMenu = useCallback((menu) => {
    return policyCanMenu(user, capabilities, menu);
  }, [capabilities, user]);

  const canGlobal = useCallback((resource, action) => {
    return policyCanGlobal(user, capabilities, resource, action);
  }, [capabilities, user]);

  const canOnSubject = useCallback((subjectId, resource, action) => {
    return policyCanOnSubject(user, capabilities, subjectId, resource, action);
  }, [capabilities, user]);

  const canAnySubject = useCallback((resource, action) => {
    return policyCanAnySubject(user, capabilities, resource, action);
  }, [capabilities, user]);

  const canAny = useCallback((resource, action) => {
    return policyCanAny(user, capabilities, resource, action);
  }, [capabilities, user]);

  const getAllowedSubjectIds = useCallback((resource, action) => {
    return policyGetAllowedSubjectIds(user, capabilities, resource, action);
  }, [capabilities, user]);

  const contextValue = useMemo(
    () => ({
      isLoggedIn,
      login,
      logout,
      clearSession,
      user,
      isAdmin: isAdminUser(user),
      capabilities,
      canMenu,
      canGlobal,
      canOnSubject,
      canAnySubject,
      canAny,
      getAllowedSubjectIds,
    }),
    [
      isLoggedIn,
      login,
      logout,
      clearSession,
      user,
      capabilities,
      canMenu,
      canGlobal,
      canOnSubject,
      canAnySubject,
      canAny,
      getAllowedSubjectIds,
    ]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {loading ? <PageLoading /> : children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
