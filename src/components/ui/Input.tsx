import { InputHTMLAttributes, forwardRef } from 'react'
import styles from './formField.module.css'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  fullWidth?: boolean
}

const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  fullWidth = true,
  ...props
}, ref) => {
  return (
    <div
      className={styles.wrapper}
      data-full-width={fullWidth ? 'true' : 'false'}
    >
      {label && (
        <label className={styles.label}>{label}</label>
      )}
      <input
        ref={ref}
        className={styles.field}
        data-error={error ? 'true' : 'false'}
        {...props}
      />
      {error && (
        <span className={styles.errorText}>{error}</span>
      )}
    </div>
  )
})

Input.displayName = 'Input'
export default Input