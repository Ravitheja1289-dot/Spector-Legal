import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);
    
    // Authenticate the user with Supabase
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Retrieve the Google provider token we stored in cookies during OAuth callback
    const googleToken = cookieStore.get('google_provider_token')?.value;
    if (!googleToken) {
      return NextResponse.json(
        { error: 'Google Calendar access token not found. Please log out and log back in with Google.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { summary, description, startDateTime, endDateTime } = body;

    if (!summary || !startDateTime || !endDateTime) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Format the payload for Google Calendar API
    const event = {
      summary,
      description: description || '',
      start: {
        dateTime: new Date(startDateTime).toISOString(),
      },
      end: {
        dateTime: new Date(endDateTime).toISOString(),
      },
    };

    // Make the request directly to Google Calendar API
    const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${googleToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Google Calendar API Error:', data);
      return NextResponse.json(
        { error: data.error?.message || 'Failed to add event to Google Calendar' },
        { status: response.status }
      );
    }

    return NextResponse.json({ success: true, event: data });
  } catch (error: any) {
    console.error('Error adding calendar event:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
