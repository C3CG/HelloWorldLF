const SCORE_PER_STAR = 100;
const STARS_PER_MOON = 10;

function sanitizeScore(score) {
  return Number.isInteger(score) && score >= 0 ? score : 0;
}

/**
 * Derives remaining stars and moons from the current-round score.
 * Cumulative stars = floor(score / 100); moons = floor(stars / 10); remaining = stars % 10.
 */
export function deriveScoreBadges(score) {
  const totalStars = Math.floor(sanitizeScore(score) / SCORE_PER_STAR);
  return {
    stars: totalStars % STARS_PER_MOON,
    moons: Math.floor(totalStars / STARS_PER_MOON),
  };
}

export function formatScoreBadges(score) {
  const { stars, moons } = deriveScoreBadges(score);
  return `${stars} ⭐ · ${moons} 🌙`;
}
