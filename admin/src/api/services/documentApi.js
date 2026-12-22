import axios from 'axios';
import { authAxios } from '../axiosConfig';

const getResponseData = (response, fallback) =>
  response?.data?.data ?? response?.data ?? fallback;

export const documentApi = {
  getAll() {
    return authAxios
      .get('/admin/documents')
      .then((response) => getResponseData(response, []));
  },

  requestUploadSignature({ originalFilename, fileSize }) {
    return authAxios
      .post('/admin/documents/upload-signature', { originalFilename, fileSize })
      .then((response) => getResponseData(response, null));
  },

  async uploadDirectlyToCloudinary(file, signatureData) {
    const cloudFormData = new FormData();
    cloudFormData.append('file', file);
    cloudFormData.append('api_key', signatureData.apiKey);
    cloudFormData.append('timestamp', String(signatureData.timestamp));
    cloudFormData.append('signature', signatureData.signature);
    cloudFormData.append('folder', signatureData.folder);
    cloudFormData.append('public_id', signatureData.publicId);

    const response = await axios.post(signatureData.uploadUrl, cloudFormData, {
      timeout: 120000,
      withCredentials: false,
    });
    return response.data;
  },

  completeDirectUpload(payload) {
    return authAxios
      .post('/admin/documents/complete-upload', payload)
      .then((response) => getResponseData(response, null));
  },

  create(formData) {
    return authAxios
      .post('/admin/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
      })
      .then((response) => getResponseData(response, null));
  },

  update(id, payload) {
    const params = new URLSearchParams();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) params.append(key, value);
    });
    return authAxios
      .patch(`/admin/documents/${id}`, params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })
      .then((response) => getResponseData(response, null));
  },

  delete(id) {
    return authAxios.delete(`/admin/documents/${id}`);
  },
};
