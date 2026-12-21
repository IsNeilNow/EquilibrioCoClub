import { useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { railWordsFor } from "./railWords";

function useScrollStep(steps: number) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const progress = height > 0 ? window.scrollY / height : 0;
      setStep(Math.min(steps - 1, Math.floor(progress * steps)));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [steps]);
  return step;
}

export function AntiqueArtRails() {
  const { pathname } = useLocation();
  const sets = railWordsFor(pathname);
  const words = sets[useScrollStep(sets.length)]!;
  return (
    <div className="antique-art-rails" aria-hidden="true">
      <div className="antique-art-rails__side antique-art-rails__side--left">
        <span key={words.left} className="antique-art-rails__calligraphy" lang="ko">{words.left}</span>
        <svg viewBox="0 0 180 900">
          <path d="M0 690c35-30 54-45 87-48 24-2 42 13 68 14M0 742c40-25 76-31 117-18 25 8 41 22 63 26M0 811c47-21 94-20 142 2 17 8 29 18 38 29M0 872h180" />
          <path d="M16 676c-4-31 9-57 31-73 15 18 18 42 9 65m-5-42c-21-26-22-52-5-76 21 12 33 33 30 58m5 56c-3-33 10-59 35-76 16 21 18 46 7 68m-6-44c-17-28-15-54 4-77 20 15 29 37 22 61" />
          <path d="M9 683c36-9 68-21 100-39m-70 29c24-24 47-49 67-77m-29 66c25-12 48-27 69-47m-40 56c28 2 54 7 80 17" />
          <path d="M16 520c32-20 57-22 83-6m-68-8c19-20 40-28 65-25m-46 48c27 3 48 13 66 30m-20-52c20-11 38-11 56 1m-47-19c11-18 28-28 49-27" />
          <path d="M10 460c17-17 35-25 56-23m-44-11c14-15 30-22 49-21m-32 58c20-3 36 2 52 15" />
          <path d="M35 405c28-14 54-14 78 1m-61-20c23-12 45-12 66 0m-53 40c26-3 48 4 67 21m-22-39c23-5 42 0 60 15" />
          <circle cx="142" cy="331" r="15" />
          <path d="M117 331h50m-25-25v50M22 284c38-32 86-42 139-25M43 260c31-21 66-29 104-20M62 237c21-13 45-17 69-12" />
          <path d="M12 209c28-21 53-47 75-78 20 31 46 57 81 78M30 199c19-18 38-38 57-62m-39 67 41-53m18 48c16-19 34-36 56-52m-37 65 34-42" />
          <path d="M23 130c22-17 46-17 70 0m-64-12c18-21 38-25 61-12m-47 36c21 2 38 12 49 30m18-42c20-20 42-21 67-4m-58-10c17-21 38-25 61-12m-45 43c22 2 40 12 52 30" />
          <path d="M20 111c12-23 27-36 47-39m-33 31c18-15 35-25 54-31m51 39c13-24 28-37 48-40m-33 32c18-15 35-25 54-31" />
        </svg>
        <span key={words.leftSeal} className="antique-art-rails__seal" lang="ko">{words.leftSeal}</span>
      </div>
      <div className="antique-art-rails__side antique-art-rails__side--right">
        <span key={words.right} className="antique-art-rails__calligraphy" lang="ko">{words.right}</span>
        <svg viewBox="0 0 180 900">
          <path d="M0 842h180m-180-31c42-13 80-19 118-10 23 5 43 15 62 25m-180-76c36-19 72-26 109-19 31 6 54 22 71 42" />
          <path d="M25 738v-39h130v39m-147-39 82-57 82 57M44 699l46-32 47 32m-87 39v-25m48 25v-25m48 25v-25" />
          <path d="M7 580c36-26 74-33 116-21 21 6 40 17 57 33M0 620c39-19 77-22 114-9 26 9 47 24 66 43" />
          <path d="M128 558c-3-28 8-50 30-67 17 17 22 39 15 63m-14-42c-20-23-23-47-10-72 22 10 36 28 37 52m-30 66c-1-25 10-45 30-60" />
          <path d="M131 562c16-16 29-34 40-53m-26 48c13-7 25-16 37-29m-36 13c9 4 18 11 25 21" />
          <path d="M0 500c37-18 72-20 106-6m-82-23c31-15 60-16 89-4m-62 44c28 0 52 9 73 28" />
          <path d="M12 414c38-28 81-38 130-28M32 389c31-19 64-25 99-17m-73 39c28-1 52 5 74 19" />
          <circle cx="42" cy="300" r="14" />
          <path d="M18 300h48m-24-24v48M8 252c44-30 94-37 149-18m-125-17c38-22 78-25 120-10m-91-24c27-14 55-16 84-8" />
          <path d="M0 176c31-28 57-61 80-99 24 38 55 71 100 99M17 163c25-29 47-59 64-91m-46 93 47-73m17 70c19-27 42-52 70-76m-48 88 47-66" />
          <path d="M7 72c28-26 57-29 87-10m-79-20c24-30 51-38 83-22m-67 58c29 2 50 16 65 42m8-53c26-25 55-25 86-3m-75-16c22-28 50-35 81-18m-60 61c30 2 53 16 69 43" />
          <path d="M23 49c12-25 31-41 56-47m-39 39C62 20 84 7 108 0m34 50c13-25 32-41 57-47m-39 39c22-21 44-34 68-41" />
        </svg>
        <span key={words.rightSeal} className="antique-art-rails__seal" lang="ko">{words.rightSeal}</span>
      </div>
    </div>
  );
}
