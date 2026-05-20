import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Inicializa o cliente com a chave secreta (service_role)
// Certifique-se de que SUPABASE_SERVICE_ROLE_KEY está definida no seu .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      name, 
      slug, 
      r2_key, 
      preview_url, 
      thumb_url, 
      price, 
      access_type, 
      selectedCategoryIds 
    } = body;

    // Validação básica
    if (!name || !selectedCategoryIds || selectedCategoryIds.length === 0) {
      return NextResponse.json(
        { error: "Nome e categorias são obrigatórios." }, 
        { status: 400 }
      );
    }

    // 1. Inserir o produto
    const { data: newProduct, error: productError } = await supabaseAdmin
      .from("products")
      .insert([{ 
        name, 
        slug, 
        r2_key, 
        preview_url, 
        thumb_url, 
        price, 
        access_type 
      }])
      .select()
      .single();

    if (productError) {
      console.error("Erro ao inserir produto:", productError);
      return NextResponse.json({ error: productError.message }, { status: 500 });
    }

    // 2. Inserir as associações na tabela product_categories
    const relations = selectedCategoryIds.map((catId: string) => ({
      product_id: newProduct.id,
      category_id: catId,
    }));

    const { error: relationError } = await supabaseAdmin
      .from("product_categories")
      .insert(relations);

    if (relationError) {
      console.error("Erro ao associar categorias:", relationError);
      return NextResponse.json({ error: relationError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, product: newProduct });
  } catch (err: any) {
    console.error("Erro inesperado na API:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}