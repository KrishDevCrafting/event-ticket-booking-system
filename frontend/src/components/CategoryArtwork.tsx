import { Cpu, Laugh, Music, Sparkles, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CategoryArtworkProps {
  category: string;
  eventCode: string;
  muted?: boolean;
  priority?: boolean;
}

interface CategoryTheme {
  gradient: string;
  accent: string;
  imageSrc: string;
  Icon: typeof Music;
}

const EVENT_CODE_IMAGES: Record<string, string> = {
  'MUS-WKND-26': '/images/concert-wknd.webp',
  'TECH-PG-26': '/images/tech-summit.webp',
  'COM-MUM-26': '/images/comedy-club.webp',
  'SPT-F1-26': '/images/motorsport-sim.webp',
  'THR-BOM-26': '/images/theatre-drama.webp',
  'SPO-DEL-26': '/images/stadium-athletics.webp',
  'CON-MAA-26': '/images/indie-concert.webp',
  'COM-JAI-26': '/images/jaipur-courtyard.webp',
  'CONF-HYD-26': '/images/hyd-tech-hall.webp',
  'TECH-CCU-26': '/images/kolkata-dev-meetup.webp',
  'MUS-SOLD-26': '/images/vinyl-session.webp',
  'TECH-PAST-26': '/images/workshop-ts.webp',
};

const CATEGORY_PRESETS: Array<{ keywords: string[]; theme: CategoryTheme }> = [
  {
    keywords: ['music', 'concert'],
    theme: {
      gradient: 'from-[#063E31] via-[#0D7A5F] to-[#134E4A]',
      accent: '#E07A5F',
      imageSrc: '/images/concert-wknd.webp',
      Icon: Music,
    },
  },
  {
    keywords: ['workshop'],
    theme: {
      gradient: 'from-[#0F2420] via-[#005F49] to-[#1E3A34]',
      accent: '#7CD8B8',
      imageSrc: '/images/workshop-ts.webp',
      Icon: Cpu,
    },
  },
  {
    keywords: ['tech', 'conf'],
    theme: {
      gradient: 'from-[#0F2420] via-[#005F49] to-[#1E3A34]',
      accent: '#7CD8B8',
      imageSrc: '/images/tech-summit.webp',
      Icon: Cpu,
    },
  },
  {
    keywords: ['comedy'],
    theme: {
      gradient: 'from-[#422019] via-[#7F301B] to-[#0D4A3A]',
      accent: '#FC9174',
      imageSrc: '/images/comedy-club.webp',
      Icon: Laugh,
    },
  },
  {
    keywords: ['theatre'],
    theme: {
      gradient: 'from-[#3A161E] via-[#6D242E] to-[#0D4A3A]',
      accent: '#FC9174',
      imageSrc: '/images/theatre-drama.webp',
      Icon: Sparkles,
    },
  },
  {
    keywords: ['sport'],
    theme: {
      gradient: 'from-[#182B24] via-[#0D5945] to-[#5D1805]',
      accent: '#FFB4A1',
      imageSrc: '/images/motorsport-sim.webp',
      Icon: Trophy,
    },
  },
];

const DEFAULT_THEME: CategoryTheme = {
  gradient: 'from-[#10261F] via-[#005F49] to-[#263B34]',
  accent: '#A8FFDF',
  imageSrc: '/images/concert-wknd.webp',
  Icon: Sparkles,
};

function resolveCategoryTheme(category: string, eventCode: string): CategoryTheme {
  const normalizedCode = eventCode.replace(/^spot-/, '').trim().toUpperCase();
  const normalizedCategory = category.trim().toLowerCase();
  const matched = CATEGORY_PRESETS.find(({ keywords }) =>
    keywords.some((kw) => normalizedCategory.includes(kw)),
  );
  const base = matched?.theme ?? DEFAULT_THEME;
  return {
    ...base,
    imageSrc: EVENT_CODE_IMAGES[normalizedCode] ?? base.imageSrc,
  };
}

/** Renders curated 16:9 WebP stage artwork with accessible gradient scrim and SVG fallback. */
export function CategoryArtwork({
  category,
  eventCode,
  muted = false,
  priority = false,
}: CategoryArtworkProps) {
  const { gradient, accent, imageSrc, Icon } = resolveCategoryTheme(category, eventCode);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [imageSrc]);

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

      {!imageFailed && (
        <img
          src={imageSrc}
          alt={`${category} stage artwork`}
          width={800}
          height={450}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          {...(priority ? { fetchPriority: 'high' as const } : {})}
          onError={() => setImageFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-105"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
      />

      <div className="relative flex h-full w-full items-end justify-between p-4">
        <span className="rounded-full border border-white/25 bg-black/45 px-2.5 py-1 font-label text-xs font-semibold text-white backdrop-blur-xs">
          {category}
        </span>
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-xs">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
