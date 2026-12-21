export const springs = {
  snappy: { type: 'spring' as const, stiffness: 460, damping: 32, mass: 0.7 },
  gentle: { type: 'spring' as const, stiffness: 300, damping: 28, mass: 0.9 },
}

export const motionTokens = {
  duration: {
    fast: 0.16,
    normal: 0.26,
    slow: 0.36,
  },
  easing: {
    smooth: [0.22, 1, 0.36, 1] as [number, number, number, number],
  },
  stagger: {
    list: 0.045,
  },
}
