// The second version of the observer, which only Chrome has and TypeScript doesn't declare.
interface IntersectionObserverInit {
  trackVisibility?: boolean;

  /** In milliseconds, at least 100 with `trackVisibility`. */
  delay?: number;
}

interface IntersectionObserverEntry {
  /** Whether nothing covers the element and no style makes it transparent or distorts it. */
  readonly isVisible: boolean;
}
