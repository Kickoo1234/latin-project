import { useCallback, useEffect, useState } from 'react';
import { hasWork } from '../content/works.ts';
import { hrefWithWork, hrefWithoutWork, readWorkLocation, type WorkLocation } from '../lib/work-url.ts';

const NONE: WorkLocation = { work: null, part: null };

function currentLocation(): WorkLocation {
  const loc = readWorkLocation(window.location.search);
  if (loc.work !== null && !hasWork(loc.work)) {
    window.history.replaceState(window.history.state, '', hrefWithoutWork(window.location.href));
    return NONE;
  }
  return loc;
}

function wasPushedBySite(state: unknown): boolean {
  return typeof state === 'object' && state !== null && 'ovidWork' in state;
}

export interface WorkParam extends WorkLocation {
  open: (work: string, part?: string) => void;
  close: () => void;
}

export function useWorkParam(): WorkParam {
  const [loc, setLoc] = useState<WorkLocation>(currentLocation);

  useEffect(() => {
    const onPop = () => setLoc(currentLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const open = useCallback((work: string, part?: string) => {
    window.history.pushState({ ovidWork: work }, '', hrefWithWork(window.location.href, work, part));
    setLoc({ work, part: part ?? null });
  }, []);

  const close = useCallback(() => {
    if (readWorkLocation(window.location.search).work === null) {
      setLoc(NONE);
      return;
    }
    if (wasPushedBySite(window.history.state)) {
      window.history.back();
    } else {
      window.history.replaceState(null, '', hrefWithoutWork(window.location.href));
      setLoc(NONE);
    }
  }, []);

  return { ...loc, open, close };
}
