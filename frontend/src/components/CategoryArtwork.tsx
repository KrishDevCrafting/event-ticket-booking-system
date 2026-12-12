import { Cpu, Laugh, Music, Sparkles, Trophy } from 'lucide-react';

interface CategoryArtworkProps {
  category: string;
  eventCode: string;
  muted?: boolean;
}

interface CategoryTheme {
  gradient: string;
  accent: string;
  Icon: typeof Music;
}

function resolveCategoryTheme(category: string): CategoryTheme {
  const normalized = category.trim().toLowerCase();
  if (normalized.includes('music') || normalized.includes('concert')) {
    return {
      gradient: 'from-[#063E31] via-[#0D7A5F] to-[#134E4A]',
      accent: '#E07A5F',
      Icon: Music,
    };
  }
  if (normalized.includes('tech') || normalized.includes('conf')) {
    return {
      gradient: 'from-[#0F2420] via-[#005F49] to-[#1E3A34]',
      accent: '#7CD8B8',
      Icon: Cpu,
    };
  }
  if (normalized.includes('comedy') || normalized.includes('theatre')) {
    return {
      gradient: 'from-[#422019] via-[#7F301B] to-[#0D4A3A]',
      accent: '#FC9174',
      Icon: Laugh,
    };
  }
  if (normalized.includes('sport')) {
    return {
      gradient: 'from-[#182B24] via-[#0D5945] to-[#5D1805]',
      accent: '#FFB4A1',
      Icon: Trophy,
    };
  }
  return {
    gradient: 'from-[#10261F] via-[#005F49] to-[#263B34]',
    accent: '#A8FFDF',
    Icon: Sparkles,
  };
}

export function CategoryArtwork({ category, eventCode, muted = false }: CategoryArtworkProps) {
  const { gradient, accent, Icon } = resolveCategoryTheme(category);

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden bg-gradient-to-br ${gradient} ${
        muted ? 'opacity-75 grayscale-[30%]' : ''
      }`}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-25 transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.04]"
        viewBox="0 0 400 225"
        preserveAspectRatio="none"
      >
        <defs>
          <radialGradient id={`glow-${eventCode}`} cx="78%" cy="22%" r="65%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.9" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="225" fill={`url(#glow-${eventCode})`} />
        <path
          d="M0 170 Q 120 120, 240 165 T 400 145 L 400 225 L 0 225 Z"
          fill="#0A0F0D"
          fillOpacity="0.35"
        />
        <circle cx="325" cy="52" r="46" stroke={accent} strokeOpacity="0.4" fill="none" />
        <circle cx="325" cy="52" r="78" stroke="#FFFFFF" strokeOpacity="0.18" fill="none" />
      </svg>

      <div className="relative flex h-full w-full items-end justify-between p-4">
        <span className="rounded-full border border-white/25 bg-black/35 px-2.5 py-1 font-label text-xs font-semibold text-white backdrop-blur-xs">
          {category}
        </span>
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-xs">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
