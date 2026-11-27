import type { HTMLAttributes, ReactNode } from 'react';

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: 'default' | 'subtle' | 'pill';
}

export function GlassPanel({
  children,
  variant = 'default',
  className = '',
  ...rest
}: GlassPanelProps) {
  const variantClass =
    variant === 'pill'
      ? 'glass-pill rounded-full'
      : variant === 'subtle'
        ? 'glass-card-subtle rounded-2xl'
        : 'glass-panel rounded-3xl';

  return (
    <div className={`${variantClass} ${className}`} {...rest}>
      {children}
    </div>
  );
}
