import { useEffect, useRef } from 'react';

import { requestInertBackground } from '../utils/inertBackground';

/**
 * Keeps the page behind out of the accessibility tree while modal panels are
 * open.
 *
 * @param openCount - Panels the caller has open.
 * @param portalName - Id of the portal node, the one sibling that is never marked.
 */
export default function useInertBackgroundEffect(openCount: number, portalName: string) {
  const idRef = useRef<symbol | null>(null);
  if (idRef.current === null) {
    idRef.current = Symbol('inertBackground');
  }

  useEffect(() => {
    requestInertBackground(
      idRef.current as symbol,
      openCount,
      document.getElementById(portalName),
    );
    // No cleanup on dependencies, on purpose: releasing and asking for the
    // background again on every opening rebuilds the marked set, and would
    // take with it whatever showed up in the `body` from inside the panel.
  }, [openCount, portalName]);

  useEffect(() => () => {
    requestInertBackground(idRef.current as symbol, 0, null);
  }, []);
}
