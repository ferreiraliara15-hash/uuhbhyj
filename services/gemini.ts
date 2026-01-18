
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { VideoInterpretation } from "../types";

const MOCK_DELAY = 2000;
const MOCK_IMAGE = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop";
const MOCK_VIDEO = "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

const hasValidKey = () => {
  const key = process.env.API_KEY;
  return key && key !== "undefined" && key !== "" && !key.startsWith("YOUR_");
};

/**
 * Analyzes a video prompt to extract specific elements as requested.
 */
export const analyzePrompt = async (prompt: string): Promise<VideoInterpretation> => {
  if (!hasValidKey()) {
    return {
      personagens: "Conforme descrição",
      ambiente: "Conforme descrição",
      clima: "Conforme descrição",
      movimento: "Conforme descrição",
      estilo: "Conforme descrição",
      som: "Conforme descrição"
    };
  }

  // Initialize with named parameter as required
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  // Use gemini-3-pro-preview for complex reasoning and structured JSON output
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Analise o seguinte pedido de vídeo e separe nos tópicos abaixo. Seja fiel ao texto original, não invente detalhes extras. 
    Pedido: "${prompt}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          personagens: { type: Type.STRING },
          ambiente: { type: Type.STRING },
          clima: { type: Type.STRING },
          movimento: { type: Type.STRING },
          estilo: { type: Type.STRING },
          som: { type: Type.STRING },
        },
        required: ["personagens", "ambiente", "clima", "movimento", "estilo", "som"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const generateImage = async (prompt: string, base64Image?: string): Promise<string> => {
  if (!hasValidKey()) {
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
    return MOCK_IMAGE;
  }

  // Always create a fresh instance using process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const contents: any = { parts: [{ text: prompt }] };

  if (base64Image) {
    contents.parts.unshift({
      inlineData: {
        data: base64Image.split(',')[1] || base64Image,
        mimeType: 'image/png'
      }
    });
  }

  // Use the correct model for general image generation tasks
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents,
    config: { imageConfig: { aspectRatio: "1:1" } }
  });

  let imageUrl = '';
  // Iterate through parts to find the inlineData image part
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      break;
    }
  }

  if (!imageUrl) throw new Error("Não foi possível gerar a imagem.");
  return imageUrl;
};

export const generateVideo = async (
  interpretation: VideoInterpretation,
  referenceImage?: string,
  onProgress?: (status: string) => void
): Promise<string> => {
  // Construct a very strict prompt for the generator
  const finalPrompt = `VIDEO EXACTLY AS DESCRIBED:
  CHARACTERS: ${interpretation.personagens}
  ENVIRONMENT: ${interpretation.ambiente}
  WEATHER/CLIMATE: ${interpretation.clima}
  CAMERA MOTION: ${interpretation.movimento}
  STYLE: ${interpretation.estilo}
  SOUND: ${interpretation.som}
  DO NOT ADD ANY OTHER ELEMENTS. BE FAITHFUL TO THE DESCRIPTION.`;

  if (!hasValidKey()) {
    onProgress?.("Modo Demo: Gerando...");
    await new Promise(resolve => setTimeout(resolve, MOCK_DELAY * 2));
    return MOCK_VIDEO;
  }

  // Initialize fresh instance before API call
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const payload: any = {
    model: 'veo-3.1-fast-generate-preview',
    prompt: finalPrompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9'
    }
  };

  if (referenceImage) {
    payload.image = {
      imageBytes: referenceImage.split(',')[1] || referenceImage,
      mimeType: 'image/png'
    };
  }

  onProgress?.("Iniciando geração fiel...");
  let operation = await ai.models.generateVideos(payload);

  while (!operation.done) {
    onProgress?.("Construindo vídeo frame a frame...");
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("Link de download do vídeo não encontrado.");

  // Correctly append the API key to the download link as per guidelines
  const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!response.ok) throw new Error(`Falha ao baixar vídeo.`);

  const blob = await response.blob();
  return URL.createObjectURL(blob);
};