import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

export async function getBooks(): Promise<any[]> {
  const { data, error } = await supabase.from("books").select("*").order("grade", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function getBookById(id: string): Promise<any | null> {
  const { data, error } = await supabase.from("books").select("*, chapters(*)").eq("id", id).single();
  if (error) throw error;
  return data;
}

export async function uploadPdf(file: File, path: string) {
  const { data, error } = await supabase.storage.from("books").upload(path, file, { contentType: "application/pdf" });
  if (error) throw error;
  return data;
}

export async function getPdfUrl(path: string): Promise<string> {
  const { data } = supabase.storage.from("books").getPublicUrl(path);
  return data.publicUrl;
}
