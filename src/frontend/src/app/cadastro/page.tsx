import Link from "next/link";
import { Search, Wrench } from "lucide-react";
import { Logo } from "@/components/Logo/Logo";
import { RoleCard } from "@/components/RoleCard/RoleCard";
import { SplitAuthLayout } from "@/components/SplitAuthLayout/SplitAuthLayout";
import { CadastroVisual } from "./CadastroVisual";
import styles from "./page.module.css";

export default function CadastroPage() {
  return (
    <SplitAuthLayout visual={<CadastroVisual />}>
      <div className={styles.inner}>
        <Logo variant="header" className={styles.logo} />
        <h1 className={styles.title}>Junte-se a nós</h1>
        <p className={styles.subtitle}>Como você deseja usar a plataforma?</p>
        <div className={styles.cards}>
          <RoleCard
            href="/cadastro/dados?papel=cliente"
            iconVariant="blue"
            icon={<Search size={22} />}
            title="Quero contratar serviços"
            description="Encontre profissionais confiáveis para consertos, faxinas e muito mais."
          />
          <RoleCard
            href="/cadastro/dados?papel=prestador"
            iconVariant="orange"
            icon={<Wrench size={22} />}
            title="Quero oferecer serviços"
            description="Alcance mais clientes, gerencie sua agenda e aumente sua renda."
          />
        </div>
        <p className={styles.footer}>
          Já tem uma conta?{" "}
          <Link href="/login" className={styles.link}>
            Faça login
          </Link>
        </p>
      </div>
    </SplitAuthLayout>
  );
}
