import { authAxios } from '../axiosConfig';
import { getResponseData } from './apiResponse';

export const questionReportApi = {
  createReport({ questionId, reason, description }) {
    return authAxios
      .post('question-reports', {
        questionId,
        reason,
        description: description?.trim() || null,
      })
      .then((response) => getResponseData(response, null));
  },
};
