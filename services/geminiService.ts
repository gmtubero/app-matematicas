import { GoogleGenAI } from "@google/genai";
import { ImageConfig, VideoConfig } from "../types";

// Ensure API Key exists
const apiKey = process.env.API_KEY;
if (!apiKey) {
  console.error("API_KEY is missing from environment variables");
}

// Helper to create a new client (important for Veo key selection updates)
const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const explainMathProblem = async (num1: number, num2: number, operation: string): Promise<string> => {
  try {
    const ai = getAiClient();
    // Improved prompt for step-by-step kid-friendly explanation
    const prompt = `Actúa como un profesor de matemáticas divertido y amable para niños de primaria. 
    Explica paso a paso cómo resolver: ${num1} ${operation} ${num2}.
    Reglas:
    1. Usa máximo 3 oraciones cortas.
    2. Usa emojis para hacerlo visual.
    3. Si es una resta difícil, sugiere usar los dedos o contar hacia atrás.
    4. Sé muy motivador.
    Devuelve solo el texto de la explicación.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "¡Inténtalo de nuevo! Usa tus dedos para contar, ¡tú puedes!";
  } catch (error) {
    console.error("Error explaining problem:", error);
    return "¡Vaya! Necesito recargar energía. ¡Intenta contar despacito!";
  }
};

export const generateMascot = async (prompt: string, config: ImageConfig): Promise<string> => {
  // Ensure key selection for high-end models if needed, though usually handled by browser popup for Veo mainly
  // Using gemini-3-pro-image-preview for high quality generation
  try {
    // Check for Veo/High-end key requirement just in case they share quota logic, 
    // but for images usually standard key works unless using specialized tools.
    // However, the prompt implies "API Key Selection" applies strictly to Veo.
    // We will use standard flow here.
    
    if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if(!hasKey) {
            await window.aistudio.openSelectKey();
        }
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
            parts: [{ text: `A cute 3D render style character for a kids math app, vibrant colors, soft lighting: ${prompt}` }]
        },
        config: {
            imageConfig: {
                aspectRatio: config.aspectRatio,
                imageSize: "1K"
            }
        }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Error generating mascot:", error);
    throw error;
  }
};

export const editMascot = async (base64Image: string, prompt: string): Promise<string> => {
  try {
    const ai = getAiClient();
    // Remove header if present for API
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: 'image/png',
            },
          },
          {
            text: `Edit this image: ${prompt}. Maintain the 3D render style suitable for kids.`,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
    }
    throw new Error("No edited image returned");
  } catch (error) {
    console.error("Error editing mascot:", error);
    throw error;
  }
};

export const generateMascotVideo = async (base64Image: string, config: VideoConfig): Promise<string> => {
  try {
    // Veo Requirement: User must select key
    if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
             await window.aistudio.openSelectKey();
        }
    }

    // Re-initialize client to pick up selected key
    const ai = getAiClient();
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      image: {
        imageBytes: cleanBase64,
        mimeType: 'image/png',
      },
      prompt: "Make the character dance happily and wave at the camera. 3D animation style.",
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: config.aspectRatio
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({operation: operation});
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed");

    // Fetch the actual video bytes using the API Key
    const videoRes = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await videoRes.blob();
    return URL.createObjectURL(blob);

  } catch (error) {
    console.error("Error generating video:", error);
    throw error;
  }
};
