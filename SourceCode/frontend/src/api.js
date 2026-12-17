// Backend adresi tek yerde. Gerekirse .env dosyasinda VITE_API_URL ile degistirilir.
export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080/api";

// Backend'in dondurdugu "message" alanini okur, yoksa varsayilan mesaji kullanir
export async function readErrorMessage(response, fallback) {
  try {
    const data = await response.json();
    return data?.message || fallback;
  } catch {
    return fallback;
  }
}