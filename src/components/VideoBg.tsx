import { useEffect, useRef, useState } from 'react';

interface VideoBgProps {
  soundEnabled: boolean;
  reducedMotion: boolean;
}

const YOUTUBE_ID = 'f17J3AXVK5w';
const EMBED_SRC = `https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_ID}&controls=0&rel=0&playsinline=1&disablekb=1&fs=0&iv_load_policy=3&modestbranding=1&enablejsapi=1`;
const THUMB_URL = `https://i.ytimg.com/vi/${YOUTUBE_ID}/maxresdefault.jpg`;

/**
 * Fullscreen responsive YouTube iframe background (official embed, never re-hosted).
 * Displays YouTube's own thumbnail immediately while buffering, smoothly cross-fades into
 * the muted looping iframe, and syncs live with the HUD Sound toggle via postMessage.
 */
export function VideoBg({ soundEnabled, reducedMotion }: VideoBgProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe?.contentWindow) return;
    const command = soundEnabled ? 'unMute' : 'mute';
    iframe.contentWindow.postMessage(
      JSON.stringify({ event: 'command', func: command, args: [] }),
      'https://www.youtube-nocookie.com'
    );
    if (soundEnabled) {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
        'https://www.youtube-nocookie.com'
      );
    }
  }, [soundEnabled]);

  const handleLoad = () => {
    const iframe = iframeRef.current;
    if (!iframe?.contentWindow) return;
    const cmd = reducedMotion ? 'pauseVideo' : 'playVideo';
    iframe.contentWindow.postMessage(
      JSON.stringify({ event: 'command', func: cmd, args: [] }),
      'https://www.youtube-nocookie.com'
    );
    if (!reducedMotion) {
      window.setTimeout(() => setVideoReady(true), 1200);
    }
  };

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        overflow: 'hidden',
        backgroundColor: '#07110c',
        backgroundImage: `url(${THUMB_URL}), radial-gradient(ellipse 75% 65% at 50% 42%, #183a27 0%, #09130e 58%, #040706 100%)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        pointerEvents: 'none',
      }}
    >
      <iframe
        ref={iframeRef}
        src={EMBED_SRC}
        title="Background video"
        onLoad={handleLoad}
        allow="autoplay; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          // True 16:9 CSS cover scaling with slight overscan to crop YouTube edges/branding
          width: 'max(114vw, 202vh)',
          height: 'max(64vw, 114vh)',
          transform: 'translate(-50%, -50%)',
          border: 'none',
          pointerEvents: 'none',
          opacity: videoReady ? 1 : 0,
          transition: 'opacity 0.9s ease',
        }}
      />

      {/* Light cinematic emerald/charcoal vignette so the video glows clearly behind readable UI */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 78% 68% at 50% 46%, rgba(4, 10, 7, 0.14) 0%, rgba(4, 8, 6, 0.44) 72%, rgba(3, 6, 5, 0.72) 100%), linear-gradient(to top, rgba(4, 7, 5, 0.72) 0%, rgba(4, 7, 5, 0.1) 42%, rgba(4, 7, 5, 0.36) 100%)',
        }}
      />
    </div>
  );
}
