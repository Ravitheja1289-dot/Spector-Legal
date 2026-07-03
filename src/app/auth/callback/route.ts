import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/onboarding'

  if (code) {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    const { error, data } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      // Securely store the Google provider tokens in HttpOnly cookies
      // so we can use them to add Calendar events without storing them in Supabase DB.
      if (data?.session?.provider_token) {
        cookieStore.set('google_provider_token', data.session.provider_token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 3600, // Google tokens usually last 1 hour
        });
      }
      if (data?.session?.provider_refresh_token) {
        cookieStore.set('google_refresh_token', data.session.provider_refresh_token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 30, // 30 days
        });
      }

      let finalNext = next;
      
      // If user is supposed to go to onboarding, check if they already have an organization
      if (finalNext === '/onboarding' && data?.session?.user?.id) {
        const { data: orgs } = await supabase
          .from('organization_members')
          .select('organization_id')
          .eq('user_id', data.session.user.id)
          .limit(1);
          
        if (orgs && orgs.length > 0) {
          finalNext = '/dashboard';
          try {
            await fetch(new URL('/api/documents/cleanup', request.url), {
              method: 'POST',
              body: JSON.stringify({ organizationId: orgs[0].organization_id })
            });
          } catch (e) {
            console.error('Cleanup trigger error:', e);
          }
        }
      }

      return NextResponse.redirect(`${origin}${finalNext}`)
    } else {
      console.error('Supabase Auth Callback Error:', error)
    }
  }

  // Return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/?error=auth-failed`)
}
