import Link from 'next/link';
import { AuthShell } from '@/components/auth-shell';
import { ResetPasswordForm } from '@/components/reset-password-form';

type PageProps = {
  searchParams: Promise<{ token?: string }>;
};

export default async function RedefinirSenhaPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const token = params.token ?? '';

  return (
    <AuthShell
      title="Redefinir senha"
      subtitle="Escolha uma nova senha para sua conta"
      footer={
        <p className="text-center">
          <Link
            href="/login"
            className="text-sm font-medium text-[var(--color-secondary)] hover:underline"
          >
            Voltar ao login
          </Link>
        </p>
      }
    >
      <ResetPasswordForm token={token} />
    </AuthShell>
  );
}
