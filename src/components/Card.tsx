import { AnimatePresence, motion, type TargetAndTransition, type Transition } from 'framer-motion';
import { useState, type CSSProperties, type DragEvent } from 'react';
import type { CardData } from '../gameData';
import { getPortraitFraming } from './cardPortraitFraming';
import './Card.css';

interface CardProps {
  card: CardData;
  onClick?: () => void;
  disabled?: boolean;
  draggable?: boolean;
  onDragStart?: (e: DragEvent<HTMLDivElement>) => void;
  isBoardCard?: boolean;
  isDiscardCard?: boolean;
  isGalleryCard?: boolean;
  priorityPortrait?: boolean;
  isRevealing?: boolean;
  isHidden?: boolean;
  isHandCard?: boolean;
  highlightStat?: 'atk' | 'def';
  className?: string;
}

// Las banderas originales de https://flagcdn.com/ se sirven desde public/flags.
const FLAG_MAP: Record<string, string> = {
  // América
  MEX: 'mx',
  ARG: 'ar',
  BRA: 'br',
  URU: 'uy',
  COL: 'co',
  CHI: 'cl',
  USA: 'us',

  // Europa
  ESP: 'es',
  FRA: 'fr',
  POR: 'pt',
  ITA: 'it',
  GER: 'de',
  NED: 'nl',
  ENG: 'gb-eng',
  POL: 'pl',
  NOR: 'no',
  BEL: 'be',
  CRO: 'hr',
  SWE: 'se',
  GEO: 'ge',

  // África
  MAR: 'ma',
};

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || 'https://TU_PROJECT_ID.supabase.co')
  .replace(/\/$/, '');

const CARD_TRANSITION: Transition = {
  layout: { duration: 0.4, ease: 'easeOut' },
  rotate: { duration: 0.4, ease: 'easeOut' },
  rotateX: { duration: 0.4, ease: 'linear' },
  rotateY: { duration: 0.55, ease: 'easeInOut' },
  z: { duration: 0.4, ease: 'easeInOut' },
  x: { type: 'spring', stiffness: 300, damping: 25 },
  y: { type: 'spring', stiffness: 300, damping: 25 },
  default: { type: 'spring', stiffness: 500, damping: 25 },
};

const REST_POSE = { rotateX: 0, rotateY: 0, z: 0, scale: 1, opacity: 1, rotate: 0 };

const REVEAL_POSE: TargetAndTransition = {
  ...REST_POSE,
  rotateX: [0, 180, 360],
  rotateY: [0, 8, -8, 0],
  z: [0, 120, 0],
  scale: [1, 1.16, 1],
};

function getCardHash(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hash;
}

function PortraitFallback() {
  return <span aria-hidden="true" className="player-card__portrait-fallback">⚽</span>;
}

function CardPortrait({ filename, name, inGallery, priority }: {
  filename: string;
  name: string;
  inGallery: boolean;
  priority: boolean;
}) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  if (status === 'error') return <PortraitFallback />;

  const src = `${SUPABASE_URL}/storage/v1/object/public/card-assets/${filename}`;
  const framing = getPortraitFraming(filename);

  return (
    <>
      {inGallery && status === 'loading' && (
        <div aria-hidden="true" className="player-card__portrait-placeholder" />
      )}
      <img
        src={src}
        alt={name}
        aria-hidden="true"
        loading={inGallery && !priority ? 'lazy' : 'eager'}
        fetchPriority={priority ? 'high' : undefined}
        decoding={inGallery ? 'async' : undefined}
        draggable={false}
        className="player-card__portrait"
        style={framing}
        data-framed={framing ? true : undefined}
        data-loading={(inGallery && status === 'loading') || undefined}
        onLoad={inGallery ? async ({ currentTarget }) => {
          try {
            await currentTarget.decode();
            setStatus('ready');
          } catch {
            setStatus('error');
          }
        } : undefined}
        onError={() => setStatus('error')}
      />
    </>
  );
}

function CardStat({ stat, value, highlighted }: {
  stat: 'atk' | 'def';
  value: number;
  highlighted: boolean;
}) {
  const [reading, setReading] = useState<{ value: number; direction?: 'up' | 'down' }>({ value });

  if (!Object.is(reading.value, value)) {
    setReading({ value, direction: value > reading.value ? 'up' : 'down' });
  }

  return (
    <div className="player-card__stat" data-stat={stat} data-highlighted={highlighted || undefined}>
      <span className="player-card__stat-label">{stat.toUpperCase()}</span>
      <span
        key={value}
        className="player-card__stat-value"
        data-direction={reading.direction}
        data-extended={String(value).length > 2 || undefined}
      >
        {value}
      </span>
    </div>
  );
}

export default function Card({
  card,
  onClick,
  disabled = false,
  draggable = false,
  onDragStart,
  isBoardCard = false,
  isDiscardCard = false,
  isGalleryCard = false,
  priorityPortrait = false,
  isRevealing = false,
  isHidden = false,
  isHandCard = false,
  highlightStat,
  className = '',
}: CardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const isBot = card.owner === 'bot';
  const isLegend = Boolean(card.isLegend && !isHidden);
  const isSelected = isBoardCard && card.owner === 'player';
  const isLocked = disabled && !isBoardCard && !isDiscardCard;
  const canHover = !disabled && !isBoardCard && !isDiscardCard;
  const canClick = !disabled && Boolean(onClick);
  const imageFilename = card.image?.trim();
  const flagCode = FLAG_MAP[card.nationality?.trim().toUpperCase()];
  const flagUrl = flagCode ? `${import.meta.env.BASE_URL}flags/${flagCode}.png` : null;
  const nameLength = card.name.toUpperCase().length;
  const nameSize = nameLength > 15 ? 'compact'
    : nameLength > 13 ? 'small'
    : nameLength === 13 ? 'medium'
    : undefined;
  const initialDraw = !isBoardCard && !isDiscardCard && !isGalleryCard && !isHandCard;
  const isLowered = disabled && !isHandCard;

  let pose: TargetAndTransition | undefined;
  if (isBoardCard) {
    pose = isRevealing ? REVEAL_POSE : REST_POSE;
  } else if (isDiscardCard) {
    pose = { ...REST_POSE, scale: 0.5, opacity: 0.9, rotate: (getCardHash(card.id) % 30) - 15 };
  } else if (!isGalleryCard) {
    pose = { ...REST_POSE, x: 0, y: isLowered ? 40 : 0, scale: isLowered ? 0.92 : 1 };
  }

  return (
    <motion.div
      layoutId={isGalleryCard ? undefined : `card-${card.id}`}
      draggable={draggable}
      onDragStartCapture={draggable ? (event) => {
        onDragStart?.(event);
        if (!event.defaultPrevented) setIsDragging(true);
      } : onDragStart}
      onDragEnd={draggable ? () => setIsDragging(false) : undefined}
      initial={initialDraw ? {
        x: 300,
        y: isBot && disabled ? 200 : -200,
        opacity: 0,
        scale: 0.5,
        rotate: 15,
      } : false}
      animate={pose}
      transition={isGalleryCard ? undefined : CARD_TRANSITION}
      onClick={!disabled ? onClick : undefined}
      role={onClick ? 'button' : undefined}
      tabIndex={canClick ? 0 : undefined}
      aria-disabled={onClick && disabled ? true : undefined}
      onKeyDown={canClick ? (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        if (!event.repeat) onClick?.();
      } : undefined}
      className={`player-card w-28 h-40 md:w-40 md:h-56 ${className}`}
      style={isLegend ? { '--card-platinum-delay': `${-Math.abs(getCardHash(card.id) % 46) / 10}s` } as CSSProperties : undefined}
      data-board={isBoardCard || undefined}
      data-discard={isDiscardCard || undefined}
      data-disabled={disabled || undefined}
      data-locked={isLocked || undefined}
      data-hover={canHover || undefined}
      data-action={canClick || undefined}
      data-selected={isSelected || undefined}
      data-dragging={isDragging || undefined}
      data-legend={isLegend || undefined}
      data-rival={isBot || undefined}
    >
      <div className="player-card__surface">
        <div className="player-card__frame">
          <div className="player-card__face" aria-hidden={isHidden || undefined}>
            <div className="player-card__art">
              <div className="player-card__crystal" aria-hidden="true" />
              {flagUrl && (
                <img
                  className="player-card__flag"
                  data-flag={flagCode}
                  src={flagUrl}
                  alt={card.nationality}
                  decoding="async"
                  draggable={false}
                />
              )}
              {imageFilename ? (
                <CardPortrait
                  key={imageFilename}
                  filename={imageFilename}
                  name={card.name}
                  inGallery={isGalleryCard}
                  priority={priorityPortrait}
                />
              ) : <PortraitFallback />}
            </div>

            <span className="player-card__position">{card.pos}</span>

            <div className="player-card__identity">
              <div className="player-card__name-block" data-size={nameSize}>
                <span className="player-card__name">{card.name}</span>
                {isLegend && <span className="player-card__name-wave" aria-hidden="true">{card.name}</span>}
              </div>
              <div className="player-card__stats">
                <CardStat stat="atk" value={card.atk} highlighted={highlightStat === 'atk'} />
                <CardStat stat="def" value={card.def} highlighted={highlightStat === 'def'} />
              </div>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isHidden && (
              <motion.div
                key="hidden-back"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="player-card__back"
              >
                <span className="player-card__back-ball" aria-hidden="true">⚽</span>
                <span>FUTARENA</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
