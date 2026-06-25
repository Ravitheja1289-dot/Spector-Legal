import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path');

  if (!path) {
    return NextResponse.json({ error: 'Path is required' }, { status: 400 });
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Authenticate user
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Generate a signed URL valid for 60 seconds.
  // Because we are using the authenticated supabase client, RLS policies will be strictly enforced.
  // If the user doesn't have access to this file's folder, this will return an error or null.
  const { data, error } = await supabase.storage
    .from('matter-documents')
    .createSignedUrl(path, 60);

  if (error || !data?.signedUrl) {
    console.error('Error generating signed URL:', error);
    return NextResponse.json({ error: 'Could not access document' }, { status: 403 });
  }

  // Redirect the user to the temporary signed URL
  return NextResponse.redirect(data.signedUrl);
}
