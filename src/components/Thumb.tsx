import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  maxScale?: number
  className?: string
}

/** Fits an A4 sheet (794px wide) to the width of its container. */
export default function Thumb({ children, maxScale = 1, className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.4)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const width = el.clientWidth
      if (width > 0) setScale(Math.min(maxScale, width / 794))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [maxScale])

  return (
    <div className={`thumb ${className}`.trim()} ref={ref}>
      <div className="thumb-inner" style={{ zoom: scale }}>
        {children}
      </div>
    </div>
  )
}
