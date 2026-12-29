// Normalized teaching curves. All local displacements are measured in the
// authored GLB coordinates, before the viewer scales the entire scene.
const pulse = (t: number, center: number, width: number) => Math.exp(-(((t - center) / width) ** 2));
const windowed = (t: number, rise: number, top: number, fall: number, end: number) => {
  const u = Math.max(0, Math.min(1, (t - rise) / (top - rise), (end - t) / (end - fall)));
  return u * u * (3 - 2 * u);
};

export const nodalSpike = (t: number, node: number, blocked: boolean) => {
  const time = 0.12 + 0.32 * node;
  if (blocked && node === 2) return 0.1 * pulse(t, time, 0.07);
  return pulse(t, time, 0.048) - 0.13 * pulse(t, time + 0.082, 0.042);
};
export const calcium = (t: number) => windowed(t, 0.18, 0.33, 0.36, 0.55);
export const fusion = (t: number) => windowed(t, 0.26, 0.37, 0.45, 0.72);
export const excitation = (t: number) => windowed(t, 0.48, 0.61, 0.64, 0.96);
export const endplate = (t: number) => windowed(t, 0.36, 0.54, 0.58, 0.86);
export const muscleSpike = (t: number) => pulse(t, 0.63, 0.048);
export const tension = (t: number) => windowed(t, 0.17, 0.5, 0.68, 0.96);
export const slide = (t: number) => 0.38 * windowed(t, 0.2, 0.5, 0.68, 1);
