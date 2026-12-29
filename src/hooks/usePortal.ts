import { useEffect, useState } from 'react';

/**
 * How many providers are rendering into the node right now, and whether the
 * library created it.
 *
 * They live on the node and not in a module variable because the node is
 * shared by more than the providers of one bundle: a `portalName` has a
 * default value and each micro frontend mounts its own `DContextProvider`,
 * often from its own copy of the library. A module registry would give every
 * copy its own count, so the copy that created the node would take it away
 * while another copy is still rendering panels into it. The DOM is what they
 * all share, so the count lives there.
 */
const PROVIDERS_ATTRIBUTE = 'data-d-portal-providers';
const GENERATED_ATTRIBUTE = 'data-d-portal-generated';

function readProviders(node: HTMLElement) {
  const providers = Number(node.getAttribute(PROVIDERS_ATTRIBUTE));
  return Number.isFinite(providers) && providers > 0 ? providers : 0;
}

function acquirePortalNode(portalName: string) {
  // A node already there is taken as it is, whoever put it there: another
  // provider, another copy of the library, or the page itself with a
  // server-rendered mount point. Replacing it took the open panels of the
  // others out of the document: their stack still held them, so Escape no
  // longer found them and the provider went on believing they were open.
  const existing = document.getElementById(portalName);
  if (existing) {
    existing.classList.add('d-portal');
    existing.setAttribute(PROVIDERS_ATTRIBUTE, String(readProviders(existing) + 1));
    return existing;
  }

  const node = document.createElement('div');
  node.id = portalName;
  node.className = 'd-portal';
  node.setAttribute(PROVIDERS_ATTRIBUTE, '1');
  node.setAttribute(GENERATED_ATTRIBUTE, 'true');
  document.body.appendChild(node);
  return node;
}

function releasePortalNode(node: HTMLElement) {
  const providers = Math.max(0, readProviders(node) - 1);
  if (providers > 0) {
    node.setAttribute(PROVIDERS_ATTRIBUTE, String(providers));
    return;
  }

  node.removeAttribute(PROVIDERS_ATTRIBUTE);
  // Only a node the library created is ours to take away. One that was on the
  // page before — a server-rendered mount point — is left where it was.
  if (node.hasAttribute(GENERATED_ATTRIBUTE)) {
    node.remove();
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
    const node = acquirePortalNode(portalName);
    setHasPortal(true);

    // The node this run took, not whatever carries the name by then: another
    // copy of the library may have replaced it meanwhile, and that one is not
    // ours to count down.
    return () => {
      setHasPortal(false);
      releasePortalNode(node);
    };
  }, [portalName]);

  return { created: hasPortal };
}
