"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../../lib/supabase";
import { useRouter } from "next/navigation";
import { ArrowLeft, MessageSquare, Send, Loader2, CheckCircle2 } from "lucide-react";

export default function SuggestionsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [user, setUser] = useState<any>(null);

  const [niche, setNiche] = useState("");
  const [phrase, setPhrase] = useState("");

  useEffect(() => {
    async function checkAccess() {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push("/login");
        return;
      }
      setUser(user);

      const { data: subData } = await supabase
        .from('subscriptions')
        .select('status')
        .eq('user_id', user.id)
        .single();

      if (subData?.status !== 'active') {
        router.push("/profile");
      }
    }
    checkAccess();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phrase) return;

    setLoading(true);
    const { error } = await supabase.from('suggestions').insert([
      {
        user_id: user.id,
        phrase_suggestion: phrase,
        niche: niche
      }
    ]);

    if (!error) {
      setSubmitted(true);
    } else {
      alert("Erro ao enviar: " + error.message);
    }
    setLoading(false);
  };

  const inputStyle = {
    width: "100%",
    background: "#1a1a1a",
    border: "1px solid #333",
    padding: "15px",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "14px",
    outline: "none",
    marginTop: "8px",
    fontFamily: "inherit"
  };

  if (submitted) {
    return (
      <div style={{ minHeight: "100vh", background: "#000", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px", textAlign: "center" }}>
        <CheckCircle2 size={60} color="#E7D1B0" style={{ marginBottom: "20px" }} />
        <h2 style={{ fontSize: "24px", marginBottom: "10px" }}>Sugestão Enviada!</h2>
        <p style={{ color: "#666", marginBottom: "30px" }}>Obrigada por colaborar com o Arquivo Criativo. <br/> Vamos analisar sua ideia com carinho.</p>
        <button 
          onClick={() => router.push("/profile")}
          style={{ background: "#E7D1B0", color: "#000", padding: "15px 30px", borderRadius: "8px", fontWeight: "700", border: "none", cursor: "pointer" }}
        >
          Voltar ao Perfil
        </button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#000", color: "#fff" }}>
      <header style={{ padding: "30px 40px", display: "flex", alignItems: "center", gap: "20px" }}>
        <ArrowLeft size={24} onClick={() => router.push("/profile")} style={{ cursor: "pointer", color: "#E7D1B0" }} />
        <h1 style={{ fontSize: "16px", fontWeight: "600", letterSpacing: "1px", textTransform: "uppercase" }}>Sugestão de Adesivos</h1>
      </header>

      <main style={{ maxWidth: "500px", margin: "0 auto", padding: "20px" }}>
        <div style={{ marginBottom: "30px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#E7D1B0", marginBottom: "10px" }}>
            <MessageSquare size={20} />
            <span style={{ fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px" }}>Co-criação</span>
          </div>
          {/* TEXTO INICIAL AJUSTADO */}
          <p style={{ color: "#666", fontSize: "14px", lineHeight: "1.6" }}>
            Sentiu falta de alguma palavra, frase ou nicho específico? Deixe sua sugestão abaixo e ela poderá se tornar um adesivo oficial nas próximas atualizações.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div>
            {/* LABEL AJUSTADA */}
            <label style={{ fontSize: "11px", color: "#666", textTransform: "uppercase", fontWeight: "600" }}>Nicho / Tema</label>
            <input 
              style={inputStyle} 
              placeholder="Ex: Arquitetura, Bem-estar, Joias..." 
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
            />
          </div>

          <div>
            {/* LABEL E PLACEHOLDER AJUSTADOS */}
            <label style={{ fontSize: "11px", color: "#666", textTransform: "uppercase", fontWeight: "600" }}>Sua Frase / Palavra</label>
            <textarea 
              style={{ ...inputStyle, minHeight: "120px", resize: "none" }} 
              placeholder="Escreva aqui a frase/palavra que você gostaria de ver em formato de adesivo..."
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading || !phrase}
            style={{ 
              background: "#E7D1B0", 
              color: "#000", 
              padding: "18px", 
              borderRadius: "8px", 
              fontWeight: "700", 
              border: "none", 
              cursor: "pointer", 
              marginTop: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              opacity: loading || !phrase ? 0.6 : 1,
              textTransform: "uppercase"
            }}
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Send size={18} />}
            {loading ? "Enviando..." : "Enviar Sugestão"}
          </button>
        </form>
      </main>
    </div>
  );
}