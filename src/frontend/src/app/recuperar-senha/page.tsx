"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, RotateCcw } from "lucide-react";
import { AuthCard } from "@/components/AuthCard/AuthCard";
import { AuthIconBadge } from "@/components/AuthIconBadge/AuthIconBadge";
import { FormError } from "@/components/FormError/FormError";
import { GhostLink } from "@/components/GhostLink/GhostLink";
import { PrimaryButton } from "@/components/PrimaryButton/PrimaryButton";
import { TextField } from "@/components/TextField/TextField";
import { apiPost } from "@/lib/api";
import styles from "./page.module.css";

type ForgotResponse = {
  message: string;
  token?: string;
};

export default function RecuperarSenhaPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiPost<ForgotResponse>("/auth/forgot-password", {
        email,
      });
      if (data.token) {
        router.push(
          `/recuperar-senha/redefinir?token=${encodeURIComponent(data.token)}`,
        );
        return;
      }
      setError(
        "Se o e-mail estiver cadastrado, siga as instruções enviadas.",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Não foi possível enviar o link",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <AuthCard>
        <div className={styles.header}>
          <AuthIconBadge>
            <RotateCcw size={24} />
          </AuthIconBadge>
          <h1 className={styles.title}>Recuperar senha</h1>
          <p className={styles.subtitle}>
            Insira seu e-mail para recuperar sua senha
          </p>
        </div>
        {error && <FormError message={error} />}
        <form className={styles.form} onSubmit={handleSubmit}>
          <TextField
            label="E-mail cadastrado"
            type="email"
            placeholder="exemplo@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<Mail size={18} />}
            required
          />
          <PrimaryButton type="submit" disabled={loading}>
            {loading ? "Enviando..." : "Enviar link de recuperação"}
          </PrimaryButton>
        </form>
        <div className={styles.back}>
          <GhostLink href="/login">Voltar para o login</GhostLink>
        </div>
      </AuthCard>
      <p className={styles.support}>
        Precisa de ajuda adicional?{" "}
        <Link href="mailto:suporte@quebragalho.com" className={styles.supportLink}>
          Fale com o suporte
        </Link>
        .
      </p>
    </>
  );
}
