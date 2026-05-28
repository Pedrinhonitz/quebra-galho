import Image from "next/image";
import styles from "./Logo.module.css";

type LogoProps = {
  variant?: "full" | "wordmark" | "icon" | "header";
  className?: string;
};

export function Logo({ variant = "full", className }: LogoProps) {
  if (variant === "wordmark") {
    return (
      <div className={`${styles.wordmark} ${className ?? ""}`}>
        <span className={styles.quebra}>Quebra</span>
        <span className={styles.galho}>Galho</span>
      </div>
    );
  }

  if (variant === "header") {
    return (
      <div className={`${styles.header} ${className ?? ""}`}>
        <Image
          src="/brand/icon-with-name-and-background.png"
          alt=""
          width={44}
          height={44}
          className={styles.headerIcon}
          priority
        />
        <div className={styles.wordmark}>
          <span className={styles.quebra}>Quebra</span>
          <span className={styles.galho}>Galho</span>
        </div>
      </div>
    );
  }

  const src =
    variant === "icon"
      ? "/brand/icon-with-not-name-and-not-background.png"
      : "/brand/icon-with-name-and-not-background.png";

  return (
    <Image
      src={src}
      alt="Quebra Galho"
      width={variant === "icon" ? 48 : 200}
      height={variant === "icon" ? 48 : 56}
      className={`${styles.image} ${className ?? ""}`}
      style={variant === "full" ? { width: "auto", height: 48 } : undefined}
      priority
    />
  );
}
