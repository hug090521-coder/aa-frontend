/**
 * Avatar utility functions for consistent avatar behavior across the app
 */

/**
 * Generates initials from a full name for avatar fallback
 * @param fullname - The full name to generate initials from
 * @returns The initials (1-2 characters)
 */
export const getAvatarFallback = (fullname?: string | null): string => {
  if (!fullname || typeof fullname !== "string") return "-";

  const names = fullname.trim().split(/\s+/);
  if (names.length === 0) return "";

  if (names.length === 1) {
    return names[0].charAt(0).toUpperCase();
  }

  const firstInitial = names[0].charAt(0).toUpperCase();
  const lastInitial = names[names.length - 1].charAt(0).toUpperCase();
  return `${firstInitial}${lastInitial}`;
};

/**
 * Standard avatar fallback styling classes
 */
export const AVATAR_FALLBACK_CLASSES = "bg-gray-400 text-white text-sm font-medium";

/**
 * Small avatar fallback styling classes (for smaller avatars)
 */
export const AVATAR_FALLBACK_SMALL_CLASSES = "bg-gray-400 text-white text-xs font-medium";
