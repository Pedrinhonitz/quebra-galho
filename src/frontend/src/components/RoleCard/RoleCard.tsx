import Link from "next/link";
import { ReactNode } from "react";
import styles from "./RoleCard.module.css";

type RoleCardProps = {
  href: string;
  icon: ReactNode;
  iconVariant: "blue" | "orange";
  title: string;
  description: string;
};

export function RoleCard({
  href,
  icon,
  iconVariant,
  title,
  description,
}: RoleCardProps) {
  return (
    <Link
      href={href}
      className={`${styles.card} ${styles[iconVariant]}`}
    >
      <div className={`${styles.iconWrap} ${styles[`icon_${iconVariant}`]}`}>
        {icon}
      </div>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
    </Link>
  );
}
