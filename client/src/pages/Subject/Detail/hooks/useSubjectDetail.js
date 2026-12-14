import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { classifyApiError } from 'api/http/apiError';
import { subjectApi } from 'api/services/subjectApi';
import { useAuth } from 'context/auth/AuthProvider';
import { useFavorites } from 'context/favorites/FavoritesContext';
import { useLanguage } from 'context/language/LanguageProvider';
import { getCurrentUserId } from 'utils/storage';
import {
  buildChapterPracticeLocation,
  buildExamAttemptLocation,
  buildSubjectPracticeLocation,
  mapInProgressAttemptsByExamId,
} from 'pages/Subject/utils/subjectNavigation';
import {
  getEstimatedStudyHours,
  getSubjectProgress,
} from 'pages/Subject/utils/subjectPresentation';

const getChapterNumberValue = (chapter) => {
  const rawNumber = chapter?.chapterNumber ?? chapter?.ChapterNumber;
  const numericValue = Number(rawNumber);

  return Number.isFinite(numericValue)
    ? numericValue
    : Number.MAX_SAFE_INTEGER;
};

export const useSubjectDetail = () => {
  const [subjectData, setSubjectData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [inProgressExams, setInProgressExams] = useState(new Map());

  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const subjectId = location.state?.subjectId || params.subjectId;
  const { isLoggedIn } = useAuth();
  const { favorites, toggleFavorite } = useFavorites();
  const { texts } = useLanguage();
  const userId = getCurrentUserId();

  const fetchSubjectDetails = useCallback(async () => {
    if (!subjectId) {
      setError({
        kind: 'not_found',
        status: 404,
        icon: 'search_off',
        title: 'Không tìm thấy môn học',
        message: texts.subjectInfoNotFound || 'Không tìm thấy thông tin môn học.',
        canRetry: false,
      });
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const data = await subjectApi.getPublicSubject(subjectId);
      if (data) {
        setSubjectData(data);
      } else {
        setSubjectData(null);
        setError({
          kind: 'not_found',
          status: 404,
          icon: 'search_off',
          title: 'Không tìm thấy môn học',
          message:
            texts.subjectDataNotFound || 'Môn học không tồn tại hoặc đã bị gỡ bỏ.',
          canRetry: false,
        });
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu:', err);
      setSubjectData(null);
      setError(
        classifyApiError(
          err,
          texts.loadDataError ||
            'Có lỗi xảy ra khi tải dữ liệu môn học. Vui lòng thử lại sau.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    subjectId,
    texts.loadDataError,
    texts.subjectDataNotFound,
    texts.subjectInfoNotFound,
  ]);

  useEffect(() => {
    fetchSubjectDetails();
  }, [fetchSubjectDetails]);

  useEffect(() => {
    const fetchInProgressExams = async () => {
      if (!isLoggedIn || !userId) {
        setInProgressExams(new Map());
        return;
      }

      try {
        const attempts = await subjectApi.getInProgressAttempts(userId);
        setInProgressExams(mapInProgressAttemptsByExamId(attempts));
      } catch (err) {
        console.error('Lỗi tải đề đang làm dở:', err);
        setInProgressExams(new Map());
      }
    };

    fetchInProgressExams();
  }, [isLoggedIn, userId]);

  const chapters = useMemo(() => {
    const rawChapters = subjectData?.chapters || [];

    return [...rawChapters].sort((a, b) => {
      const firstNumber = getChapterNumberValue(a);
      const secondNumber = getChapterNumberValue(b);

      if (firstNumber !== secondNumber) {
        return firstNumber - secondNumber;
      }

      return Number(a?.chapterId || 0) - Number(b?.chapterId || 0);
    });
  }, [subjectData?.chapters]);

  const exams = subjectData?.exams || [];
  const estimatedHours = getEstimatedStudyHours(subjectData);
  const isFavorited = subjectData
    ? favorites.some((fav) => fav.subjectId === subjectData.subjectId)
    : false;
  const progress = useMemo(
    () => getSubjectProgress(subjectData),
    [subjectData]
  );

  const requireLogin = () => {
    if (isLoggedIn) return true;
    setShowLoginPrompt(true);
    return false;
  };

  const handleChapterClick = (chapter) => {
    if (!requireLogin()) return;
    navigate(buildChapterPracticeLocation({ chapter, subjectData, subjectId }));
  };

  const handleSmartPracticeClick = () => {
    if (!requireLogin()) return;
    navigate(buildSubjectPracticeLocation({ chapters, subjectData, subjectId }));
  };

  const handleExamClick = (exam) => {
    if (!requireLogin()) return;
    const inProgressAttempt = inProgressExams.get(Number(exam.examId));
    navigate(buildExamAttemptLocation({ exam, inProgressAttempt, subjectId }));
  };

  return {
    chapters,
    canToggleFavorite: isLoggedIn,
    closeLoginPrompt: () => setShowLoginPrompt(false),
    error,
    estimatedHours,
    exams,
    handleChapterClick,
    handleExamClick,
    handleSmartPracticeClick,
    inProgressExams,
    isFavorited,
    isLoading,
    navigate,
    progress,
    retry: fetchSubjectDetails,
    showLoginPrompt,
    subjectData,
    subjectId,
    texts,
    toggleFavorite,
  };
};
