import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface StylingRecommendation {
  skinTone: string;
  undertone: string;
  colorPalette: string[];
  outfitSuggestions: {
    category: string;
    items: string[];
    description: string;
  }[];
  hairstyleTips: string[];
  accessories: string[];
  shoppingLinks: {
    name: string;
    description: string;
    retailer: string;
    url: string;
  }[];
}

export async function analyzeStyle(imageBuffer: string, gender: string): Promise<StylingRecommendation> {
  const model = "gemini-3.1-flash-preview";
  
  const prompt = `Analyze this person's skin tone and features for fashion styling. 
  Gender: ${gender}.
  Provide a detailed styling recommendation including:
  1. Skin tone category (Fair, Medium, Olive, Deep).
  2. Undertone (Cool, Warm, Neutral).
  3. A recommended color palette (hex codes).
  4. Outfit suggestions (tops, bottoms, shoes).
  5. Hairstyle tips.
  6. Accessory recommendations.
  7. Curated product suggestions with descriptions and placeholder retailer names (Amazon, Myntra, Zara).
  
  Return the response in JSON format.`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: imageBuffer.split(",")[1], // Remove the data:image/jpeg;base64, prefix
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          skinTone: { type: Type.STRING },
          undertone: { type: Type.STRING },
          colorPalette: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          outfitSuggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                items: { type: Type.ARRAY, items: { type: Type.STRING } },
                description: { type: Type.STRING }
              },
              required: ["category", "items", "description"]
            }
          },
          hairstyleTips: { type: Type.ARRAY, items: { type: Type.STRING } },
          accessories: { type: Type.ARRAY, items: { type: Type.STRING } },
          shoppingLinks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                retailer: { type: Type.STRING },
                url: { type: Type.STRING }
              },
              required: ["name", "description", "retailer", "url"]
            }
          }
        },
        required: ["skinTone", "undertone", "colorPalette", "outfitSuggestions", "hairstyleTips", "accessories", "shoppingLinks"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}
