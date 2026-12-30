import {
  ArrowRight,
  BookOpenText,
  CaretDown,
  Copy,
  DownloadSimple,
  FileText,
  GearSix,
  GithubLogo,
  PencilSimpleLine,
  Shuffle,
  Sparkle,
  Timer,
  UploadSimple,
  WarningCircle,
} from '@phosphor-icons/react';

const ICONS = {
  alert: WarningCircle,
  arrow: ArrowRight,
  book: BookOpenText,
  chevron: CaretDown,
  clock: Timer,
  copy: Copy,
  download: DownloadSimple,
  gear: GearSix,
  github: GithubLogo,
  pen: PencilSimpleLine,
  shuffle: Shuffle,
  sparkle: Sparkle,
  texts: FileText,
  upload: UploadSimple,
} as const;

export type IconName = keyof typeof ICONS;

/** Phosphor icon. `fill` is the filled variant, used for the active section. */
export function Icon({ name, size = 18, fill = false }: { name: IconName; size?: number; fill?: boolean }) {
  const Glyph = ICONS[name];
  return <Glyph className="icon" size={size} weight={fill ? 'fill' : 'regular'} aria-hidden="true" />;
}
