"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import { ArrowLeft, CreditCard } from "lucide-react";

export default function MyOrders() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [purchasedItems, setPurchasedItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      router.push("/login");
      return;
    }

    const currentUserId = user.id;

    async function fetchPurchasedProducts() {
      try {
        // Passo 1: Busca simples na tabela user_assets para evitar erros de relacionamento
        const { data: assetsData, error: assetsError } = await supabase
          .from("user_assets")
          .select("created_at, product_id")
          .eq("user_id", currentUserId);

        if (assetsError) throw assetsError;

        if (assetsData && assetsData.length > 0) {
          // Passo 2: Coleta todos os product_ids comprados
          const productIds = assetsData.map(item => item.product_id);

          // Passo 3: Busca os detalhes desses produtos na tabela products
          const { data: productsData, error: productsError } = await supabase
            .from("products")
            .select("id, name, price")
            .in("id", productIds);

          if (productsError) throw productsError;

          // Passo 4: Combina os dados de data de aquisição com o nome/preço do produto
          const combinedData = assetsData.map(asset => {
            const productInfo = productsData?.find(p => p.id === asset.product_id);
            return {
              created_at: asset.created_at,
              products: productInfo || { name: "Recurso Adquirido", price: 0 }
            };
          });

          setPurchasedItems(combinedData);
        }
      } catch (error) {
        console.error("Erro ao processar histórico de compras:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchPurchasedProducts();
  }, [user, authLoading, router]);

  return (
    <main style={{ background: "#fafafa", minHeight: "100vh", padding: "40px 20px" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        
        <button 
          onClick={() => router.push("/profile")} 
          style={{ display: "flex", alignItems: "center", gap: "8px", background: "none", border: "none", cursor: "pointer", color: "#666", fontSize: "13px", fontWeight: 600, marginBottom: "25px", padding: 0 }}
        >
          <ArrowLeft size={16} /> Voltar ao perfil
        </button>

        <h2 style={{ fontSize: "18px", fontWeight: 700, textTransform: "uppercase", marginBottom: "20px", letterSpacing: "0.5px" }}>
          Minhas Compras e Pedidos
        </h2>

        {loading ? (
          <p style={{ color: "#aaa", fontSize: "13px" }}>Carregando histórico...</p>
        ) : purchasedItems.length === 0 ? (
          <div style={{ background: "#fff", border: "1px solid #f0f0f0", borderRadius: "12px", padding: "30px", textAlign: "center", color: "#666", fontSize: "13px" }}>
            Você ainda não possui nenhum registro de compra individual.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {purchasedItems.map((item, index) => {
              const prodInfo = item.products;
              return (
                <div key={index} style={{ background: "#fff", border: "1px solid #f0f0f0", borderRadius: "12px", padding: "18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  
                  <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                    <div style={{ background: "#fcfaf7", border: "1px solid #E7D1B0", borderRadius: "8px", padding: "10px", color: "#bda07a", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <CreditCard size={18} />
                    </div>
                    <div>
                      <h4 style={{ margin: "0 0 4px", fontSize: "13px", fontWeight: 600, color: "#111" }}>
                        {prodInfo?.name}
                      </h4>
                      <span style={{ fontSize: "11px", color: "#999" }}>
                        Data de Aquisição: {new Date(item.created_at).toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "14px", fontWeight: 700, color: "#111", marginBottom: "4px" }}>
                      R$ {prodInfo?.price ? Number(prodInfo.price).toFixed(2) : "0.00"}
                    </div>
                    <span style={{ fontSize: "9px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", background: "#e6f7ed", color: "#1f7a42", padding: "3px 8px", borderRadius: "4px" }}>
                      Aprovado
                    </span>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>
    </main>
  );
}