import styles from "./PasswordStrength.module.css";

type PasswordStrengthProps = {
  password: string;
};

function getLevel(password: string) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const level = getLevel(password);
  return (
    <div className={styles.wrap}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`${styles.segment} ${i < level ? styles.active : ""}`}
        />
      ))}
    </div>
  );
}
