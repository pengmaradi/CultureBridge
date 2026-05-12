
import { TiDelete } from 'react-icons/ti';
import type { ReplyToType } from '@/utils/types';


const ReplyItem = ({ replyTo, setReplyTo }: {
  replyTo: ReplyToType;
  setReplyTo: (replyTo: ReplyToType) => void
}) => {
  return (
    <div className="flex items-center gap-2 mb-2 text-xs text-blue-600 dark:text-blue-400">
      <span>Replying to {replyTo?.author}</span>
      <button
        onClick={() => setReplyTo(null)}
        className="text-gray-400 hover:text-gray-600"
      ><TiDelete size={20}/>
        <span className="sr-only">×</span>
      </button>
    </div>
  );
};

export default ReplyItem;
