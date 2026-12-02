import { query } from '@/lib/db'
import { auth } from '@/lib/auth'
import { resolveActiveClub } from '@/lib/active-club'
import { effectiveAdminGuildIds, isClubAdmin } from '@/lib/guild-check'
import { getBotGuilds } from '@/lib/bot-guilds'
import ClubDetail from './ClubDetail'
import AddClubButton from './AddClubModal'
import DeleteClub from './DeleteClub'
import { PageHeader, EmptyState } from '@/components/dash/ui'

export type Club = {
  club_id: string
  club_name: string
  daily_quota: string
  quota_period: string
  is_active: boolean
  bombs_enabled: boolean
  bomb_trigger_days: number
  bomb_countdown_days: number
  timezone: string
  scrape_time: string
  report_channel_id: string | null
  alert_channel_id: string | null
  monthly_info_channel_id: string | null
  scrape_url: string | null
  circle_id: string | null
  guild_id: string | null
  public_enabled: boolean
  public_slug: string | null
  image_report_enabled: boolean
  days_behind_mode: string
  live_board_channel_id: string | null
  transfer_channel_id: string | null
  period_anchor_date: string | null
  /** The club's newest daily check, or today before the first one. */
  latest_data_date: string
}

export type QuotaReq = {
  id: string
  effective_date: string
  daily_quota: string
  set_by: string | null
}

export default async function SettingsPage() {
  const session = await auth()
  const effAdminGuildIds = session ? await effectiveAdminGuildIds(session) : []
  const botGuilds = await getBotGuilds()
  const addableGuilds = botGuilds
    ? botGuilds.filter(g => effAdminGuildIds.includes(g.id))
    : (session?.adminGuilds ?? []).filter(g => effAdminGuildIds.includes(g.id))
  const { active } = session ? await resolveActiveClub(session) : { active: null }

  const clubRows = active
    ? await query<Club>(`
        SELECT club_id, club_name, daily_quota::text, quota_period,
               is_active, bombs_enabled, bomb_trigger_days, bomb_countdown_days,
               timezone, scrape_time::text,
               report_channel_id::text, alert_channel_id::text,
               monthly_info_channel_id::text,
               scrape_url, circle_id, guild_id::text,
               public_enabled, public_slug, image_report_enabled, days_behind_mode,
               live_board_channel_id::text, transfer_channel_id::text,
               period_anchor_date::text,
               COALESCE((SELECT MAX(date) FROM quota_history WHERE club_id = clubs.club_id),
                        CURRENT_DATE)::text AS latest_data_date
        FROM clubs WHERE club_id = $1
      `, [active.club_id]).catch(() => [])
    : []

  const selected = clubRows[0]

  const quotaHistory = selected
    ? await query<QuotaReq>(`
        SELECT id::text, effective_date::text, daily_quota::text, set_by
        FROM quota_requirements
        WHERE club_id = $1
        ORDER BY effective_date DESC LIMIT 20
      `, [selected.club_id]).catch(() => [])
    : []

  // per-club editors can change settings but not delete the club
  const canDelete = session && selected ? await isClubAdmin(session, selected.club_id) : false

  return (
    <div className="rise max-w-4xl space-y-6">
      <PageHeader
        title="Settings"
        description={selected ? `How UmaCore tracks ${selected.club_name}. Most fields save when you leave them.` : undefined}
        actions={<AddClubButton adminGuilds={addableGuilds} />}
      />

      {selected ? (
        <>
          <ClubDetail key={selected.club_id} club={selected} quotaHistory={quotaHistory} />
          {canDelete && <DeleteClub key={`del-${selected.club_id}`} clubId={selected.club_id} clubName={selected.club_name} />}
        </>
      ) : (
        <div className="panel">
          <EmptyState title="No club selected" body="Pick a club from the switcher in the sidebar, or add a new one." />
        </div>
      )}
    </div>
  )
}
