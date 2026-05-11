
import { useTranslation } from 'react-i18next';

interface MoodSectionProps {
  mood: number;
  setMood: (n:number) => void;
}

const MoodSection = ({ mood, setMood }: MoodSectionProps) => {
  const { t } = useTranslation();

  const MOODS = [
    { value: 1, label: '😞', desc: t('feedback.moodLabels.1') },
    { value: 2, label: '😕', desc: t('feedback.moodLabels.2') },
    { value: 3, label: '😐', desc: t('feedback.moodLabels.3') },
    { value: 4, label: '😊', desc: t('feedback.moodLabels.4') },
    { value: 5, label: '😄', desc: t('feedback.moodLabels.5') },
  ];
  return (
    <div className="mood-section">
      <div className="block text-sm font-medium mb-3">
        {t('feedback.mood')}
      </div>
      <div className="flex gap-3 justify-between">
        {MOODS.map(m => (
          <button
            key={m.value}
            type="button"
            onClick={() => setMood(m.value)}
            className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border-2 transition-all ${
              mood === m.value
                ? 'border-blue-500 bg-sky-500/50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <span className="text-2xl">{m.label}</span>
            <span className="text-xs">{m.desc}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MoodSection;
