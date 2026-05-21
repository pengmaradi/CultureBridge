import { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '@/api/auth';
import { LANGUAGES, CANTONS } from '@/utils/options';
import type { Profile } from '@/utils/types';
import { useTranslation } from 'react-i18next';
import Loading from '@/components/Loading';

const LANGUAGE_OPTIONS = Object.entries(LANGUAGES);

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<Profile>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    getProfile()
      .then(res => {
        const data = res.data as Profile;
        setProfile(data);
        setForm(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess(false);
    try {
      const res = await updateProfile({
        bio: form.bio,
        city: form.city,
        canton: form.canton,
        interests: form.interests,
        skills: form.skills,
        needs: form.needs,
        native_language: form.native_language,
        learning_language: form.learning_language,
      });
      setProfile(res.data as Profile);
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
    <Loading/>
  );

  if (!profile) return null;

  return (
    <>
      <title>KulturBrücke - Profile</title>
      <div className="max-w-2xl mx-auto px-4 py-8">

        {success && (
          <div className="bg-green-50 text-green-700 text-sm rounded-lg px-4 py-3 mb-4">
            {t('profile.saved')}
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
            <div className="profile-main">
              <div
                className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xl font-semibold mb-3 shadow-xl"
              >
                {profile.username[0].toUpperCase()}
              </div>
              <h1 className="text-xl font-semibold">{profile.username}</h1>
              <p className="text-sm ">{profile.email}</p>
              <p className="text-xs  mt-1">
                {t('profile.memberSince', { date: new Date(profile.created_at).toLocaleDateString('en-CH') })}
              </p>
            </div>
            <button
              onClick={() => editing ? handleSave() : setEditing(true)}
              disabled={saving}
              className={`text-sm px-4 py-2 rounded-lg font-medium transition-colors cursor-pointer shadow-xl ${
                editing
                  ? 'bg-teal-600 text-white hover:bg-teal-600/70'
                  : 'bg-teal-200/50  hover:bg-teal-500/50'
              } disabled:opacity-50`}
            >
              {saving ? t('profile.saving') : editing ? t('profile.save') : t('profile.edit')}
            </button>
          </div>
        </div>

        {/* Languages */}
        <div className="bg-white/20 dark:bg-gray-800/80 rounded-2xl border border-gray-200/20 p-6 mb-4">
          <h2 className="text-sm font-medium  uppercase tracking-wide mb-4">
            {t('profile.languages')}
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs  mb-1">{t('profile.native')}</label>
              {editing ? (
                <select title="{t('profile.native')}"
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
                    {t('profile.native')}
                  </span>
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs  mb-1">{t('profile.learning')}</label>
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
                    {t('profile.lerning')} <span className="text-gray-400">(optional)</span>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="bg-white/20 dark:bg-gray-800/80 rounded-2xl border border-gray-200/20 p-6 mb-4">
          <h2 className="text-sm font-medium  uppercase tracking-wide mb-4">
            {t('profile.location')}
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs  mb-1">{t('profile.city')}</label>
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
              <label className="block text-xs  mb-1">{t('profile.canton')}</label>
              {editing ? (
                <select title="Select your canton"
                  value={form.canton}
                  onChange={e => setForm(f => ({ ...f, canton: e.target.value }))}
                  className="w-full border border-gray-500 dark:border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">—</option>
                  {CANTONS.map(c => <option key={c} value={c}>{c}</option>)}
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
            {t('profile.interests')}
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs  mb-1">{t('profile.interestLabel')}</label>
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
              <label className="block text-xs  mb-1">{t('profile.skills')}</label>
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
              <label className="block text-xs  mb-1">{t('profile.needs')}</label>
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
            {t('profile.bio')}
          </h2>
          {editing ? (
            <textarea
              name="bio"
              value={form.bio}
              onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
              rows={4}
              placeholder={t('profile.bioPlaceholder')}
              className="w-full border border-gray-500 dark:border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          ) : (
            <p className="text-sm leading-relaxed">
              {profile.bio || '—'}
            </p>
          )}
          {editing && (
            <div className="flex gap-2 mt-4">
              <button type="button"
                onClick={() => {
                  setEditing(false);
                  setForm(profile);
                }}
                className="flex-1 text-sm bg-gray-300/80 rounded-lg py-2 hover:bg-gray-200/80 transition-colors"
              >
                {t('profile.cancel')}
              </button>
              <button type="submit"
                onClick={handleSave}
                disabled={saving}
                className="flex-1 text-sm bg-teal-600/90 text-white rounded-lg py-2 hover:bg-teal-700/80 disabled:opacity-50 transition-colors"
              >
                {saving ? t('profile.saving') : t('profile.save')}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
