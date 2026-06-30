import { useEffect, useState } from "react";

const TOTAL_STARS = 6;
const STAR_SIZE = 40;
const passiveListenerOptions: AddEventListenerOptions = { passive: true };

function NeonStar() {
  return (
    <svg
      width={STAR_SIZE}
      height={STAR_SIZE}
      viewBox="0 0 24 24"
      aria-hidden
      className="neon-star shrink-0"
    >
      <path
        d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6L12 2z"
        className="neon-star-shape"
      />
    </svg>
  );
}

function getVisibleStarCount() {
  const milestones = document.querySelectorAll("[data-star-milestone]");
  if (milestones.length === 0) return TOTAL_STARS;

  let passed = 0;
  const scrollEdge = window.scrollY + window.innerHeight * 0.45;

  milestones.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const bottom = rect.top + window.scrollY + rect.height;
    if (scrollEdge > bottom) passed += 1;
  });

  return Math.max(1, TOTAL_STARS - passed);
}

export function ScrollNeonStars() {
  const [visibleCount, setVisibleCount] = useState(TOTAL_STARS);

  useEffect(() => {
    function onScroll() {
      setVisibleCount(getVisibleStarCount());
    }

    onScroll();
    window.addEventListener("scroll", onScroll, passiveListenerOptions);
    window.addEventListener("resize", onScroll, passiveListenerOptions);
    return () => {
      window.removeEventListener("scroll", onScroll, passiveListenerOptions);
      window.removeEventListener("resize", onScroll, passiveListenerOptions);
    };
  }, []);

  const hiddenFromTop = TOTAL_STARS - visibleCount;

  return (
    <div
      className="pointer-events-none fixed bottom-[8%] left-[10%] z-30 hidden flex-col items-center gap-4 lg:flex"
      aria-hidden
    >
      {Array.from({ length: TOTAL_STARS }, (_, index) => {
        const visible = index >= hiddenFromTop;
        return (
          <div
            key={index}
            className="transition-all duration-500 ease-out"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "scale(1)" : "scale(0.35)",
              filter: visible ? "none" : "blur(3px)",
            }}
          >
            <NeonStar />
          </div>
        );
      })}
    </div>
  );
}
