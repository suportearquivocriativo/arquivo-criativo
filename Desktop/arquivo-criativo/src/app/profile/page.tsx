"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { Settings, ClipboardList, LogOut, User, ArrowLeft, Star, MessageSquare, ShieldAlert } from "lucide-react";

export default function Profile() {
  const router = useRouter();
  const { user, isSubscriber, loading, refreshUserData } = useAuth();
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);

  // Carrega APENAS a data de expiração da tabela profiles, já que nome e foto pegaremos do Auth
  async function loadSubscriptionExpiration(userId: string) {
    try {
      const { data } = await supabase
        .from("profiles")
        .select("expires_at")
        .eq("id", userId)
        .maybeSingle();
      
      if (data?.expires_at) {
        setExpiresAt(data.expires_at);
      }
    } catch (err) {
      console.error("Erro ao buscar expiração:", err);
    } finally {
      setFetching(false);
    }
  }

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }

    if (user) {
      if (refreshUserData) {
        refreshUserData().then(() => loadSubscriptionExpiration(user.id));
      } else {
        loadSubscriptionExpiration(user.id);
      }
    }
  }, [user, loading]);

  if (loading || (fetching && !user)) {
    return <div style={centerStyle}>Carregando perfil...</div>;
  }

  if (!user) return null;

  // FONTE DA VERDADE: Puxa o nome e foto exatamente do mesmo lugar que a página Editar salvou!
  const displayName = user.user_metadata?.name || "Usuário sem nome";
  const displayAvatar = user.user_metadata?.avatar_url || "";

  const dataCadastro = user.created_at 
    ? new Date(user.created_at).toLocaleDateString("pt-BR") 
    : "Não informada";

  const dataExpiracao = expiresAt
    ? new Date(expiresAt).toLocaleDateString("pt-BR")
    : "Pendente";

  const handleLogoutClick = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Erro ao sair:", err);
    }
    router.push("/login");
  };

  return (
    <main style={{ background: "#000", minHeight: "100vh", color: "#fff", padding: "40px 20px" }}>
      <div style={{ maxWidth: "500px", margin: "0 auto" }}>
        
        <button 
          onClick={() => {
            router.push("/");
            router.refresh();
          }}
          style={{ display: "flex", alignItems: "center", gap: "8px", background: "none", border: "none", cursor: "pointer", color: "#aaa", fontSize: "14px", marginBottom: "30px", padding: 0 }}
        >
          <ArrowLeft size={16} /> Voltar para a Vitrine
        </button>

        <h1 style={{ fontSize: "22px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", textAlign: "center", marginBottom: "30px" }}>
          Meu Perfil
        </h1>
        
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "30px" }}>
          <div style={{ width: "90px", height: "90px", borderRadius: "50%", background: "#111", border: "1px solid #222", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "15px", overflow: "hidden" }}>
            {displayAvatar ? (
              // O timestamp (?t=) garante que o navegador não faça cache da imagem antiga
              <img src={`${displayAvatar}?t=${new Date().getTime()}`} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <User size={40} color="#555" />
            )}
          </div>
          <h2 style={{ fontSize: "18px", fontWeight: 600, margin: "0 0 4px", color: "#fff" }}>
            {displayName}
          </h2>
          <span style={{ fontSize: "14px", color: "#666", marginBottom: "14px" }}>{user.email}</span>
          
          <span style={{ 
            fontSize: "10px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", 
            color: isSubscriber ? "#52fa7c" : "#fff", 
            background: isSubscriber ? "#14321a" : "#111", 
            padding: "5px 14px", borderRadius: "20px", 
            border: isSubscriber ? "1px solid #1f4d28" : "1px solid #222" 
          }}>
            {isSubscriber ? "Assinante" : "Membro Gratuito"}
          </span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: isSubscriber ? "1fr 1fr" : "1fr", gap: "12px", marginBottom: "30px" }}>
          <div style={infoBoxStyle}>
            <label style={labelStyle}>DATA DO CADASTRO</label>
            <span style={valueStyle}>{dataCadastro}</span>
          </div>

          {isSubscriber && (
            <div style={infoBoxStyle}>
              <label style={labelStyle}>DATA DE EXPIRAÇÃO</label>
              <span style={{ ...valueStyle, color: "#52fa7c" }}>{dataExpiracao}</span>
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          
          <button onClick={() => router.push("/profile/edit")} style={menuItemStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <Settings size={18} color="#fff" />
              <span style={{ fontSize: "14px", fontWeight: 500 }}>Editar Perfil</span>
            </div>
            <span style={{ color: "#444", fontSize: "12px" }}>➔</span>
          </button>

          {!isSubscriber && (
            <button onClick={() => router.push("/my-orders")} style={menuItemStyle}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <ClipboardList size={18} color="#fff" />
                <span style={{ fontSize: "14px", fontWeight: 500 }}>Meus Pedidos</span>
              </div>
              <span style={{ color: "#444", fontSize: "12px" }}>➔</span>
            </button>
          )}

          {isSubscriber && (
            <>
              <button onClick={() => router.push("/profile/suggestions")} style={menuItemStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <Star size={18} color="#ffd700" />
                  <span style={{ fontSize: "14px", fontWeight: 500 }}>Sugestões de Adesivos</span>
                </div>
                <span style={{ color: "#444", fontSize: "12px" }}>➔</span>
              </button>

              <button onClick={() => router.push("/profile/support")} style={menuItemStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <MessageSquare size={18} color="#fff" />
                  <span style={{ fontSize: "14px", fontWeight: 500 }}>Suporte Prioritário</span>
                </div>
                <span style={{ color: "#444", fontSize: "12px" }}>➔</span>
              </button>

              <button onClick={() => router.push("/profile/cancel")} style={menuItemStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <ShieldAlert size={18} color="#aaa" />
                  <span style={{ fontSize: "14px", fontWeight: 500, color: "#aaa" }}>Cancelar / Reembolso</span>
                </div>
                <span style={{ color: "#444", fontSize: "12px" }}>➔</span>
              </button>
            </>
          )}

          <button onClick={handleLogoutClick} style={{ ...menuItemStyle, border: "1px solid #2d1313", background: "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <LogOut size={18} color="#ff4b4b" />
              <span style={{ fontSize: "14px", fontWeight: 500, color: "#ff4b4b" }}>Sair da Conta</span>
            </div>
          </button>

        </div>

      </div>
    </main>
  );
}

const centerStyle = { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", color: "#aaa", background: "#000" };
const infoBoxStyle = { background: "#111", border: "1px solid #222", padding: "16px", borderRadius: "12px", display: "flex", flexDirection: "column" as const, alignItems: "center", gap: "4px" };
const labelStyle = { fontSize: "10px", fontWeight: 600, color: "#444", letterSpacing: "0.5px" };
const valueStyle = { fontSize: "16px", fontWeight: 700, color: "#fff" };
const menuItemStyle = { width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", background: "#111", border: "1px solid #222", borderRadius: "12px", color: "#fff", cursor: "pointer", textAlign: "left" as const };