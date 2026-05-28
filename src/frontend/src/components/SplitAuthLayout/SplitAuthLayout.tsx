import { ReactNode } from "react";
import styles from "./SplitAuthLayout.module.css";

type SplitAuthLayoutProps = {
  visual: ReactNode;
  children: ReactNode;
};

export function SplitAuthLayout({ visual, children }: SplitAuthLayoutProps) {
  return (
    <div className={styles.layout}>
      <div className={styles.visual}>{visual}</div>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
