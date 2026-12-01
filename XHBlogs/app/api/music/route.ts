import { NextRequest, NextResponse } from 'next/server'

const NET_EASE_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
  Referer: 'https://music.163.com/',
}

// 2026-12-01：旧的 /api/song/detail/?id=xx&ids=[xx] 已被网易废弃（返回空响应）
// 改用 /api/v3/song/detail（POST，body: c=[{"id":"xxx"}]），字段也变成 ar / al
type DetailSong = {
  name?: string
  ar?: { name?: string }[]
  artists?: { name?: string }[]
  al?: { picUrl?: string }
  album?: { picUrl?: string }
}

type SongResult = {
  id: string
  name?: string
  artist?: string
  author?: string
  cover?: string
  pic?: string
  url?: string
  lrc?: string
  error?: string
}

export async function GET(request: NextRequest) {
  const ids = request.nextUrl.searchParams.get('ids')
  if (!ids) {
    return NextResponse.json({ error: 'Missing ids parameter' }, { status: 400 })
  }

  const songIds = ids.split(',').map((id) => id.trim()).filter(Boolean)

  const results: SongResult[] = await Promise.all(
    songIds.map(async (songId): Promise<SongResult> => {
      try {
        const [detailRes, lrcRes] = await Promise.all([
          fetch('https://music.163.com/api/v3/song/detail', {
            method: 'POST',
            headers: {
              ...NET_EASE_HEADERS,
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `c=${encodeURIComponent(`[{"id":"${songId}"}]`)}`,
            signal: AbortSignal.timeout(6000),
            cache: 'no-store',
          }),
          fetch(
            `https://music.163.com/api/song/lyric?id=${songId}&lv=-1&kv=-1&tv=-1`,
            { headers: NET_EASE_HEADERS, signal: AbortSignal.timeout(6000) },
          ).catch(() => null),
        ])

        if (!detailRes.ok) {
          return { id: songId, error: `detail_http_${detailRes.status}` }
        }
        const detail = await detailRes.json()
        const song: DetailSong | undefined = detail.songs?.[0]

        if (!song) {
          return { id: songId, error: 'not_found' }
        }

        let lrcText = ''
        if (lrcRes && lrcRes.ok) {
          try {
            const lrcData = await lrcRes.json()
            lrcText = lrcData.lrc?.lyric || ''
          } catch {
            /* 歌词可选，失败不影响主流程 */
          }
        }

        // v3 用 ar / al，旧接口用 artists / album，两种都兼容
        const artistName = song.ar?.[0]?.name || song.artists?.[0]?.name || '未知歌手'
        const picUrl = song.al?.picUrl || song.album?.picUrl || ''

        return {
          id: songId,
          name: song.name,
          artist: artistName,
          author: artistName,
          cover: picUrl,
          pic: picUrl,
          url: `https://music.163.com/song/media/outer/url?id=${songId}.mp3`,
          lrc: lrcText,
        }
      } catch (error) {
        console.error(`[api/music] 获取歌曲 ${songId} 失败:`, error)
        return { id: songId, error: String(error) }
      }
    }),
  )

  return NextResponse.json(results)
}
