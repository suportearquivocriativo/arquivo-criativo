"use client";

import { useAuth } from "../contexts/AuthContext";
import { Heart, Download, Copy, ShoppingCart } from "lucide-react";
import { supabase } from "../lib/supabase";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  old_price: number;
  thumb_url: string; 
}

export default function ProductCard({ product, categoriesNames = [] }: { product: Product, categoriesNames?: string[] }) {
  // @ts-ignore
  const { user, isSubscriber, myItemsIDs, favoritesIDs, refreshUserData } = useAuth();
  
  const isLogged = !!user;
  
  // REGRA DE NEGÓCIO PRESERVADA:
  const alreadyPurchased = myItemsIDs.includes(product.id) || isSubscriber;
  
  // "canFavorite" PRESERVADO:
  const canFavorite = isLogged && (isSubscriber || !myItemsIDs.includes(product.id));
  
  const isFavorited = favoritesIDs.includes(product.id);
  const fullImageUrl = product.thumb_url;

  const toggleFavorite = async () => {
    if (!isLogged) {
      alert("É necessário estar logado para favoritar.");
      return;
    }

    if (isFavorited) {
      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("product_id", product.id);
      if (!error) refreshUserData();
    } else {
      const { error } = await supabase
        .from("favorites")
        .insert({ user_id: user.id, product_id: product.id });
      if (!error) refreshUserData();
    }
  };

  // Lógica de categoria preservada
  const displayCategory = categoriesNames.length > 0 
    ? categoriesNames.join(", ") 
    : (product.category || "Sem Categoria");

  return (
    <div style={{
      background: "#121212",
      borderRadius: "16px",
      overflow: "hidden",
      border: "1px solid #1a1a1a",
      position: "relative",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'Montserrat', sans-serif"
    }}>
      
      {/* CONTAINER DA IMAGEM (ESTRUTURA COMPROVADA #212121) */}
      <div style={{ 
        position: "relative", 
        width: "100%", 
        aspectRatio: "1/1", 
        background: "#212121", 
        boxShadow: "inset 0px 0px 30px 10px rgba(0, 0, 0, 0.6)", 
        borderBottom: "1px solid #1a1a1a",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        borderRadius: "16px 16px 0 0"
      }}>
        <img 
          src={fullImageUrl} 
          alt={product.name}
          onContextMenu={(e) => e.preventDefault()} 
          style={{ 
            width: "85%", 
            height: "85%", 
            objectFit: "contain",
            display: "block",
            filter: "drop-shadow(0px 4px 10px rgba(0,0,0,0.3))"
          }}
        />

        {/* MARCA D'ÁGUA */}
        {!alreadyPurchased && (
          <div style={{
            position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
            backgroundImage: "url('/watermark.png')",
            backgroundSize: "cover",
            opacity: 0.15,
            pointerEvents: "none"
          }} />
        )}

        {/* BOTÕES DE ACESSO SUPERIOR DIREITO - SEM FUNDO, SEM BORDA, MAIORES (TAMANHO 18) */}
        {alreadyPurchased && (
          <div style={{ position: "absolute", top: "14px", right: "14px", display: "flex", gap: "12px", zIndex: 10 }}>
            <button onClick={() => window.open(fullImageUrl, '_blank')} style={iconButtonStyle} title="Baixar">
              <Download size={18} />
            </button>
            <button 
              onClick={() => {
                navigator.clipboard.writeText(fullImageUrl);
                alert("Link copiado!");
              }} 
              style={iconButtonStyle} 
              title="Copiar Link"
            >
              <Copy size={18} />
            </button>
          </div>
        )}

        {/* BOTÃO FAVORITAR INFERIOR DIREITO - SEM FUNDO, IDENTIDADE VISUAL (#E7D1B0) */}
        {canFavorite && (
          <button 
            onClick={toggleFavorite}
            style={{
              ...iconButtonStyle,
              position: "absolute",
              bottom: "14px",
              right: "14px",
              zIndex: 10
            }}
          >
            <Heart 
              size={18} 
              fill={isFavorited ? "#E7D1B0" : "none"} 
              color="#E7D1B0" 
            />
          </button>
        )}
      </div>

      {/* INFORMAÇÕES DO PRODUTO */}
      <div style={{ 
        padding: "16px", 
        flex: 1, 
        display: "flex", 
        flexDirection: "column", 
        justifyContent: "space-between",
        background: "#121212" 
      }}>
        <div>
          {/* CATEGORIA */}
          <p style={{ 
            color: displayCategory === "Sem Categoria" ? "#444" : "#666", 
            fontSize: "10px", 
            textTransform: "uppercase", 
            letterSpacing: "1.2px", 
            margin: "0 0 6px",
            fontWeight: 700 
          }}>
            {displayCategory}
          </p>
          
          {/* TÍTULO DO PRODUTO */}
          <h3 style={{ 
            fontWeight: 500, 
            fontSize: "13px", 
            color: "#eee", 
            margin: "0 0 12px", 
            lineHeight: "1.4",
            letterSpacing: "0.2px"
          }}>
            {product.name}
          </h3>
        </div>

        {/* BLOCO DE PREÇO E COMPRA */}
        {!alreadyPurchased && (
          <div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "12px" }}>
              <span style={{ fontSize: "11px", color: "#444", textDecoration: "line-through" }}>
                R$ {product.old_price?.toFixed(2)}
              </span>
              <span style={{ fontSize: "15px", fontWeight: "700", color: "#E7D1B0" }}>
                R$ {product.price?.toFixed(2)}
              </span>
            </div>
            
            <button 
              style={{
                width: "100%", 
                padding: "10px", 
                borderRadius: "6px", 
                border: "1px solid #E7D1B0",
                background: "transparent", 
                color: "#E7D1B0", 
                fontWeight: 600, 
                fontSize: "11px",
                letterSpacing: "0.5px",
                cursor: "pointer", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center", 
                gap: "8px",
                transition: "all 0.2s"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#E7D1B0";
                e.currentTarget.style.color = "#0a0a0a";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "#E7D1B0";
              }}
            >
              <ShoppingCart size={13} /> COMPRAR
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ESTILO DOS ÍCONES ATUALIZADO: APENAS OS ÍCONES PUROS SOBRE A IMAGEM, COM OPACIDADE SUAVE E EFEITO HOVER
const iconButtonStyle = {
  background: "transparent",
  border: "none",
  boxShadow: "none",
  padding: "4px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#E7D1B0", // Alinhado com a cor da marca para os botões de ação superiores também
  opacity: 0.85,
  transition: "opacity 0.2s, transform 0.2s"
};