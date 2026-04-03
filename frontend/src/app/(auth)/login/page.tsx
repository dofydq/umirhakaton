import AuthTerminal from '@/components/auth/AuthTerminal';

export default function LoginPage() {
  return (
    <main className="flex h-screen items-center justify-center p-8 lg:p-12">
      <div className="w-full max-w-xl">
        <AuthTerminal />
      </div>
    </main>
  );
}
