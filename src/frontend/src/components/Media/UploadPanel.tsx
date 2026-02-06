import { useState } from 'react';
import { useUploadMedia } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { Upload, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ExternalBlob, MediaType } from '../../backend';

interface UploadPanelProps {
  groupId: string;
  onUploadComplete?: () => void;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'video/mp4'];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export default function UploadPanel({ groupId, onUploadComplete }: UploadPanelProps) {
  const uploadMedia = useUploadMedia();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Unsupported file type. Please upload JPEG, PNG images or MP4 videos.');
      e.target.value = '';
      return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      toast.error(`File is too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB.`);
      e.target.value = '';
      return;
    }

    setSelectedFile(file);
    setUploadProgress(0);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a file to upload');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      const mediaType: MediaType = selectedFile.type.startsWith('image/') 
        ? MediaType.photo 
        : MediaType.video;

      await uploadMedia.mutateAsync({
        groupId,
        fileName: selectedFile.name,
        blob,
        mediaType,
      });

      toast.success('Media uploaded successfully!');
      setSelectedFile(null);
      setUploadProgress(0);
      if (onUploadComplete) onUploadComplete();
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload media');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Upload Photos & Videos
        </CardTitle>
        <CardDescription>
          Share your memories with the group. Supported formats: JPEG, PNG, MP4 (max {MAX_FILE_SIZE / 1024 / 1024}MB)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Upload Limits:</strong> Maximum file size is {MAX_FILE_SIZE / 1024 / 1024}MB. 
            Supported types: JPEG and PNG images, MP4 videos.
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <Label htmlFor="file">Select File</Label>
          <Input
            id="file"
            type="file"
            accept={ALLOWED_TYPES.join(',')}
            onChange={handleFileSelect}
            disabled={isUploading}
          />
          {selectedFile && (
            <p className="text-sm text-muted-foreground">
              Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)}MB)
            </p>
          )}
        </div>

        {isUploading && uploadProgress > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} />
          </div>
        )}

        <Button
          onClick={handleUpload}
          disabled={!selectedFile || isUploading}
          className="w-full"
        >
          {isUploading ? 'Uploading...' : 'Upload'}
        </Button>
      </CardContent>
    </Card>
  );
}
