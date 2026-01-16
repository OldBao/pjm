import { NextRequest, NextResponse } from 'next/server';
import { generateText } from 'ai';
import { auth } from '@/lib/auth';
import { getAIModel, SYSTEM_PROMPT } from '@/lib/ai/config';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { messages, provider } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Messages are required' }, { status: 400 });
    }

    const model = getAIModel(provider);

    const { text } = await generateText({
      model,
      system: SYSTEM_PROMPT,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    });

    // Parse the response for any structured data (links, cards, etc.)
    const metadata = parseResponseMetadata(text);

    return NextResponse.json({
      content: text,
      metadata,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}

function parseResponseMetadata(text: string) {
  const metadata: {
    links?: Array<{ label: string; href: string }>;
    cards?: Array<{ type: string; id: string; title: string; subtitle?: string }>;
  } = {};

  // Extract markdown links [label](/path)
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let match;
  const links: Array<{ label: string; href: string }> = [];

  while ((match = linkRegex.exec(text)) !== null) {
    const href = match[2];
    // Only include internal links
    if (href.startsWith('/')) {
      links.push({
        label: match[1],
        href: href,
      });
    }
  }

  if (links.length > 0) {
    metadata.links = links;
  }

  return Object.keys(metadata).length > 0 ? metadata : undefined;
}
