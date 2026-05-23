import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

interface AnalyzeScriptRequest {
  script: string;
}

interface CharacterAnalysis {
  name: string;
  role: string;
  description: string;
}

interface SceneAnalysis {
  title: string;
  description: string;
  location: string;
  timeOfDay: string;
  mood: string;
}

interface AnalyzeScriptResponse {
  title: string;
  logline: string;
  genre: string;
  themes: string[];
  characters: CharacterAnalysis[];
  scenes: SceneAnalysis[];
  toneAnalysis: string;
  suggestedBudget: string;
}

// POST /api/ai/analyze-script - Analyze a screenplay using LLM
export async function POST(request: NextRequest) {
  try {
    const body: AnalyzeScriptRequest = await request.json();
    const { script } = body;

    if (!script || typeof script !== 'string' || script.trim().length === 0) {
      return NextResponse.json(
        { error: 'Script text is required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const systemPrompt = `You are an expert screenplay analyst with decades of experience in the film industry. You analyze scripts with deep understanding of story structure, character development, visual storytelling, and production requirements. You provide thorough, actionable analysis that helps filmmakers understand the creative and practical implications of their scripts.`;

    const userPrompt = `Analyze the following screenplay/script and provide a comprehensive analysis. Return your response as a valid JSON object with EXACTLY these fields:

{
  "title": "Suggested title for the project",
  "logline": "A compelling one-sentence summary of the story",
  "genre": "Primary genre (e.g., Drama, Thriller, Sci-Fi, Comedy, Horror, Action, Romance, etc.)",
  "themes": ["Theme 1", "Theme 2", "Theme 3"],
  "characters": [
    {
      "name": "Character name",
      "role": "PROTAGONIST | ANTAGONIST | SUPPORTING | MINOR",
      "description": "Brief character description including their arc and motivation"
    }
  ],
  "scenes": [
    {
      "title": "Scene title/heading",
      "description": "Brief description of what happens in the scene",
      "location": "Where the scene takes place",
      "timeOfDay": "DAY | NIGHT | DAWN | DUSK",
      "mood": "Overall mood/tone of the scene"
    }
  ],
  "toneAnalysis": "Detailed analysis of the overall tone, pacing, and emotional journey of the script",
  "suggestedBudget": "LOW | MEDIUM | HIGH | BLOCKBUSTER (with brief justification)"
}

Important: Return ONLY the JSON object, no markdown formatting, no code blocks, no additional text.

Here is the script to analyze:

${script}`;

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

    // Parse the JSON response, handling potential markdown code blocks
    let cleanedResponse = responseText.trim();
    if (cleanedResponse.startsWith('```')) {
      cleanedResponse = cleanedResponse
        .replace(/^```(?:json)?\n?/, '')
        .replace(/\n?```$/, '');
    }

    const analysis: AnalyzeScriptResponse = JSON.parse(cleanedResponse);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Failed to analyze script:', error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'AI returned invalid JSON response' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to analyze script' },
      { status: 500 }
    );
  }
}
