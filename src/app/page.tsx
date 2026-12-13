// The home page ("/"). Later this becomes the public feed of ideas (feature F1).
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-4xl font-bold tracking-tight">hhh</h1>
      <p className="max-w-md text-lg text-zinc-600 dark:text-zinc-400">
        Propose ideas, vote, and discuss them with the CSCC community.
      </p>
      <p className="rounded-full bg-zinc-100 px-4 py-1 text-sm text-zinc-500 dark:bg-zinc-800">
        Project setup complete — features coming soon
      </p>
    </main>
  );
}
