import { Card, CardContent } from '@/components/ui/card';
import { Camera } from 'lucide-react';

export default function EmptyFeedState() {
  return (
    <Card>
      <CardContent className="py-16 text-center space-y-6">
        <img
          src="/assets/generated/empty-feed-illustration.dim_1200x800.png"
          alt="No memories yet"
          className="max-w-md mx-auto rounded-lg"
        />
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Camera className="h-6 w-6" />
            <h3 className="text-xl font-semibold">No memories yet</h3>
          </div>
          <p className="text-muted-foreground max-w-md mx-auto">
            This group doesn't have any photos or videos yet. Be the first to share a memory by uploading media above!
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
