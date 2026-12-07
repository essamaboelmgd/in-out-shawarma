import { Link } from 'react-router-dom'
import { RESTAURANT } from '../config'

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label={`${RESTAURANT.name} — الرئيسية`}>
      <span className="logo__mark" aria-hidden>
        IO
      </span>
      <span className="logo__text">
        <span className="logo__name">IN OUT</span>
        <span className="logo__sub">{RESTAURANT.nameAr}</span>
      </span>
    </Link>
  )
}
