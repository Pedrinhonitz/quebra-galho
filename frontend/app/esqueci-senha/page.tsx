import { AuthShell } from '@/components/auth-shell';
import { ForgotPasswordForm } from '@/components/forgot-password-form';

export default function EsqueciSenhaPage() {
  return (
    <AuthShell
      title="Esqueci minha senha"
      subtitle="Informe seu e-mail para gerar o link de redefinição"
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
