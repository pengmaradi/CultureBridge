import { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '@/api/auth';

const LANGUAGES: Record<string, string> = {
  de: 'Deutsch', fr: 'Français', it: 'Italiano',
  en: 'English', zh: '中文', es: 'Español',
  pt: 'Português', ar: 'العربية',
};

const LANGUAGE_OPTIONS = Object.entries(LANGUAGES);

const CANTON_OPTIONS = [
  'ZH','BE','LU','UR','SZ','OW','NW','GL','ZG',
  'FR','SO','BS','BL','SH','AR','AI','SG','GR',
  'AG','TG','TI','VD','VS','NE','GE','JU',
];

interface Profile {
  id: number
  username: string
  email: string
  native_language: string
  learning_language: string
  city: string
  canton: string
  interests: string
  skills: string
  needs: string
  bio: string
  is_active: boolean
  created_at: string
}

export default function ProfilePage() {
  const [profile, setProfile]   = useState<Profile | null>(null);
  const [editing, setEditing]   = useState(false);
  const [form,    setForm]      = useState<Partial<Profile>>({});
  const [loading, setLoading]   = useState(true);
  const [saving,  setSaving]    = useState(false);
  const [success, setSuccess]   = useState(false);
  const [error,   setError]     = useState('');

  useEffect(() => {
    getProfile()
      .then(res => {
        setProfile(res.data);
        setForm(res.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess(false);
    try {
      const res = await updateProfile({
        bio:               form.bio,
        city:              form.city,
        canton:            form.canton,
        interests:         form.interests,
        skills:            form.skills,
        needs:             form.needs,
        native_language:   form.native_language,
        learning_language: form.learning_language,
      });
      setProfile(res.data);
      setEditing(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20 ">
      Loading...
    </div>
  );

  if (!profile) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">

      {success && (
        <div className="bg-green-50 text-green-700 text-sm rounded-lg px-4 py-3 mb-4">
          Profile updated successfully!
        </div>
      )}
      {error && (
        <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
          {error}
        </div>
      )}

      {/* Header card */}
      <div className="bg-white/20 dark:bg-gray-800/80 rounded-2xl border border-gray-200/20 p-6 mb-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xl font-semibold mb-3">
              {profile.username[0].toUpperCase()}
            </div>
            <h1 className="text-xl font-semibold">{profile.username}</h1>
            <p className="text-sm ">{profile.email}</p>
            <p className="text-xs  mt-1">
              Member since {new Date(profile.created_at).toLocaleDateString('en-CH')}
            </p>
          </div>
          <button
            onClick={() => editing ? handleSave() : setEditing(true)}
            disabled={saving}
            className={`text-sm px-4 py-2 rounded-lg font-medium transition-colors text-sky-500 ${
              editing
                ? 'bg-blue-600'
                : 'bg-gray-200/70  hover:bg-gray-300/90'
            } disabled:opacity-50`}
          >
            {saving ? 'Saving...' : editing ? 'Save changes' : 'Edit profile'}
          </button>
        </div>
      </div>

      {/* Languages */}
      <div className="bg-white/20 dark:bg-gray-800/80 rounded-2xl border border-gray-200/20 p-6 mb-4">
        <h2 className="text-sm font-medium  uppercase tracking-wide mb-4">
          Languages
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs  mb-1">Native language</label>
            {editing ? (
              <select title="Select your native language"
                value={form.native_language}
                onChange={e => setForm(f => ({ ...f, native_language: e.target.value }))}
                className="w-full border border-gray-500 dark:border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {LANGUAGE_OPTIONS.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium ">
                  {LANGUAGES[profile.native_language] || profile.native_language}
                </span>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                  Native
                </span>
              </div>
            )}
          </div>
          <div>
            <label className="block text-xs  mb-1">Learning</label>
            {editing ? (
              <select title="Select your learning language"
                value={form.learning_language}
                onChange={e => setForm(f => ({ ...f, learning_language: e.target.value }))}
                className="w-full border border-gray-500 dark:border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {LANGUAGE_OPTIONS.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium ">
                  {LANGUAGES[profile.learning_language] || profile.learning_language}
                </span>
                <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full">
                  Learning <span className="text-gray-400">(optional)</span>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="bg-white/20 dark:bg-gray-800/80 rounded-2xl border border-gray-200/20 p-6 mb-4">
        <h2 className="text-sm font-medium  uppercase tracking-wide mb-4">
          Location
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs  mb-1">City</label>
            {editing ? (
              <input title="Enter your city"
                type="text"
                value={form.city}
                onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                className="w-full border border-gray-500 dark:border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-sm ">{profile.city || '—'}</p>
            )}
          </div>
          <div>
            <label className="block text-xs  mb-1">Canton</label>
            {editing ? (
              <select title="Select your canton"
                value={form.canton}
                onChange={e => setForm(f => ({ ...f, canton: e.target.value }))}
                className="w-full border border-gray-500 dark:border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">—</option>
                {CANTON_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            ) : (
              <p className="text-sm ">{profile.canton || '—'}</p>
            )}
          </div>
        </div>
      </div>

      {/* Interests */}
      <div className="bg-white/20 dark:bg-gray-800/80 rounded-2xl border border-gray-200/20 p-6 mb-4">
        <h2 className="text-sm font-medium  uppercase tracking-wide mb-4">
          Interests & Skills
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs  mb-1">Interests</label>
            {editing ? (
              <input
                type="text"
                value={form.interests}
                onChange={e => setForm(f => ({ ...f, interests: e.target.value }))}
                placeholder="hiking, cooking, music"
                className="w-full border border-gray-500 dark:border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <div className="flex flex-wrap gap-2">
                {profile.interests
                  ? profile.interests.split(',').map(i => (
                    <span key={i} className="text-xs bg-gray-400  px-3 py-1 rounded-xl">
                      {i.trim()}
                    </span>
                  ))
                  : <p className="text-sm ">—</p>
                }
              </div>
            )}
          </div>
          <div>
            <label className="block text-xs  mb-1">Skills I offer</label>
            {editing ? (
              <input title="Enter your skills"
                type="text"
                value={form.skills}
                onChange={e => setForm(f => ({ ...f, skills: e.target.value }))}
                className="w-full border border-gray-500 dark:border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-sm ">{profile.skills || '—'}</p>
            )}
          </div>
          <div>
            <label className="block text-xs  mb-1">What I want to learn</label>
            {editing ? (
              <input title="Enter what you want to learn"
                type="text"
                value={form.needs}
                onChange={e => setForm(f => ({ ...f, needs: e.target.value }))}
                className="w-full border border-gray-500 dark:border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-sm ">{profile.needs || '—'}</p>
            )}
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="bg-white/20 dark:bg-gray-800/80 rounded-2xl border border-gray-200/20 p-6">
        <h2 className="text-sm font-medium  uppercase tracking-wide mb-4">
          About me
        </h2>
        {editing ? (
          <textarea
            value={form.bio}
            onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
            rows={4}
            placeholder="Tell your exchange partner a little about yourself..."
            className="w-full border border-gray-500 dark:border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        ) : (
          <p className="text-sm  leading-relaxed">
            {profile.bio || <span className="">No bio yet.</span>}
          </p>
        )}
        {editing && (
          <div className="flex gap-2 mt-4">
            <button type="button"
              onClick={() => { setEditing(false); setForm(profile); }}
              className="flex-1 text-sm bg-gray-300/80 rounded-lg py-2 hover:bg-gray-200/80 transition-colors"
            >
              Cancel
            </button>
            <button type="submit"
              onClick={handleSave}
              disabled={saving}
              className="flex-1 text-sm bg-blue-600/90 text-white rounded-lg py-2 hover:bg-blue-700/80 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}