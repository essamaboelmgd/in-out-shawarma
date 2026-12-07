import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

type Props = {
  title: string
  subtitle?: string
  action?: ReactNode
  /** Where the back button goes when there is no in-app history. */
  fallback?: string
}

export function PageHeader({ title, subtitle, action, fallback = '/' }: Props) {
  const navigate = useNavigate()
  const handleBack = () => {
    const hasHistory = (window.history.state as { idx?: number } | null)?.idx
    if (hasHistory) navigate(-1)
    else navigate(fallback)
  }
  return (
    <header className="page-header">
      <button type="button" className="icon-btn" aria-label="رجوع" onClick={handleBack}>
        <ArrowRight size={20} aria-hidden />
      </button>
      <div className="page-header__text">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}
