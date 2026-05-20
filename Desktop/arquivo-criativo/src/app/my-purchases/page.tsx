"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";
import ProductCard from "../../components/ProductCard";

export default function MyPurchases() {
  const router = useRouter();
  const { user, isSubscriber, myItemsIDs, loading: authLoading } = useAuth();
  const [myProducts, setMyProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Se o carregamento de autenticação terminou e não há usuário, redireciona para login
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    async function loadMyProducts() {
      if (!user) return;
      setLoading(true);

      const { data, error } = await supabase
        .from("products")
        .select("*");

      if (data) {
        // LÓGICA DE FILTRO INVERSA:
        // Se for assinante, mostra tudo. 
        // Se for Usuário 2, mostra apenas o que está no array myItemsIDs.
        const filtered = data.filter(product => 
          isSubscriber || myItemsIDs.includes(product.id)
        );
        setMyProducts(filtered);
      }
      setLoading(false);
    }

    if (!authLoading && user) {
      loadMyProducts();
    }
  }, [user, isSubscriber, myItemsIDs, authLoading]);

  if (authLoading || loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", background: "#fafafa" }}>
        <p style={{ color: "#aaa", fontSize: "14px", letterSpacing: "1px" }}>CARREGANDO SEUS RECURSOS...</p>
      </div>
    );
  }

  return (
    <main style={{ background: "#fafafa", minHeight: "100vh", padding: "40px" }}>
      {/* HEADER DA PÁGINA */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "40px" }}>
        <button 
          onClick={() => router.push("/")}
          style={{ 
            display: "flex", alignItems: "center", gap: "8px", background: "none", 
            border: "none", cursor: "pointer", color: "#666", fontWeight: "600", fontSize: "14px" 
          }}
        >
          <ArrowLeft size={20} /> Voltar para a Vitrine
        </button>

        <div style={{ textAlign: "right" }}>
          <h1 style={{ margin: 0, fontSize: "24px", fontWeight: "800", color: "#111" }}>MINHAS COMPRAS</h1>
          <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#999", textTransform: "uppercase" }}>
            {isSubscriber ? "Acesso Vitalício Liberado" : `${myProducts.length} itens adquiridos`}
          </p>
        </div>
      </div>

      {/* GRID DE PRODUTOS ADQUIRIDOS */}
      {myProducts.length === 0 ? (
        <div style={{ 
          textAlign: "center", padding: "100px 20px", background: "#fff", 
          borderRadius: "20px", border: "1px dashed #ddd" 
        }}>
          <ShoppingBag size={48} color="#ddd" style={{ marginBottom: "15px" }} />
          <p style={{ color: "#666", fontSize: "16px" }}>Você ainda não adquiriu nenhum recurso individual.</p>
          <button 
            onClick={() => router.push("/")}
            style={{ 
              marginTop: "20px", padding: "12px 24px", background: "#111", 
              color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" 
            }}
          >
            Explorar Loja
          </button>
        </div>
      ) : (
        <div style={{ 
          display: "grid", 
          gap: "30px", 
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" 
        }}>
          {myProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}