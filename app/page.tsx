import { LandingPage } from '@/components/LandingPage';

export default function Home() {
  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-sky-400 via-amber-200 to-red-300 relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-10 right-10 text-9xl opacity-20 transform rotate-12">☀️</div>
        <div className="absolute bottom-10 left-10 text-9xl opacity-20 transform -rotate-12">🎁</div>
        <div className="absolute top-1/2 left-10 text-8xl opacity-10 transform -rotate-45">🎄</div>
      </div>

      <div className="z-10 w-full max-w-md">
        <LandingPage />
      </div>

      <footer className="mt-8 text-center text-white/80 font-medium z-10 text-shadow">
        <p>© 2025 By 🤖 con ❤️</p>
      </footer>
    </main>
  );
}
