import { Radio, User, Music, Mic } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Stream, OverlayConfig } from '@/types';

interface StreamOverlayProps {
  stream: Stream | null;
  config?: OverlayConfig;
  className?: string;
}

const defaultConfig: OverlayConfig = {
  showLogo: true,
  showTitle: true,
  showDJName: true,
  showLiveBadge: true,
  primaryColor: '#a855f7',
  position: 'bottom-left',
};

export function StreamOverlay({
  stream,
  config = defaultConfig,
  className,
}: StreamOverlayProps) {
  if (!stream) return null;

  const mergedConfig = { ...defaultConfig, ...config };

  return (
    <div className={cn('pointer-events-none', className)}>
      {/* Top Bar - Logo & Live Badge */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start">
        {mergedConfig.showLogo && (
          <div className="flex items-center gap-3 bg-black/60 backdrop-blur-md rounded-xl px-4 py-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
              <Radio className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg leading-tight">WE RADIO</h1>
              <span className="text-purple-400 text-xs font-medium tracking-wider">LIVE</span>
            </div>
          </div>
        )}

        {mergedConfig.showLiveBadge && stream.status === 'live' && (
          <div className="flex items-center gap-2 bg-red-600/90 backdrop-blur-md rounded-full px-4 py-2 animate-pulse">
            <span className="w-2 h-2 bg-white rounded-full" />
            <span className="text-white font-semibold text-sm tracking-wider">ON AIR</span>
          </div>
        )}
      </div>

      {/* Lower Third - Show Info */}
      {mergedConfig.showTitle && (
        <div
          className={cn(
            'absolute bottom-24 flex flex-col gap-2',
            mergedConfig.position.includes('left') ? 'left-6 items-start' : 'right-6 items-end'
          )}
        >
          <div
            className="bg-black/70 backdrop-blur-md rounded-xl px-5 py-4 border-l-4"
            style={{ borderLeftColor: mergedConfig.primaryColor }}
          >
            {mergedConfig.showTitle && (
              <div className="flex items-center gap-2 mb-1">
                <Music className="w-4 h-4 text-purple-400" />
                <h2 className="text-white font-bold text-xl">{stream.title}</h2>
              </div>
            )}

            {mergedConfig.showDJName && (
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-pink-400" />
                <p className="text-slate-300 text-sm">
                  with <span className="text-white font-medium">{stream.djName}</span>
                </p>
              </div>
            )}
          </div>

          {/* Lower Third Text (optional) */}
          {mergedConfig.lowerThirdText && (
            <div
              className="bg-gradient-to-r from-purple-600/90 to-pink-600/90 backdrop-blur-md rounded-lg px-4 py-2"
            >
              <p className="text-white text-sm font-medium">{mergedConfig.lowerThirdText}</p>
            </div>
          )}
        </div>
      )}

      {/* Side Info - Viewer Count */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-2 items-end">
        <div className="bg-black/60 backdrop-blur-md rounded-lg px-3 py-2">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 border-2 border-black flex items-center justify-center"
                >
                  <User className="w-3 h-3 text-white" />
                </div>
              ))}
            </div>
            <span className="text-white font-semibold text-sm">
              {stream.viewerCount.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
