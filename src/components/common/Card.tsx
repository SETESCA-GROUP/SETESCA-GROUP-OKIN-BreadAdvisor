import styles from './Card.module.css'

interface CardProps {
  readonly children: React.ReactNode
  readonly className?: string
  readonly elevated?: boolean
  readonly as?: 'div' | 'article' | 'section'
}

export function Card({
  children,
  className = '',
  elevated = false,
  as: Tag = 'div',
}: CardProps) {
  return (
    <Tag
      className={`${styles.card} ${elevated ? styles.elevated : ''} ${className}`}
    >
      {children}
    </Tag>
  )
}

interface CardHeaderProps {
  readonly children: React.ReactNode
  readonly className?: string
}

export function CardHeader({ children, className = '' }: CardHeaderProps) {
  return <div className={`${styles.header} ${className}`}>{children}</div>
}

interface CardBodyProps {
  readonly children: React.ReactNode
  readonly className?: string
}

export function CardBody({ children, className = '' }: CardBodyProps) {
  return <div className={`${styles.body} ${className}`}>{children}</div>
}

interface CardFooterProps {
  readonly children: React.ReactNode
  readonly className?: string
}

export function CardFooter({ children, className = '' }: CardFooterProps) {
  return <div className={`${styles.footer} ${className}`}>{children}</div>
}
