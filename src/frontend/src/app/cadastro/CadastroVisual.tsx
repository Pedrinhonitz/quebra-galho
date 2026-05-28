import Image from "next/image";
import { HeartHandshake } from "lucide-react";
import styles from "./CadastroVisual.module.css";

export function CadastroVisual() {
  return (
    <div className={styles.panel}>
      <Image
        src="/images/cadastro-hero.jpg"
        alt=""
        fill
        priority
        className={styles.photo}
        sizes="50vw"
      />
      <div className={styles.shade} />
      <div className={styles.overlay}>
        <HeartHandshake size={32} className={styles.icon} />
        <h2 className={styles.title}>Ajuda confiável, sempre.</h2>
        <p className={styles.text}>
          Conectando você aos melhores profissionais para transformar e cuidar
          do seu lar.
        </p>
      </div>
    </div>
  );
}
