const youtubeIdPattern = /^[\w-]{11}$/;

/** Solo acepta IDs válidos de YouTube y usa el dominio sin cookies de seguimiento. */
export function youtubeEmbedUrl(videoId: string | undefined | null) {
  if (!videoId || !youtubeIdPattern.test(videoId)) return null;
  return `https://www.youtube-nocookie.com/embed/${videoId}`;
}

/** Atributos comunes para los iframes de video: sin permisos de más y sin filtrar la URL completa. */
export const videoFrameProps = {
  allow: "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
  allowFullScreen: true,
  loading: "lazy",
  referrerPolicy: "strict-origin-when-cross-origin",
  sandbox: "allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox",
} as const;

/** Enlaces externos: nueva pestaña sin acceso a `window.opener` ni referer. */
export const externalLinkProps = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;

export const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://i.ytimg.com",
  "media-src 'self'",
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");
