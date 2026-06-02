import { BrandLogo } from '@/components/brand-logo';

type AuthShellProps = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-white p-8 shadow-sm">
        <div className="mb-8 flex justify-center">
          <BrandLogo />
        </div>
        <h1 className="mb-2 text-center text-xl font-bold text-[var(--color-text)]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mb-8 text-center text-sm text-[var(--color-text-muted)]">
            {subtitle}
          </p>
        ) : (
          <div className="mb-8" />
        )}
        {children}
        {footer ? <div className="mt-6">{footer}</div> : null}
      </div>
    </main>
  );
}
