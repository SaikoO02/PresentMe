import { useEffect, useRef, useState } from 'react';
import movie from '../../img/Present-me-v2-hero-1080p.mp4';
import poster from '../../img/landing-photo-1.png';

export default function HeroVideo() {
  const video = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const player = video.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (motion.matches) player.pause();
      else player.play().catch(() => setPlaying(false));
    };
    sync();
    motion.addEventListener('change', sync);
    return () => motion.removeEventListener('change', sync);
  }, []);

  function toggle() {
    const player = video.current;
    if (player.paused) player.play().catch(() => setPlaying(false));
    else player.pause();
  }

  return <>
    <div className="hero-media" aria-hidden="true">
      {failed ? <img src={poster} alt="" /> :
        <video ref={video} src={movie} poster={poster} muted loop playsInline preload="metadata"
          onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onError={() => setFailed(true)} />}
    </div>
    {!failed && <button className="hero-playback" type="button" onClick={toggle}
      aria-label={playing ? 'Приостановить фоновое видео' : 'Воспроизвести фоновое видео'}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
        <path d={playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M6 4v16l14-8z'}/>
      </svg>
    </button>}
  </>;
}
