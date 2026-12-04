
export function getTimeBasedTheme() {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 11) {
    return "morning";
  }

  if (hour >= 11 && hour < 16) {
    return "afternoon";
  }

  if (hour >= 16 && hour < 19) {
    return "sunset";
  }

  return "night";
}
