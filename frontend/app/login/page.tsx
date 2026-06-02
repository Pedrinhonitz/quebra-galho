import Link from 'next/link';
import { LoginForm } from '@/components/login-form';
import { AuthShell } from '@/components/auth-shell';

type PageProps = {
  searchParams: Promise<{ cadastro?: string; senha?: string }>;
};

export default async function LoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const successMessage =
    params.cadastro === 'ok'
      ? 'Conta criada com sucesso. Faça login para continuar.'
      : params.senha === 'ok'
        ? 'Senha redefinida com sucesso. Faça login com a nova senha.'
        : null;

  return (
    <AuthShell
      title="Entrar na sua conta"
      subtitle="Acesse como cliente ou prestador de serviços"
      footer={
        <div className="flex flex-col items-center gap-4">
          <Link
            href="/esqueci-senha"
            className="text-sm font-medium text-[var(--color-secondary)] hover:underline"
          >
            Esqueci minha senha
          </Link>
          <Link
            href="/cadastro"
            className="w-full rounded-xl border-2 border-[var(--color-button)] py-3 text-center text-sm font-semibold text-[var(--color-button)] transition hover:bg-[var(--color-button)] hover:text-white"
          >
            Criar conta
          </Link>
        </div>
      }
    >
      {successMessage ? (
        <p className="mb-4 rounded-xl bg-[var(--color-tertiary)]/15 px-4 py-3 text-center text-sm text-[var(--color-text)]">
          {successMessage}
        </p>
      ) : null}
      <LoginForm />
    </AuthShell>
  );
}
