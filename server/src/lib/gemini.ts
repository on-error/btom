import { GoogleGenerativeAI } from '@google/generative-ai';

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is not set in environment variables');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Use gemini-2.0-flash-exp for latest features, gemini-1.5-flash for speed, or gemini-1.5-pro for higher quality
// Note: gemini-2.0-flash-exp may not be available in all regions, fallback to gemini-1.5-flash if needed
const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

export interface CharacterData {
  name: string;
  visualDescription: string;
}

export interface CharactersResponse {
  characters: CharacterData[];
}

export interface SceneGenerationResponse {
  visual_prompt: string;
  negative_prompt: string;
  audio_script: {
    narration?: string;
    dialogue?: Array<{
      character: string;
      text: string;
      timing?: string;
    }>;
    soundEffects?: string[];
  };
}

export class GeminiService {
  private model = genAI.getGenerativeModel({ 
    model: MODEL_NAME,
  });

  /**
   * Extract characters from text chunk
   */
  async extractCharacters(textChunk: string): Promise<CharactersResponse> {
    const prompt = `You are analyzing a book excerpt to identify main characters and their physical appearances.

Identify the main characters from this text and describe their physical appearance using static, visual keywords that would be useful for consistent video generation.

Return a JSON object with this exact structure:
{
  "characters": [
    {
      "name": "Character Name",
      "visualDescription": "Detailed physical description with visual keywords (e.g., 'tall, dark hair, blue eyes, wearing a red coat')"
    }
  ]
}

Text excerpt:
${textChunk}

Only include characters that are clearly described or mentioned in this excerpt. Be specific with visual details.`;

    try {
      const result = await this.model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.7,
        },
      });

      const response = result.response;
      const text = response.text();
      
      // Parse JSON response
      const parsed = JSON.parse(text) as CharactersResponse;
      
      // Validate structure
      if (!parsed.characters || !Array.isArray(parsed.characters)) {
        throw new Error('Invalid response structure from Gemini');
      }

      return parsed;
    } catch (error) {
      console.error('Error extracting characters:', error);
      throw new Error(`Failed to extract characters: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate video prompt for a scene
   */
  async generateScenePrompt(
    sceneText: string,
    characterDescriptions: Array<{ name: string; visualDescription: string }>,
    videoTool: 'Runway' | 'Pika' | 'Kling' | 'Luma'
  ): Promise<SceneGenerationResponse> {
    const characterContext = characterDescriptions
      .map(char => `${char.name}: ${char.visualDescription}`)
      .join('\n');

    const prompt = `You are a prompt engineer for ${videoTool}, a video generation AI tool.

Convert this scene text into a video prompt optimized for ${videoTool}.

CRITICAL: Use these character descriptions EXACTLY as provided to maintain visual consistency:
${characterContext}

Scene text:
${sceneText}

Generate a JSON object with this exact structure:
{
  "visual_prompt": "A detailed visual prompt describing the scene, camera movements, lighting, style, and character appearances (use the character descriptions above exactly)",
  "negative_prompt": "Things to avoid in the video (e.g., 'blurry, distorted faces, low quality')",
  "audio_script": {
    "narration": "Narration text if any",
    "dialogue": [
      {
        "character": "Character name",
        "text": "Dialogue text",
        "timing": "Optional timing hint"
      }
    ],
    "soundEffects": ["list", "of", "sound", "effects"]
  }
}

Make the visual_prompt detailed and cinematic. Include camera angles, movements, and visual style. Ensure character appearances match the descriptions provided exactly.`;

    try {
      const result = await this.model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.8,
        },
      });

      const response = result.response;
      const text = response.text();
      
      // Parse JSON response
      const parsed = JSON.parse(text) as SceneGenerationResponse;
      
      // Validate structure
      if (!parsed.visual_prompt || !parsed.negative_prompt) {
        throw new Error('Invalid response structure from Gemini');
      }

      return parsed;
    } catch (error) {
      console.error('Error generating scene prompt:', error);
      throw new Error(`Failed to generate scene prompt: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export const geminiService = new GeminiService();

