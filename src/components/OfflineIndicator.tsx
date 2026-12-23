import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-gutter-sm rounded-full bg-light-secondary text-light-on-secondary px-gutter-md py-gutter-xs shadow-lg font-label text-label-sm font-semibold"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Çevrimdışı mod — önbellek kullanılıyor</span>
    </div>
  );
}
