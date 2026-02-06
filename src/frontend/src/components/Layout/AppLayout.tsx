import { ReactNode } from 'react';
import LoginButton from '../Auth/LoginButton';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { Heart } from 'lucide-react';

interface AppLayoutProps {
  children: ReactNode;
  showLogo?: boolean;
}

export default function AppLayout({ children, showLogo = true }: AppLayoutProps) {
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const isAuthenticated = !!identity;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {showLogo && (
              <img
                src="/assets/generated/logo-scrapbook.dim_512x512.png"
                alt="Memory Share"
                className="h-12 w-12 rounded-lg"
              />
            )}
            <div>
              <h1 className="text-xl font-bold text-foreground">Memory Share</h1>
              {isAuthenticated && userProfile && (
                <p className="text-sm text-muted-foreground">Welcome, {userProfile.name}</p>
              )}
            </div>
          </div>
          <LoginButton />
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t bg-card/30 py-6 mt-12">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © 2026. Built with <Heart className="inline h-4 w-4 text-destructive fill-destructive" /> using{' '}
          <a
            href="https://caffeine.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}
