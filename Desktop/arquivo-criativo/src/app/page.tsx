"use client";

import { useState, useEffect } from "react";
import { Search, User, Heart, ShoppingBag } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useRouter } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";
import ProductCard from "../components/ProductCard";

export default function Home() {
  const router = useRouter();
  const { user, isSubscriber, myItemsIDs, favoritesIDs, loading: authLoading } = useAuth();
  
  const [products, setProducts] = useState<any[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [productCategories, setProductCategories] = useState<any[]>([]);
  
  const [currentPilar, setCurrentPilar] = useState("Recentes");
  const [selectedCatId, setSelectedCatId] = useState<string>("");
  const [selectedSubCatId, setSelectedSubCatId] = useState<string>("");
  
  const [searchTerm, setSearchTerm] = useState("");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  // 1. Carregamento Inicial de Dados
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      
      const { data: catData } = await supabase.from("categories").select("*");
      if (catData) setCategories(catData);

      const { data: prodCatData } = await supabase.from("product_categories").select("*");
      if (prodCatData) setProductCategories(prodCatData);

      const { data: productsData } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (productsData) {
        setProducts(productsData);
      }
      setLoading(false);
    }
    loadData();
  }, []);

  // Resetar dropdowns ao mudar de pilar
  const handlePilarChange = (pilar: string) => {
    setCurrentPilar(pilar);
    setSelectedCatId("");
    setSelectedSubCatId("");
  };

  // Gerar a lista de pilares (Abas) dinamicamente baseada nas categorias raiz do banco de dados
  const rootCategoriesFromDb = categories.filter(c => !c.parent_id || c.parent_id === "");
  const pilares = ["Recentes", ...rootCategoriesFromDb.map(c => c.name)];

  // Mapeamento estrutural do Banco de Dados para os Dropdowns
  const rootCategoryForPilar = categories.find(c => 
    c.name.toLowerCase() === currentPilar.toLowerCase() && (!c.parent_id || c.parent_id === "")
  );

  const firstLevelCategories = rootCategoryForPilar
    ? categories.filter(c => c.parent_id === rootCategoryForPilar.id)
    : [];

  const secondLevelCategories = categories.filter(c => 
    c.parent_id && c.parent_id === selectedCatId
  );

  // Helper para buscar todos os IDs descendentes de uma categoria (recursivo)
  const getAllDescendantIds = (catId: string): string[] => {
    let ids = [catId];
    const children = categories.filter(c => c.parent_id === catId);
    children.forEach(child => {
      ids = [...ids, ...getAllDescendantIds(child.id)];
    });
    return ids;
  };

  // 2. Lógica de Filtragem Corrigida e Otimizada usando a tabela de junção
  useEffect(() => {
    let result = [...products];

    // Regra para Usuário não assinante: esconde itens comprados
    if (user && !isSubscriber) {
      result = result.filter(p => !myItemsIDs.includes(p.id));
    }

    // FILTRO DE FAVORITOS
    if (showFavoritesOnly) {
      result = result.filter(p => favoritesIDs.includes(p.id));
    } else {
      // 1º Passo: Filtrar pelo pilar global (Adesivos, Templates Prontos, etc.) utilizando IDs relacionais
      if (currentPilar !== "Recentes" && rootCategoryForPilar) {
        const targetCategoryIds = getAllDescendantIds(rootCategoryForPilar.id);

        result = result.filter(p => {
          const links = productCategories.filter(pc => pc.product_id === p.id);
          return links.some(link => targetCategoryIds.includes(link.category_id));
        });
      }
      
      // 2º Passo: Filtrar pelos Dropdowns Dinâmicos
      if (selectedSubCatId) {
        result = result.filter(p => {
          const links = productCategories.filter(pc => pc.product_id === p.id);
          return links.some(link => link.category_id === selectedSubCatId);
        });
      } else if (selectedCatId) {
        const targetCategoryIds = getAllDescendantIds(selectedCatId);
        result = result.filter(p => {
          const links = productCategories.filter(pc => pc.product_id === p.id);
          return links.some(link => targetCategoryIds.includes(link.category_id));
        });
      }
    }

    // Busca por Texto (Barra de Pesquisa)
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(p => p.name?.toLowerCase().includes(term));
    }

    setFilteredProducts(result);
  }, [currentPilar, selectedCatId, selectedSubCatId, searchTerm, products, categories, productCategories, showFavoritesOnly, myItemsIDs, favoritesIDs, isSubscriber, user, rootCategoryForPilar]);

  return (
    <main style={{ background: "#0a0a0a", minHeight: "100vh", fontFamily: "'Montserrat', sans-serif", color: "#fff" }}>
      {/* HEADER PREMIUM INTERLIGADO AO FUNDO */}
      <header style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(10, 10, 10, 0.95)", backdropFilter: "blur(8px)", borderBottom: "1px solid #1a1a1a" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 40px" }}>
          
          {/* LOGO OFICIAL */}
          <div 
            style={{ display: "flex", alignItems: "center", cursor: "pointer" }} 
            onClick={() => { setShowFavoritesOnly(false); handlePilarChange("Recentes"); }}
          >
            <img 
              src="/logo.png" 
              alt="Arquivo Criativo Logo" 
              style={{ 
                height: "48px", 
                width: "auto", 
                objectFit: "contain" 
              }} 
            />
          </div>
          
          {/* BARRA DE PESQUISA */}
          <div style={{ flex: 1, maxWidth: 450, margin: "0 40px", position: "relative" }}>
            <Search size={16} color="#666" style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)" }} />
            <input 
              type="text" placeholder="Buscar ativos digitais..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: "100%", padding: "12px 16px 12px 44px", borderRadius: "30px", border: "1px solid #222", background: "#121212", color: "#fff", outline: "none", fontSize: "14px", fontFamily: "'Montserrat', sans-serif", transition: "all 0.2s" }}
            />
          </div>

          {/* MENUS DA DIREITA */}
          <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
            {user && !isSubscriber && (
              <span title="Minhas Compras" style={{ display: "flex", alignItems: "center" }}>
                <ShoppingBag 
                  size={22} 
                  onClick={() => router.push("/my-purchases")}
                  style={{ cursor: "pointer", color: "#aaa", transition: "color 0.2s" }} 
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#aaa")}
                />
              </span>
            )}

            <Heart 
              size={22} 
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              style={{ cursor: "pointer", color: showFavoritesOnly ? "#ff4b4b" : "#aaa", transition: "all 0.2s" }} 
              fill={showFavoritesOnly ? "#ff4b4b" : "none"}
              onMouseEnter={(e) => !showFavoritesOnly && (e.currentTarget.style.color = "#fff")}
              onMouseLeave={(e) => !showFavoritesOnly && (e.currentTarget.style.color = "#aaa")}
            />
            
            <User 
              size={23} 
              onClick={() => user ? router.push("/profile") : router.push("/login")}
              style={{ 
                cursor: "pointer",
                color: isSubscriber ? "#E7D1B0" : "#aaa",
                transition: "color 0.2s"
              }} 
              onMouseEnter={(e) => !isSubscriber && (e.currentTarget.style.color = "#fff")}
              onMouseLeave={(e) => !isSubscriber && (e.currentTarget.style.color = "#aaa")}
            />
          </div>
        </div>

        {/* ABAS COM SUPORTE FLEXÍVEL (DESKTOP CENTRALIZADO E MOBILE COM ARRASTO) */}
        {!showFavoritesOnly && (
          <div style={{ width: "100%", overflow: "hidden" }}>
            <div 
              className="scroll-container-tabs"
              style={{ 
                display: "flex", 
                flexDirection: "row",
                flexWrap: "nowrap",          
                overflowX: "auto",           
                gap: 12, 
                padding: "0 40px 20px"
              }}
            >
              {pilares.map(pilar => {
                const isActive = currentPilar === pilar;
                return (
                  <button 
                    key={pilar} 
                    onClick={() => handlePilarChange(pilar)}
                    style={{ 
                      padding: "8px 24px", 
                      borderRadius: "20px", 
                      border: isActive ? "1px solid #E7D1B0" : "1px solid #222", 
                      background: isActive ? "#E7D1B0" : "#121212", 
                      color: isActive ? "#0a0a0a" : "#aaa", 
                      fontWeight: 600, 
                      fontSize: "13px", 
                      letterSpacing: "0.3px",
                      cursor: "pointer", 
                      fontFamily: "'Montserrat', sans-serif",
                      transition: "all 0.2s",
                      whiteSpace: "nowrap", 
                      flexShrink: 0         
                    }}
                  >
                    {pilar}
                  </button>
                );
              })}
            </div>

            {/* FOLHA DE ESTILO EM BUTIDA DE CORREÇÃO DINÂMICA */}
            <style>{`
              .scroll-container-tabs {
                display: flex !important;
                justify-content: center !important; /* Mantém centralizado no computador */
                scrollbar-width: none !important;  /* Esconde scrollbar no Firefox */
                -ms-overflow-style: none !important; /* Esconde scrollbar no IE */
                touch-action: pan-x !important;    /* Libera o gesto natural de arrastar com o dedo */
                overflow-x: auto !important;
              }

              .scroll-container-tabs::-webkit-scrollbar {
                display: none !important;          /* Esconde scrollbar no Chrome/Safari */
              }

              @media (max-width: 768px) {
                .scroll-container-tabs {
                  justify-content: flex-start !important; /* Joga para a esquerda no mobile para rolar */
                  padding-left: 20px !important;
                  padding-right: 20px !important;
                  -webkit-overflow-scrolling: touch !important; /* Habilita a física suave de rolagem no iPhone/Android */
                }
              }
            `}</style>
          </div>
        )}
      </header>

      {/* ÁREA DE CONTEÚDO PRINCIPAL */}
      <div style={{ padding: "40px" }}>
        
        {/* DROPDOWNS DE FILTROS SECUNDÁRIOS */}
        {!showFavoritesOnly && currentPilar !== "Recentes" && firstLevelCategories.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", marginBottom: "40px", background: "#121212", padding: "20px", borderRadius: "14px", border: "1px solid #1a1a1a" }}>
            
            {/* Dropdown 1: Categoria */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "10px", fontWeight: 700, color: "#666", letterSpacing: "1px" }}>CATEGORIA</label>
              <select 
                value={selectedCatId} 
                onChange={(e) => { setSelectedCatId(e.target.value); setSelectedSubCatId(""); }}
                style={{ padding: "10px 16px", borderRadius: "8px", border: "1px solid #222", background: "#1a1a1a", color: "#fff", fontSize: "14px", fontWeight: 500, outline: "none", minWidth: "200px", cursor: "pointer", fontFamily: "'Montserrat', sans-serif" }}
              >
                <option value="" style={{ background: "#1a1a1a" }}>Todas as categorias</option>
                {firstLevelCategories.map(cat => (
                  <option key={cat.id} value={cat.id} style={{ background: "#1a1a1a" }}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Dropdown 2: Subcategoria */}
            {selectedCatId && secondLevelCategories.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "10px", fontWeight: 700, color: "#666", letterSpacing: "1px" }}>SUBCATEGORIA</label>
                <select 
                  value={selectedSubCatId} 
                  onChange={(e) => setSelectedSubCatId(e.target.value)}
                  style={{ padding: "10px 16px", borderRadius: "8px", border: "1px solid #222", background: "#1a1a1a", color: "#fff", fontSize: "14px", fontWeight: 500, outline: "none", minWidth: "200px", cursor: "pointer", fontFamily: "'Montserrat', sans-serif" }}
                >
                  <option value="" style={{ background: "#1a1a1a" }}>Todas as subcategorias</option>
                  {secondLevelCategories.map(sub => (
                    <option key={sub.id} value={sub.id} style={{ background: "#1a1a1a" }}>{sub.name}</option>
                  ))}
                </select>
              </div>
            )}

          </div>
        )}

        {/* TÍTULO DA SEÇÃO DE FAVORITOS */}
        {showFavoritesOnly && (
          <div style={{ marginBottom: "40px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: "16px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", margin: 0, color: "#E7D1B0" }}>Meus Favoritos</h2>
            <button 
              onClick={() => setShowFavoritesOnly(false)}
              style={{ background: "none", border: "none", color: "#666", cursor: "pointer", fontSize: "12px", textDecoration: "underline", fontFamily: "'Montserrat', sans-serif" }}
            >
              Voltar para a loja
            </button>
          </div>
        )}

        {/* GRID DE PRODUTOS */}
        <div style={{ 
          display: "grid", 
          gap: "30px", 
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" 
        }}>
          {loading || authLoading ? (
            <p style={{ color: "#444", fontSize: "14px" }}>Carregando biblioteca de ativos...</p>
          ) : filteredProducts.length === 0 ? (
            <p style={{ color: "#666", fontSize: "14px" }}>
              {showFavoritesOnly ? "Você ainda não tem favoritos salvos." : "Nenhum ativo encontrado nesta seleção."}
            </p>
          ) : (
            filteredProducts.map(product => {
              const productLinks = productCategories.filter(pc => String(pc.product_id) === String(product.id));
              const productCategoriesNames = productLinks
                .map(link => {
                  const catObj = categories.find(c => String(c.id) === String(link.category_id));
                  return catObj ? catObj.name : null;
                })
                .filter(name => name !== null) as string[];

              return (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  categoriesNames={productCategoriesNames} 
                />
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}