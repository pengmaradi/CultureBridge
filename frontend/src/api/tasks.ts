import client from './client';

export interface Task {
    task_id: number
    pair_id: number
    partner: string
    title: string
    description: string
    task_type: string
    level: number
    has_feedback: boolean
}

export const getMyTasks = () => client.get<Task[]>('/tasks/');

export const submitFeedback = (taskId: number, data: {
  mood: number
  next_type: string
  comment?: string
}) => client.post(`/feedback/${taskId}/submit/`, data);

export const getFeedbackStatus = (taskId: number) => client.get(`/feedback/${taskId}/status/`);
