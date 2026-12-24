'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { elapsed, getLog, getServerLog, plural, subscribeLog } from '@/lib/visitorLog';

/** The running count under the hero headline. */
export default function VisitorCount() {
  const log = useSyncExternalStore(subscribeLog, getLog, getServerLog);
  const [time, setTime] = useState('00:00');

  useEffect(() => {
    const tick = () => setTime(elapsed(getLog().startedAt));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="lg-js">
      <b>{plural(log.events.length, 'event')}</b> and <b>{plural(log.alerts, 'alert')}</b> in {time}.{' '}
    </span>
  );
}
