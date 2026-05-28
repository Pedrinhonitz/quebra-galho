import Link from "next/link";
import { ReactNode } from "react";
import styles from "./GhostLink.module.css";

type GhostLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

export function GhostLink({ href, children, className }: GhostLinkProps) {
  return (
    <Link href={href} className={`${styles.link} ${className ?? ""}`}>
      {children}
    </Link>
  );
}
