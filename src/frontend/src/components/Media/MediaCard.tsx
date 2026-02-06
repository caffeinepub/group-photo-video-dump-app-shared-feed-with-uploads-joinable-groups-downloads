import { useState } from 'react';
import { Media, MediaType } from '../../backend';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Image as ImageIcon, Video, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import MediaViewerDialog from './MediaViewerDialog';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { downloadFile } from '../../utils/download';

interface MediaCardProps {
  media: Media;
  groupId: string;
}

export default function MediaCard({ media, groupId }: MediaCardProps) {
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const { data: currentUserProfile } = useGetCallerUserProfile();

  const mediaUrl = media.blob.getDirectURL();
  const isVideo = media.mediaType === MediaType.video;

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const bytes = await media.blob.getBytes();
      const contentType = isVideo ? 'video/mp4' : 'image/jpeg';
      downloadFile(bytes, media.fileName, contentType);
      toast.success('Download started!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to download media');
    } finally {
      setIsDownloading(false);
    }
  };

  const uploaderName = media.uploader.toString().slice(0, 8) + '...';

  return (
    <>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow">
        <CardContent className="p-0">
          <div
            className="relative aspect-square bg-muted cursor-pointer group"
            onClick={() => setIsViewerOpen(true)}
          >
            {isVideo ? (
              <div className="absolute inset-0 flex items-center justify-center bg-muted">
                <Video className="h-16 w-16 text-muted-foreground" />
              </div>
            ) : (
              <img
                src={mediaUrl}
                alt={media.fileName}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            )}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                {isVideo ? (
                  <Video className="h-12 w-12 text-white" />
                ) : (
                  <ImageIcon className="h-12 w-12 text-white" />
                )}
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col items-start gap-3 p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground w-full">
            <User className="h-4 w-4" />
            <span className="truncate flex-1">{uploaderName}</span>
          </div>
          <div className="text-xs text-muted-foreground">
            {formatDistanceToNow(Number(media.uploadTime) / 1000000, { addSuffix: true })}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={handleDownload}
            disabled={isDownloading}
          >
            <Download className="h-4 w-4 mr-2" />
            {isDownloading ? 'Downloading...' : 'Download'}
          </Button>
        </CardFooter>
      </Card>

      <MediaViewerDialog
        media={media}
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
      />
    </>
  );
}
