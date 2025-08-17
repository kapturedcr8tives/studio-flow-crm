import { supabase } from "./client";

export async function uploadToBucket(bucket: string, file: File, pathPrefix: string = ""): Promise<{ path: string; publicUrl: string }> {
  const ext = file.name.split(".").pop() || "bin";
  const key = `${pathPrefix}${pathPrefix ? "/" : ""}${Date.now()}_${crypto.randomUUID()}.${ext}`;
  const { data, error } = await supabase.storage.from(bucket).upload(key, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  const { data: pub } = supabase.storage.from(bucket).getPublicUrl(data.path);
  return { path: data.path, publicUrl: pub.publicUrl };
}
