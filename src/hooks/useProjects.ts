import { useEffect, useMemo, useState } from 'react';
import { homeItems, workItems, type WorkItem } from '@/components/redx/data';
import { friendlyError } from '@/lib/api';
import { listProjects, toWorkItem } from '@/lib/projects';

/**
 * The projects the site lists: the code-curated seed first, then the rows the
 * admin creates on the data API (the fws box), most recent first. On failure
 * the lists fall back to the seed and the status carries the error.
 */
export function useProjects(): {
  home: WorkItem[]; // seed home rows + admin rows marked featured
  all: WorkItem[]; // every seed row + every admin row
  status: 'loading' | 'ready' | 'error';
  error: string;
} {
  const [dynamics, setDynamics] = useState<WorkItem[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    listProjects()
      .then((rows) => {
        if (!alive) return;
        setDynamics(rows.map(toWorkItem));
        setStatus('ready');
      })
      .catch((err) => {
        if (!alive) return;
        setError(friendlyError(err));
        setStatus('error');
      });
    return () => {
      alive = false;
    };
  }, []);

  const home = useMemo(
    () => (dynamics.length ? [...homeItems, ...dynamics.filter((w) => w.home)] : homeItems),
    [dynamics],
  );
  const all = useMemo(
    () => (dynamics.length ? [...workItems, ...dynamics] : workItems),
    [dynamics],
  );

  return { home, all, status, error };
}
