import { fontVariableClassNames } from "@/lib/fonts";
import "../globals.css";

export default function RedirectLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariableClassNames}>
      <body className="min-h-screen bg-bg font-sans text-text">{children}</body>
    </html>
  );
}
