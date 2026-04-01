import { useEffect, useRef, useState, useCallback } from 'react';
import { getMyTasks } from '@/api/tasks';

interface Task {
    task_id: number
    pair_id: number
    partner: string
    title: string
    description: string
    task_type: string
    level: number
    has_feedback: boolean
}

export function useTaskPolling(intervalMs = 30000) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const prevTaskIds = useRef<Set<number>>(new Set());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      const res = await getMyTasks();
      const data = res.data as Task[];
      setTasks(data);

      // 检测新任务
      if (prevTaskIds.current.size > 0) {
        const newOnes = data.filter(t => !prevTaskIds.current.has(t.task_id));
        if (newOnes.length > 0) {
          setNewTask(newOnes[0]);
        }
      }

      prevTaskIds.current = new Set(data.map(t => t.task_id));
    } catch (err) {
      console.error('Task polling error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
    intervalRef.current = setInterval(fetchTasks, intervalMs);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchTasks, intervalMs]);

  const dismissNewTask = () => setNewTask(null);

  return { tasks, newTask, loading, dismissNewTask, refetch: fetchTasks };
}