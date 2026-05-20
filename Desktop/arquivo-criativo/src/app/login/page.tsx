"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Montserrat } from "next/font/google";

// Configuração da fonte Montserrat integrada ao Next.js
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  display: "swap",
});

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      alert("Erro ao entrar: " + error.message);
    } else {
      router.push("/");
    }
    setLoading(false);
  };

  return (
    <div className={montserrat.className} style={{ 
      minHeight: "100vh", 
      display: "flex", 
      background: "#111111", 
      color: "#FFFFFF"
    }}>
      {/* Lado Esquerdo: Banner Imersivo */}
      <div style={{ 
        flex: 1, 
        display: "flex", 
        flexDirection: "column", 
        justifyContent: "center", 
        padding: "80px",
        background: "linear-gradient(rgba(17,17,17,0.85), rgba(17,17,17,0.85)), url('https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1974&auto=format&fit=crop')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        borderRight: "1px solid #222"
      }}>
        <h1 style={{ 
          fontSize: "42px", 
          color: "#E7D1B0", 
          marginBottom: "20px", 
          fontWeight: "300", 
          letterSpacing: "4px",
          textTransform: "uppercase"
        }}>
          Arquivo Criativo
        </h1>
        <p style={{ 
          fontSize: "16px", 
          maxWidth: "380px", 
          lineHeight: "1.8", 
          color: "#666",
          fontWeight: "400"
        }}>
          Recursos visuais curados para elevar sua presença digital ao próximo nível.
        </p>
      </div>

      {/* Lado Direito: Área de Acesso */}
      <div style={{ 
        width: "500px", 
        display: "flex", 
        flexDirection: "column", 
        justifyContent: "center", 
        padding: "80px",
        background: "#111111" 
      }}>
        <div style={{ marginBottom: "50px" }}>
          <h2 style={{ 
            fontSize: "22px", 
            fontWeight: "300", 
            letterSpacing: "3px", 
            color: "#E7D1B0",
            textTransform: "uppercase" 
          }}>
            Acesso à Plataforma
          </h2>
          <div style={{ 
            width: "40px", 
            height: "1px", 
            background: "#E7D1B0", 
            marginTop: "12px" 
          }}></div>
        </div>

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "35px" }}>
          
          {/* E-mail */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ fontSize: "10px", textTransform: "uppercase", color: "#666", letterSpacing: "2px" }}>E-mail</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Digite seu e-mail"
              style={{ 
                background: "transparent", 
                border: "none", 
                borderBottom: "1px solid #222", 
                padding: "12px 0", 
                color: "#fff", 
                outline: "none",
                fontSize: "14px"
              }} 
            />
          </div>

          {/* Senha */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", position: "relative" }}>
            <label style={{ fontSize: "10px", textTransform: "uppercase", color: "#666", letterSpacing: "2px" }}>Senha</label>
            <div style={{ position: "relative" }}>
              <input 
                type={showPassword ? "text" : "password"} 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha"
                style={{ 
                  background: "transparent", 
                  border: "none", 
                  borderBottom: "1px solid #222", 
                  padding: "12px 0", 
                  width: "100%",
                  color: "#fff", 
                  outline: "none",
                  fontSize: "14px"
                }} 
              />
              <div 
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: "absolute", right: "0", top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#444" }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </div>
            </div>
          </div>

          {/* Opções de Rodapé do Formulário */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
              <input 
                type="checkbox" 
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ accentColor: "#E7D1B0", cursor: "pointer", width: "14px", height: "14px" }}
              />
              <label htmlFor="remember" style={{ fontSize: "12px", color: "#666", cursor: "pointer", fontWeight: "400" }}>
                Lembrar de mim
              </label>
            </div>
            
            <span style={{ fontSize: "12px", color: "#E7D1B0", cursor: "pointer", opacity: 0.9, fontWeight: "400" }}>
              Esqueceu sua senha?
            </span>
          </div>

          <button 
            disabled={loading}
            style={{ 
              marginTop: "10px", 
              padding: "18px", 
              background: "#E7D1B0", 
              color: "#111", 
              border: "none", 
              borderRadius: "0px", 
              fontWeight: "600", 
              textTransform: "uppercase",
              letterSpacing: "3px",
              fontSize: "12px",
              cursor: "pointer",
              transition: "all 0.4s ease"
            }}
          >
            {loading ? "Aguarde..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}