import { useState } from 'react';
import AppLayout from '../components/Layout/AppLayout';
import { useGetGroup, useGetGroupMedia } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import UploadPanel from '../components/Media/UploadPanel';
import MediaFeed from '../components/Media/MediaFeed';
import EmptyFeedState from '../components/Media/EmptyFeedState';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface GroupFeedPageProps {
  groupId: string;
  onNavigateToGroups: () => void;
}

export default function GroupFeedPage({ groupId, onNavigateToGroups }: GroupFeedPageProps) {
  const { data: group, isLoading: groupLoading, error: groupError } = useGetGroup(groupId);
  const { data: media, isLoading: mediaLoading } = useGetGroupMedia(groupId);
  const [showUpload, setShowUpload] = useState(false);

  if (groupError) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <Button variant="ghost" onClick={onNavigateToGroups}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to My Groups
            </Button>
            <Alert variant="destructive">
              <AlertDescription>
                You don't have access to this group. Please make sure you're a member or ask the group creator for an invitation.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (groupLoading) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12 text-muted-foreground">Loading group...</div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout showLogo={false}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onNavigateToGroups}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Groups
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-foreground">{group?.name}</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Share photos and videos with your group
                </p>
              </div>
            </div>
            <Button onClick={() => setShowUpload(!showUpload)}>
              {showUpload ? 'Hide Upload' : 'Upload Media'}
            </Button>
          </div>

          {/* Upload Panel */}
          {showUpload && (
            <UploadPanel groupId={groupId} onUploadComplete={() => setShowUpload(false)} />
          )}

          {/* Media Feed */}
          {mediaLoading ? (
            <div className="text-center py-12 text-muted-foreground">Loading media...</div>
          ) : media && media.length > 0 ? (
            <MediaFeed media={media} groupId={groupId} />
          ) : (
            <EmptyFeedState />
          )}
        </div>
      </div>
    </AppLayout>
  );
}
