import Link from 'next/link'
import { Account } from './Account'

export function Header({ children, login }: { children: React.ReactNode, login?: boolean }) {
  return (
    <header className="hero">
      <div className="wrap">
        <div className="masthead">
          <Link className="brand" href="/comments">
            <img src="/orbit.svg" alt="" />Орбита
          </Link>
          {!login && <Account />}
        </div>
        <div className="planet" aria-hidden="true"><img src="/earth.jpg" alt="" /></div>
        <h1>{children}</h1>
      </div>
    </header>
  )
}
