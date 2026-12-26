import type { ReactNode } from 'react'
import type { Who } from './brawl'

/** Five faces, cut out of paper: the beard, the glare, the helmet, the fan, the flowers. */
const eyes = (y: number, c = '#1a1418', w = 9) => <path d={`M${40 - w} ${y} 42 ${y + 3} 40 ${y + 6} ${41 - w} ${y + 4}ZM${60 + w} ${y} 58 ${y + 3} 60 ${y + 6} ${59 + w} ${y + 4}Z`} fill={c} />
const FACE: Record<Who, ReactNode> = {
  guan: (
    <>
      <path d="M8 120 20 92 50 84 80 92 92 120Z" fill="#2f8a4a" /><path d="M50 84 80 92 92 120 50 120Z" fill="#22683a" /><path d="M20 92 30 88 40 120 24 120ZM80 92 70 88 60 120 76 120Z" fill="#e8b83a" />
      <path d="M28 36 50 28 72 36 74 58 64 78 36 78 26 58Z" fill="#c84a38" /><path d="M50 28 72 36 74 58 64 78 50 78Z" fill="#a83a2c" />
      <path d="M22 40 26 20 50 8 74 20 78 40 50 32Z" fill="#2f9a50" /><path d="M50 8 74 20 78 40 50 32Z" fill="#237a3e" /><path d="M44 16 50 10 56 16 50 26Z" fill="#ffd84a" /><path d="M22 40 14 62 20 60 27 44ZM78 40 86 62 80 60 73 44Z" fill="#2f9a50" />
      <path d="M29 46 45 51 44 54 29 49ZM71 46 55 51 56 54 71 49Z" fill="#17101a" />{eyes(55)}
      <path d="M34 68 50 65 66 68 64 92 56 116 50 104 44 118 36 94Z" fill="#17131c" /><path d="M50 65 66 68 64 92 56 116 50 104Z" fill="#2c2632" />
    </>
  ),
  zhang: (
    <>
      <path d="M6 120 18 90 50 82 82 90 94 120Z" fill="#4a4e5e" /><path d="M50 82 82 90 94 120 50 120Z" fill="#363a48" /><path d="M20 90 36 86 32 104ZM80 90 64 86 68 104Z" fill="#c8303a" />
      <path d="M26 34 50 26 74 34 78 58 66 80 34 80 22 58Z" fill="#6a5148" /><path d="M50 26 74 34 78 58 66 80 50 80Z" fill="#56403a" />
      <path d="M24 38 28 18 50 14 72 18 76 38 50 28Z" fill="#1c1a24" /><path d="M42 16 38 2 50 8 62 2 58 16Z" fill="#c8303a" />
      <path d="M28 42 46 50 45 45 30 37ZM72 42 54 50 55 45 70 37Z" fill="#100c12" /><circle cx="38" cy="55" r="7" fill="#fff" /><circle cx="62" cy="55" r="7" fill="#fff" /><circle cx="39" cy="55" r="3" fill="#17101a" /><circle cx="61" cy="55" r="3" fill="#17101a" />
      <path d="M44 72 56 72 54 79 46 79Z" fill="#3a1418" /><path d="M20 56 10 58 22 64 8 70 24 73 12 84 30 80 26 94 40 84 44 98 50 86 56 98 60 84 74 94 70 80 88 84 76 73 92 70 78 64 90 58 80 56 70 72 58 69 50 66 42 69 30 72Z" fill="#17131c" />
    </>
  ),
  zhao: (
    <>
      <path d="M6 120 14 92 50 84 86 92 94 120Z" fill="#e8eef6" /><path d="M50 84 86 92 94 120 50 120Z" fill="#c4d0e0" /><path d="M10 92 30 86 34 100 12 106ZM90 92 70 86 66 100 88 106Z" fill="#8fb4d8" /><path d="M42 90 58 90 50 106Z" fill="#3a8ae0" />
      <path d="M30 36 50 30 70 36 71 58 60 77 50 81 40 77 29 58Z" fill="#f4cfae" /><path d="M50 30 70 36 71 58 60 77 50 81Z" fill="#e0b492" />
      <path d="M20 58 24 24 50 8 76 24 80 58 70 60 70 40 50 34 30 40 30 60Z" fill="#dfe8f2" /><path d="M50 8 76 24 80 58 70 60 70 40 50 34Z" fill="#b4c4d8" /><path d="M42 30 50 18 58 30 50 38Z" fill="#3a8ae0" /><path d="M50 8 44 -6 60 -8 56 2 72 2 54 10Z" fill="#c8303a" />
      <path d="M33 48 46 50 45 53 33 51ZM67 48 54 50 55 53 67 51Z" fill="#241a1c" />{eyes(55, '#17304a', 7)}<path d="M44 71 57 69 55 72 45 73Z" fill="#a85a4a" />
    </>
  ),
  zhuge: (
    <>
      <path d="M8 120 20 92 50 84 80 92 92 120Z" fill="#f0ece0" /><path d="M50 84 80 92 92 120 50 120Z" fill="#d4cdbc" /><path d="M36 87 50 108 64 87 58 86 50 98 42 86Z" fill="#4a4a78" />
      <path d="M30 38 50 32 70 38 71 58 60 76 50 80 40 76 29 58Z" fill="#f0d0b0" /><path d="M50 32 70 38 71 58 60 76 50 80Z" fill="#dcb896" />
      <path d="M26 40 30 6 42 10 50 4 58 10 70 6 74 40 50 34Z" fill="#4a4a78" /><path d="M50 4 58 10 70 6 74 40 50 34Z" fill="#36365c" /><path d="M42 10 44 34M58 10 56 34" stroke="#c8b8f0" strokeWidth="2" /><path d="M26 40 20 66 28 62ZM74 40 80 66 72 62Z" fill="#2a2434" />
      <path d="M33 50 46 48 46 51 33 53ZM67 50 54 48 54 51 67 53Z" fill="#241a1c" /><path d="M33 57 45 57M55 57 67 57" stroke="#17101a" strokeWidth="2.4" />
      <path d="M38 68 50 66 62 68 60 71 50 69 40 71ZM46 75 54 75 50 98Z" fill="#241c28" />
      <path d="M66 120 60 96 66 76 80 66 94 74 98 94 88 114 74 116Z" fill="#fffdf6" /><path d="M72 116 66 92 72 78M76 116 80 70M80 114 92 80" stroke="#c8c0b0" strokeWidth="1.6" fill="none" /><path d="M66 112 78 112 74 124 64 124Z" fill="#8a5a3a" />
    </>
  ),
  diao: (
    <>
      <path d="M12 120 24 94 50 86 76 94 88 120Z" fill="#e85a90" /><path d="M50 86 76 94 88 120 50 120Z" fill="#c84478" /><path d="M38 88 50 112 62 88Z" fill="#fff0e4" />
      <path d="M22 44 30 22 50 14 70 22 78 44 80 84 70 92 30 92 20 84Z" fill="#241a2a" /><path d="M31 40 50 34 69 40 69 58 59 76 50 81 41 76 31 58Z" fill="#fbdcc4" /><path d="M50 34 69 40 69 58 59 76 50 81Z" fill="#f0c8ac" />
      <path d="M31 46 34 32 50 26 66 32 69 46 58 36 50 34 42 36Z" fill="#30243a" /><path d="M36 18 28 2 44 8 50 -4 56 8 72 2 64 18Z" fill="#241a2a" /><path d="M22 22 32 14 34 26 24 32Z" fill="#ff8ab8" /><path d="M27 21 31 19 31 25 27 26Z" fill="#ffe066" /><path d="M66 14 86 8M86 8 84 24M80 10 79 22" stroke="#ffd84a" strokeWidth="2" fill="none" />
      <path d="M34 50 45 49 45 51 34 52ZM66 50 55 49 55 51 66 52Z" fill="#3a2430" />{eyes(55, '#3a1830', 7)}<path d="M44 69 50 67 56 69 50 73Z" fill="#d83a5a" /><path d="M48 42 50 39 52 42 50 45Z" fill="#e0304a" /><path d="M33 62 38 63 36 66ZM67 62 62 63 64 66Z" fill="#ffa8a8" />
    </>
  ),
}
export const Chief = ({ who }: { who: Who }) => <svg className="chief" viewBox="0 -8 100 128" aria-hidden>{FACE[who]}</svg>
