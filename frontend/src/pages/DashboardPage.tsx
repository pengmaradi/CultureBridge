import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useTaskPolling } from '@/hooks/useTaskPolling';
import NewTaskBanner from '@/components/NewTaskBanner';
import { useTranslation } from 'react-i18next';

const LEVEL_COLORS = [
  '', 'bg-blue-100 text-blue-700', 'bg-teal-100 text-teal-700',
  'bg-amber-100 text-amber-700', 'bg-orange-100 text-orange-700',
  'bg-purple-100 text-purple-700',
];

export default function DashboardPage() {
  const username = useAuthStore(s => s.username);
  const { tasks, newTask, loading, dismissNewTask } = useTaskPolling(30000);
  const { t } = useTranslation();

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-gray-400">
            Loading...
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">

      {/* New task notification */}
      {newTask && (
        <NewTaskBanner task={newTask} onDismiss={dismissNewTask}/>
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {t('dashboard.greeting', { name: username })}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {t('dashboard.subtitle')}
        </p>
      </div>

      {tasks.length === 0 ? (
        <div
          className="text-center py-16 bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700">
          <div className="text-5xl md:text-8xl lg:text-9xl mb-3">⏳</div>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {t('dashboard.noTasks')}
          </p>
          <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">
            {t('dashboard.aiPreparing')}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map(task => (
            <div
              key={task.task_id}
              className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-sm transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${LEVEL_COLORS[task.level]}`}>
                    {t('task.level', { n:  task.level })}
                  </span>
                  <span className="text-xs text-gray-400 capitalize">
                    {task.task_type}
                  </span>
                </div>
                <span className="text-xs text-gray-400">
                  {t('task.with', { name:  task.partner })}
                </span>
              </div>

              <h2 className="font-medium text-gray-900 dark:text-white mb-1">
                {task.title}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                {task.description}
              </p>

              {!task.has_feedback && (
                <div className="flex gap-2">
                  <Link
                    to={`/tasks/${task.task_id}`}
                    className="flex-1 text-center text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg py-2 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                  >
                    {t('dashboard.viewTask')}
                  </Link>
                  <Link
                    to={`/tasks/${task.task_id}/feedback`}
                    className="flex-1 text-center text-sm bg-blue-600 text-white rounded-lg py-2 hover:bg-blue-700 transition-colors"
                  >
                    {t('dashboard.feedback')}
                  </Link>
                </div>
              )}


            </div>
          ))}
        </div>
      )}

      {/* Auto-refresh indicator */}
      <p className="text-center text-xs text-gray-300 dark:text-gray-600 mt-6">
        {t('dashboard.autoRefresh')}
      </p>
    </div>
  );
}
