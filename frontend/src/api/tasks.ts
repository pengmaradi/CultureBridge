import client from './client';

export const getMyTasks = () => client.get('/tasks/');

export const submitFeedback = (taskId: number, data: {
  mood: number
  next_type: string
  comment?: string
}) => client.post(`/feedback/${taskId}/submit/`, data);

export const getFeedbackStatus = (taskId: number) => client.get(`/feedback/${taskId}/status/`);