import { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import styles from "./PrimaryButton.module.css";

type PrimaryButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  showArrow?: boolean;
};

export function PrimaryButton({
  children,
  showArrow = true,
  className,
  ...props
}: PrimaryButtonProps) {
  return (
    <button className={`${styles.button} ${className ?? ""}`} {...props}>
      <span>{children}</span>
      {showArrow && <ArrowRight size={18} />}
    </button>
  );
}
