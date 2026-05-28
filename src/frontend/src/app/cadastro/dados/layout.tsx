import { ReactNode, Suspense } from "react";

export default function CadastroDadosLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <Suspense fallback={null}>{children}</Suspense>;
}
