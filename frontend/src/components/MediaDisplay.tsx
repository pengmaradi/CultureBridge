import { MdOutlineReportProblem } from 'react-icons/md';

interface MediaItem {
    id: number
    media_type: string
    image_url: string | null
    embed_url: string | null
    youtube_url: string | null
    caption: string
    author: string
    is_mine: boolean
}

interface Props {
    media: MediaItem[]
    canDelete?: boolean
    onDelete?: (id: number) => void
    onReport?: (id: number) => void
}

export default function MediaDisplay({ media, onDelete, onReport }: Props) {
  if (media.length === 0) return null;

  return (
    <div className="space-y-3 mt-3">
      {media.map(item => (
        <div key={item.id} className="flex flex-col rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700">
          {item.media_type === 'photo' && item.image_url && (
            <img
              src={item.image_url}
              alt={item.caption || 'task photo'}
              className="w-full object-cover max-h-80"
            />
          )}

          {item.media_type === 'youtube' && item.embed_url && (
            <div className="relative" style={{ paddingTop: '56.25%' }}>
              <iframe
                src={item.embed_url}
                title={item.caption || 'YouTube video'}
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          {(item.caption || item.is_mine) && (
            <div className="px-3 py-2 flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-400 mr-2">{item.author}</span>
                {item.caption && (
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {item.caption}
                  </span>
                )}
              </div>
              {item.is_mine && onDelete && (
                <button
                  onClick={() => onDelete(item.id)}
                  className="text-xs text-red-400 hover:text-red-600 transition-colors"
                >
                                    Delete
                </button>
              )}
            </div>
          )}

          {!item.is_mine && onReport && (
            <button
              onClick={() => onReport(item.id)}
              className="text-xs transition-colors my-3 ml-auto"
              title="Report"
            >
              <MdOutlineReportProblem color={'orange'} size={20}/>
            </button>
          )}
        </div>
      ))}
    </div>
  );
}