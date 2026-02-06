/**
 * Triggers a browser download for a file from bytes
 */
export function downloadFile(bytes: Uint8Array, fileName: string, contentType: string): void {
  // Convert to regular Uint8Array to ensure compatibility
  const regularBytes = new Uint8Array(bytes);
  const blob = new Blob([regularBytes], { type: contentType });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName || 'download';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up the URL object
  setTimeout(() => URL.revokeObjectURL(url), 100);
}
