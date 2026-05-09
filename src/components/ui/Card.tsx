'use client'

import { ReactNode, HTMLAttributes } from 'react'
import styles from './Card.module.css'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  className?: string
  padding?: string
}

export default function Card({ children, className, padding = '24px', ...props }: CardProps) {
  return (
    <div
      className={`${styles.card}${className ? ` ${className}` : ''}`}
      ref={(el) => { el?.style.setProperty('--card-padding', padding) }}
      {...props}
    >
      {children}
    </div>
  )
}