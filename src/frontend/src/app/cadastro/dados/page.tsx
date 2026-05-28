"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import { FormError } from "@/components/FormError/FormError";
import { PasswordStrength } from "@/components/PasswordStrength/PasswordStrength";
import { PrimaryButton } from "@/components/PrimaryButton/PrimaryButton";
import { SplitAuthLayout } from "@/components/SplitAuthLayout/SplitAuthLayout";
import { TextField } from "@/components/TextField/TextField";
import { apiPost } from "@/lib/api";
import { AuthResponse, saveToken } from "@/lib/auth";
import { CadastroDadosVisual } from "./CadastroDadosVisual";
import styles from "./page.module.css";

function mapRole(papel: string | null) {
  if (papel === "prestador") return "provider";
  return "client";
}

export default function CadastroDadosPage() {
  const router = useRouter();
  const params = useSearchParams();
  const papel = params.get("papel");
  const role = useMemo(() => mapRole(papel), [papel]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [cep, setCep] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!papel || (papel !== "cliente" && papel !== "prestador")) {
    return (
      <div className={styles.invalid}>
        <p>Papel inválido.</p>
        <Link href="/cadastro">Voltar</Link>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!acceptTerms) {
      setError("Você precisa aceitar os termos.");
      return;
    }
    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }
    setLoading(true);
    try {
      const data = await apiPost<AuthResponse>("/auth/register", {
        name,
        email,
        password,
        confirmPassword,
        phone,
        cep: cep || undefined,
        role,
        acceptTerms: true,
      });
      saveToken(data.accessToken, false);
      router.push("/inicio");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Não foi possível criar a conta",
      );
    } finally {
      setLoading(false);
    }
  }

  const subtitle =
    role === "provider"
      ? "Preencha os dados para começar a oferecer serviços."
      : "Preencha os dados abaixo para começar a contratar.";

  return (
    <SplitAuthLayout visual={<CadastroDadosVisual />}>
      <div className={styles.inner}>
        <h1 className={styles.title}>Crie sua conta</h1>
        <p className={styles.subtitle}>{subtitle}</p>
        {error && <FormError message={error} />}
        <form className={styles.form} onSubmit={handleSubmit}>
          <TextField
            label="Nome completo"
            placeholder="João da Silva"
            value={name}
            onChange={(e) => setName(e.target.value)}
            icon={<User size={18} />}
            required
          />
          <TextField
            label="E-mail"
            type="email"
            placeholder="joao@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<Mail size={18} />}
            required
          />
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
          <div className={styles.row}>
            <TextField
              label="Telefone"
              placeholder="(11) 99999-9999"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              icon={<Phone size={18} />}
              required
            />
            <TextField
              label="CEP"
              placeholder="00000-000"
              value={cep}
              onChange={(e) => setCep(e.target.value)}
              icon={<MapPin size={18} />}
            />
          </div>
          <label className={styles.terms}>
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
            />
            <span>
              Li e concordo com os{" "}
              <Link href="#" className={styles.termsLink}>
                Termos de Uso
              </Link>{" "}
              e{" "}
              <Link href="#" className={styles.termsLink}>
                Política de Privacidade
              </Link>
              .
            </span>
          </label>
          <PrimaryButton type="submit" disabled={loading}>
            {loading ? "Criando..." : "Criar minha conta"}
          </PrimaryButton>
        </form>
        <p className={styles.footer}>
          Já tem uma conta?{" "}
          <Link href="/login" className={styles.link}>
            Entrar
          </Link>
        </p>
      </div>
    </SplitAuthLayout>
  );
}
