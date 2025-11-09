
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Dish, ImageStyle } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const menuParserModel = 'gemini-2.5-flash';
const imageGenerationModel = 'imagen-4.0-generate-001';
const imageEditingModel = 'gemini-2.5-flash-image';

export async function parseMenu(menuText: string): Promise<Dish[]> {
  try {
    const prompt = `You are an expert menu parser. Analyze the following restaurant menu text and extract each dish. For each dish, provide its name and a brief description if available. Return the result as a JSON array of objects, where each object has a "name" and an optional "description" key.

    Menu:
    ---
    ${menuText}
    ---
    `;

    const response = await ai.models.generateContent({
      model: menuParserModel,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: {
                type: Type.STRING,
                description: "The name of the dish.",
              },
              description: {
                type: Type.STRING,
                description: "A brief description of the dish.",
              },
            },
            required: ["name"],
          },
        },
      },
    });

    const parsedJson = JSON.parse(response.text);
    return parsedJson as Dish[];
  } catch (error) {
    console.error("Error parsing menu:", error);
    throw new Error("Failed to parse the menu. Please check the format and try again.");
  }
}

function getStylePrompt(style: ImageStyle): string {
  switch (style) {
    case ImageStyle.RUSTIC:
      return "The aesthetic is dark and moody, with rustic elements like a dark wooden table, vintage silverware, and soft, dramatic lighting. Shot with a shallow depth of field.";
    case ImageStyle.MODERN:
      return "The aesthetic is bright, clean, and modern. The background is a minimalist white or light gray surface. The lighting is bright and even. The plating is contemporary and artistic.";
    case ImageStyle.SOCIAL:
      return "The aesthetic is trendy and vibrant, perfect for social media. This is a top-down, flat-lay shot. The dish is arranged beautifully on a colorful or textured background, possibly with some fresh ingredients scattered around. Bright, natural lighting.";
    default:
      return "";
  }
}

export async function generateFoodImage(dish: Dish, style: ImageStyle): Promise<string> {
  try {
    const stylePrompt = getStylePrompt(style);
    const fullPrompt = `Generate a realistic, high-end, professional food photograph of: ${dish.name}. ${dish.description || ''}. ${stylePrompt}`;

    const response = await ai.models.generateImages({
      model: imageGenerationModel,
      prompt: fullPrompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '4:3',
      },
    });
    
    if (!response.generatedImages || response.generatedImages.length === 0) {
      throw new Error("Image generation returned no images.");
    }

    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;
  } catch (error) {
    console.error("Error generating food image:", error);
    throw new Error("Failed to generate image for " + dish.name);
  }
}

export async function editImage(base64Image: string, prompt: string): Promise<string> {
    try {
        const mimeType = base64Image.substring(base64Image.indexOf(":") + 1, base64Image.indexOf(";"));
        const imageData = base64Image.split(',')[1];

        const response = await ai.models.generateContent({
            model: imageEditingModel,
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
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const part = response.candidates?.[0]?.content?.parts?.[0];
        if (part && part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        } else {
            throw new Error("AI did not return an edited image.");
        }
    } catch (error) {
        console.error("Error editing image:", error);
        throw new Error("Failed to edit the image.");
    }
}
