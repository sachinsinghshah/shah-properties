# Admin panel setup

This connects the website to a database so properties can be added and
edited from a browser, with no code changes and no redeploy.

Everything below is a one-time job. Budget about 30 minutes.

Until it is done the website keeps working exactly as before, serving the
property list built into `src/data/properties.ts`. Nothing breaks while
this is half-finished.

---

## 1. Create the Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in with GitHub.
2. **New project**. Name it `shah-properties`.
3. Choose region **Mumbai (ap-south-1)** — closest to Dehradun, so pages load faster.
4. Set a database password and save it somewhere safe.
5. Wait about two minutes for it to provision.

The free tier is comfortably enough for this site.

## 2. Create the tables

1. In the Supabase dashboard open **SQL Editor** → **New query**.
2. Open `supabase/migrations/0001_init.sql` from this project.
3. Copy the whole file, paste it into the editor, and press **Run**.

That creates the `properties` and `leads` tables, the security rules, and
the storage bucket for photos.

## 3. Create the login for your father

1. Dashboard → **Authentication** → **Users** → **Add user** → **Create new user**.
2. Enter his email and a password. Tick **Auto Confirm User**.
3. Give him those details. This is what he signs in with.

Do not enable public sign-ups. There should only ever be the accounts you
create here by hand.

## 4. Add the keys to the website

1. Dashboard → **Project Settings** → **API**.
2. Copy the **Project URL** and the **anon public** key.

Then in Vercel → your project → **Settings** → **Environment Variables**,
add both for Production, Preview and Development:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

While you are there, confirm this one is correct, because a mismatch
between it and the canonical tags is what confused Google before:

```
NEXT_PUBLIC_BASE_URL=https://shahproperties.8bitcode.in
```

When the custom domain is ready, change `NEXT_PUBLIC_BASE_URL` here and
nowhere else. Every canonical tag, the sitemap, the structured data and
`llms.txt` all read from it.

The anon key is designed to be public and is safe in the browser. The
database security rules allow anyone to read properties and submit an
enquiry, but only a signed-in user can change anything.

**Do not** put the `service_role` key anywhere. The site does not need it.

## 5. Redeploy and import

1. Redeploy on Vercel so the new environment variables take effect.
2. Go to `/admin` and sign in.
3. Press **Import existing properties** once. The six properties currently
   on the site are copied into the database.

From here on, the website reads from the database. Adding a property in
`/admin` puts it live within about a minute.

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

Every enquiry from the contact form is saved to `/admin/leads` even if the
email fails to send, which it previously did silently.

## Running it locally

Create `.env.local` in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

Then `npm run dev`.

## If something goes wrong

**"Could not read the database" on /admin** — the SQL from step 2 has not
been run, or was only partly run. Run the whole file again; it is safe to
re-run.

**Sign-in says invalid credentials** — the user was created without
**Auto Confirm User** ticked. Delete the user and create it again.

**Photos will not upload** — check that the `property-images` bucket
exists under Storage and is marked public. The SQL in step 2 creates it.

**The site still shows the old properties after importing** — pages cache
for about a minute. Wait, then refresh.
