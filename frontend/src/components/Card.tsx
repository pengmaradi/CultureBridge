

type Props = {
  title: string;
  image: string;
  onClick: () => void;
  subtitle?: string;
  imgClass?: string
};

export default function Card({ title, image, onClick, subtitle, imgClass="w-full h-48 object-cover" }: Props) {
  return (
    <div
      onClick={onClick}
      className="bg-gray-800/30 flex flex-col justify-center items-center rounded-lg overflow-hidden shadow hover:scale-105 transition cursor-pointer"
    >
      <img alt={title} src={image} className={imgClass} />
      <div className="p-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {subtitle && (
          <p className="text-sm text-gray-400 mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
