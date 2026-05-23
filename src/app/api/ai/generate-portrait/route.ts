import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

interface GeneratePortraitRequest {
  appearance: string;
  name?: string;
}

interface GeneratePortraitResponse {
  image: string; // base64 encoded image
}

// POST /api/ai/generate-portrait - Generate character portrait using Image Generation
export async function POST(request: NextRequest) {
  try {
    const body: GeneratePortraitRequest = await request.json();
    const { appearance, name } = body;

    if (!appearance || typeof appearance !== 'string' || appearance.trim().length === 0) {
      return NextResponse.json(
        { error: 'Character appearance description is required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const nameContext = name ? ` named ${name}` : '';
    const prompt = `Professional cinematic character portrait${nameContext}. ${appearance}. Shot on medium format film, shallow depth of field, dramatic lighting, film grain texture, high-end character study photography style, studio lighting with soft fill, detailed facial features, photorealistic, movie promotional material quality`;

    const imgResponse = await zai.images.generations.create({
      prompt,
      size: '768x1344', // Portrait orientation
    });

    const base64Image = imgResponse.data[0]?.base64;

    if (!base64Image) {
      return NextResponse.json(
        { error: 'Image generation returned no data' },
        { status: 500 }
      );
    }

    const response: GeneratePortraitResponse = {
      image: base64Image,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Failed to generate portrait:', error);
    return NextResponse.json(
      { error: 'Failed to generate portrait' },
      { status: 500 }
    );
  }
}
