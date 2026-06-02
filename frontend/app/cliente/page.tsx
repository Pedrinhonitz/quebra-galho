import { LogoutButton } from '@/components/logout-button';
import { getCurrentUser } from '@/lib/get-current-user';

export default async function ClientePage() {
  const user = await getCurrentUser();

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-6 px-4">
      <h1 className="text-2xl font-bold text-[var(--color-secondary)]">
        Área do cliente
      </h1>
      <p className="text-center text-[var(--color-text-muted)]">
        Olá, {user?.name ?? 'usuário'}
      </p>
      <LogoutButton />
    </main>
  );
}
