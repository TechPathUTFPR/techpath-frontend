import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TechPath — descubra seu caminho na tecnologia",
  description:
    "Responda ao questionário de afinidade, descubra as áreas de TI que mais combinam com você e siga uma trilha de estudos.",
  icons: { icon: "/icon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
