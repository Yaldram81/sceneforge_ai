import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

interface SearchLocationsRequest {
  description: string;
  locationType?: string;
}

interface LocationResult {
  name: string;
  description: string;
  searchResults: string;
  sourceUrl: string;
}

interface SearchLocationsResponse {
  locations: LocationResult[];
}

// POST /api/ai/search-locations - Search for real filming locations using Web Search + LLM
export async function POST(request: NextRequest) {
  try {
    const body: SearchLocationsRequest = await request.json();
    const { description, locationType } = body;

    if (!description || typeof description !== 'string' || description.trim().length === 0) {
      return NextResponse.json(
        { error: 'Location description is required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    // Build search query
    const typeContext = locationType ? ` ${locationType}` : '';
    const searchQuery = `filming locations for${typeContext}: ${description} real world shooting locations`;

    // Use web search to find real locations
    const searchResults = await zai.functions.invoke('web_search', {
      query: searchQuery,
      num: 10,
    });

    // Use LLM to analyze and summarize the search results
    const systemPrompt = `You are an expert film location scout and researcher. You analyze search results about filming locations and extract the most relevant and useful real-world locations for film production. You provide detailed, actionable information about each location.`;

    const userPrompt = `Based on these web search results about filming locations for: "${description}"

Search Results:
${JSON.stringify(searchResults, null, 2)}

Extract and summarize the top real-world filming locations. Return your response as a valid JSON object with this EXACT structure:

{
  "locations": [
    {
      "name": "Name of the location (specific place name)",
      "description": "Detailed description of the location, why it's suitable for the described scene, what it looks like, and any notable features",
      "searchResults": "Brief summary of what the search results say about this location",
      "sourceUrl": "The most relevant URL from the search results for this location"
    }
  ]
}

Include 3-5 of the best locations found. Return ONLY the JSON object, no markdown formatting, no code blocks.`;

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

    const analysis: SearchLocationsResponse = JSON.parse(cleanedResponse);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Failed to search locations:', error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'AI returned invalid JSON response' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to search locations' },
      { status: 500 }
    );
  }
}
