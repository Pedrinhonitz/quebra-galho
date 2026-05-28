import { ReactNode, Suspense } from "react";

export default function RedefinirLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}
