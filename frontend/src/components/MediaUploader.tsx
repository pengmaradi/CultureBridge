import { useState, useRef } from 'react';
import { uploadPhoto, uploadYoutube } from '@/api/community';
import { isApiError } from '@/utils/errors.ts';

interface Props {
  postId: number
  onUpload: () => void
}

export default function MediaUploader({ postId, onUpload }: Props) {
  const [tab, setTab] = useState<'photo' | 'youtube'>('photo');
  const [caption, setCaption] = useState('');
  const [ytUrl, setYtUrl] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB');
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError('');
  };

  const handleSubmit = async () => {
    setError('');
    setUploading(true);
    try {
      if (tab === 'photo') {
        if (!file) {
          setError('Please select an image');
          return;
        }
        await uploadPhoto(postId, file, caption);
      } else {
        if (!ytUrl) {
          setError('Please enter a YouTube URL');
          return;
        }
        await uploadYoutube(postId, ytUrl, caption);
      }
      setCaption('');
      setYtUrl('');
      setFile(null);
      setPreview(null);
      if (fileRef.current) fileRef.current.value = '';
      onUpload();
    } catch (err: unknown) {
      if (isApiError(err)) {
        setError(
          (err.response.data?.error as string) ||
          (err.response.data?.detail as string) ||
          'Upload failed');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Upload failed');
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col border border-gray-200 dark:border-gray-700 rounded-xl p-4 mt-3">
      <p className="text-xs font-medium dark:text-gray-400 mb-3">
        Share a photo or video
      </p>

      {/* Tab */}
      <div className="flex gap-2 mb-3">
        {(['photo', 'youtube'] as const).map(t => (
          <button
            type="button"
            key={t}
            onClick={() => setTab(t)}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              tab === t
                ? 'bg-teal-600 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
            }`}
          >
            {t === 'photo' ? '📷 Photo' : '▶️ YouTube'}
          </button>
        ))}
      </div>

      {tab === 'photo' ? (
        <div>
          {preview ? (
            <div className="relative mb-3">
              <img
                src={preview}
                alt="preview"
                className="w-full h-40 object-cover rounded-lg"
              />
              <button
                onClick={() => {
                  setPreview(null);
                  setFile(null);
                }}
                className="absolute top-2 right-2 bg-black/50 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-black/70"
              >
                ×
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg h-24 flex items-center justify-center cursor-pointer hover:border-blue-400 transition-colors mb-3"
            >
              <p className="text-sm">Click to select image</p>
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFile}
            className="hidden"
          />
        </div>
      ) : (
        <input
          type="url"
          value={ytUrl}
          onChange={e => setYtUrl(e.target.value)}
          placeholder="https://youtube.com/watch?v=..."
          className="w-full border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-transparent text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
        />
      )}
      <input
        type="text"
        name="caption"
        value={caption}
        onChange={e => setCaption(e.target.value)}
        placeholder="Add a caption... (optional)"
        maxLength={200}
        className="w-full border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-transparent text-gray-900 dark:text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
      />

      {error && (
        <p className="text-xs text-red-500 mb-2">{error}</p>
      )}

      <button
        type="submit"
        onClick={handleSubmit}
        disabled={uploading}
        className="ml-auto text-white rounded-lg px-3 py-2 text-sm font-medium bg-teal-600 hover:bg-teal-700 disabled:opacity-50 transition-colors shadow-xl"
      >
        {uploading ? 'Uploading...' : 'Share'}
      </button>
    </div>
  );
}
