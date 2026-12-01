import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { withBasePath } from '../lib/base-path';
import styles from './Button.module.css';

type Variant = 'primary' | 'secondary';
type Size = 'md' | 'sm';

type StyleProps = {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};

const classes = (variant: Variant, size: Size, className?: string) =>
  [styles.button, styles[variant], styles[size], className]
    .filter(Boolean)
    .join(' ');

function Content({ icon, children }: Pick<StyleProps, 'icon' | 'children'>) {
  return (
    <>
      {icon ? <span className={styles.icon}>{icon}</span> : null}
      {children}
    </>
  );
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  className,
  children,
  type = 'button',
  ...rest
}: StyleProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} type={type} className={classes(variant, size, className)}>
      <Content icon={icon}>{children}</Content>
    </button>
  );
}

export function LinkButton({
  href,
  variant = 'secondary',
  size = 'md',
  icon,
  download,
  className,
  children,
  ...dataAttributes
}: StyleProps & {
  href: string;
  download?: boolean;
  [key: `data-${string}`]: string;
}) {
  return (
    <a
      {...dataAttributes}
      href={withBasePath(href)}
      download={download}
      className={classes(variant, size, className)}
    >
      <Content icon={icon}>{children}</Content>
    </a>
  );
}
