'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import styles from './UsageSection.module.css'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts'

interface UsageLog {
  tool: string
  used_at: string
  success: boolean
}

interface UsageData {
  history: UsageLog[]
  chart_history: UsageLog[]
  total: number
  summary: { tool: string; count: number }[]
}

const TOOL_ICONS: Record<string, string> = {
  summarize:          '📋',
  translate:          '🌍',
  sentiment:          '💬',
  grammar:            '✏️',
  keywords:           '🔍',
  paraphrase:         '🔁',
  short_link:         '🔗',
  password_generator: '🔐',
  word_counter:       '📝',
  base64:             '🔄',
  uuid:               '🆔',
  color_palette:      '🎨',
}

const AI_TOOLS = ['summarize', 'translate', 'sentiment', 'grammar', 'keywords', 'paraphrase']
const PAGE_SIZE = 10

const PIE_COLORS = [
  '#818cf8', '#34d399', '#fb923c', '#f472b6',
  '#38bdf8', '#a78bfa', '#fbbf24', '#4ade80',
]

function formatDate(iso: string): string {
  const d = new Date(iso)
  const diff = Date.now() - d.getTime()
  const mins  = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days  = Math.floor(diff / 86400000)
  if (mins  < 1)  return 'Just now'
  if (mins  < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days  < 7)  return `${days}d ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function buildDailyData(logs: UsageLog[]) {
  const days: Record<string, number> = {}
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days[d.toISOString().slice(0, 10)] = 0
  }
  logs.forEach(log => {
    const key = log.used_at.slice(0, 10)
    if (key in days) days[key] = (days[key] || 0) + 1
  })
  return Object.entries(days).map(([date, count]) => ({
    date: new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' }),
    count,
  }))
}

function CustomBarTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipLabel}>{label}</p>
      <p className={styles.tooltipValue}>{payload[0].value} uses</p>
    </div>
  )
}

function exportCSV(history: UsageLog[]) {
  const rows = [
    ['Tool', 'Date', 'Status'],
    ...history.map(l => [
      l.tool.replace(/_/g, ' '),
      new Date(l.used_at).toLocaleString(),
      l.success ? 'success' : 'failed',
    ]),
  ]
  const csv = rows.map(r => r.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'toolsforge-history.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export default function UsageSection() {
  const { user } = useAuth()
  const [data, setData]       = useState<UsageData | null>(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage]       = useState(1)
  const [filter, setFilter]   = useState<'all' | 'ai' | 'utility'>('all')
const [showLog, setShowLog] = useState(false)


  // fetch all history in one go — no server-side pagination needed
  const fetchUsage = useCallback(async () => {
    setLoading(true)
    const { data: res } = await api.get<UsageData>(
      `/api/accounts/settings/usage/?page=1&page_size=9999`
    )
    if (res) setData(res)
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchUsage()
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') fetchUsage()
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [fetchUsage])

  // filter first, then paginate — both derived from the full local dataset
  const filtered = useMemo(() => {
    if (!data) return []
    return data.history.filter(log => {
      if (filter === 'ai')      return AI_TOOLS.includes(log.tool)
      if (filter === 'utility') return !AI_TOOLS.includes(log.tool)
      return true
    })
  }, [data, filter])

  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  // clamp page when filter shrinks the set
  const safePage    = Math.min(page, totalPages)
  const pageSlice   = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  function changeFilter(f: typeof filter) {
    setFilter(f)
    setPage(1)  // always reset to 1 on filter change
  }

const dailyData   = data ? buildDailyData(data.chart_history) : []
  const toolPieData = data
    ? data.summary.slice(0, 8).map(({ tool, count }) => ({ name: tool, value: count }))
    : []
  const hasActivity = (data?.total ?? 0) > 0

  const dailyUsage  = user?.daily_usage  ?? 0
  const dailyLimit  = user?.daily_limit  ?? 0
  const isUnlimited = dailyLimit >= 999999
  const usagePct    = isUnlimited ? 0 : Math.min((dailyUsage / dailyLimit) * 100, 100)
  const usageWarn   = !isUnlimited && usagePct >= 80
  const streak      = user?.streak_days  ?? 0

  return (
    <div className={styles.container}>

      {/* Stats */}
      <div className={styles.statsGrid}>
        <Card padding="16px">
          <p className={styles.statLabel}>Total uses</p>
          <p className={styles.statValue}>{data?.total ?? '—'}</p>
        </Card>
        <Card padding="16px">
          <p className={styles.statLabel}>Today</p>
          <p className={styles.statValue}>{user?.daily_usage ?? '—'}</p>
        </Card>
        <Card padding="16px">
          <p className={styles.statLabel}>Remaining</p>
          <p className={styles.statValue}>
            {user?.usage_remaining !== undefined
              ? user.usage_remaining >= 999999 ? '∞' : user.usage_remaining
              : '—'}
          </p>
        </Card>
        <Card padding="16px">
          <p className={styles.statLabel}>Streak</p>
          <p className={styles.statValue}>{streak > 0 ? `${streak}d 🔥` : '—'}</p>
        </Card>
      </div>

      {/* Daily usage bar */}
      {!isUnlimited && dailyLimit > 0 && (
        <Card padding="16px">
          <div className={styles.usageBarHeader}>
            <span className={styles.usageBarLabel}>
              Daily usage — {dailyUsage} / {dailyLimit}
            </span>
            {usageWarn && (
              <span className={styles.usageWarning}>
                {usagePct >= 100 ? 'Limit reached' : 'Almost full'}
              </span>
            )}
          </div>
          <div className={styles.usageTrack}>
            <div
              className={`${styles.usageFill} ${usageWarn ? styles.usageFillWarn : ''}`}
              style={{ width: `${usagePct}%` }}
            />
          </div>
          {usageWarn && (
            <p className={styles.upgradeNudge}>
              Upgrade to Premium for unlimited daily uses.
            </p>
          )}
        </Card>
      )}

      {/* Charts */}
      <div className={styles.chartsRow}>
        <Card padding="20px" className={styles.chartCard}>
          <p className={styles.chartTitle}>Last 7 days</p>
          {!hasActivity ? (
            <p className={styles.chartEmpty}>No usage data yet.</p>
          ) : (
            <div className={styles.chartWrap}>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={dailyData} barSize={18}>
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10, fill: 'var(--text-secondary)' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis hide allowDecimals={false} />
                  <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                  <Bar dataKey="count" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card padding="20px" className={styles.chartCard}>
          <p className={styles.chartTitle}>Tool breakdown</p>
          {!hasActivity ? (
            <p className={styles.chartEmpty}>No usage data yet.</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie
                    data={toolPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {toolPieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [value as number, String(name).replace(/_/g, ' ')]}
                    contentStyle={{
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className={styles.pieLegend}>
                {toolPieData.slice(0, 5).map(({ name, value }, i) => (
                  <div key={name} className={styles.pieLegendItem}>
                    <div
                      className={styles.pieLegendDot}
                      style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                    />
                    <span className={styles.pieLegendName}>{name.replace(/_/g, ' ')}</span>
                    <span className={styles.pieLegendCount}>{value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Most used */}
      {data && data.summary.length > 0 && (
        <Card padding="20px">
          <p className={styles.sectionLabel}>Most used</p>
          <div className={styles.toolList}>
            {data.summary.slice(0, 4).map(({ tool, count }) => {
              const pct = Math.min((count / (data.total || 1)) * 200, 100)
              return (
                <div key={tool} className={styles.toolRow}>
                  <span className={styles.toolIcon}>{TOOL_ICONS[tool] || '🔧'}</span>
                  <span className={styles.toolName}>{tool.replace(/_/g, ' ')}</span>
                  <div className={styles.barGroup}>
                    <div className={styles.barTrack}>
                      <div className={styles.barFill} style={{ width: `${pct}%` }} />
                    </div>
                    <span className={styles.barCount}>{count}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* History */}
<Card padding="20px">
  <div className={styles.historyHeader}>
    <div className={styles.historyTitleRow}>
      <p className={styles.historyTitle}>Recent Activity</p>
      {filtered.length > 0 && (
        <span className={styles.filteredCount}>{filtered.length} entries</span>
      )}
    </div>
    <div className={styles.historyActions}>
      <div className={styles.filterGroup}>
        {(['all', 'ai', 'utility'] as const).map(f => (
          <button
            key={f}
            type="button"
            onClick={() => changeFilter(f)}
            className={styles.filterBtn}
            data-active={filter === f ? 'true' : 'false'}
          >{f}</button>
        ))}
      </div>
      <button className={styles.exportBtn} onClick={() => exportCSV(filtered)}>
        ↓ CSV
      </button>
      <button className={styles.exportBtn} onClick={() => setShowLog(v => !v)}>
        {showLog ? 'Hide log' : 'Show log'}
      </button>
    </div>
  </div>

  {showLog && (
    <>
      {loading && <p className={styles.stateMsg}>Loading...</p>}
      {!loading && filtered.length === 0 && (
        <p className={styles.stateMsg}>
          {filter === 'all' ? 'No activity yet.' : `No ${filter} tool usage found.`}
        </p>
      )}
      <div className={styles.logList}>
        {pageSlice.map((log, i) => (
          <div key={i} className={styles.logRow}>
            <span className={styles.logRowIcon}>{TOOL_ICONS[log.tool] || '🔧'}</span>
            <p className={styles.logRowName}>{log.tool.replace(/_/g, ' ')}</p>
            <span className={styles.statusBadge} data-success={log.success ? 'true' : 'false'}>
              {log.success ? 'success' : 'failed'}
            </span>
            <span className={styles.logTime}>{formatDate(log.used_at)}</span>
          </div>
        ))}
      </div>
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <Button variant="secondary" size="sm"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={safePage <= 1 || loading}>← Prev</Button>
          <span className={styles.pageInfo}>Page {safePage} of {totalPages}</span>
          <Button variant="secondary" size="sm"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={safePage >= totalPages || loading}>Next →</Button>
        </div>
      )}
    </>
  )}
</Card>
    </div>
  )
}