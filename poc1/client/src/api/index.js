import axios from 'axios';

const api = axios.create({
  baseURL: '/api'
});

export const uploadAsset = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  
  return response.data;
};

export const processAsset = async (assetId, options) => {
  const response = await api.post(`/process/${assetId}`, options);
  return response.data;
};

export const getAssetStatus = async (assetId) => {
  const response = await api.get(`/process/${assetId}/status`);
  return response.data;
};

export const downloadAsset = async (assetId) => {
  const response = await api.get(`/export/${assetId}`, {
    responseType: 'blob'
  });
  return response.data;
};