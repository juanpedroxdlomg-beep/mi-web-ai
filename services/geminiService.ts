import { GoogleGenAI, Type, Chat, Modality } from "@google/genai";
import { FoodAnalysis, Restaurant, DesignResult } from "../types";

// Fix: Initialize GoogleGenAI with a named apiKey parameter.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

// Helper function to convert File to a GoogleGenAI.Part
async function fileToGenerativePart(file: File): Promise<{ inlineData: { data: string; mimeType: string; }; }> {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: {
      data: await base64EncodedDataPromise,
      mimeType: file.type
    }
  };
}

// --- InvoiceManager ---
export const analyzeInvoice = async (file: File): Promise<{ provider: string, date: string, totalAmount: number, taxes: number }> => {
  const imagePart = await fileToGenerativePart(file);
  // Fix: Use gemini-2.5-pro for better document analysis and provide a clear JSON schema.
  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: {
      parts: [
        { text: "Analiza esta factura y extrae el proveedor, la fecha, el importe total y el total de impuestos. Devuelve solo un objeto JSON con las claves 'provider', 'date', 'totalAmount' y 'taxes'. El importe total debe ser un número, y los impuestos también. Si no encuentras un valor, usa null." },
        imagePart
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          provider: { type: Type.STRING },
          date: { type: Type.STRING },
          totalAmount: { type: Type.NUMBER },
          taxes: { type: Type.NUMBER },
        },
        required: ["provider", "date", "totalAmount", "taxes"],
      }
    }
  });

  // Fix: The 'text' property directly gives the JSON string.
  const jsonStr = response.text.trim();
  const result = JSON.parse(jsonStr);
  
  if (typeof result.totalAmount !== 'number' || typeof result.taxes !== 'number') {
      throw new Error('Invalid data types in parsed invoice');
  }

  return result;
};


// --- AiAssistant ---
export const sendMessageToChat = async (chat: Chat, message: string): Promise<string> => {
    const response = await chat.sendMessage({ message });
    // Fix: The 'text' property gives the response string directly.
    return response.text;
};


// --- HomeDesigner ---
export const redesignRoom = async (imageFile: File, style: string): Promise<string> => {
  const imagePart = await fileToGenerativePart(imageFile);
  // Fix: Use the correct model for image generation and editing tasks, and specify image modality.
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: `Rediseña esta habitación en un estilo ${style}. La imagen de salida debe mantener la misma perspectiva y estructura general de la habitación.` },
        imagePart
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      const base64ImageBytes: string = part.inlineData.data;
      return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
    }
  }

  throw new Error("No se pudo generar la imagen del diseño.");
};

export const editRedesignedRoom = async (imageFile: File, prompt: string): Promise<string> => {
    const imagePart = await fileToGenerativePart(imageFile);
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                imagePart,
                { text: prompt },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        }
    }

    throw new Error("No se pudo editar la imagen del diseño.");
};

export const getStyleRecommendations = async (style: string): Promise<Omit<DesignResult, 'style' | 'imageUrl'>> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Describe brevemente el estilo de diseño de interiores '${style}' y proporciona una lista de 3 muebles o artículos de decoración clave que lo definan. Para cada artículo, dame un enlace de búsqueda genérico en Google Shopping. Devuelve un objeto JSON con las claves 'description' (string) y 'recommendations' (un array de objetos con 'name' y 'url').`,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    description: { type: Type.STRING },
                    recommendations: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING },
                                url: { type: Type.STRING },
                            },
                            required: ['name', 'url']
                        }
                    }
                },
                required: ['description', 'recommendations']
            }
        }
    });

    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr);
};


// --- FoodAnalyzer ---
export const analyzeFoodPlate = async (imageFile: File): Promise<FoodAnalysis> => {
  const imagePart = await fileToGenerativePart(imageFile);
  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro", // Pro for better analysis
    contents: {
      parts: [
        { text: "Analiza la imagen de este plato. Identifica el nombre del plato, una lista de ingredientes principales, los pasos para la receta y una lista de posibles beneficios para la salud. Devuelve un objeto JSON con las claves 'dishName' (string), 'ingredients' (array de strings), 'recipe' (array de strings) y 'benefits' (array de strings)." },
        imagePart
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          dishName: { type: Type.STRING },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          recipe: { type: Type.ARRAY, items: { type: Type.STRING } },
          benefits: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["dishName", "ingredients", "recipe", "benefits"],
      }
    }
  });

  const jsonStr = response.text.trim();
  return JSON.parse(jsonStr);
};

export const findRestaurantsNearby = async (dishName: string, location: { latitude: number; longitude: number; }): Promise<Restaurant[]> => {
  // Fix: Use Google Maps grounding to find nearby places.
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Encuentra restaurantes cerca de mí que sirvan '${dishName}'.`,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: {
            latitude: location.latitude,
            longitude: location.longitude,
          }
        }
      }
    },
  });
  
  // Fix: Extract place URLs from groundingChunks.
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!chunks) {
    return [];
  }

  const restaurants: Restaurant[] = [];
  for (const chunk of chunks) {
    if (chunk.maps) {
        restaurants.push({ title: chunk.maps.title, uri: chunk.maps.uri });
    }
  }

  return restaurants;
};


// --- ImageGenerator ---
export const generateImage = async (prompt: string, aspectRatio: string): Promise<string> => {
    // Fix: Use the recommended 'imagen-4.0-generate-001' model for high-quality image generation.
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: aspectRatio as "1:1" | "9:16" | "16:9" | "4:3" | "3:4",
        },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
    }

    throw new Error("No se pudo generar la imagen.");
};

export const generateImageFromImageAndText = async (imageFile: File, prompt: string): Promise<string> => {
    const imagePart = await fileToGenerativePart(imageFile);
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                imagePart,
                { text: prompt },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        }
    }
    
    throw new Error("No se pudo editar la imagen.");
};
