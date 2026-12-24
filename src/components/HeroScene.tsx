import { BadgeCheck, Camera, Link2, type LucideIcon } from 'lucide-react'
import type { PointerEvent } from 'react'

function Card({ icon: Icon, title, text, depth, offset, delay }: { icon: LucideIcon; title: string; text: string; depth: number; offset: string; delay: string }) {
  return (
    <div className="layer" style={{ animationDelay: delay, transform: `translateZ(${depth}px) ${offset}` }}>
      <div className="card flex items-center gap-4 p-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-mint text-forest">
          <Icon className="size-6" aria-hidden />
        </span>
        <div>
          <strong className="block">{title}</strong>
          <span className="text-sm text-muted">{text}</span>
        </div>
      </div>
    </div>
  )
}

// Example cards that tilt with the pointer
export default function HeroScene() {
  function tilt(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    event.currentTarget.style.setProperty('--ry', `${x * 34}deg`)
    event.currentTarget.style.setProperty('--rx', `${-y * 28}deg`)
  }

  function reset(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty('--ry')
    event.currentTarget.style.removeProperty('--rx')
  }

  return (
    <div className="scene py-6" onPointerMove={tilt} onPointerLeave={reset} aria-label="Example of a record" role="img">
      <div className="stack mx-auto h-80 max-w-sm">
        <Card icon={Camera} title="Kitchen · Crack" text="Photo saved at move-in" depth={0} offset="translateY(0px)" delay="0s" />
        <Card icon={Link2} title="Link sent" text="Your landlord opens it" depth={45} offset="translate(14px, 105px)" delay="-2s" />
        <Card icon={BadgeCheck} title="Landlord agreed" text="Both see the same record" depth={90} offset="translate(28px, 210px)" delay="-4s" />
      </div>
    </div>
  )
}
