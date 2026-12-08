import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { GUEST_EMAIL, GUEST_PASSWORD } from '@/lib/config'

/**
 * Keepalive endpoint — GET /api/keepalive
 *
 * Supabase 무료 플랜은 한 주 동안 DB 활동이 적으면 프로젝트를 멈춘다.
 * 문서 기준은 "하루에 요청 몇 번"이라, Vercel Cron(Hobby 는 하루 1회)만으로는 모자라
 * 외부 예약 서비스가 4시간마다 이 주소를 부른다. Vercel Cron 은 예비로 남긴다.
 *
 * 실제 방문자와 같은 길(게스트 로그인 → 일정 읽기)을 밟으므로,
 * 프로젝트가 멈췄거나 게스트 로그인이 깨지면 500 을 돌려줘 예약 서비스가 실패로 알린다.
 */
export const dynamic = 'force-dynamic'

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    return NextResponse.json(
      { ok: false, step: 'env', error: 'Supabase env vars missing' },
      { status: 500 }
    )
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  try {
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email: GUEST_EMAIL,
      password: GUEST_PASSWORD,
    })
    if (loginError) {
      return NextResponse.json(
        { ok: false, step: 'login', error: loginError.message },
        { status: 500 }
      )
    }

    const [projects, schedule] = await Promise.all([
      supabase.from('projects').select('id').limit(5),
      supabase.from('schedule').select('id').limit(5),
    ])
    const readError = projects.error ?? schedule.error

    // scope 'local': 이 요청의 세션만 끝낸다. 기본값(global)은 게스트로 들어와 있는 방문자까지 모두 로그아웃시킨다.
    await supabase.auth.signOut({ scope: 'local' })

    if (readError) {
      return NextResponse.json(
        { ok: false, step: 'read', error: readError.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      ok: true,
      timestamp: new Date().toISOString(),
      projects: projects.data?.length ?? 0,
      schedule: schedule.data?.length ?? 0,
    })
  } catch (e) {
    return NextResponse.json(
      { ok: false, step: 'network', error: e instanceof Error ? e.message : 'unknown' },
      { status: 500 }
    )
  }
}
