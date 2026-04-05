export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function apiClient(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Добавляем логирование для отладки маршрутизации
  console.log(`[API REQUEST] --> ${options.method || 'GET'} ${url}`);
  
  try {
    const headers: Record<string, string> = {
      ...(options.headers as any),
    };
    
    if (options.body && typeof options.body === 'string') {
        headers["Content-Type"] = "application/json";
    }

    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
        console.log(`[API AUTH] Token found in localStorage: ${token.substring(0, 10)}...`);
      } else {
        console.warn(`[API AUTH] No token found for request to ${url}`);
      }
    }

    const controller = new AbortController();
    const id = setTimeout(() => {
        console.error(`[API TIMEOUT] Request to ${url} timed out after 15s`);
        controller.abort();
    }, 15000);

    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal
    });
    
    clearTimeout(id);
    console.log(`[API RESPONSE] <-- ${response.status} ${response.statusText} ${url}`);

    if (!response.ok) {
        const errorText = await response.text().catch(() => "No error body");
        console.error(`[API ERROR] ${response.status}: ${errorText}`);
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error: any) {
    if (error.name === 'AbortError') {
        console.error(`[API FETCH ABORTED] ${url}`);
    } else {
        console.error(`[API FETCH FAILED] ${url}`, error);
    }
    throw error;
  }
}
