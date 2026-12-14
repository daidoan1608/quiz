import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { classifyApiError } from 'api/http/apiError';
import { subjectApi } from 'api/services/subjectApi';
import { useAuth } from 'context/auth/AuthProvider';
import { useFavorites } from 'context/favorites/FavoritesContext';
import { useLanguage } from 'context/language/LanguageProvider';
import { buildSubjectDetailLocation } from '../utils/subjectNavigation';
import {
  getCategoryName as resolveCategoryName,
  getSubjectProgress,
  getSubjectStatus,
} from '../utils/subjectPresentation';

const PAGE_SIZE = 6;

export const useSubjects = () => {
  const { favorites, toggleFavorite } = useFavorites();
  const { isLoggedIn } = useAuth();
  const { texts } = useLanguage();
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [subjectsData, categoriesData] = await Promise.all([
        subjectApi.getPublicSubjects(),
        subjectApi.getPublicCategories(),
      ]);

      setSubjects(subjectsData || []);
      setCategories(categoriesData ? categoriesData.flat() : []);
    } catch (err) {
      console.error('Lỗi khi tải danh sách môn học:', err);
      setSubjects([]);
      setCategories([]);
      setError(classifyApiError(err, 'Không thể tải danh sách môn học.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredSubjects = useMemo(() => {
    let result = subjects;

    if (selectedCategory) {
      result = result.filter(
        (subject) => subject.categoryId === selectedCategory
      );
    }

    if (searchQuery.trim()) {
      const keyword = searchQuery.trim().toLowerCase();
      result = result.filter((subject) =>
        String(subject.name || '')
          .toLowerCase()
          .includes(keyword)
      );
    }

    return result;
  }, [searchQuery, selectedCategory, subjects]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery]);

  const paginatedSubjects = filteredSubjects.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const clearFilters = () => {
    setSelectedCategory(null);
    setSearchQuery('');
    setIsMobileSidebarOpen(false);
  };

  const handleOpenSubject = (subject) => {
    navigate(buildSubjectDetailLocation(subject));
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getCategoryName = (category) =>
    resolveCategoryName({ category, texts });

  const getProgress = getSubjectProgress;
  const getStatus = (subject) => getSubjectStatus({ subject, texts });

  return {
    canToggleFavorite: isLoggedIn,
    categories,
    clearFilters,
    currentPage,
    error,
    favorites,
    filteredSubjects,
    getCategoryName,
    getProgress,
    getStatus,
    handleOpenSubject,
    handlePageChange,
    hasActiveFilters: Boolean(selectedCategory || searchQuery.trim()),
    isMobileSidebarOpen,
    loading,
    pageSize: PAGE_SIZE,
    paginatedSubjects,
    retry: fetchData,
    searchQuery,
    selectedCategory,
    setIsMobileSidebarOpen,
    setSearchQuery,
    setSelectedCategory,
    texts,
    toggleFavorite,
  };
};
