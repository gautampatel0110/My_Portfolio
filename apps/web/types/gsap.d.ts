// gsap's package exports map "gsap/SplitText" to types/SplitText.d.ts, which
// doesn't exist; the real declarations (declare module "gsap/SplitText") are
// loaded by its root types. Only SplitText is imported, so load them here.
/// <reference types="gsap" />
