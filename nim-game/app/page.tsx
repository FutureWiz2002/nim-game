import NimGame from "./components/NimGame";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-100 font-sans dark:bg-zinc-900">
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center px-4">
        <NimGame />
      </main>
    </div>
  );
}
