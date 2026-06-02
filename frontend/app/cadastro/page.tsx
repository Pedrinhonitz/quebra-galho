import Link from 'next/link';
import { AuthShell } from '@/components/auth-shell';
import { RegisterForm } from '@/components/register-form';

export default function CadastroPage() {
  return (
    <AuthShell
      title="Criar conta"
      subtitle="Cadastre-se como cliente ou prestador de serviços"
      footer={
        <p className="text-center text-sm text-[var(--color-text-muted)]">
          Já tem conta?{' '}
          <Link
            href="/login"
            className="font-medium text-[var(--color-secondary)] hover:underline"
          >
            Entrar
          </Link>
        </p>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
