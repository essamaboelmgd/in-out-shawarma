import { Link } from 'react-router-dom'
import { RESTAURANT } from '../config'
import logoDark from '../assets/images/logo-dark.png'

type Props = {
  /** md: header bar; lg: home hero on phones. */
  size?: 'md' | 'lg'
}

/** The restaurant's own logo (line drawing of the shawarma skewer with the wordmark). */
export function Logo({ size = 'md' }: Props) {
  return (
    <Link to="/" className={`logo logo--${size}`} aria-label={`${RESTAURANT.name} — ${RESTAURANT.nameAr} — الرئيسية`}>
      <img src={logoDark} alt="" width={301} height={360} />
    </Link>
  )
}
