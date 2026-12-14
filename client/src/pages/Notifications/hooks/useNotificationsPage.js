import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { examApi } from 'api/services/examApi';
import { getApiErrorMessage } from 'api/http/apiError';
import { useNotifications } from 'context/notifications/NotificationProvider';
import { appMessage } from 'utils/appMessage';

export const useNotificationsPage = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const { notifications, loading, error, fetchNotifications, markOneRead, markAllRead } =
    useNotifications();

  const handleNotificationClick = async (notif) => {
    if (!notif.isRead) {
      try {
        await markOneRead(notif.id);
      } catch (error) {
        console.error('Lỗi đánh dấu đã đọc:', error);
      }
    }

    if (notif.relatedType === 'EXAM' && notif.relatedId) {
      if (notif.subjectId) {
        navigate(`/subjects/${notif.subjectId}/exams/${notif.relatedId}`, {
          state: { examId: notif.relatedId, subjectId: notif.subjectId },
        });
        return;
      }

      try {
        const examResponse = await examApi.getPublicExam(notif.relatedId);
        const subjectId = examResponse?.data?.data?.subjectId;
        if (subjectId) {
          navigate(`/subjects/${subjectId}/exams/${notif.relatedId}`, {
            state: { examId: notif.relatedId, subjectId },
          });
        } else {
          navigate('/subjects');
        }
      } catch (error) {
        appMessage.error(
          getApiErrorMessage(error, 'Không thể mở đề thi từ thông báo này.')
        );
      }
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllRead();
    } catch (error) {
      console.error('Lỗi mark all read:', error);
    }
  };

  const filteredNotifications = notifications.filter((notif) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notif.isRead;
    if (filter === 'EXAM') return notif.relatedType === 'EXAM';
    if (filter === 'SYSTEM') return notif.relatedType === 'SYSTEM';
    if (filter === 'MSG')
      return ['PERSONAL_MSG', 'BATCH_MSG'].includes(notif.relatedType);
    return true;
  });

  return {
    error,
    filter,
    filteredNotifications,
    handleMarkAllAsRead,
    handleNotificationClick,
    loading,
    retry: fetchNotifications,
    setFilter,
  };
};
