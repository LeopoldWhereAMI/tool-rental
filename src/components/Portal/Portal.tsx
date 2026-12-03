// "use client";

// import { useLayoutEffect, useState } from "react";
// import { createPortal } from "react-dom";

// export function Portal({ children }: { children: React.ReactNode }) {
//   const [mounted, setMounted] = useState(false);

//   useLayoutEffect(() => {
//     setMounted(true);
//   }, []);

//   if (!mounted) return null;

//   return createPortal(children, document.body);
// }

"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const emptySubscribe = () => () => {};

function useIsMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function Portal({ children }: { children: React.ReactNode }) {
  const mounted = useIsMounted();

  if (!mounted) return null;

  return createPortal(children, document.body);
}
