import type { ComponentProps } from 'react'
import styles from './button.module.css'

type ButtonProps = ComponentProps<'button'> & { variant?: 'primary' | 'plain' }

export const Button = ({ variant = 'plain', className = '', ...props }: ButtonProps) => (
  <button type="button" className={`${styles.button} ${styles[variant]} ${className}`} {...props} />
)
