import { ReactNode } from "react";
import styles from "./AuthIconBadge.module.css";

type AuthIconBadgeProps = {
  children: ReactNode;
  variant?: "secondary" | "success";
};

export function AuthIconBadge({
  children,
  variant = "secondary",
}: AuthIconBadgeProps) {
  return (
    <div className={`${styles.badge} ${styles[variant]}`}>{children}</div>
  );
}
