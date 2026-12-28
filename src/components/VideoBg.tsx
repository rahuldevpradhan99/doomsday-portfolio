import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Upload } from 'lucide-react';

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
 * Fullscreen responsive background supporting:
 * 1. Official online YouTube embeds (youtube-nocookie.com, never re-hosted)
 * 2. Optional client-only local video picker (plays offline directly via URL.createObjectURL,
 *    never uploaded or committed to the repository)
 */
export function VideoBg({ soundEnabled, reducedMotion }: VideoBgProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeId, setActiveId] = useState<string>(VIDEO_STREAMS[0].id);
  const [videoReady, setVideoReady] = useState(false);
  const [localUrl, setLocalUrl] = useState<string | null>(null);
  const [localName, setLocalName] = useState<string | null>(null);

  const embedSrc = `https://www.youtube-nocookie.com/embed/${activeId}?autoplay=1&mute=1&loop=1&playlist=${activeId}&controls=0&rel=0&playsinline=1&disablekb=1&fs=0&iv_load_policy=3&modestbranding=1&enablejsapi=1`;
  const thumbUrl = `https://i.ytimg.com/vi/${activeId}/maxresdefault.jpg`;

  useEffect(() => {
    setVideoReady(false);
  }, [activeId]);

  useEffect(() => {
    return () => {
      if (localUrl) URL.revokeObjectURL(localUrl);
    };
  }, [localUrl]);

  useEffect(() => {
    if (localUrl && localVideoRef.current) {
      localVideoRef.current.muted = !soundEnabled;
      if (reducedMotion) {
        localVideoRef.current.pause();
      } else {
        localVideoRef.current.play().catch(() => {});
      }
      return;
    }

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
  }, [soundEnabled, activeId, localUrl, reducedMotion]);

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

  const handlePickLocalFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localUrl) URL.revokeObjectURL(localUrl);
    const nextUrl = URL.createObjectURL(file);
    setLocalUrl(nextUrl);
    setLocalName(file.name);
    e.target.value = '';
  };

  const handleSelectStream = (id: string) => {
    if (localUrl) {
      URL.revokeObjectURL(localUrl);
      setLocalUrl(null);
      setLocalName(null);
    }
    setActiveId(id);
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
          backgroundImage: localUrl
            ? undefined
            : `url(${thumbUrl}), radial-gradient(ellipse 75% 65% at 50% 42%, #183a27 0%, #09130e 58%, #040706 100%)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          pointerEvents: 'none',
        }}
      >
        {localUrl ? (
          <video
            key={localUrl}
            ref={localVideoRef}
            src={localUrl}
            autoPlay={!reducedMotion}
            loop
            muted={!soundEnabled}
            playsInline
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              pointerEvents: 'none',
            }}
          />
        ) : (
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
        )}

        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 78% 68% at 50% 46%, rgba(4, 10, 7, 0.14) 0%, rgba(4, 8, 6, 0.44) 72%, rgba(3, 6, 5, 0.72) 100%), linear-gradient(to top, rgba(4, 7, 5, 0.72) 0%, rgba(4, 7, 5, 0.1) 42%, rgba(4, 7, 5, 0.36) 100%)',
          }}
        />
      </div>

      {/* Compact stream & local-file selector */}
      <div
        aria-label="Background video selector"
        style={{
          position: 'fixed',
          left: 'clamp(16px, 4vw, 44px)',
          bottom: 'clamp(16px, 3vh, 28px)',
          zIndex: 25,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '6px',
          pointerEvents: 'auto',
        }}
      >
        {VIDEO_STREAMS.map((stream) => (
          <button
            key={stream.id}
            type="button"
            className="hud-pill"
            data-active={!localUrl && activeId === stream.id}
            onClick={() => handleSelectStream(stream.id)}
            style={{ padding: '5px 10px', fontSize: '0.62rem' }}
          >
            {stream.label}
          </button>
        ))}

        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          onChange={handlePickLocalFile}
          style={{ display: 'none' }}
        />
        <button
          type="button"
          className="hud-pill"
          data-active={Boolean(localUrl)}
          onClick={() => fileInputRef.current?.click()}
          title="Play any video file locally in your browser (offline, never uploaded)"
          style={{ padding: '5px 10px', fontSize: '0.62rem' }}
        >
          <Upload size={11} />
          {localName ? `Local: ${localName.slice(0, 18)}` : 'Local Video'}
        </button>
      </div>
    </>
  );
}
