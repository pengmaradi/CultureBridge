import { getRandomRGB } from '@/utils/images'

export default function SvgBall() {
    const color1 = '#' + getRandomRGB(16777299)
    const color2 = '#' + getRandomRGB(22721500)

    const percent = `${Math.floor(Math.random() * 41) + 35}%`
  return (
    <svg className="size-60" viewBox="0 0 100 100">
      <defs>
        {/* <!-- 主球体渐变 --> */}
        <radialGradient id="sphereGradient" cx="25%" cy="25%" r="75%">
          <stop offset="0%" stopColor="white" />
          <stop offset={percent} stopColor={color1} />
          <stop offset="100%" stopColor={color2} />
        </radialGradient>

        {/* <!-- 高光 --> */}
        <radialGradient id="highlight" cx="30%" cy="30%" r="30%">
          <stop offset="0%" stopColor="white" stopOpacity="0.8" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* <!-- 球体 --> */}
      <circle cx="50" cy="50" r="45" fill="url(#sphereGradient)" />

      {/* <!-- 高光层 --> */}
      <circle cx="40" cy="40" r="25" fill="url(#highlight)" />
    </svg>
  );
}