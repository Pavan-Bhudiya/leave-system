'use client';

import axios from 'axios';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: BACKEND_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  return config;
});

export const login = async (email: string, password: string) => {
  await api.post('/auth/login', { email, password });
};

export const getMe = async () => {
  const res = await api.get('/auth/me');
  return res.data;
};

export const register = async (email: string, password: string, name: string) => {
  const res = await api.post('/auth/register', { email, password, name });
  return res.data;
};

export const createLeave = async (data: {
  startDate: string;
  endDate: string;
  reason: string;
  type?: string;
}) => {
  const res = await api.post('/leave', data);
  return res.data;
};

export const getMyLeaves = async () => {
  const res = await api.get('/leave/my');
  return res.data;
};

export const getPendingApprovals = async () => {
  const res = await api.get('/workflow/pending');
  return res.data;
};

export const approveLeave = async (instanceId: string) => {
  const res = await api.post('/workflow/approve', { instanceId });
  return res.data;
};

export const rejectLeave = async (instanceId: string, comment?: string) => {
  const res = await api.post('/workflow/reject', { instanceId, comment });
  return res.data;
};

export const getNotifications = async () => {
  const res = await api.get('/notifications');
  return res.data;
};

export const markNotificationRead = async (id: string) => {
  const res = await api.patch(`/notifications/${id}/read`);
  return res.data;
};

export const acceptInvite = async (token: string, password: string) => {
  const res = await api.post('/auth/accept-invite', { token, password });
  return res.data;
};

export const requestInviteRegen = async (email: string, message: string) => {
  const res = await api.post('/auth/request-invite-regen', { email, message });
  return res.data;
};

export const inviteUser = async (email: string, role: string) => {
  const res = await api.post('/auth/invite', { email, role });
  return res.data;
};

export const getAllInvites = async () => {
  const res = await api.get('/users/invites');
  return res.data;
};

export const requestEmailChange = async (email: string) => {
  const res = await api.patch('/users/me/email', { email });
  return res.data;
};

export const approveEmailChange = async (userId: string) => {
  const res = await api.patch(`/users/${userId}/approve-email`);
  return res.data;
};

export const getEmailChangeRequests = async () => {
  const res = await api.get('/users/email-change-requests');
  return res.data;
};

export const getAllLeaves = async () => {
  const res = await api.get('/leave/all');
  return res.data;
};

export const changePassword = async (currentPassword: string, newPassword: string) => {
  const res = await api.patch('/auth/me/password', { currentPassword, newPassword });
  return res.data;
};

export const logout = async () => {
  await api.post('/auth/logout');
  sessionStorage.removeItem('user');
};