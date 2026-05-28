"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, LockKeyhole } from "lucide-react";
import { AuthCard } from "@/components/AuthCard/AuthCard";
import { AuthIconBadge } from "@/components/AuthIconBadge/AuthIconBadge";
import { FormError } from "@/components/FormError/FormError";
import { GhostLink } from "@/components/GhostLink/GhostLink";
import { PasswordStrength } from "@/components/PasswordStrength/PasswordStrength";
import { PrimaryButton } from "@/components/PrimaryButton/PrimaryButton";
import { TextField } from "@/components/TextField/TextField";
import { apiPost } from "@/lib/api";
import styles from "./page.module.css";

export default function RedefinirSenhaPage() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!token) {
      setError("Link de recuperação inválido.");
      return;
    }
    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }
    setLoading(true);
    try {
      await apiPost("/auth/reset-password", {
        token,
        password,
        confirmPassword,
      });
      router.push("/recuperar-senha/concluido");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível redefinir a senha",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard gradientTop>
      <div className={styles.header}>
        <AuthIconBadge>
          <LockKeyhole size={24} />
        </AuthIconBadge>
        <h1 className={styles.title}>Definir nova senha</h1>
        <p className={styles.subtitle}>
          Insira e confirme sua nova senha para concluir a recuperação
        </p>
      </div>
      {error && <FormError message={error} />}
      <form className={styles.form} onSubmit={handleSubmit}>
        <TextField
          label="Senha"
          type="password"
          placeholder="Mínimo 8 caracteres"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          icon={<Lock size={18} />}
          required
          minLength={8}
        />
        <PasswordStrength password={password} />
        <TextField
          label="Confirmar senha"
          type="password"
          placeholder="Repita sua senha"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          icon={<LockKeyhole size={18} />}
          required
          minLength={8}
        />
        <PrimaryButton type="submit" disabled={loading || !token}>
          {loading ? "Salvando..." : "Salvar nova senha"}
        </PrimaryButton>
      </form>
      <div className={styles.back}>
        <GhostLink href="/login">Voltar para o login</GhostLink>
      </div>
    </AuthCard>
  );
}
