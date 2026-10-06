export default function ThemeBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 76% 28%, rgba(78, 0, 130, 0.24), transparent 38%), radial-gradient(ellipse at 16% 22%, rgba(112, 44, 154, 0.12), transparent 4%), radial-gradient(1px 1px at 14% 14%, rgba(255,255,255,.5), transparent), radial-gradient(1px 1px at 66% 10%, rgba(255,255,255,.45), transparent), radial-gradient(1px 1px at 83% 17%, rgba(255,255,255,.35), transparent), radial-gradient(1px 1px at 29% 31%, rgba(255,255,255,.3), transparent)",
        }}
      />
      <div
        className="absolute -right-40 -top-56 h-[min(92vw,38rem)] w-[min(92vw,38rem)] rounded-full blur-3xl md:-right-28 md:-top-64 md:h-[min(62vw,44rem)] md:w-[min(62vw,44rem)] md:blur-[52px]"
        style={{
          background:
            "radial-gradient(circle, rgba(181, 0, 255, 0.48) 0%, rgba(119, 0, 202, 0.28) 48%, rgba(65, 0, 105, 0.12) 68%, transparent 74%)",
        }}
      />
      <div
        className="absolute -right-32 -top-52 h-[min(92vw,38rem)] w-[min(92vw,38rem)] rounded-full md:-right-20 md:-top-64 md:h-[min(62vw,44rem)] md:w-[min(62vw,44rem)]"
        style={{
          background:
            "radial-gradient(circle at 38% 34%, #17091f 0%, #13071c 61%, #220735 69%, #6f08bd 74%, #d641ff 77%, #f4dcff 79%, #fff 80%, #bf2cff 81%, #6500a6 86%, #19071f 91%, #100813 100%)",
          boxShadow:
            "inset 12px 0 26px rgba(216, 83, 255, 0.82), inset -18px -12px 32px rgba(255, 255, 255, 0.1), 0 0 70px rgba(152, 0, 255, 0.3)",
        }}
      />
      <div className="absolute -left-24 top-24 h-56 w-56 rounded-full bg-violet-600/10 blur-[90px]" />
      <svg
        viewBox="0 0 1000 700"
        preserveAspectRatio="none"
        className="absolute -left-[20%] top-[38%] h-[68%] w-[150%] opacity-70"
      >
        <defs>
          <linearGradient id="theme-ribbon" x1="0" y1="0" x2="1" y2="0.75">
            <stop offset="0" stopColor="#4c075f" stopOpacity="0" />
            <stop offset="0.32" stopColor="#f000b8" stopOpacity="0.9" />
            <stop offset="0.62" stopColor="#8b16ff" stopOpacity="0.85" />
            <stop offset="0.9" stopColor="#00c8ff" stopOpacity="0.8" />
            <stop offset="1" stopColor="#00c8ff" stopOpacity="0" />
          </linearGradient>
          <linearGradient
            id="theme-ribbon-highlight"
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop offset="0" stopColor="#fa00cb" stopOpacity="0" />
            <stop offset="0.5" stopColor="#ff19d4" stopOpacity="0.95" />
            <stop offset="0.78" stopColor="#a83aff" stopOpacity="0.85" />
            <stop offset="1" stopColor="#31d8ff" stopOpacity="0" />
          </linearGradient>
          <filter
            id="theme-ribbon-glow"
            x="-20%"
            y="-50%"
            width="140%"
            height="200%"
          >
            <feGaussianBlur stdDeviation="45" />
          </filter>
        </defs>
        <g
          fill="none"
          stroke="url(#theme-ribbon)"
          strokeLinecap="round"
          filter="url(#theme-ribbon-glow)"
          opacity="0.55"
        >
          <path d="M-80 55C210 70 330 225 1060 315" strokeWidth="240" />
          <path d="M-90 175C220 180 400 340 1080 390" strokeWidth="310" />
          <path d="M-90 330C240 330 430 465 1080 485" strokeWidth="260" />
          <path d="M-100 475C235 450 495 585 1090 570" strokeWidth="230" />
        </g>
        <g
          fill="none"
          stroke="url(#theme-ribbon-highlight)"
          strokeLinecap="round"
        >
          <path d="M-80 55C210 70 330 225 1060 315" strokeWidth="40" />
          <path d="M-90 175C220 180 400 340 1080 390" strokeWidth="65" />
          <path d="M-90 330C240 330 430 465 1080 485" strokeWidth="45" />
          <path d="M-100 475C235 450 495 585 1090 570" strokeWidth="35" />
          <path
            d="M-75 110C250 100 430 275 1060 345M-95 405C260 385 465 535 1080 530"
            stroke="white"
            strokeOpacity="0.42"
            strokeWidth="10"
          />
        </g>
      </svg>
    </div>
  );
}
