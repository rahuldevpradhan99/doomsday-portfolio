import { useEffect, useRef, useState } from 'react';

interface VideoBgProps {
  soundEnabled: boolean;
  reducedMotion: boolean;
}

const VIDEO_STREAMS = [
  { id: '0KlHJeAAOck', label: 'Throne Room' },
  { id: 'p4O1bYVXQYo', label: 'Collection Vault' },
  { id: 'f17J3AXVK5w', label: 'Doomsday Teaser' },
] as const;

/**
 * Fullscreen responsive YouTube iframe background (official online embeds only, never re-hosted).
 * Displays YouTube's own thumbnail immediately while buffering, smoothly cross-fades into
 * the muted looping iframe, and syncs live with the HUD Sound toggle via postMessage.
 */
export function VideoBg({ soundEnabled, reducedMotion }: VideoBgProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [activeId, setActiveId] = useState<string>(VIDEO_STREAMS[0].id);
  const [videoReady, setVideoReady] = useState(false);

  const embedSrc = `https://www.youtube-nocookie.com/embed/${activeId}?autoplay=1&mute=1&loop=1&playlist=${activeId}&controls=0&rel=0&playsinline=1&disablekb=1&fs=0&iv_load_policy=3&modestbranding=1&enablejsapi=1`;
  const thumbUrl = `https://i.ytimg.com/vi/${activeId}/maxresdefault.jpg`;

  useEffect(() => {
    setVideoReady(false);
  }, [activeId]);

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
  }, [soundEnabled, activeId]);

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
    <>
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          overflow: 'hidden',
          backgroundColor: '#07110c',
          backgroundImage: `url(${thumbUrl}), radial-gradient(ellipse 75% 65% at 50% 42%, #183a27 0%, #09130e 58%, #040706 100%)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          pointerEvents: 'none',
        }}
      >
        <iframe
          key={activeId}
          ref={iframeRef}
          src={embedSrc}
          title="Background video stream"
          onLoad={handleLoad}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: 'max(114vw, 202vh)',
            height: 'max(64vw, 114vh)',
            transform: 'translate(-50%, -50%)',
            border: 'none',
            pointerEvents: 'none',
            opacity: videoReady ? 1 : 0,
            transition: 'opacity 0.9s ease',
          }}
        />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 78% 68% at 50% 46%, rgba(4, 10, 7, 0.14) 0%, rgba(4, 8, 6, 0.44) 72%, rgba(3, 6, 5, 0.72) 100%), linear-gradient(to top, rgba(4, 7, 5, 0.72) 0%, rgba(4, 7, 5, 0.1) 42%, rgba(4, 7, 5, 0.36) 100%)',
          }}
        />
      </div>

      {/* Compact official online stream selector */}
      <div
        aria-label="Online background stream selector"
        style={{
          position: 'fixed',
          left: 'clamp(16px, 4vw, 44px)',
          bottom: 'clamp(16px, 3vh, 28px)',
          zIndex: 25,
          display: 'flex',
          flexWrap: 'wrap',
          gap: '6px',
          pointerEvents: 'auto',
        }}
      >
        {VIDEO_STREAMS.map((stream) => (
          <button
            key={stream.id}
            type="button"
            className="hud-pill"
            data-active={activeId === stream.id}
            onClick={() => setActiveId(stream.id)}
            style={{ padding: '5px 10px', fontSize: '0.62rem' }}
          >
            {stream.label}
          </button>
        ))}
      </div>
    </>
  );
}
