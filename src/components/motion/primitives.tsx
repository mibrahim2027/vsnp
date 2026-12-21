import type { ReactNode } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from 'motion/react'
import * as m from 'motion/react-m'
import { cn } from '../ui/cn'
import { motionTokens, springs } from './tokens'

/** Root motion provider: honors prefers-reduced-motion and loads lightweight domAnimation (~5-6KB). */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>{children}</LazyMotion>
    </MotionConfig>
  )
}

/** Shared-element sliding indicator for tabs, chips, and mobile bottom navigation. */
export function SlidingPill({ layoutId, className }: { layoutId: string; className?: string }) {
  return (
    <m.span
      layoutId={layoutId}
      transition={springs.snappy}
      aria-hidden="true"
      className={cn('pointer-events-none', className)}
    />
  )
}

/** Smoothly morphs result counts when filters change. */
export function AnimatedCount({
  value,
  singular,
  plural,
  className,
}: {
  value: number
  singular: string
  plural: string
  className?: string
}) {
  return (
    <span className={cn('inline-flex items-baseline gap-1 tabular-nums', className)}>
      <span className="relative inline-flex overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={value}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
          >
            {value}
          </m.span>
        </AnimatePresence>
      </span>
      <span>{value === 1 ? singular : plural}</span>
    </span>
  )
}

/** Scroll reveal that degrades gracefully to immediate render in jsdom or environments without IntersectionObserver. */
export function ScrollReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const hasIO = typeof IntersectionObserver !== 'undefined'
  if (!hasIO) {
    return <div className={className}>{children}</div>
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: motionTokens.duration.normal, delay, ease: motionTokens.easing.smooth }}
      className={className}
    >
      {children}
    </m.div>
  )
}
