import type { ReactNode } from "react";

export default function RedirectLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar">
      <body>{children}</body>
    </html>
  );
}
