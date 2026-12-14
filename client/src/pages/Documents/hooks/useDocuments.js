import { useCallback, useEffect, useMemo, useState } from 'react';
import { classifyApiError } from 'api/http/apiError';
import { documentApi } from 'api/services/documentApi';
import { formatFileSize } from '../utils/documentFormatters';

export const useDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDocuments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const items = await documentApi.getAll();
      setDocuments(Array.isArray(items) ? items : []);
    } catch (err) {
      setDocuments([]);
      setError(
        classifyApiError(
          err,
          'Không thể tải danh sách tài liệu. Vui lòng thử lại sau.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const stats = useMemo(() => {
    const totalSize = documents.reduce(
      (sum, item) => sum + (item.fileSize || 0),
      0
    );
    return { count: documents.length, totalSize: formatFileSize(totalSize) };
  }, [documents]);

  return {
    documents,
    error,
    loading,
    retry: fetchDocuments,
    stats,
  };
};
