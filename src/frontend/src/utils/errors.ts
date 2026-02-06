/**
 * Normalizes error messages for user-friendly display
 */
export function normalizeError(error: unknown): string {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    
    if (message.includes('not a member') || message.includes('unauthorized')) {
      return 'You do not have permission to access this resource. Please make sure you are a member of the group.';
    }
    
    if (message.includes('not found')) {
      return 'The requested resource was not found.';
    }
    
    if (message.includes('too large') || message.includes('size')) {
      return 'The file is too large. Please choose a smaller file.';
    }
    
    if (message.includes('unsupported') || message.includes('type')) {
      return 'This file type is not supported. Please upload JPEG, PNG images or MP4 videos.';
    }
    
    if (message.includes('not authenticated') || message.includes('sign in')) {
      return 'Please sign in to continue.';
    }
    
    return error.message;
  }
  
  return 'An unexpected error occurred. Please try again.';
}
