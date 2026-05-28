import Image from "next/image";
import styles from "./CadastroDadosVisual.module.css";

export function CadastroDadosVisual() {
  return (
    <div className={styles.panel}>
      <Image
        src="/brand/icon-with-name-and-not-background.png"
        alt="Quebra Galho"
        width={140}
        height={36}
        className={styles.logo}
      />
      <div className={styles.copy}>
        <h2 className={styles.title}>Sua casa em boas mãos.</h2>
        <p className={styles.text}>
          Junte-se a milhares de clientes que encontram profissionais
          verificados, rápidos e confiáveis para qualquer necessidade do dia a
          dia.
        </p>
      </div>
    </div>
  );
}
