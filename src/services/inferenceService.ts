import { type AnalysisResult } from "../types";

/**
 * Veritas AI Local Inference Service
 * Replaces Gemini API with local N2ITN Convolutional Neural Network
 */
export async function analyzeContent(content: string): Promise<AnalysisResult> {
  try {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const response = await fetch(`${apiUrl}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `Local server error: ${response.status}`);
    }

    const result = await response.json();
    
    return {
      ...result,
      timestamp: new Date().toISOString(),
      url: content.startsWith('http') ? content : undefined
    };
  } catch (error: any) {
    console.error("Local Inference Error:", error);
    if (error.message.includes('Failed to fetch')) {
      throw new Error("Local Inference Server is not running. Please start the backend server on port 5000.");
    }
    throw new Error(error.message || "Unknown error during local analysis");
  }
}
