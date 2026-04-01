import { Link } from 'react-router-dom';

interface Props {
  task: {
    task_id:   number
    partner:   string
    title:     string
    task_type: string
    level:     number
  }
  onDismiss: () => void
}

export default function NewTaskBanner({ task, onDismiss }: Props) {
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4">
      <div className="bg-blue-600 text-white rounded-2xl shadow-lg p-4 flex items-start gap-3">
        <div className="text-xl flex-shrink-0">🎉</div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">New task with {task.partner}!</p>
          <p className="text-xs text-blue-200 mt-0.5 truncate">{task.title}</p>
          <div className="flex gap-2 mt-2">
            <Link
              to={`/tasks/${task.task_id}`}
              onClick={onDismiss}
              className="text-xs bg-white text-blue-600 px-3 py-1 rounded-lg font-medium hover:bg-blue-50 transition-colors"
            >
              View task
            </Link>
            <button
              onClick={onDismiss}
              className="text-xs text-blue-200 hover:text-white transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
        <button
          onClick={onDismiss}
          className="text-blue-200 hover:text-white text-lg leading-none flex-shrink-0"
        >
          ×
        </button>
      </div>
    </div>
  );
}