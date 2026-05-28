import { ReactNode } from "react";
import styles from "./AuthCard.module.css";

type AuthCardProps = {
  children: ReactNode;
  gradientTop?: boolean;
  footer?: ReactNode;
};

export function AuthCard({ children, gradientTop = true, footer }: AuthCardProps) {
  return (
    <div className={styles.wrapper}>
      {gradientTop && <div className={styles.gradient} />}
      <div className={styles.card}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}
