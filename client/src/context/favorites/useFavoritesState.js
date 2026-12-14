import { useCallback, useEffect, useMemo, useState } from 'react';
import { classifyApiError, getApiErrorMessage } from 'api/http/apiError';
import { appMessage } from 'utils/appMessage';
import { favoriteApi } from 'api/services/favoriteApi';
import { useAuth } from 'context/auth/AuthProvider';
import { getCurrentUserId } from 'utils/storage';

export const useFavoritesState = () => {
  const { isLoggedIn, user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const userId = user || getCurrentUserId();

  const loadFavorites = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const favoriteList = await favoriteApi.getByUser(userId);
      setFavorites(favoriteList || []);
    } catch (err) {
      setError(classifyApiError(err, 'Không thể tải danh sách yêu thích.'));
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (isLoggedIn && userId) {
      loadFavorites();
    } else {
      setFavorites([]);
    }
  }, [isLoggedIn, userId, loadFavorites]);

  const addFavorite = useCallback(
    async (subjectId, subjectName) => {
      if (!userId) {
        appMessage.error('Vui lòng đăng nhập để thêm môn yêu thích');
        return;
      }

      try {
        await favoriteApi.add({ userId, subjectId, subjectName });
        setFavorites((prev) => [...prev, { subjectId, subjectName }]);
        appMessage.success('Thêm môn yêu thích thành công');
      } catch (favoriteError) {
        appMessage.error(
          getApiErrorMessage(favoriteError, 'Thêm môn yêu thích thất bại')
        );
      }
    },
    [userId]
  );

  const removeFavorite = useCallback(
    async (subjectId, subjectName) => {
      if (!userId) {
        return;
      }

      try {
        await favoriteApi.remove({ userId, subjectId, subjectName });
        setFavorites((prev) =>
          prev.filter((favorite) => favorite.subjectId !== subjectId)
        );
        appMessage.success('Xóa môn yêu thích thành công');
      } catch (favoriteError) {
        appMessage.error(
          getApiErrorMessage(favoriteError, 'Xóa môn yêu thích thất bại')
        );
      }
    },
    [userId]
  );

  const toggleFavorite = useCallback(
    (subjectId, subjectName) => {
      const isFavorite = favorites.some(
        (favorite) => favorite.subjectId === subjectId
      );

      if (isFavorite) {
        removeFavorite(subjectId, subjectName);
      } else {
        addFavorite(subjectId, subjectName);
      }
    },
    [addFavorite, favorites, removeFavorite]
  );

  return useMemo(
    () => ({
      error,
      favorites,
      loading,
      reloadFavorites: loadFavorites,
      setFavorites,
      toggleFavorite,
    }),
    [error, favorites, loadFavorites, loading, toggleFavorite]
  );
};

