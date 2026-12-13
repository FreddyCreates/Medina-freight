import React from 'react';
import { useOnlineStatus } from '../../hooks/usePWAInstall';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed top-2 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-amber-600 px-3.5 py-1 text-xs font-bold text-white shadow-lg border border-amber-400/30 animate-pulse">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Low Connectivity — Operating in Offline Logistics Mode</span>
    </div>
  );
};
