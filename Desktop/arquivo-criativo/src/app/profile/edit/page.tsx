"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { ArrowLeft, User, Camera } from "lucide-react";

export default function EditProfile() {
  const router = useRouter();
  const { user, loading, refreshUserData } = useAuth();
  
  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Carrega os dados iniciais do usuário APENAS UMA VEZ quando o componente monta
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }

    if (user && !name && !avatarUrl) {
      // Puxa direto dos metadados salvos na sessão
      const authName = user.user_metadata?.name || "";
      const authAvatar = user.user_metadata?.avatar_url || "";
      
      setName(authName);
      setAvatarUrl(authAvatar);
    }
  }, [user, loading]);

  if (loading) return <div style={centerStyle}>Carregando dados...</div>;
  if (!user) return null;

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      setMessage(null);
      if (!e.target.files || e.target.files.length === 0) return;

      const file = e.target.files[0];
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      setAvatarUrl(publicUrl);
      setMessage({ text: "Foto carregada! Lembre-se de salvar as alterações abaixo.", type: "success" });
    } catch (err: any) {
      console.error(err);
      setMessage({ text: "Erro ao carregar imagem.", type: "error" });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const finalName = name.trim();

    if (!finalName) {
      setMessage({ text: "O campo Nome Completo não pode ficar em branco.", type: "error" });
      setSaving(false);
      return;
    }

    try {
      // 1. Atualiza os metadados na sessão de autenticação do Supabase
      const { error: authError } = await supabase.auth.updateUser({
        data: { name: finalName, avatar_url: avatarUrl }
      });

      if (authError) throw authError;

      // 2. Atualiza a tabela pública 'profiles'
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ name: finalName, avatar_url: avatarUrl })
        .eq("id", user.id);

      if (profileError) throw profileError;

      // 3. Atualização de senha opcional
      if (newPassword) {
        if (newPassword !== confirmPassword) {
          setMessage({ text: "As senhas digitadas não coincidem.", type: "error" });
          setSaving(false);
          return;
        }
        if (newPassword.length < 6) {
          setMessage({ text: "A nova senha deve ter no mínimo 6 caracteres.", type: "error" });
          setSaving(false);
          return;
        }

        const { error: passwordError } = await supabase.auth.updateUser({
          password: newPassword
        });

        if (passwordError) throw passwordError;
        setNewPassword("");
        setConfirmPassword("");
      }

      // 4. Atualiza o estado global em memória
      if (refreshUserData) {
        await refreshUserData();
      }

      setMessage({ text: "Alterações gravadas com sucesso!", type: "success" });
    } catch (err: any) {
      console.error(err);
      setMessage({ text: err.message || "Erro ao salvar alterações.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <main style={{ background: "#000", minHeight: "100vh", color: "#fff", padding: "40px 20px" }}>
      <div style={{ maxWidth: "500px", margin: "0 auto" }}>
        
        <button 
          onClick={() => { window.location.href = "/profile"; }}
          style={{ display: "flex", alignItems: "center", gap: "8px", background: "none", border: "none", cursor: "pointer", color: "#aaa", fontSize: "14px", marginBottom: "30px", padding: 0 }}
        >
          <ArrowLeft size={16} /> Voltar ao perfil
        </button>

        {message && (
          <div style={{
            background: message.type === "success" ? "#14321a" : "#2d1313",
            border: message.type === "success" ? "1px solid #1f4d28" : "1px solid #4a1c1c",
            color: message.type === "success" ? "#52fa7c" : "#ff4b4b",
            padding: "14px", borderRadius: "8px", marginBottom: "20px", fontSize: "14px", textAlign: "center"
          }}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSave} style={{ background: "#111", border: "1px solid #222", borderRadius: "16px", padding: "30px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "25px", display: "flex", alignItems: "center", gap: "10px" }}>
            <User size={20} /> Dados do Perfil
          </h2>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "25px" }}>
            <div style={{ position: "relative", width: "100px", height: "100px", borderRadius: "50%", background: "#222", border: "1px solid #333", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {avatarUrl ? (
                <img src={avatarUrl} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <User size={45} color="#555" />
              )}
              {uploading && (
                <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px" }}>
                  ...
                </div>
              )}
            </div>
            
            <label style={{ marginTop: "12px", background: "#222", border: "1px solid #333", padding: "8px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
              <Camera size={14} />
              {uploading ? "Carregando..." : "Escolher Imagem"}
              <input type="file" accept="image/*" onChange={handleAvatarUpload} disabled={uploading} style={{ display: "none" }} />
            </label>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={inputLabelStyle}>NOME COMPLETO</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                placeholder="Seu nome de exibição"
                style={inputStyle}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={inputLabelStyle}>E-MAIL (NÃO EDITÁVEL)</label>
              <input 
                type="email" 
                value={user.email || ""} 
                disabled 
                style={{ ...inputStyle, background: "#1a1a1a", color: "#666", cursor: "not-allowed", border: "1px solid #222" }}
              />
            </div>

            <hr style={{ border: "none", borderTop: "1px solid #222", margin: "10px 0" }} />

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={inputLabelStyle}>NOVA SENHA (DEIXE EM BRANCO SE NÃO QUISER ALTERAR)</label>
              <input 
                type="password" 
                value={newPassword} 
                onChange={(e) => setNewPassword(e.target.value)} 
                placeholder="Mínimo 6 caracteres"
                style={inputStyle}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={inputLabelStyle}>CONFIRMAR NOVA SENHA</label>
              <input 
                type="password" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                placeholder="Repita a nova senha"
                style={inputStyle}
              />
            </div>

          </div>

          <button 
            type="submit" 
            disabled={saving || uploading}
            style={{
              width: "100%", background: "#fff", color: "#000", border: "none", 
              padding: "14px", borderRadius: "12px", fontWeight: 700, fontSize: "14px", 
              marginTop: "30px", cursor: (saving || uploading) ? "not-allowed" : "pointer",
              opacity: (saving || uploading) ? 0.7 : 1
            }}
          >
            {saving ? "Salvando Alterações..." : "✓ Salvar Alterações"}
          </button>

        </form>
      </div>
    </main>
  );
}

const centerStyle = { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", color: "#aaa", background: "#000" };
const inputLabelStyle = { fontSize: "10px", fontWeight: 700, color: "#555", letterSpacing: "0.5px" };
const inputStyle = { width: "100%", background: "#161616", border: "1px solid #2a2a2a", padding: "14px 16px", borderRadius: "10px", color: "#fff", fontSize: "14px", outline: "none" };