import { ReactNode } from "react";
import { Logo } from "@/components/Logo/Logo";
import styles from "./layout.module.css";

export default function RecuperarSenhaLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className={styles.page}>
      <div className={styles.logo}>
        <Logo variant="wordmark" className={styles.wordmarkOrange} />
      </div>
      <div className={styles.column}>{children}</div>
    </div>
  );
}
