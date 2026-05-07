import client from './client';
import type { Task } from '@/utils/types';
import i18n from '@/i18n';

export const getMyTasks = () => {
  const lang = i18n.language?.slice(0, 2) || 'en';
  return client.get<Task[]>(`/tasks/?lang=${lang}`);
};

export const submitFeedback = (taskId: number, data: {
  mood: number
  next_type: string
  comment?: string
}) => client.post(`/feedback/${taskId}/submit/`, data);

export const getFeedbackStatus = (taskId: number) => client.get(`/feedback/${taskId}/status/`);
