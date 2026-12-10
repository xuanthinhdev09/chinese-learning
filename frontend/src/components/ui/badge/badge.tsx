import React from 'react';

export type BadgeVariant = 'primary' | 'energy' | 'accent' | 'warning' | 'destructive' | 'muted';

export interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
  primary: 'badge-primary',
  energy: 'badge-energy',
  accent: 'badge-accent',
  warning: 'badge-warning',
  destructive: 'bg-destructive-light text-destructive',
  muted: 'bg-background-alt text-muted',
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = 'primary', className = '', children, ...props }, ref) => {
    const classes = ['badge', variantClasses[variant], className]
      .filter(Boolean)
      .join(' ');

    return (
      <span ref={ref} className={classes} {...props}>
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';
