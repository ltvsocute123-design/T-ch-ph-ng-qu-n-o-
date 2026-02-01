
import { GoogleGenAI } from "@google/genai";
import { BackgroundType } from "../types";

const API_KEY = process.env.API_KEY || '';

export async function processProductImage(
  base64Image: string,
  userPrompt: string,
  bgType: BackgroundType
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const mimeType = base64Image.split(';')[0].split(':')[1];
  const imageData = base64Image.split(',')[1];

  const backgroundDescription = bgType === BackgroundType.WHITE 
    ? "a clean, pure studio white background" 
    : "a professional studio light blue background";

  const systemInstructions = `
    You are a professional product photographer and editor. 
    Your task is to take the provided image of a product (shoes, bags, clothing, etc.) and:
    1. Remove the entire background and replace it with ${backgroundDescription}.
    2. ABSOLUTELY REMOVE any human parts like hands, arms, feet, or legs that might be holding or wearing the product. Only the product itself should remain.
    3. Maintain all details, colors, textures, and the original design of the product with high precision.
    4. Ensure the lighting on the product remains natural but looks like it was shot in a high-quality studio.
    5. Ensure the final image is sharp and high-quality.
    6. If the user provided a specific prompt, follow it while adhering to these primary rules.
  `;

  const prompt = userPrompt.trim() 
    ? `${systemInstructions}\nUser additional request: ${userPrompt}` 
    : systemInstructions;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: imageData,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    let resultBase64 = '';
    
    // Look for the image part in the candidates
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          resultBase64 = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!resultBase64) {
      throw new Error("AI did not return an image. Please try again with a different prompt or image.");
    }

    return resultBase64;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to process image with AI");
  }
}
