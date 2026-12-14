import type { Solution } from "../api/types";
import { isRtl } from "../i18n";

/** The solution's text in the visitor's language. Falls back to English for anything not translated yet. */
export function solutionText(s: Solution) {
  const ar = isRtl();
  return {
    name: ar && s.nameAr ? s.nameAr : s.name,
    tagline: ar && s.taglineAr ? s.taglineAr : s.tagline,
    description: ar && s.descriptionAr ? s.descriptionAr : s.description,
    features: ar && s.featuresAr && s.featuresAr.length > 0 ? s.featuresAr : s.features ?? [],
  };
}
