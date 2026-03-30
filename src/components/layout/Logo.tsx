import { Tickets } from 'lucide-react'
import Link from 'next/link'

interface LogoProps {
  href?: string
  className?: string
  textClassName?: string
  label?: string
}

export default function Logo({
  href = '/',
  className = '',
  textClassName = '',
  label = 'TicketHub',
}: LogoProps) {
  return (
    <Link href={href} className={`flex items-center gap-2 ${className}`}>
      <Tickets width={20} height={20} color='#e3384d' />
      <span className={`text-xl font-bold text-primary tracking-tight ${textClassName}`.trim()}>
        {label}
      </span>
    </Link>
  )
}
