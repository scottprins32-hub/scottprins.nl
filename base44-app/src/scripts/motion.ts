/** Mag er bewogen worden? Een voorkeur van de bezoeker, geen instelling. */
export const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
