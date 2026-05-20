"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { User } from "@supabase/supabase-js";

interface AuthContextType {
  user: User | null;
  subscription: any | null;
  isSubscriber: boolean;
  myItemsIDs: string[];
  favoritesIDs: string[];
  loading: boolean;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [subscription, setSubscription] = useState<any>(null);
  const [myItemsIDs, setMyItemsIDs] = useState<string[]>([]);
  const [favoritesIDs, setFavoritesIDs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const isSubscriber = subscription?.status === "active";

  const refreshUserData = async () => {
    // Busca a sessão mais recente diretamente do Supabase Auth
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    setUser(currentUser);

    if (currentUser) {
      // 1. Buscar Assinatura de forma segura
      const { data: subData } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", currentUser.id)
        .maybeSingle();
      setSubscription(subData);

      // 2. Buscar Produtos Comprados
      const { data: assetsData } = await supabase
        .from("user_assets")
        .select("product_id")
        .eq("user_id", currentUser.id);
      setMyItemsIDs(assetsData?.map((item) => item.product_id) || []);

      // 3. Buscar Favoritos
      const { data: favsData } = await supabase
        .from("favorites")
        .select("product_id")
        .eq("user_id", currentUser.id);
      setFavoritesIDs(favsData?.map((item) => item.product_id) || []);
    } else {
      setSubscription(null);
      setMyItemsIDs([]);
      setFavoritesIDs([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    refreshUserData();

    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      refreshUserData();
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ 
      user, 
      subscription, 
      isSubscriber, 
      myItemsIDs, 
      favoritesIDs, 
      loading, 
      refreshUserData 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
};