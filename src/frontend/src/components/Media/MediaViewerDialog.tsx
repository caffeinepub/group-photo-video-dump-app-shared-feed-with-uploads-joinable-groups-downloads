import { Media, MediaType } from '../../backend';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatDistanceToNow } from 'date-fns';

interface MediaViewerDialogProps {
  media: Media;
  isOpen: boolean;
  onClose: () => void;
}

export default function MediaViewerDialog({ media, isOpen, onClose }: MediaViewerDialogProps) {
  const mediaUrl = media.blob.getDirectURL();
  const isVideo = media.mediaType === MediaType.video;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle>{media.fileName}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Uploaded {formatDistanceToNow(Number(media.uploadTime) / 1000000, { addSuffix: true })}
          </p>
        </DialogHeader>
        <div className="mt-4">
          {isVideo ? (
            <video
              src={mediaUrl}
              controls
              className="w-full rounded-lg"
              autoPlay
            />
          ) : (
            <img
              src={mediaUrl}
              alt={media.fileName}
              className="w-full rounded-lg"
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
