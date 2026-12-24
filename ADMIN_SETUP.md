# Admin panel setup

**Most of this is already done.** The Supabase project exists, the tables
are created, the security rules are in place and the six current
properties are loaded.

Two short steps are left, and they both have to be done by you because
they need dashboard access.

---

## Step 1 — Add two environment variables in Vercel

Vercel → **shah-properties** → **Settings** → **Environment Variables**.

Add both, ticked for **Production**, **Preview** and **Development**:

```
NEXT_PUBLIC_SUPABASE_URL=https://btdojqeaqdtnuljkkltm.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_rkH_GeUYIC1vynpr6epAnw_MbctUg1U
```

While you are there, confirm this one is right, because a mismatch
between it and the canonical tags is what confused Google before:

```
NEXT_PUBLIC_BASE_URL=https://shahproperties.8bitcode.in
```

When the custom domain is ready, change `NEXT_PUBLIC_BASE_URL` here and
nowhere else. Every canonical tag, the sitemap, the structured data and
`llms.txt` read from it.

The publishable key above is public by design — it ships inside the
browser bundle of every Supabase site. It is safe in Vercel and safe in
this file. Security comes from the database rules, not from hiding it.

**Do not** add the `service_role` key anywhere. The site does not use it,
and it would bypass every security rule.

## Step 2 — Create your father's login

Supabase dashboard → **shah-properties** → **Authentication** → **Users**
→ **Add user** → **Create new user**.

- Enter his email and a password
- Tick **Auto Confirm User** (without this, sign-in fails with "invalid
  credentials", which is confusing)
- Give him the details

Set the password here rather than anywhere else, so it never travels
through chat or email.

Do not turn on public sign-ups. The only accounts should be ones you
create here by hand.

## Step 3 — Redeploy

Redeploy on Vercel so the new variables take effect, then open `/admin`
and sign in. The six properties should already be listed.

## Step 4 — Three minutes of checking

I built the admin panel but could not run it against the live database,
because the environment I work in cannot reach Supabase. The code is
type-checked, the security rules were tested directly against the
database, and the public pages were rendered and inspected — but the
admin round-trip itself is unproven until someone clicks it.

So please do this once, in order. It takes about three minutes and
catches anything I could not.

1. **Sign in at `/admin`.** You should land on a list of six properties
   with photos. *If the list is empty but the page loads,* the env vars
   point at the wrong project.
2. **Open any property, change nothing, press Save.** You should return
   to the list with a green "Saved" message. *This is the single most
   important check* — it proves the write path and the security rules
   work together.
3. **Add a property** with a title, location, size and price. Check the
   price preview reads back correctly before you save.
4. **Upload a photo to it.** Then open that property on the public site
   and confirm the photo actually appears. *If the photo shows in the
   admin but not on the public page,* `NEXT_PUBLIC_SUPABASE_URL` was not
   set when the site was built — redeploy.
5. **Delete that test property.**
6. **Send a message through the public contact form,** then check it
   appears under `/admin/leads`.

If any step misbehaves, tell me exactly what you saw and I will fix it.

---

## What is already set up

| Thing | Status |
|---|---|
| Supabase project (`shah-properties`, Mumbai region) | Created |
| `properties` and `leads` tables | Created |
| Row-level security rules | Created and tested |
| `property-images` storage bucket | Created |
| The six current properties | Loaded |

Because the properties are already loaded, the **Import existing
properties** button on the admin dashboard will simply say everything is
already imported. It stays there in case you ever need to restore from
the file.

## How the security works

- Anyone can **read** properties. That is the public website.
- Anyone can **submit** an enquiry, but nobody can read enquiries back
  without signing in.
- Only a signed-in user can add, edit or delete a property.
- Anyone can view property photos; only a signed-in user can upload or
  delete them.

All five of those were tested against the live database, not assumed.

---

## Daily use

| To do this | Go here |
|---|---|
| Add a plot | `/admin` → Add a property |
| Edit a plot | `/admin` → Edit |
| Mark a plot sold | `/admin` → the status dropdown |
| See who enquired | `/admin/leads` |

Marking a property **sold** removes it from the public listings and the
sitemap, but keeps its page so old links do not break.

Every contact-form enquiry is saved to `/admin/leads` even if the email
fails to send, which it previously did silently.

## Running it locally

Create `.env.local` in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=https://btdojqeaqdtnuljkkltm.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_rkH_GeUYIC1vynpr6epAnw_MbctUg1U
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

Then `npm run dev`.

## If something goes wrong

**Sign-in says invalid credentials** — the user was created without
**Auto Confirm User** ticked. Delete the user and create it again.

**`/admin` still shows the setup screen** — the environment variables
have not taken effect. Redeploy.

**Photos upload but do not appear on the public site** — check that
`NEXT_PUBLIC_SUPABASE_URL` is set at build time, since `next.config.ts`
reads it to allow the image host. A redeploy fixes it.

**The site shows no properties at all** — check `/admin`. Unlike before,
an empty database now genuinely means an empty site; the old hard-coded
list is only used if Supabase is unreachable.

**Changes do not show immediately** — public pages cache for about a
minute.

## Re-creating the database from scratch

If you ever need a fresh project, the full schema is in
`supabase/migrations/0001_init.sql`. Run it in the SQL editor, then press
**Import existing properties** in `/admin` to reload the six listings.
