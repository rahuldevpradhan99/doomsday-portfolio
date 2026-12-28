import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AboutOverlay } from './components/AboutOverlay';
import { ContactOverlay } from './components/ContactOverlay';
import { HeroOverlay, SceneMode } from './components/HeroOverlay';
import { LoadingScreen } from './components/LoadingScreen';
import { ProjectsOverlay } from './components/ProjectsOverlay';
import { ScrollHUD } from './components/ScrollHUD';
import { SkillsOverlay } from './components/SkillsOverlay';
import { VideoBg } from './components/VideoBg';
import { SkillCoreSpec } from './data/skillsData';
import { CAMERA_STOPS, getActiveStop, StopId } from './scene/cameraPath';
import { HeroBattlefieldScene } from './scene/HeroBattlefieldScene';
import { ThroneScene } from './scene/throne/ThroneScene';
import { ambientAudio } from './utils/ambientAudio';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [sceneMode, setSceneMode] = useState<SceneMode>(() => {
    if (typeof window === 'undefined') return 'throne';
    const m = new URLSearchParams(window.location.search).get('scene');
    return m === 'battlefield' || m === 'video' ? m : 'throne';
  });
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [mobileLite, setMobileLite] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedSkillId, setSelectedSkillId] = useState<SkillCoreSpec['id']>('langchain');
  const [selectedProjectId, setSelectedProjectId] = useState('proj-02');
  const [beaconPulse, setBeaconPulse] = useState(0);

  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const previewParam = params.get('preview') as StopId | null;
    if (previewParam) {
      const target = CAMERA_STOPS.find((s) => s.id === previewParam);
      if (target) {
        scrollProgressRef.current = target.progress;
        setScrollProgress(target.progress);
      }
      return;
    }

    const stopParam = params.get('stop') as StopId | null;
    if (!stopParam) return;
    const target = CAMERA_STOPS.find((s) => s.id === stopParam);
    if (!target) return;

    scrollProgressRef.current = target.progress;
    setScrollProgress(target.progress);
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: target.progress * maxScroll, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const track = scrollTrackRef.current;
    if (!track) return;
    if (new URLSearchParams(window.location.search).has('preview')) return;

    const st = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: reducedMotion ? true : 1.05,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
        setScrollProgress(self.progress);
      },
    });

    return () => {
      st.kill();
    };
  }, [reducedMotion]);

  const handleJumpToStop = useCallback(
    (id: StopId) => {
      const target = CAMERA_STOPS.find((s) => s.id === id);
      if (!target) return;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const y = target.progress * maxScroll;
      if (reducedMotion) {
        window.scrollTo({ top: y, behavior: 'auto' });
        scrollProgressRef.current = target.progress;
        setScrollProgress(target.progress);
      } else {
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    },
    [reducedMotion]
  );

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (sceneMode !== 'video') {
        if (next) ambientAudio.start();
        else ambientAudio.stop();
      } else {
        ambientAudio.stop();
      }
      return next;
    });
  };

  const handleCycleSceneMode = () => {
    setSceneMode((prev) => {
      const next: SceneMode = prev === 'throne' ? 'battlefield' : prev === 'battlefield' ? 'video' : 'throne';
      if (next === 'video') {
        ambientAudio.stop();
      } else if (soundEnabled) {
        ambientAudio.start();
      }
      return next;
    });
  };

  const activeStop = getActiveStop(scrollProgress);

  return (
    <>
      {sceneMode !== 'video' && (
        <LoadingScreen
          label={sceneMode === 'throne' ? 'Initializing Throne Hall' : 'Initializing Battlefield'}
        />
      )}

      {sceneMode === 'throne' ? (
        <ThroneScene
          scrollProgressRef={scrollProgressRef}
          selectedSkillId={selectedSkillId}
          onSelectSkill={setSelectedSkillId}
          selectedProjectId={selectedProjectId}
          onSelectProject={setSelectedProjectId}
          mobileLite={mobileLite}
          reducedMotion={reducedMotion}
        />
      ) : sceneMode === 'battlefield' ? (
        <HeroBattlefieldScene
          scrollProgressRef={scrollProgressRef}
          selectedSkillId={selectedSkillId}
          onSelectSkill={setSelectedSkillId}
          selectedProjectId={selectedProjectId}
          onSelectProject={setSelectedProjectId}
          beaconPulse={beaconPulse}
          mobileLite={mobileLite}
          reducedMotion={reducedMotion}
        />
      ) : (
        <VideoBg
          scrollProgressRef={scrollProgressRef}
          soundEnabled={soundEnabled}
          reducedMotion={reducedMotion}
        />
      )}

      <HeroOverlay
        scrollProgress={scrollProgress}
        sceneMode={sceneMode}
        onCycleSceneMode={handleCycleSceneMode}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        mobileLite={mobileLite}
        onToggleLite={() => setMobileLite((v) => !v)}
        onJumpToStop={handleJumpToStop}
      />
      <AboutOverlay scrollProgress={scrollProgress} sceneMode={sceneMode} onJumpToStop={handleJumpToStop} />
      <SkillsOverlay
        scrollProgress={scrollProgress}
        sceneMode={sceneMode}
        selectedSkillId={selectedSkillId}
        onSelectSkill={setSelectedSkillId}
        onJumpToStop={handleJumpToStop}
      />
      <ProjectsOverlay
        scrollProgress={scrollProgress}
        sceneMode={sceneMode}
        selectedProjectId={selectedProjectId}
        onSelectProject={setSelectedProjectId}
        onJumpToStop={handleJumpToStop}
      />
      <ContactOverlay
        scrollProgress={scrollProgress}
        sceneMode={sceneMode}
        onPulseBeacon={() => setBeaconPulse((n) => n + 1)}
        onJumpToStop={handleJumpToStop}
      />
      <ScrollHUD
        activeStop={activeStop}
        progress={scrollProgress}
        onJumpToStop={handleJumpToStop}
      />

      {/* 500vh semantic scroll track driving GSAP ScrollTrigger camera flight */}
      <main id="scroll-track" ref={scrollTrackRef} style={{ position: 'relative', zIndex: 1, pointerEvents: 'none' }}>
        {CAMERA_STOPS.map((stop) => (
          <section
            key={stop.id}
            id={`stop-${stop.id}`}
            aria-label={`${stop.label} — ${stop.caption}`}
            style={{ height: '100vh', width: '100%' }}
          />
        ))}
      </main>
    </>
  );
}

export default App;
