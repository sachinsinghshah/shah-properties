import { createPublicSupabase } from "@/lib/supabase/server";

export interface NewLead {
  name: string;
  phone: string;
  email: string;
  message: string;
  propertyId?: string | null;
  source?: string;
}

/**
 * Records an enquiry so it survives even if email delivery fails.
 *
 * Email was the only record before this, and a Gmail SMTP hiccup meant a
 * lead vanished with no trace. Returns true when the row was written;
 * never throws, because a logging failure must not break the form.
 */
export async function recordLead(lead: NewLead): Promise<boolean> {
  const supabase = createPublicSupabase();
  if (!supabase) return false;

  const { error } = await supabase.from("leads").insert({
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
    message: lead.message,
    property_id: lead.propertyId ?? null,
    source: lead.source ?? "website",
    status: "new",
  });

  if (error) {
    console.error("[leads] could not record enquiry:", error.message);
    return false;
  }

  return true;
}
