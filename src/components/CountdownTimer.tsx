import { useEffect, useRef, useState } from 'react';

interface Props {
  endsAt: string | null;
  serverNow: string;
}

function formatMMSS(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export default function CountdownTimer({ endsAt, serverNow }: Props) {
  const [remaining, setRemaining] = useState<number | null>(null);

  const serverNowRef = useRef(serverNow);
  serverNowRef.current = serverNow;

  useEffect(() => {
    if (!endsAt) {
      setRemaining(null);
      return;
    }
    const offset = new Date(serverNowRef.current).getTime() - Date.now();
    const endMs = new Date(endsAt).getTime();
    const compute = () => Math.round((endMs - (Date.now() + offset)) / 1000);
    setRemaining(compute());
    const id = window.setInterval(() => setRemaining(compute()), 250);
    return () => window.clearInterval(id);
  }, [endsAt]);

  const critical = remaining !== null && remaining > 0 && remaining <= 10;

  return (
    <span className={critical ? 'countdown is-critical' : 'countdown'}>
      {remaining === null ? '--:--' : formatMMSS(remaining)}
    </span>
  );
}
