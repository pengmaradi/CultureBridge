import { useTranslation } from 'react-i18next';

interface NextTypeProps {
  nextType: string;
  setNextType: (value: string) => void
}

const NextType = ({ nextType, setNextType }: NextTypeProps) => {
  const { t } = useTranslation();
  const MEET_TYPE = [
    { value: 'online',  label: t('feedback.online') },
    { value: 'offline', label: t('feedback.offline') },
    { value: 'same',    label: t('feedback.same') },
  ];

  return (
    <div className="next-type">
      <div className="block text-sm font-medium mb-2">
        {t('feedback.nextType')}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {MEET_TYPE.map(opt => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setNextType(opt.value)}
            className={`py-2 rounded-lg text-sm border-2 transition-all ${
              nextType === opt.value
                ? 'border-blue-500 bg-sky-500/80 text-blue-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default NextType;
