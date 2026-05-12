import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getMyTasks } from '@/api/tasks';
import { useTranslation } from 'react-i18next';
import Loading from '@/components/Loading';
import i18n from '@/i18n';

interface Task {
  task_id: number;
  level: number;
  task_type: string;
  partner: string;
  title: string;
  description: string;
}

export default function TaskPage() {
  const [currentLang, setCurrentLang] = useState(i18n.language?.slice(0, 2) || 'en');
  const { taskId } = useParams();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();


  useEffect(() => {
    const handler = (lang: string) => setCurrentLang(lang.slice(0, 2));
    i18n.on('languageChanged', handler);
    return () => i18n.off('languageChanged', handler);
  }, []);

  useEffect(() => {
    getMyTasks()
      .then(res => {
        const found = res.data.find((t: { task_id: number }) => t.task_id === Number(taskId));
        setTask(found || null);
      })
      .finally(() => setLoading(false));
  }, [taskId, currentLang]);

  if (loading) return <Loading />;
  if (!task)   return <div className="text-gray-400 py-10 text-center">{t('task.notask')}</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link to="/" className="text-sm text-sky-600 hover:underline mb-6 block">
        ← Dashboard
      </Link>

      <div className="flex flex-col rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
            {t('task.level', { n:  task.level })}
          </span>
          <span className="text-xs text-gray-400 capitalize">{task.task_type}</span>
          <span className="text-xs text-gray-400">· {t('task.with', { name:  task.partner })}</span>
        </div>

        <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3">{task.title}</h1>
        <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">{task.description}</p>

        <Link
          to={`/tasks/${taskId}/feedback`}
          className="ml-auto text-center text-white rounded-xl p-3 text-sm font-medium bg-teal-600/80 hover:bg-teal-700/80 transition-colors"
        >
          {t('task.completed')}
        </Link>
      </div>
    </div>
  );
}
