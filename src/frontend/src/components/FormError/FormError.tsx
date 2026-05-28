import styles from "./FormError.module.css";

type FormErrorProps = {
  message: string;
};

export function FormError({ message }: FormErrorProps) {
  return <div className={styles.error}>{message}</div>;
}
