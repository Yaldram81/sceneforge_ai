import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

interface GenerateConceptArtRequest {
  description: string;
  category: 'set' | 'costume' | 'prop' | 'vehicle' | 'creature' | 'concept';
  title?: string;
  style?: string;
}

interface GenerateConceptArtResponse {
  image: string; // base64 encoded image
}

// POST /api/ai/generate-concept-art - Generate concept art using Image Generation
export async function POST(request: NextRequest) {
  try {
    const body: GenerateConceptArtRequest = await request.json();
    const { description, category, title } = body;

    if (!description || typeof description !== 'string' || description.trim().length === 0) {
      return NextResponse.json(
        { error: 'Concept description is required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    // Build category-specific prompt language
    const categoryPrompts: Record<string, string> = {
      set: 'Film set design concept art, architectural visualization, environment design, matte painting style',
      costume: 'Film costume design concept art, character wardrobe illustration, fabric detail, fashion design sketch rendered in photorealistic style',
      prop: 'Film prop design concept art, hero prop, detailed object design, product visualization, material detail',
      vehicle: 'Film vehicle design concept art, transportation design, mechanical detail, automotive concept illustration',
      creature: 'Film creature design concept art, character creature design, anatomy detail, texture study, biomechanical or organic design illustration',
      concept: 'Film concept art, visual development, production design illustration',
    };

    const categoryStyle = categoryPrompts[category] || categoryPrompts['concept'];
    const titleContext = title ? ` for "${title}"` : '';

    const prompt = `${categoryStyle}${titleContext}. ${description}. Professional concept art quality, highly detailed, cinematic lighting, production-ready illustration, art direction by a top Hollywood art department, rich textures, atmospheric, film pre-production quality`;

    // Choose size based on category
    // Landscapes/sets use wide format, objects use square
    const size = category === 'set' || category === 'vehicle' ? '1344x768' : '1024x1024';

    // Style preset modifiers (already embedded in description by frontend, but can be passed explicitly too)
    const styleModifiers: Record<string, string> = {
      photorealistic: 'photorealistic, ultra-realistic, 8k photography',
      concept: 'concept art style, painterly, digital painting, artstation',
      watercolor: 'watercolor painting style, soft washes, delicate, artistic',
      blueprint: 'technical blueprint style, line drawing, schematic, architectural',
      noir: 'film noir style, high contrast black and white, dramatic shadows, moody',
    };

    const imgResponse = await zai.images.generations.create({
      prompt,
      size,
    });

    const base64Image = imgResponse.data[0]?.base64;

    if (!base64Image) {
      return NextResponse.json(
        { error: 'Image generation returned no data' },
        { status: 500 }
      );
    }

    const response: GenerateConceptArtResponse = {
      image: base64Image,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Failed to generate concept art:', error);
    return NextResponse.json(
      { error: 'Failed to generate concept art' },
      { status: 500 }
    );
  }
}
