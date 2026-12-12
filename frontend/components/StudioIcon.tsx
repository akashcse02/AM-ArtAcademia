import type { CSSProperties } from 'react';

export type StudioIconName = string;

type StudioIconProps = {
  name: StudioIconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
  title?: string;
  style?: CSSProperties;
};

export function StudioIcon({ name, size = 20, strokeWidth = 1.9, className = '', title, style }: StudioIconProps) {
  const safeName = name.toLowerCase().replace(/[^a-z0-9-]/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`studio-icon ${className}`}
      style={style}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title && <title>{title}</title>}
      <use href={`/icons/studio-icons.svg#${safeName}`} />
    </svg>
  );
}
