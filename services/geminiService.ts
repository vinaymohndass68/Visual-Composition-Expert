
import { GoogleGenAI, Modality } from "@google/genai";
import { base64ToPart } from '../utils/imageUtils';

if (!process.env.API_KEY) {
    // This is a placeholder for environments where API_KEY might not be set.
    // In the target runtime, process.env.API_KEY is expected to be available.
    console.warn("API_KEY environment variable not set. Using a placeholder.");
    process.env.API_KEY = "YOUR_API_KEY_HERE"; 
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateComposition = async (
    productImageBase64: string,
    sceneImageBase64: string,
    placementPrompt: string
): Promise<string> => {
    try {
        const fullPrompt = `
You are a visual composition expert. Your task is to take a 'product' image and seamlessly integrate it into a 'scene' image, adjusting for perspective, lighting, and scale.

**Specifications:**
- **Product to add:**
The first image provided. It may be surrounded by black padding or background, which you should ignore and treat as transparent and only keep the product.
- **Scene to use:**
The second image provided. It may also be surrounded by black padding, which you should ignore.
- **Placement Instruction (Crucial):**
    - You must place the product at the location described below exactly. You should only place the product once. Use this dense, semantic description to find the exact spot in the scene.
    - **Product location Description:** "${placementPrompt}"
- **Final Image Requirements:**
    - The output image's style, lighting, shadows, reflections, and camera perspective must exactly match the original scene.
    - Do not just copy and paste the product. You must intelligently re-render it to fit the context. Adjust the product's perspective and orientation to its most natural position, scale it appropriately, and ensure it casts realistic shadows according to the scene's light sources.
    - The product must have proportional realism. For example, a lamp product can't be bigger than a sofa in scene.
    - You must not return the original scene image without product placement. The product must be always present in the composite image.

The output should ONLY be the final, composed image. Do not add any text or explanation.
        `;

        const productPart = base64ToPart(productImageBase64);
        const scenePart = base64ToPart(sceneImageBase64);

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    { text: fullPrompt },
                    productPart,
                    scenePart,
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

        if (imagePart && imagePart.inlineData) {
            const base64Data = imagePart.inlineData.data;
            const mimeType = imagePart.inlineData.mimeType;
            return `data:${mimeType};base64,${base64Data}`;
        } else {
            throw new Error("No image was generated. The model may have refused the request.");
        }
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate image. Please check the console for more details.");
    }
};
