import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * Share card for /business. Same Tokyo Night tokens as the root card
 * (`app/opengraph-image.tsx`), but no terminal styling: this audience is
 * non-technical. `twitter-image.tsx` re-exports this.
 */
export const alt = 'AI Coaching by Hackastak: Get AI working for you. No tech background needed.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function BusinessOpengraphImage() {
  const logo = await readFile(join(process.cwd(), 'public/logos/hackastak-green.png'))
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#1A1B26',
          padding: '64px 72px',
          backgroundImage:
            'radial-gradient(circle at 88% 8%, rgba(158,206,106,0.18) 0%, rgba(26,27,38,0) 55%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <img src={logoSrc} width={52} height={52} alt="" />
          <div style={{ display: 'flex', fontSize: 30, color: '#C0CAF5', fontWeight: 600 }}>
            AI Coaching
            <span style={{ color: '#878fb9', fontWeight: 400, marginLeft: 10 }}>by Hackastak</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              fontSize: 76,
              fontWeight: 700,
              color: '#C0CAF5',
              letterSpacing: -2.5,
              lineHeight: 1.08,
            }}
          >
            Get AI working for you.
          </div>
          <div style={{ display: 'flex', marginTop: 10, fontSize: 76, fontWeight: 700, color: '#7AA2F7', letterSpacing: -2.5 }}>
            No tech background needed.
          </div>
          <div style={{ display: 'flex', marginTop: 28, fontSize: 28, color: '#878fb9' }}>
            Practical AI coaching, in plain English.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #3b4261',
            paddingTop: 28,
          }}
        >
          <div style={{ display: 'flex', fontSize: 24, color: '#878fb9' }}>hackastak.com/business</div>
          <div style={{ display: 'flex', fontSize: 24, color: '#9ECE6A' }}>Arlington, TN · Memphis · Online</div>
        </div>
      </div>
    ),
    size,
  )
}
