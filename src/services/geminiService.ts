import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface StoryConfig {
  character: {
    name: string;
    type: string;
    trait: string;
  };
  setting: {
    location: string;
    atmosphere: string;
  };
  voice: string;
}

export async function generateStory(config: StoryConfig) {
  const prompt = `Scrivi una fiaba magica per bambini.
  Protagonista: ${config.character.name}, un ${config.character.type} ${config.character.trait}.
  Luogo: ${config.setting.location} con un'atmosfera ${config.setting.atmosphere}.
  La storia deve essere coinvolgente, adatta ai bambini, con una morale positiva.
  Usa un linguaggio evocativo e magico.
  Formatta il testo in Markdown con un titolo in H1.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text || "C'era una volta... (Errore nella generazione)";
}

export async function generateAudio(text: string, voiceName: string) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Leggi questa fiaba con tono narrativo e magico: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (base64Audio) {
    return `data:audio/mp3;base64,${base64Audio}`;
  }
  return null;
}
