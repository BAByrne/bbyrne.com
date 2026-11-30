import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { withBasePath } from '../lib/base-path';
import styles from './Button.module.css';

type Variant = 'primary' | 'secondary';
type Size = 'md' | 'sm';

type StyleProps = {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  children: ReactNode;
};

const classes = (variant: Variant, size: Size) =>
  `${styles.button} ${styles[variant]} ${styles[size]}`;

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
  children,
  type = 'button',
  ...rest
}: StyleProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} type={type} className={classes(variant, size)}>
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
  children,
}: StyleProps & { href: string; download?: boolean }) {
  return (
    <a
      href={withBasePath(href)}
      download={download}
      className={classes(variant, size)}
    >
      <Content icon={icon}>{children}</Content>
    </a>
  );
}
