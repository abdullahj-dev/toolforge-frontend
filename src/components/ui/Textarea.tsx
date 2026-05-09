import { TextareaHTMLAttributes } from 'react'
import styles from './formField.module.css'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export default function Textarea({ label, error, ...props }: TextareaProps) {
  return (
    <div className={styles.wrapper}>
      {label && (
        <label className={styles.label}>{label}</label>
      )}
      <textarea
        className={styles.field}
        data-error={error ? 'true' : 'false'}
        {...props}
      />
      {error && (
        <span className={styles.errorText}>{error}</span>
      )}
    </div>
  )
}