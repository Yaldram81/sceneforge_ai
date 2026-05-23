import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

interface GenerateStoryboardRequest {
  description: string;
  cameraAngle?: string;
  mood?: string;
  location?: string;
  timeOfDay?: string;
}

interface GenerateStoryboardResponse {
  image: string; // base64 encoded image
}

// POST /api/ai/generate-storyboard - Generate storyboard panel using Image Generation
export async function POST(request: NextRequest) {
  try {
    const body: GenerateStoryboardRequest = await request.json();
    const { description, cameraAngle, mood, location, timeOfDay } = body;

    if (!description || typeof description !== 'string' || description.trim().length === 0) {
      return NextResponse.json(
        { error: 'Scene description is required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    // Build a cinematic prompt with all available details
    const angleTerm = cameraAngle ? `${cameraAngle} shot` : 'medium shot';
    const moodTerm = mood ? `${mood} atmosphere` : 'dramatic atmosphere';
    const locationTerm = location ? `Set in ${location}` : '';
    const timeTerm = timeOfDay ? `${timeOfDay} lighting` : 'cinematic lighting';

    const prompt = `Cinematic storyboard frame, ${angleTerm}, ${moodTerm}. ${locationTerm} ${timeTerm}. Scene: ${description}. Professional film storyboard style, cinematic composition, dramatic lighting, movie pre-visualization, high detail, 16:9 aspect ratio framing, production quality, atmospheric, film grain, color grading`;

    const imgResponse = await zai.images.generations.create({
      prompt,
      size: '1344x768', // Landscape orientation for storyboard
    });

    const base64Image = imgResponse.data[0]?.base64;

    if (!base64Image) {
      return NextResponse.json(
        { error: 'Image generation returned no data' },
        { status: 500 }
      );
    }

    const response: GenerateStoryboardResponse = {
      image: base64Image,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Failed to generate storyboard:', error);
    return NextResponse.json(
      { error: 'Failed to generate storyboard panel' },
      { status: 500 }
    );
  }
}
