
import { GoogleGenAI, Type, Schema, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { AnalysisResult } from "../types";
import { MODEL_NAME, SYSTEM_PROMPT } from "../constants";

// Helper to convert File to base64
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    total_count: { type: Type.INTEGER, description: "Total number of whole pills detected" },
    confidence: { type: Type.STRING, enum: ["High", "Medium", "Low"], description: "Overall confidence of the count" },
    pills_detected: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          box_2d: {
            type: Type.ARRAY,
            items: { type: Type.INTEGER },
            description: "Bounding box coordinates [ymin, xmin, ymax, xmax] normalized 0-1000",
          },
          label: { type: Type.STRING, description: "Label of the object, usually 'pill'" },
        },
        required: ["box_2d", "label"],
      },
    },
  },
  required: ["total_count", "confidence", "pills_detected"],
};

export const analyzeImage = async (file: File): Promise<AnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const imagePart = await fileToGenerativePart(file);

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        role: "user",
        parts: [
          imagePart,
          { text: "Analyze this image. It likely contains pills on a metal tray. 1) Identify the dominant pill color. 2) Count only the WHOLE pills of that color inside the tray. 3) Strictly ignore metal reflections, background noise, and broken fragments (<50%). Return the count and bounding boxes." }
        ]
      },
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.1, // Lowered to 0.1 for maximum determinism
        // Remove hard cap on output tokens to allow model to use its full window
        // maxOutputTokens: 8192, 
        thinkingConfig: {
          thinkingBudget: 2048 // Limit thinking to 2k tokens to ensure ample space for JSON output
        },
        safetySettings: [
          {
            category: HarmCategory.HARM_CATEGORY_HARASSMENT,
            threshold: HarmBlockThreshold.BLOCK_NONE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
            threshold: HarmBlockThreshold.BLOCK_NONE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
            threshold: HarmBlockThreshold.BLOCK_NONE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
            threshold: HarmBlockThreshold.BLOCK_NONE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_CIVIC_INTEGRITY,
            threshold: HarmBlockThreshold.BLOCK_NONE,
          },
        ],
      }
    });

    // Enhanced Error Handling for Safety Filters and Token Limits
    const candidate = response.candidates?.[0];
    if (candidate) {
      if (candidate.finishReason === "SAFETY") {
        console.error("Safety Violation:", candidate.safetyRatings);
        throw new Error("The image was blocked by safety filters. Please try a different image.");
      }
      if (candidate.finishReason === "MAX_TOKENS") {
        console.error("Token Limit Reached:", response.usageMetadata);
        throw new Error("The analysis timed out or the image is too complex (too many pills). Please try cropping the image.");
      }
      if (candidate.finishReason === "OTHER") {
         console.warn("Finish reason is OTHER. Output might be incomplete.");
      }
    }

    const text = response.text;
    if (!text) {
      console.error("Gemini Response Empty. Full Response:", JSON.stringify(response, null, 2));
      throw new Error("No response text received from Gemini. This may be due to safety filters or image processing issues.");
    }

    // Clean any potential markdown fencing (though responseMimeType usually prevents it)
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

    const result = JSON.parse(cleanedText) as AnalysisResult;
    return result;

  } catch (error) {
    console.error("Error analyzing image:", error);
    // Add context to the error
    if (error instanceof SyntaxError) {
      throw new Error("Failed to parse AI response. The detection list might be too long or the response was malformed.");
    }
    throw error;
  }
};
