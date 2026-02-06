import { useState } from 'react';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import LandingPage from './pages/LandingPage';
import GroupsPage from './pages/GroupsPage';
import GroupFeedPage from './pages/GroupFeedPage';
import ProfileSetupModal from './components/Auth/ProfileSetupModal';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';

type View = 'landing' | 'groups' | 'feed';

function App() {
  const { identity } = useInternetIdentity();
  const [currentView, setCurrentView] = useState<View>('landing');
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const isAuthenticated = !!identity;

  const navigateToGroups = () => {
    setCurrentView('groups');
    setSelectedGroupId(null);
  };

  const navigateToFeed = (groupId: string) => {
    setSelectedGroupId(groupId);
    setCurrentView('feed');
  };

  const navigateToLanding = () => {
    setCurrentView('landing');
    setSelectedGroupId(null);
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <div className="min-h-screen bg-background">
        {currentView === 'landing' && (
          <LandingPage 
            onNavigateToGroups={navigateToGroups}
            isAuthenticated={isAuthenticated}
          />
        )}
        {currentView === 'groups' && isAuthenticated && (
          <GroupsPage 
            onNavigateToFeed={navigateToFeed}
            onNavigateToLanding={navigateToLanding}
          />
        )}
        {currentView === 'feed' && isAuthenticated && selectedGroupId && (
          <GroupFeedPage 
            groupId={selectedGroupId}
            onNavigateToGroups={navigateToGroups}
          />
        )}
        <ProfileSetupModal />
        <Toaster />
      </div>
    </ThemeProvider>
  );
}

export default App;
