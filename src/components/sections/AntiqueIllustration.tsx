type IllustrationKind = "cobra" | "rosa" | "taegeuk";

type Props = {
  kind: IllustrationKind;
  label: string;
};

export function AntiqueIllustration({ kind, label }: Props) {
  return (
    <figure className={`antique-illustration antique-illustration--${kind}`}>
      <svg
        viewBox="0 0 320 320"
        role="img"
        aria-label={label}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          className="antique-illustration__frame"
          d="M24 24h36M24 24v36m272 0V24h-36M24 296v-36m0 36h36m236-36v36h-36"
        />
        <path
          className="antique-illustration__frame antique-illustration__frame--inner"
          d="M39 54c54-21 188-21 242 0M39 266c54 21 188 21 242 0"
        />

        {kind === "cobra" && (
          <g className="antique-illustration__cobra">
            <path
              className="antique-illustration__cobra-mass"
              d="M160 35c-31 2-61 16-76 39-17 27-7 53 13 74 20 21 47 34 52 61 4 20-9 35-31 39-23 4-46-8-62-29 7 43 43 66 88 70 48 4 94-17 111-49 14-27 4-51-17-62-20-11-43-3-48 17-4 15 7 28 21 29 10 1 18-5 20-14 8 12 1 25-16 33-25 12-59 8-80-4 19-17 29-37 25-58-4-25-23-44-45-62-20-16-32-31-26-49 6-17 27-30 51-32 24 2 45 15 51 32 6 18-6 33-26 49-13 11-25 22-33 34 13-13 28-23 46-34 25-15 45-36 31-60-13-22-43-37-74-39Z"
            />
            <path
              className="antique-illustration__cobra-head"
              d="M137 52c7-8 15-12 23-12s16 4 23 12l-5 29c-4 10-11 16-18 20-7-4-14-10-18-20Z"
            />
            <path
              className="antique-illustration__cobra-cut"
              d="M117 75c12-12 27-18 43-18s31 6 43 18c-9-5-20-8-31-8-5 0-9 1-12 3-4-2-8-3-12-3-11 0-22 3-31 8Z"
            />
            <path
              className="antique-illustration__cobra-eye"
              d="m143 78 13 3-12 5Zm34 0-13 3 12 5Z"
            />
            <path
              className="antique-illustration__cobra-mark"
              d="M133 103c8 7 17 11 27 13 10-2 19-6 27-13m-45 8c5 7 11 12 18 15 7-3 13-8 18-15"
            />
            <path
              className="antique-illustration__cobra-tongue"
              d="M160 114v15l-9 9m9-9 9 9"
            />
            <path
              className="antique-illustration__cobra-dry"
              d="M82 86c-8 18-2 34 11 49m-2-62c-4 13-2 24 3 33m143-20c8 18 2 34-11 49m2-62c4 13 2 24-3 33M83 230c14 21 37 32 61 34m-82-17c11 14 24 23 39 29m151-46c-12 20-29 31-49 38m65-23c-9 13-20 21-33 27m-80-99c8 12 12 25 10 38"
            />
          </g>
        )}

        {kind === "rosa" && (
          <g className="antique-illustration__ink">
            <path className="antique-illustration__stem" d="M158 270c7-50 9-91 2-136m1 101c-26-21-46-19-62-11 15 22 34 29 62 11Zm2-41c21-21 39-25 56-21-10 21-27 30-56 21Z" />
            <path d="M160 146c-38-6-44-43-17-55-3-31 31-40 47-17 30-6 44 24 24 42 17 25-2 52-28 43-10 25-45 21-49-3-25-5-29-36-5-48Z" />
            <path className="antique-illustration__cut" d="M147 105c16-16 37-11 40 4 16 2 20 18 7 27 3 16-14 23-25 13-13 8-27-1-22-15-13-9-10-24 0-29Z" />
            <path className="antique-illustration__hatch" d="m132 100 13 5m-20 6 14 4m59-19-12 9m22 2-16 5m-51 49 15-6m41 7-14-7m-59 80 22 4m-9 8 20 3m51-13-21 7m20 1-17 8m-47-72 7 10m36-8-8 10" />
            <path className="antique-illustration__thorn" d="m155 209-12-13m26-16 13-14" />
          </g>
        )}

        {kind === "taegeuk" && (
          <g className="antique-illustration__ink">
            <circle className="antique-illustration__ring" cx="160" cy="158" r="91" />
            <path d="M160 67a91 91 0 0 1 0 182 46 46 0 0 0 0-91 46 46 0 0 1 0-91Z" />
            <path className="antique-illustration__cut" d="M160 68a45 45 0 0 0 0 90 45 45 0 0 1 0 91 91 91 0 0 0 0-181Z" />
            <circle className="antique-illustration__eye" cx="160" cy="112" r="9" />
            <circle className="antique-illustration__eye" cx="160" cy="203" r="9" />
            <path className="antique-illustration__hatch" d="M105 88 95 78m24 1-8-13m15 50-17-3m99 99 10 10m-24-1 8 13m-15-50 17 3" />
          </g>
        )}

      </svg>
    </figure>
  );
}
