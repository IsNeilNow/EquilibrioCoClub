export type SceneTone = { ink: string; cloth: string; accent: string; skin: string; steel: string; paper: string };

export const sceneToneFor = (light: boolean): SceneTone =>
  light
    ? { ink: "#28221e", cloth: "#6b5848", accent: "#b23a2c", skin: "#d9a07c", steel: "#8f9aa3", paper: "#d8ccb6" }
    : { ink: "#dcd0b9", cloth: "#8a7964", accent: "#d0483c", skin: "#d9a07c", steel: "#d5dde2", paper: "#3b3431" };
