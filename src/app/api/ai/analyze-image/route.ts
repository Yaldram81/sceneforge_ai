import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

interface AnalyzeImageRequest {
  image: string; // base64 encoded image
  prompt?: string; // Optional custom analysis prompt
}

interface AnalyzeImageResponse {
  analysis: string;
}

// POST /api/ai/analyze-image - Analyze an image using VLM
export async function POST(request: NextRequest) {
  try {
    const body: AnalyzeImageRequest = await request.json();
    const { image, prompt } = body;

    if (!image || typeof image !== 'string' || image.trim().length === 0) {
      return NextResponse.json(
        { error: 'Base64 image data is required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    // Determine if the base64 already includes the data URI prefix
    const imageUrl = image.startsWith('data:')
      ? image
      : `data:image/png;base64,${image}`;

    const analysisPrompt =
      prompt ||
      `Analyze this image in the context of film pre-production. Provide:
1. Visual Description: Describe what you see in detail (composition, subjects, colors, lighting)
2. Mood & Tone: What emotional atmosphere does this image convey?
3. Cinematic Potential: How could this be used in a film production? (storyboard, concept art, location reference, mood board, etc.)
4. Key Visual Elements: Notable design choices, color palette, lighting direction
5. Suggestions: Any improvements or variations that could enhance its cinematic quality`;

    const visionResponse = await zai.chat.completions.createVision({
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: analysisPrompt },
            { type: 'image_url', image_url: { url: imageUrl } },
          ],
        },
      ],
      thinking: { type: 'disabled' },
    });

    const analysis = visionResponse.choices[0]?.message?.content;

    if (!analysis) {
      return NextResponse.json(
        { error: 'AI returned empty analysis' },
        { status: 500 }
      );
    }

    const response: AnalyzeImageResponse = {
      analysis,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Failed to analyze image:', error);
    return NextResponse.json(
      { error: 'Failed to analyze image' },
      { status: 500 }
    );
  }
}
