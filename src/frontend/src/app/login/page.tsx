"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Apple, Globe, Lock, Mail } from "lucide-react";
import { AuthCard } from "@/components/AuthCard/AuthCard";
import { Logo } from "@/components/Logo/Logo";
import { FormError } from "@/components/FormError/FormError";
import { GhostLink } from "@/components/GhostLink/GhostLink";
import { PrimaryButton } from "@/components/PrimaryButton/PrimaryButton";
import { TextField } from "@/components/TextField/TextField";
import { apiPost } from "@/lib/api";
import { AuthResponse, saveToken } from "@/lib/auth";
import styles from "./page.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiPost<AuthResponse>("/auth/login", {
        email,
        password,
        rememberMe: remember,
      });
      saveToken(data.accessToken, remember);
      router.push("/inicio");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Não foi possível entrar",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <AuthCard
        footer={
          <span>
            Não tem uma conta?{" "}
            <Link href="/cadastro" className={styles.footerLink}>
              Criar conta
            </Link>
          </span>
        }
      >
        <div className={styles.header}>
          <Logo variant="header" className={styles.brand} />
          <p className={styles.subtitle}>
            Bem-vindo de volta! Informe seus dados para continuar.
          </p>
        </div>
        {error && <FormError message={error} />}
        <form className={styles.form} onSubmit={handleSubmit}>
          <TextField
            label="E-mail"
            type="email"
            placeholder="nome@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<Mail size={18} />}
            required
          />
          <TextField
            label="Senha"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={<Lock size={18} />}
            required
          />
          <div className={styles.row}>
            <label className={styles.remember}>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Lembrar de mim
            </label>
            <GhostLink href="/recuperar-senha">Esqueceu a senha?</GhostLink>
          </div>
          <PrimaryButton type="submit" disabled={loading}>
            {loading ? "Entrando..." : "Entrar"}
          </PrimaryButton>
        </form>
        <div className={styles.divider}>
          <span>ou continue com</span>
        </div>
        <div className={styles.social}>
          <button type="button" className={styles.socialBtn} disabled>
            <Globe size={18} />
            Google
          </button>
          <button type="button" className={styles.socialBtn} disabled>
            <Apple size={18} />
            Apple
          </button>
        </div>
        <p className={styles.socialHint}>Em breve</p>
      </AuthCard>
    </div>
  );
}
