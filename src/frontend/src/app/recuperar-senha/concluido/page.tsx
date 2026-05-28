"use client";

import { useRouter } from "next/navigation";
import { CircleCheck } from "lucide-react";
import { AuthCard } from "@/components/AuthCard/AuthCard";
import { AuthIconBadge } from "@/components/AuthIconBadge/AuthIconBadge";
import { GhostLink } from "@/components/GhostLink/GhostLink";
import { PrimaryButton } from "@/components/PrimaryButton/PrimaryButton";
import styles from "./page.module.css";

export default function RecuperarConcluidoPage() {
  const router = useRouter();

  return (
    <AuthCard gradientTop>
      <div className={styles.header}>
        <AuthIconBadge variant="success">
          <CircleCheck size={28} />
        </AuthIconBadge>
        <h1 className={styles.title}>Senha alterada com sucesso</h1>
        <p className={styles.subtitle}>
          Sua senha foi atualizada. Agora você pode entrar com as novas
          credenciais.
        </p>
      </div>
      <PrimaryButton type="button" onClick={() => router.push("/login")}>
        Ir para o login
      </PrimaryButton>
      <div className={styles.back}>
        <GhostLink href="/">Voltar ao início</GhostLink>
      </div>
    </AuthCard>
  );
}
