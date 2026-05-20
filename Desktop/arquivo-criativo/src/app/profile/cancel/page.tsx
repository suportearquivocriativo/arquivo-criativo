"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";

export default function CancelPage() {
  const router = useRouter();

  const sectionStyle = {
    background: "#000",
    border: "1px solid #333",
    padding: "30px",
    borderRadius: "12px",
    marginBottom: "30px"
  };

  const titleStyle = {
    fontSize: "18px",
    fontWeight: "700",
    color: "#E7D1B0",
    textAlign: "center" as const,
    marginBottom: "20px",
    textTransform: "uppercase" as const
  };

  return (
    <div style={{ minHeight: "100vh", background: "#000", color: "#fff" }}>
      <header style={{ padding: "30px 40px", display: "flex", alignItems: "center", gap: "20px" }}>
        <ArrowLeft 
          size={24} 
          onClick={() => router.push("/profile")} 
          style={{ cursor: "pointer", color: "#E7D1B0" }} 
        />
        <h1 style={{ fontSize: "16px", fontWeight: "600", letterSpacing: "1px", textTransform: "uppercase" }}>
          Cancelamento e Reembolso
        </h1>
      </header>

      <main style={{ maxWidth: "700px", margin: "0 auto", padding: "0 20px" }}>
        
        {/* Seção Cancelar Assinatura */}
        <section style={sectionStyle}>
          <h2 style={titleStyle}>Cancelar Assinatura</h2>
          
          <p style={{ fontSize: "14px", lineHeight: "1.6", color: "#ccc", marginBottom: "20px" }}>
            O cancelamento da assinatura (após 7 dias a partir da data de confirmação do pagamento) significa apenas que sua assinatura não se renovará, automaticamente, após o prazo de 12 meses (assinatura anual). Portanto, você ainda permanecerá na plataforma até completar o período da assinatura. O cancelamento não implica na devolução do valor investido.
          </p>

          <div style={{ background: "#111", padding: "20px", borderRadius: "8px", borderLeft: "4px solid #E7D1B0" }}>
            <p style={{ fontSize: "14px", fontWeight: "700", color: "#E7D1B0", textDecoration: "underline", marginBottom: "10px" }}>
              Instruções de cancelamento:
            </p>
            <p style={{ fontSize: "13px", color: "#aaa", lineHeight: "1.5" }}>
              Depois da compra e em cada renovação, você recebe um e-mail com o título <strong>Pagamento de assinatura aprovado</strong>.<br/>
              Esse e-mail tem um botão para gerenciar a assinatura.<br/>
              Através desse botão você pode cancelar a assinatura ou trocar os dados do cartão de crédito.
            </p>
          </div>

          {/* Imagem vinda da pasta /public */}
          <div style={{ marginTop: "30px", textAlign: "center" }}>
            <img 
              src="/instrucoes-cancelamento.png" 
              alt="Instruções Kiwify" 
              style={{ width: "100%", borderRadius: "8px", border: "1px solid #333", display: "block" }} 
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                console.error("Verifique se a imagem está na pasta public com o nome correto.");
              }}
            />
            <p style={{ fontSize: "11px", color: "#555", marginTop: "15px" }}>
              Essa imagem e informações são da própria plataforma da Kiwify. Para acessá-las, basta <a href="https://dashboard.kiwify.com.br" target="_blank" rel="noopener noreferrer" style={{ color: "#E7D1B0" }}>CLICAR AQUI</a>.<br/>
              Portanto, o cancelamento da assinatura é feito, EXCLUSIVAMENTE, pela plataforma da Kiwify.
            </p>
          </div>
        </section>

        {/* Seção Reembolso */}
        <section style={sectionStyle}>
          <h2 style={titleStyle}>Reembolso</h2>
          <p style={{ fontSize: "14px", lineHeight: "1.6", color: "#ccc", marginBottom: "20px", textAlign: "center" }}>
            Pedidos de reembolso podem ser feitos até <strong>7 dias</strong> a partir da data de confirmação do pagamento, EXCLUSIVAMENTE, pela plataforma da Kiwify.
          </p>
          
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "13px", color: "#aaa", marginBottom: "15px" }}>Para solicitar reembolso acesse o link:</p>
            <a 
              href="https://reembolso.kiwify.com.br/login" 
              target="_blank"
              rel="noopener noreferrer"
              style={{ 
                display: "inline-flex", alignItems: "center", gap: "10px", color: "#E7D1B0", 
                textDecoration: "none", fontWeight: "600", fontSize: "15px" 
              }}
            >
              reembolso.kiwify.com.br/login <ExternalLink size={16} />
            </a>
          </div>
        </section>

      </main>
    </div>
  );
}