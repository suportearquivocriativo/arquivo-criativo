"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";

export default function SupportPage() {
  const router = useRouter();

  return (
    <div style={{ minHeight: "100vh", background: "#000", color: "#fff" }}>
      <header style={{ padding: "30px 40px", display: "flex", alignItems: "center", gap: "20px" }}>
        <ArrowLeft size={24} onClick={() => router.push("/profile")} style={{ cursor: "pointer", color: "#E7D1B0" }} />
        <h1 style={{ fontSize: "16px", fontWeight: "600", letterSpacing: "1px", textTransform: "uppercase" }}>Suporte</h1>
      </header>

      <main style={{ maxWidth: "600px", margin: "0 auto", padding: "20px" }}>
        <div style={{ background: "#1a1a1a", padding: "30px", borderRadius: "12px", border: "1px solid #333", textAlign: "center" }}>
          <Mail size={40} color="#E7D1B0" style={{ marginBottom: "20px" }} />
          
          <p style={{ color: "#ccc", fontSize: "15px", lineHeight: "1.6", marginBottom: "25px" }}>
            Em caso de problemas ou dúvidas em relação ao produto Arquivo Criativo, favor enviar e-mail para <strong style={{ color: "#E7D1B0" }}>suportearquivocriativo@gmail.com</strong>.
          </p>

          <div style={{ borderTop: "1px solid #333", paddingTop: "25px", marginBottom: "25px" }}>
            <p style={{ fontSize: "12px", color: "#666", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "10px" }}>Atenção</p>
            <p style={{ fontWeight: "700", color: "#fff", fontSize: "14px" }}>
              O SUPORTE É FEITO EXCLUSIVAMENTE PELO E-MAIL<br/>
              <span style={{ color: "#E7D1B0" }}>suportearquivocriativo@gmail.com</span>
            </p>
          </div>

          <p style={{ color: "#888", fontSize: "13px", lineHeight: "1.6", fontStyle: "italic" }}>
            Para melhor atendê-lo(a), peço que não utilize o Instagram para estes atendimentos, pois assim eu consigo concentrar minha atenção, o que facilita o trabalho e diminui o tempo de retorno.
          </p>
        </div>
      </main>
    </div>
  );
}