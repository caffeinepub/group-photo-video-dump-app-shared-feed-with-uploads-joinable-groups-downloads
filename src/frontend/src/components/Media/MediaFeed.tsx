import { Media } from '../../backend';
import MediaCard from './MediaCard';

interface MediaFeedProps {
  media: Media[];
  groupId: string;
}

export default function MediaFeed({ media, groupId }: MediaFeedProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-foreground">Shared Memories</h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {media.map((item) => (
          <MediaCard key={item.id} media={item} groupId={groupId} />
        ))}
      </div>
    </div>
  );
}
