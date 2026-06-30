import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

type TypewriterTextProps = {
  text: string;
  speed?: number;
  className?: string;
  cursorClassName?: string;
  /** DEPLOY-style blue arcade label with Press Start 2P */
  arcade?: boolean;
  onComplete?: () => void;
};

export function TypewriterText({
  text,
  speed = 72,
  className,
  cursorClassName,
  arcade = false,
  onComplete,
}: TypewriterTextProps) {
  const [displayed, setDisplayed] = useState("");
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    setDisplayed("");
    let index = 0;

    const interval = window.setInterval(() => {
      index += 1;
      setDisplayed(text.slice(0, index));
      if (index >= text.length) {
        window.clearInterval(interval);
        onCompleteRef.current?.();
      }
    }, speed);

    return () => window.clearInterval(interval);
  }, [text, speed]);

  return (
    <span
      className={cn(
        arcade && "font-display uppercase tracking-[0.12em] text-[var(--neon-blue)]",
        className,
      )}
    >
      {displayed}
      <span
        className={cn(
          "typewriter-cursor ml-1 inline-block align-middle",
          arcade ? "arcade-cursor" : "w-[3px] bg-foreground",
          cursorClassName,
        )}
        aria-hidden
      />
    </span>
  );
}
