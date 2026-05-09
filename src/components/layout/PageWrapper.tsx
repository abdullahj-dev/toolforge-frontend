'use client'

import { ReactNode } from 'react'
import styles from './PageWrapper.module.css'

interface PageWrapperProps {
  children: ReactNode
  maxWidth?: string
  className?: string
}

export default function PageWrapper({
  children,
  maxWidth = '1100px',
  className,
}: PageWrapperProps) {
  return (
    <div
      className={`${styles.wrapper}${className ? ` ${className}` : ''}`}
      ref={(el) => { el?.style.setProperty('--page-max-width', maxWidth) }}
    >
      {children}
    </div>
  )
}