import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../contexts/AuthContext"; // Importação do contexto de autenticação

// Configuração da Montserrat para ser aplicada globalmente
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: "Arquivo Criativo",
  description: "Biblioteca premium de recursos visuais",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-br">
      <body 
        className={montserrat.className} 
        style={{ 
          margin: 0, 
          padding: 0, 
          background: "#fafafa", 
          WebkitFontSmoothing: "antialiased", 
          MozOsxFontSmoothing: "grayscale"
        }}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}