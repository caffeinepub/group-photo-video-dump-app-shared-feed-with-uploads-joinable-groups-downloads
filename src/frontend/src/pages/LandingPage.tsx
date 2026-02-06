import AppLayout from '../components/Layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Camera, Users, Download, Shield } from 'lucide-react';

interface LandingPageProps {
  onNavigateToGroups: () => void;
  isAuthenticated: boolean;
}

export default function LandingPage({ onNavigateToGroups, isAuthenticated }: LandingPageProps) {
  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Hero Section */}
          <div className="text-center space-y-6">
            <img
              src="/assets/generated/logo-scrapbook.dim_512x512.png"
              alt="Memory Share"
              className="h-32 w-32 mx-auto rounded-2xl shadow-lg"
            />
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">
              Share Your Precious Moments
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Create private groups for family and friends to share photos and videos from weddings, reunions, and special gatherings. Everyone's memories in one beautiful place.
            </p>
            {isAuthenticated ? (
              <Button size="lg" onClick={onNavigateToGroups} className="text-lg px-8 py-6">
                Go to My Groups
              </Button>
            ) : (
              <p className="text-muted-foreground">Sign in above to get started</p>
            )}
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="pt-6 space-y-3">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Private Groups</h3>
                <p className="text-muted-foreground">
                  Create groups for your events and share a simple join code with family and friends.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-3">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Camera className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Photos & Videos</h3>
                <p className="text-muted-foreground">
                  Upload and view photos and videos from everyone in your group, all in one feed.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-3">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Download className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Download Originals</h3>
                <p className="text-muted-foreground">
                  Download any photo or video in its original quality to keep forever.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-3">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Secure & Private</h3>
                <p className="text-muted-foreground">
                  Your memories are protected with Internet Identity authentication.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
