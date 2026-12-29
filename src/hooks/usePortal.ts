import { useEffect, useState } from 'react';

type PortalNode = {
  node: HTMLElement;
  /** How many providers are rendering into this node right now. */
  providers: number;
  /** Whether this hook created the node, and may therefore remove it. */
  owned: boolean;
};

/**
 * The portal nodes in use, by name.
 *
 * Several `DContextProvider` on the same page share a `portalName` — it has a
 * default value, and each micro frontend mounts its own provider — so the node
 * belongs to all of them and is counted rather than owned by whoever mounted
 * last. Replacing it took the open panels of the others out of the document:
 * their stack still held them, so Escape no longer found them and the provider
 * went on believing they were open.
 */
const portalNodes = new Map<string, PortalNode>();

function acquirePortalNode(portalName: string) {
  const current = portalNodes.get(portalName);
  if (current?.node.isConnected) {
    current.providers += 1;
    return;
  }

  // Either nothing of ours or a node that left the document — a consumer that
  // rewrote `body`, a test that reset it. A node already on the page is taken
  // as it is, so a server-rendered mount point keeps working, and is left
  // behind when the last provider goes: removing it is only ours to do when we
  // created it.
  const existing = document.getElementById(portalName);
  if (existing) {
    existing.classList.add('d-portal');
    portalNodes.set(portalName, { node: existing, providers: 1, owned: false });
    return;
  }

  const node = document.createElement('div');
  node.id = portalName;
  node.className = 'd-portal';
  document.body.appendChild(node);
  portalNodes.set(portalName, { node, providers: 1, owned: true });
}

function releasePortalNode(portalName: string) {
  const current = portalNodes.get(portalName);
  if (!current) {
    return;
  }

  current.providers -= 1;
  if (current.providers > 0) {
    return;
  }

  portalNodes.delete(portalName);
  if (current.owned) {
    current.node.remove();
  }
}

/**
 * @internal
 * Provides the DOM `<div>` portal mount point for a `portalName`, creating it
 * under `document.body` the first time and reusing it from then on. The node
 * is removed once the last provider using it is gone. This hook is used
 * exclusively by `DPortalContextProvider` and is **not** part of the public
 * API. Use `useDPortalContext` instead.
 */
export default function usePortal(portalName: string) {
  const [hasPortal, setHasPortal] = useState(false);

  useEffect(() => {
    acquirePortalNode(portalName);
    setHasPortal(true);

    return () => {
      setHasPortal(false);
      releasePortalNode(portalName);
    };
  }, [portalName]);

  return { created: hasPortal };
}
