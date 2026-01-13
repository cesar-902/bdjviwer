
export interface StreamSource {
  id: string;
  nome: string;
  url: string;
  categoria: string;
  thumbnail?: string;
}

export interface GeminiResponse {
  nome: string;
  url: string;
}
