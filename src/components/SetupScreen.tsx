/** Shown instead of the site in a production build without Supabase settings. */
export default function SetupScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-50 px-6">
      <div className="max-w-lg rounded-3xl border border-ink-100 bg-white p-10 text-center shadow-soft">
        <h1 className="display-heading text-3xl">This website isn't connected to its database yet.</h1>
        <p className="mt-4 text-sm text-ink-600">
          Site owner: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your hosting environment
          variables, then redeploy.
        </p>
      </div>
    </div>
  );
}
