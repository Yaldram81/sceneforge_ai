import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  context?: string; // Optional project context
}

interface ChatResponse {
  message: string;
}

// POST /api/ai/chat - Conversational AI assistant for film production
export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { messages, context } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages array is required and must not be empty' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const systemPrompt = `You are SceneForge AI, an expert assistant for film pre-production. You have deep knowledge of:

- Screenwriting and story structure (three-act structure, hero's journey, etc.)
- Character development and psychology
- Visual storytelling and cinematography
- Production design and art direction
- Location scouting and management
- Storyboarding and shot composition
- Concept art direction
- Film budgeting and scheduling
- Genre conventions and audience expectations
- Film history and contemporary trends

You help filmmakers, directors, producers, and production designers bring their creative visions to life. You provide practical, actionable advice that balances creative ambition with production realities.

Be conversational but professional. Ask clarifying questions when needed. Offer specific examples and references when relevant. When discussing visual elements, describe them vividly enough for artists and cinematographers to interpret.${context ? `\n\nCurrent Project Context:\n${context}` : ''}`;

    // Build messages array with system prompt
    const chatMessages = [
      { role: 'assistant' as const, content: systemPrompt },
      ...messages.map((msg) => ({
        role: msg.role === 'system' ? ('assistant' as const) : (msg.role as 'user' | 'assistant'),
        content: msg.content,
      })),
    ];

    const completion = await zai.chat.completions.create({
      messages: chatMessages,
      thinking: { type: 'disabled' },
    });

    const message = completion.choices[0]?.message?.content;

    if (!message) {
      return NextResponse.json(
        { error: 'AI returned empty response' },
        { status: 500 }
      );
    }

    const response: ChatResponse = {
      message,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Failed to process chat:', error);
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    );
  }
}
