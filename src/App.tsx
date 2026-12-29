import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AboutOverlay } from './components/AboutOverlay';
import { ContactOverlay } from './components/ContactOverlay';
import { DawnLoader } from './components/dawn/DawnLoader';
import { DawnMenuDrawer, DawnPortfolioUI } from './components/dawn/DawnPortfolioUI';
import { DawnWorkMode } from './components/dawn/DawnWorkMode';
import { HeroOverlay, SceneMode } from './components/HeroOverlay';
import { LoadingScreen } from './components/LoadingScreen';
import { ProjectsOverlay } from './components/ProjectsOverlay';
import { ScrollHUD } from './components/ScrollHUD';
import { SkillsOverlay } from './components/SkillsOverlay';
import { VideoBg } from './components/VideoBg';
import { SkillCoreSpec } from './data/skillsData';
import { CAMERA_STOPS, getActiveStop, StopId } from './scene/cameraPath';
import { BrandNewDayScene } from './scene/dawn/BrandNewDayScene';
import { HeroBattlefieldScene } from './scene/HeroBattlefieldScene';
import { ThroneScene } from './scene/throne/ThroneScene';
import { ambientAudio } from './utils/ambientAudio';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [sceneMode, setSceneMode] = useState<SceneMode>(() => {
    if (typeof window === 'undefined') return 'dawn';
    const m = new URLSearchParams(window.location.search).get('scene');
    if (m === 'work' || m === 'throne' || m === 'battlefield' || m === 'video' || m === 'dawn') return m;
    return 'dawn';
  });
  // Show designeryash-inspired dual-route loader on first load unless deep-linking straight to a stop/preview/scene
  const [showDawnLoader, setShowDawnLoader] = useState(() => {
    if (typeof window === 'undefined') return false;
    const p = new URLSearchParams(window.location.search);
    return !p.has('preview') && !p.has('stop') && !p.has('scene');
  });
  const [menuOpen, setMenuOpen] = useState(false);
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
    if (!track || sceneMode === 'work') return;
    if (new URLSearchParams(window.location.search).has('preview')) return;

    const st = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: reducedMotion ? true : 0.9,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
        setScrollProgress(self.progress);
      },
    });

    return () => {
      st.kill();
    };
  }, [reducedMotion, sceneMode]);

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

  const handleSetSceneMode = (next: SceneMode) => {
    setSceneMode(next);
    if (next === 'video' || next === 'dawn' || next === 'work') {
      ambientAudio.stop();
    } else if (soundEnabled) {
      ambientAudio.start();
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    scrollProgressRef.current = 0;
    setScrollProgress(0);
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (sceneMode === 'throne' || sceneMode === 'battlefield') {
        if (next) ambientAudio.start();
        else ambientAudio.stop();
      } else {
        ambientAudio.stop();
      }
      return next;
    });
  };

  const handleCycleSceneMode = () => {
    const order: SceneMode[] = ['dawn', 'throne', 'battlefield', 'video'];
    const nextIdx = (order.indexOf(sceneMode) + 1) % order.length;
    handleSetSceneMode(order[nextIdx]);
  };

  const activeStop = getActiveStop(scrollProgress);

  return (
    <>
      {showDawnLoader && (
        <DawnLoader
          onComplete={() => setShowDawnLoader(false)}
          onSkipToReader={() => {
            setShowDawnLoader(false);
            handleSetSceneMode('work');
          }}
        />
      )}

      <DawnMenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        sceneMode={sceneMode}
        onSetSceneMode={handleSetSceneMode}
        onJumpToStop={handleJumpToStop}
      />

      {sceneMode === 'work' ? (
        <DawnWorkMode
          onSwitchToScenic={() => handleSetSceneMode('dawn')}
          onOpenMenu={() => setMenuOpen(true)}
        />
      ) : sceneMode === 'dawn' ? (
        <>
          <BrandNewDayScene
            scrollProgressRef={scrollProgressRef}
            selectedSkillId={selectedSkillId}
            onSelectSkill={setSelectedSkillId}
            selectedProjectId={selectedProjectId}
            onSelectProject={setSelectedProjectId}
            mobileLite={mobileLite}
            reducedMotion={reducedMotion}
          />
          <DawnPortfolioUI
            scrollProgress={scrollProgress}
            selectedSkillId={selectedSkillId}
            onSelectSkill={setSelectedSkillId}
            selectedProjectId={selectedProjectId}
            onSelectProject={setSelectedProjectId}
            onJumpToStop={handleJumpToStop}
            onSwitchToWork={() => handleSetSceneMode('work')}
            onOpenMenu={() => setMenuOpen(true)}
          />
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
      ) : (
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
      )}
    </>
  );
}

export default App;
