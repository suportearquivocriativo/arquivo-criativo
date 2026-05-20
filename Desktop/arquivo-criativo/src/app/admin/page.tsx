"use client";

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "../../lib/supabase";

export default function AdminPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"single" | "bulk">("single");
  const [loading, setLoading] = useState(false);

  // Estados do formulário
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [r2Key, setR2Key] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [thumbUrl, setThumbUrl] = useState("");
  const [price, setPrice] = useState("0.00");
  const [accessType, setAccessType] = useState("free");
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);

  // Carrega todas as categorias cadastradas no banco
  useEffect(() => {
    async function fetchCategories() {
      const { data } = await supabase.from("categories").select("*");
      if (data) setCategories(data);
    }
    fetchCategories();
  }, []);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    setSlug(val.toLowerCase().trim().replace(/[\s_]+/g, "-").replace(/[^\w\-]+/g, ""));
  };

  const toggleCategory = (id: string) => {
    setSelectedCategoryIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSaveSingleProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Pega a sessão ativa para passar na verificação de segurança do servidor
      const { data: { session } } = await supabase.auth.getSession();

      const response = await fetch("/api/admin-insert", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session?.access_token || ""}`
        },
        body: JSON.stringify({ 
          name, slug, r2_key: r2Key, preview_url: previewUrl, 
          thumb_url: thumbUrl, price: parseFloat(price), 
          access_type: accessType, selectedCategoryIds 
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Erro ao salvar produto");

      alert("Perfeito! Produto cadastrado e distribuído com sucesso.");
      setName(""); setSlug(""); setR2Key(""); setPreviewUrl(""); setThumbUrl(""); setPrice("0.00"); setSelectedCategoryIds([]);
    } catch (err: any) { 
      alert("Erro no cadastro: " + err.message); 
    } finally { 
      setLoading(false); 
    }
  };

  // Função recursiva para renderizar categorias e suas subcategorias infinitas de forma hierárquica
  const renderCategoryTree = (parentId: string | null, level = 0) => {
    const currentLevelCats = categories.filter(c => c.parent_id === parentId);

    return currentLevelCats.map(cat => {
      const hasChildren = categories.some(c => c.parent_id === cat.id);
      
      return (
        <div key={cat.id} style={{ marginLeft: `${level * 20}px`, marginTop: "6px" }}>
          <label style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "8px", 
            fontSize: level === 0 ? "14px" : "13px", 
            fontWeight: level === 0 ? 800 : 400,
            textTransform: level === 0 ? "uppercase" : "none",
            cursor: "pointer",
            color: level === 0 ? "#111" : "#444"
          }}>
            <input 
              type="checkbox" 
              checked={selectedCategoryIds.includes(cat.id)} 
              onChange={() => toggleCategory(cat.id)} 
              style={{ cursor: "pointer" }}
            />
            {cat.name}
          </label>
          {/* Se esta categoria tiver filhas, chama a função novamente aumentando o recuo */}
          {hasChildren && (
            <div style={{ display: "flex", flexDirection: "column", gap: "2px", marginBottom: "8px" }}>
              {renderCategoryTree(cat.id, level + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div style={{ maxWidth: "900px", margin: "40px auto", padding: "20px", fontFamily: "sans-serif", background: "#fff", borderRadius: "12px", border: "1px solid #eee" }}>
      <h1 style={{ fontSize: "24px", fontWeight: 800, marginBottom: "20px" }}>Painel de Administração</h1>
      
      {/* ABAS */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "30px", borderBottom: "2px solid #eee", paddingBottom: "10px" }}>
        <button type="button" onClick={() => setActiveTab("single")} style={{ padding: "10px 20px", fontWeight: 600, border: "none", background: activeTab === "single" ? "#111" : "#eee", color: activeTab === "single" ? "#fff" : "#333", borderRadius: "6px", cursor: "pointer" }}>Individual</button>
        <button type="button" onClick={() => setActiveTab("bulk")} style={{ padding: "10px 20px", fontWeight: 600, border: "none", background: activeTab === "bulk" ? "#111" : "#eee", color: activeTab === "bulk" ? "#fff" : "#333", borderRadius: "6px", cursor: "pointer" }}>Em Massa (CSV)</button>
      </div>

      {activeTab === "single" ? (
        <form onSubmit={handleSaveSingleProduct} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
            <div><label style={{ fontSize: "12px", fontWeight: 700, color: "#666" }}>NOME</label><input type="text" value={name} onChange={handleNameChange} style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }} required /></div>
            <div><label style={{ fontSize: "12px", fontWeight: 700, color: "#666" }}>SLUG</label><input type="text" value={slug} readOnly style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #eee", background: "#f9f9f9" }} /></div>
          </div>
          
          <div><label style={{ fontSize: "12px", fontWeight: 700, color: "#666" }}>R2 KEY</label><input type="text" value={r2Key} onChange={(e) => setR2Key(e.target.value)} style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }} /></div>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
            <div><label style={{ fontSize: "12px", fontWeight: 700, color: "#666" }}>PREVIEW URL</label><input type="text" value={previewUrl} onChange={(e) => setPreviewUrl(e.target.value)} style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }} /></div>
            <div><label style={{ fontSize: "12px", fontWeight: 700, color: "#666" }}>THUMB URL</label><input type="text" value={thumbUrl} onChange={(e) => setThumbUrl(e.target.value)} style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }} /></div>
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
            <div><label style={{ fontSize: "12px", fontWeight: 700, color: "#666" }}>PREÇO</label><input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }} /></div>
            <div><label style={{ fontSize: "12px", fontWeight: 700, color: "#666" }}>ACESSO</label><select value={accessType} onChange={(e) => setAccessType(e.target.value)} style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}><option value="free">Free</option><option value="paid">Paid</option></select></div>
          </div>
          
          {/* SEÇÃO CORRIGIDA DE CATEGORIAS EM ÁRVORE */}
          <div style={{ border: "1px solid #eee", padding: "20px", borderRadius: "8px", background: "#fcfcfc" }}>
            <label style={{ display: "block", fontSize: "13px", fontWeight: 800, marginBottom: "15px", color: "#222" }}>SELECIONE AS CATEGORIAS E SUBCATEGORIAS:</label>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {renderCategoryTree(null)}
            </div>
          </div>

          <button type="submit" disabled={loading} style={{ background: "#111", color: "#fff", padding: "14px", borderRadius: "8px", fontWeight: 700, cursor: "pointer", display: "flex", justifyContent: "center", alignItems: "center" }}>
            {loading ? <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} /> : "Salvar Produto"}
          </button>
        </form>
      ) : (
        <div style={{ padding: "40px", textAlign: "center", border: "2px dashed #ccc", borderRadius: "8px", color: "#666" }}>
          <p style={{ fontWeight: 600 }}>O upload em massa (CSV) está desativado temporariamente nesta interface de teste.</p>
        </div>
      )}
    </div>
  );
}