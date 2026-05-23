import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

interface GenerateCharacterRequest {
  name: string;
  description?: string;
  genre?: string;
}

interface GenerateCharacterResponse {
  name: string;
  role: string;
  description: string;
  backstory: string;
  personality: string;
  appearance: string;
}

// POST /api/ai/generate-character - Generate a full character bible using LLM
export async function POST(request: NextRequest) {
  try {
    const body: GenerateCharacterRequest = await request.json();
    const { name, description, genre } = body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Character name is required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const systemPrompt = `You are an expert character developer and storyteller in the film industry. You create rich, complex, and believable characters with detailed backgrounds, psychological depth, and visual distinctiveness. Your character bibles are used by directors, actors, and costume designers to bring characters to life.`;

    const genreContext = genre ? ` for a ${genre} film` : '';
    const descContext = description ? ` Brief context: ${description}` : '';

    const userPrompt = `Create a detailed character bible for "${name}"${genreContext}.${descContext}

Return your response as a valid JSON object with EXACTLY these fields:

{
  "name": "${name}",
  "role": "PROTAGONIST | ANTAGONIST | SUPPORTING | MINOR - choose the most fitting role based on the description",
  "description": "A concise but vivid character summary (2-3 sentences) covering who they are and their journey",
  "backstory": "Detailed backstory covering their upbringing, formative experiences, traumas, and key life events that shaped who they are (3-4 paragraphs)",
  "personality": "Comprehensive personality profile including: core traits, strengths, flaws, fears, desires, habits, and how they interact with others. Include their MBTI-like tendencies and emotional patterns (2-3 paragraphs)",
  "appearance": "Detailed physical description including: build, height range, facial features, hair, distinctive marks/scars/tattoos, typical clothing style, accessories, and any visual motifs. Be specific enough for a costume designer and portrait artist to use (2-3 paragraphs)"
}

Important: Return ONLY the JSON object, no markdown formatting, no code blocks, no additional text. Make the character feel real and three-dimensional.`;

    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      thinking: { type: 'disabled' },
    });

    const responseText = completion.choices[0]?.message?.content;

    if (!responseText) {
      return NextResponse.json(
        { error: 'AI returned empty response' },
        { status: 500 }
      );
    }

    let cleanedResponse = responseText.trim();
    if (cleanedResponse.startsWith('```')) {
      cleanedResponse = cleanedResponse
        .replace(/^```(?:json)?\n?/, '')
        .replace(/\n?```$/, '');
    }

    const character: GenerateCharacterResponse = JSON.parse(cleanedResponse);

    return NextResponse.json(character);
  } catch (error) {
    console.error('Failed to generate character:', error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'AI returned invalid JSON response' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to generate character' },
      { status: 500 }
    );
  }
}
