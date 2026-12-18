import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { HEADLINE, books, topics } from '@/components/books/content'

/**
 * Share card for /books. Same Tokyo Night tokens as the root card, with a row
 * of topic-colored spines. `twitter-image.tsx` re-exports this.
 */
export const alt = `Books by Hackastak: ${HEADLINE}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const SPINE_HEIGHTS = [210, 250, 190, 240, 220, 260, 200, 235, 215, 245, 195, 230]

export default async function BooksOpengraphImage() {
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
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <img src={logoSrc} width={52} height={52} alt="" />
          <div style={{ display: 'flex', fontSize: 30, color: '#C0CAF5', fontWeight: 600 }}>
            ~/hackastak
            <span style={{ color: '#9ECE6A' }}>/books</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 620 }}>
            <div style={{ display: 'flex', fontSize: 64, fontWeight: 700, color: '#C0CAF5', letterSpacing: -2, lineHeight: 1.1 }}>
              {HEADLINE}
            </div>
            <div style={{ display: 'flex', marginTop: 24, fontSize: 28, color: '#878fb9' }}>
              {`${books.length} books · ${topics.length} topics`}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
            {SPINE_HEIGHTS.map((height, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  width: 28,
                  height,
                  borderRadius: 3,
                  background: topics[i % topics.length].color,
                }}
              />
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #3b4261', paddingTop: 28 }}>
          <div style={{ display: 'flex', fontSize: 24, color: '#878fb9' }}>hackastak.com/books</div>
          <div style={{ display: 'flex', fontSize: 24, color: '#9ECE6A' }}>Recommended reading</div>
        </div>
      </div>
    ),
    size,
  )
}
