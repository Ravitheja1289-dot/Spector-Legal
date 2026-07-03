import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { CalendarDays, AlertCircle } from 'lucide-react';
import NewEventModal from '@/components/dashboard/NewEventModal';

export const metadata = {
  title: 'Calendar | Specter Legal OS',
};

export default async function CalendarPage() {
  const supabase = createClient(await cookies());
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  // Use the authenticated user's email to try and load their personal calendar embed.
  // Note: For this embed to actually render the user's private events, they must be signed into 
  // that Google Workspace account in their browser.
  const email = user.email ? encodeURIComponent(user.email) : '';
  const embedUrl = `https://calendar.google.com/calendar/embed?src=${email}&ctz=UTC&showTitle=0&showNav=1&showDate=1&showPrint=0&showTabs=1&showCalendars=1&showTz=1&bgcolor=%23ffffff`;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-[calc(100vh-65px)] flex flex-col">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground flex items-center gap-3">
            <CalendarDays className="w-8 h-8 text-primary" />
            Calendar
          </h1>
          <p className="text-muted-foreground mt-1">Manage your schedule, deadlines, and meetings natively.</p>
        </div>
        <NewEventModal />
      </div>



      {/* Iframe Embed */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex-1 relative min-h-0">
        {email ? (
          <iframe 
            src={embedUrl}
            className="absolute inset-0 w-full h-full border-0"
            allowFullScreen
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <CalendarDays className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-sm font-medium">No email address associated with this account.</p>
          </div>
        )}
      </div>

      {/* Warning Alert for Private Calendars */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 flex items-center gap-3 shrink-0">
        <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
        <p className="text-[13px] text-amber-500/90 font-medium leading-relaxed">
          If your calendar does not load above, it means it is set to private. Make sure you are logged into the matching Google account (`{user.email}`) in your current browser, or share the calendar publicly in your Google settings.
        </p>
      </div>
    </div>
  );
}
