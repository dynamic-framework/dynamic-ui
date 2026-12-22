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

  // No dependency list on purpose. Closing a panel and opening another within
  // one event leaves `openCount` untouched, and the close lifted the `inert`
  // of whatever holds the trigger to give it the focus back: without asking
  // again on every render, the page behind stays exposed under the panel that
  // replaced it. Asking again is cheap, and it keeps the snapshot it took.
  useEffect(() => {
    requestInertBackground(
      idRef.current as symbol,
      openCount,
      document.getElementById(portalName),
    );
    // No cleanup on dependencies either: releasing and asking for the
    // background again rebuilds the marked set, and would take with it
    // whatever showed up in the `body` from inside the panel.
  });

  useEffect(() => () => {
    requestInertBackground(idRef.current as symbol, 0, null);
  }, []);
}
