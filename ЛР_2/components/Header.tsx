import Link from 'next/link'

export function Header({ children }: { children: React.ReactNode }) {
  return (
    <header className="hero">
      <div className="wrap">
        <Link className="brand" href="/comments">
          <img src="/orbit.svg" alt="" />Орбита
        </Link>
        <div className="planet" aria-hidden="true"><img src="/earth.jpg" alt="" /></div>
        <h1>{children}</h1>
      </div>
    </header>
  )
}
