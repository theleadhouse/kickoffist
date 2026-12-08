'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Header() {
  const pathname = usePathname()

  const navLinks = [
    { href: '/epl', label: 'Premier League' },
    { href: '/racing', label: 'Horse Racing' },
    { href: '/fixtures', label: 'Fixtures' },
    { href: '/standings', label: 'Table' },
  ]

  return (
    <header className="sticky top-0 z-50 bg-[#0D1B2A] border-b border-[#1E3A5F]">
      {/* Top bar with logo */}
      <div className="flex items-center justify-between px-4 h-14 max-w-6xl mx-auto">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#FF6B00] rounded flex items-center justify-center">
            <span className="font-black text-white text-sm leading-none">K</span>
          </div>
          <span className="font-extrabold text-xl uppercase tracking-tight">
            Kickoff<span className="text-[#FF6B00]">IST</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`font-semibold text-sm uppercase tracking-wide transition-colors ${
                pathname.startsWith(link.href)
                  ? 'text-[#FF6B00]'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* IST clock */}
        <div className="hidden md:block">
          <ISTClock />
        </div>
      </div>
    </header>
  )
}

function ISTClock() {
  'use client'
  // Simple static IST indicator — real time shown via CSS/JS hydration
  return (
    <div className="text-xs text-[#64748B] tabular-nums">
      🇮🇳 IST
    </div>
  )
}
