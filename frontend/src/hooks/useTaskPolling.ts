import { useEffect, useRef, useState, useCallback } from 'react';
import { getMyTasks } from '@/api/tasks';
import { type Task } from '@/utils/types';
import i18n from '@/i18n';

export function useTaskPolling(intervalMs = 30000) {

  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const prevTaskIds = useRef<Set<number>>(new Set());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [currentLang, setCurrentLang] = useState(i18n.language?.slice(0, 2) || 'en');

  useEffect(() => {
    const handleLangChange = (lang: string) => {
      setCurrentLang(lang.slice(0, 2));
    };
    i18n.on('languageChanged', handleLangChange);
    return () => i18n.off('languageChanged', handleLangChange);
  }, []);

  const fetchTasks = useCallback(async () => {
    try {
      const res = await getMyTasks();
      const data: Task[] = res.data;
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
  }, [currentLang]);

  useEffect(() => {
    fetchTasks();
    intervalRef.current = setInterval(fetchTasks, intervalMs);
    const interval = setInterval(fetchTasks, intervalMs);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      clearInterval(interval);
    };
  }, [fetchTasks, intervalMs]);

  const dismissNewTask = () => setNewTask(null);

  return { tasks, newTask, loading, dismissNewTask, refetch: fetchTasks };
}
