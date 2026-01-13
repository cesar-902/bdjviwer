
import { GoogleGenAI, Type } from "@google/genai";
import { StreamSource, GeminiResponse } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async filterStreams(term: string, availableStreams: StreamSource[]): Promise<GeminiResponse[]> {
    if (!term || term.trim().length < 2) return availableStreams.map(s => ({ nome: s.nome, url: s.url }));

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Você é um assistente de curadoria de vídeo. 
        Analise o termo de busca do usuário: "${term}"
        E escolha os streams mais relevantes desta lista: ${JSON.stringify(availableStreams)}.
        Se o termo for genérico como "notícias" ou "games", selecione vários. 
        Se for específico, selecione apenas os que combinam.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                nome: { type: Type.STRING },
                url: { type: Type.STRING }
              },
              required: ["nome", "url"]
            }
          }
        }
      });

      const result = JSON.parse(response.text || '[]');
      return result;
    } catch (error) {
      console.error("Gemini filter error:", error);
      // Fallback: simple text match
      return availableStreams
        .filter(s => s.nome.toLowerCase().includes(term.toLowerCase()) || s.categoria.toLowerCase().includes(term.toLowerCase()))
        .map(s => ({ nome: s.nome, url: s.url }));
    }
  }
}

export const geminiService = new GeminiService();
