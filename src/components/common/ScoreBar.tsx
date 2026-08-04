import styles from './ScoreBar.module.css'

interface ScoreBarProps {
  readonly label: string
  readonly score: number
  readonly max?: number
  readonly showValue?: boolean
}

function getScoreColor(score: number, max: number): string {
  const pct = (score / max) * 100
  if (pct >= 70) return 'high'
  if (pct >= 40) return 'medium'
  return 'low'
}

export function ScoreBar({
  label,
  score,
  max = 100,
  showValue = true,
}: ScoreBarProps) {
  const percentage = Math.min(Math.round((score / max) * 100), 100)
  const colorClass = getScoreColor(score, max)

  return (
    <div className={styles.wrapper}>
      <div className={styles.labelRow}>
        <span className={styles.label}>{label}</span>
        {showValue && (
          <span className={styles.value} aria-label={`${score} de ${max}`}>
            {score}/{max}
          </span>
        )}
      </div>
      <div
        className={styles.track}
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
      >
        <div
          className={`${styles.fill} ${styles[colorClass]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
