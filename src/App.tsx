import { useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  ZAxis,
  Cell,
} from 'recharts'
import { Plane, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react'
import './App.css'

type Severity = 'Low' | 'Medium' | 'High' | 'Critical'
type Status = 'Open' | 'Closed' | 'Deferred'

type Discrepancy = {
  id: string
  date: string
  closedDate?: string
  customer: string
  aircraftModel: string
  reg: string
  flight: string
  component: string
  ata: string
  severity: Severity
  status: Status
  recurringGroup?: string
  description: string
  equipmentCategory?: string
  defectType?: string
  reportedStation?: string
}

const sampleIFEData: Discrepancy[] = [
  {
    id: 'D-1001',
    date: '2026-03-01',
    customer: 'SkyLink Airways',
    aircraftModel: 'A321neo',
    reg: 'VT-SKA',
    flight: 'SL101',
    component: 'Seatback Monitor',
    ata: '44-10',
    severity: 'High',
    status: 'Open',
    recurringGroup: 'CL-001',
    description: 'Screen freezes during VOD playback in row 18-22.',
    equipmentCategory: 'Monitor',
    defectType: 'Cabin Report',
    reportedStation: 'MAA',
  },
  {
    id: 'D-1002',
    date: '2026-03-04',
    customer: 'AeroWorld',
    aircraftModel: 'B737-8',
    reg: 'VT-AWD',
    flight: 'AW212',
    component: 'IFE Server',
    ata: '44-20',
    severity: 'Critical',
    status: 'Open',
    recurringGroup: 'CL-002',
    description: 'Primary media server restart mid-flight.',
    equipmentCategory: 'Server',
    defectType: 'ACMS Alert',
    reportedStation: 'DEL',
  },
  {
    id: 'D-1003',
    date: '2026-02-15',
    closedDate: '2026-02-20',
    customer: 'SunAir',
    aircraftModel: 'A320',
    reg: 'VT-SUN',
    flight: 'SA330',
    component: 'Headset Jack',
    ata: '44-30',
    severity: 'Medium',
    status: 'Closed',
    recurringGroup: 'CL-003',
    description: 'Intermittent audio on port-side seats.',
    equipmentCategory: 'Audio',
    defectType: 'Cabin Report',
    reportedStation: 'BLR',
  },
  {
    id: 'D-1004',
    date: '2026-02-28',
    customer: 'BlueSkies',
    aircraftModel: 'A321',
    reg: 'VT-BSK',
    flight: 'BS408',
    component: 'WAP (Cabin Wi-Fi)',
    ata: '44-40',
    severity: 'High',
    status: 'Deferred',
    recurringGroup: 'CL-002',
    description: 'Cabin Wi-Fi dropouts during cruise phase.',
    equipmentCategory: 'Connectivity',
    defectType: 'Maintenance Find',
    reportedStation: 'DXB',
  },
  {
    id: 'D-1005',
    date: '2026-03-07',
    closedDate: '2026-03-08',
    customer: 'AeroWorld',
    aircraftModel: 'B737-8',
    reg: 'VT-AWD',
    flight: 'AW214',
    component: 'Seatback Monitor',
    ata: '44-10',
    severity: 'Low',
    status: 'Closed',
    recurringGroup: 'CL-001',
    description: 'Single seat screen non-responsive (12C).',
    equipmentCategory: 'Monitor',
    defectType: 'Cabin Report',
    reportedStation: 'MAA',
  },
  {
    id: 'D-1006',
    date: '2025-11-22',
    closedDate: '2025-11-24',
    customer: 'SkyLink Airways',
    aircraftModel: 'A321',
    reg: 'VT-SKB',
    flight: 'SL311',
    component: 'IFE Server',
    ata: '44-20',
    severity: 'Critical',
    status: 'Closed',
    recurringGroup: 'CL-002',
    description: 'RAID degradation alert cleared post-redundancy switch.',
    equipmentCategory: 'Server',
    defectType: 'ACMS Alert',
    reportedStation: 'MAA',
  },
  {
    id: 'D-1007',
    date: '2025-12-03',
    customer: 'SunAir',
    aircraftModel: 'A320',
    reg: 'VT-SUA',
    flight: 'SA356',
    component: 'Cabin Control Panel',
    ata: '23-00',
    severity: 'Medium',
    status: 'Open',
    recurringGroup: 'CL-004',
    description: 'CAP not syncing with IFE brightness settings.',
    equipmentCategory: 'Controls',
    defectType: 'Cabin Report',
    reportedStation: 'COK',
  },
  {
    id: 'D-1008',
    date: '2024-10-19',
    closedDate: '2024-10-22',
    customer: 'BlueSkies',
    aircraftModel: 'A321',
    reg: 'VT-BSA',
    flight: 'BS120',
    component: 'Passenger Handset',
    ata: '44-30',
    severity: 'Low',
    status: 'Closed',
    recurringGroup: 'CL-005',
    description: 'Handset keypad wear causing stuck key events.',
    equipmentCategory: 'Handset',
    defectType: 'Cabin Report',
    reportedStation: 'BOM',
  },
  {
    id: 'D-1009',
    date: '2026-01-12',
    closedDate: '2026-01-18',
    customer: 'SkyLink Airways',
    aircraftModel: 'A321',
    reg: 'VT-SKC',
    flight: 'SL512',
    component: 'IFE Server',
    ata: '44-20',
    severity: 'High',
    status: 'Closed',
    recurringGroup: 'CL-002',
    description: 'Database sync delays after overnight update.',
    equipmentCategory: 'Server',
    defectType: 'Maintenance Find',
    reportedStation: 'MAA',
  },
  {
    id: 'D-1010',
    date: '2026-03-09',
    customer: 'BlueSkies',
    aircraftModel: 'A321',
    reg: 'VT-BSB',
    flight: 'BS222',
    component: 'Seatback Monitor',
    ata: '44-10',
    severity: 'Medium',
    status: 'Open',
    recurringGroup: 'CL-001',
    description: 'Multiple seats blank screen during taxi-in.',
    equipmentCategory: 'Monitor',
    defectType: 'Cabin Report',
    reportedStation: 'DXB',
  },
]

function parseISO(d: string) {
  const dt = new Date(d)
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 12, 0, 0, 0)
}

function startOfMonth(dt = new Date()) {
  return new Date(dt.getFullYear(), dt.getMonth(), 1)
}

function endOfMonth(dt = new Date()) {
  return new Date(dt.getFullYear(), dt.getMonth() + 1, 0, 23, 59, 59, 999)
}

function daysBetween(a: Date, b: Date) {
  return Math.round((a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24))
}

type TrendRange = '3M' | '6M' | '9M' | '1Y'

function monthsBackRange(months: number, now = new Date()) {
  const arr: { key: string; label: string; year: number; month: number }[] = []
  const base = new Date(now.getFullYear(), now.getMonth(), 1)

  for (let i = months - 1; i >= 0; i -= 1) {
    const dt = new Date(base.getFullYear(), base.getMonth() - i, 1)
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`
    const label = dt.toLocaleString(undefined, { month: 'short' }) + ' ' + String(dt.getFullYear()).slice(-2)
    arr.push({ key, label, year: dt.getFullYear(), month: dt.getMonth() })
  }

  return arr
}

function App() {
  const [data] = useState(sampleIFEData)
  const [chartsOpen, setChartsOpen] = useState(true)
  const [filtersOpen, setFiltersOpen] = useState(true)
  const [trendRange, setTrendRange] = useState<TrendRange>('1Y')
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null)
  const [selectedStatus, setSelectedStatus] = useState<'Open' | 'Closed' | null>(null)
  const [selectedCluster, setSelectedCluster] = useState<string | null>(null)

  type DeferredFilter = 'All' | 'Yes' | 'No'
  type AdvancedFilters = {
    equipmentCategory: string | 'All'
    status: Status | 'All'
    deferred: DeferredFilter
    defectType: string | 'All'
    recurringCluster: string | 'All'
    search: string
  }

  const defaultFilters: AdvancedFilters = {
    equipmentCategory: 'All',
    status: 'All',
    deferred: 'All',
    defectType: 'All',
    recurringCluster: 'All',
    search: '',
  }

  const [draftFilters, setDraftFilters] = useState<AdvancedFilters>(defaultFilters)
  const [appliedFilters, setAppliedFilters] = useState<AdvancedFilters>(defaultFilters)

  const customers = useMemo(() => Array.from(new Set(data.map((d) => d.customer))).sort(), [data])
  const equipmentCategories = useMemo(
    () => Array.from(new Set(data.map((d) => d.equipmentCategory).filter(Boolean))) as string[],
    [data],
  )
  const defectTypes = useMemo(() => Array.from(new Set(data.map((d) => d.defectType).filter(Boolean))) as string[], [data])
  const recurringClusters = useMemo(
    () => Array.from(new Set(data.map((d) => d.recurringGroup).filter(Boolean))) as string[],
    [data],
  )

  const baseFilteredRows = useMemo(() => {
    return data
      .filter((r) => (appliedFilters.equipmentCategory === 'All' ? true : r.equipmentCategory === appliedFilters.equipmentCategory))
      .filter((r) => (appliedFilters.status === 'All' ? true : r.status === appliedFilters.status))
      .filter((r) => {
        if (appliedFilters.deferred === 'All') return true
        if (appliedFilters.deferred === 'Yes') return r.status === 'Deferred'
        return r.status !== 'Deferred'
      })
      .filter((r) => (appliedFilters.defectType === 'All' ? true : r.defectType === appliedFilters.defectType))
      .filter((r) => (appliedFilters.recurringCluster === 'All' ? true : r.recurringGroup === appliedFilters.recurringCluster))
      .filter((r) => {
        if (!appliedFilters.search) return true
        return [
          r.id,
          r.reg,
          r.flight,
          r.customer,
          r.component,
          r.description,
          r.aircraftModel,
          r.recurringGroup ?? '',
          r.equipmentCategory ?? '',
          r.defectType ?? '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(appliedFilters.search.toLowerCase())
      })
  }, [data, appliedFilters])

  const filteredRows = useMemo(() => {
    return baseFilteredRows
      .filter((r) => (selectedCustomer ? r.customer === selectedCustomer : true))
      .filter((r) => (selectedStatus ? r.status === selectedStatus : true))
      .filter((r) => (selectedCluster ? r.recurringGroup === selectedCluster : true))
  }, [baseFilteredRows, selectedCustomer, selectedStatus, selectedCluster])

  const { openCount, createdThisMonth, prevMonthCount, recurringGroups2Y } = useMemo(() => {
    const now = new Date()
    const som = startOfMonth(now)
    const eom = endOfMonth(now)
    const prevBase = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const spm = startOfMonth(prevBase)
    const eopm = endOfMonth(prevBase)
    const twoYearsAgo = new Date(now.getFullYear(), now.getMonth() - 24, 1)

    let open = 0
    let thisMonth = 0
    let lastMonth = 0
    const recurringSet = new Set<string>()

    for (const row of filteredRows) {
      if (row.status === 'Open') open += 1
      const dt = parseISO(row.date)
      if (dt >= som && dt <= eom) thisMonth += 1
      if (dt >= spm && dt <= eopm) lastMonth += 1
      if (row.recurringGroup && dt >= twoYearsAgo) recurringSet.add(row.recurringGroup)
    }

    return {
      openCount: open,
      createdThisMonth: thisMonth,
      prevMonthCount: lastMonth,
      recurringGroups2Y: recurringSet.size,
    }
  }, [filteredRows])

  const monthDeltaText = useMemo(() => {
    const diff = createdThisMonth - prevMonthCount
    if (diff === 0) return `Same as previous month (${prevMonthCount})`
    if (diff > 0) return `+${diff} vs previous month (${prevMonthCount})`
    return `${diff} vs previous month (${prevMonthCount})`
  }, [createdThisMonth, prevMonthCount])

  const barData = useMemo(() => {
    return customers.map((c) => ({
      customer: c,
      Open: baseFilteredRows.filter((d) => d.customer === c && d.status === 'Open').length,
      Closed: baseFilteredRows.filter((d) => d.customer === c && d.status === 'Closed').length,
    }))
  }, [customers, baseFilteredRows])

  const trendMonths = useMemo(() => {
    const map: Record<TrendRange, number> = { '3M': 3, '6M': 6, '9M': 9, '1Y': 12 }
    return monthsBackRange(map[trendRange])
  }, [trendRange])

  const trendData = useMemo(() => {
    return trendMonths.map((m) => {
      const monthStart = new Date(m.year, m.month, 1)
      const monthEnd = endOfMonth(monthStart)
      const rows = baseFilteredRows.filter((r) => {
        const dt = parseISO(r.date)
        return dt >= monthStart && dt <= monthEnd
      })

      return {
        month: m.label,
        Open: rows.filter((r) => r.status === 'Open').length,
        Closed: rows.filter((r) => r.status === 'Closed').length,
        Deferred: rows.filter((r) => r.status === 'Deferred').length,
      }
    })
  }, [baseFilteredRows, trendMonths])

  const clusterPalette = ['#7c3aed', '#2563eb', '#059669', '#ea580c', '#dc2626', '#0e7490', '#be185d']

  const clusterBubbles = useMemo(() => {
    const now = new Date()
    const map = new Map<string, { group: string; count: number; lastDate: Date }>()

    for (const row of baseFilteredRows) {
      if (!row.recurringGroup) continue
      const dt = parseISO(row.date)
      const existing = map.get(row.recurringGroup)
      if (!existing) {
        map.set(row.recurringGroup, { group: row.recurringGroup, count: 1, lastDate: dt })
      } else {
        existing.count += 1
        if (dt > existing.lastDate) existing.lastDate = dt
      }
    }

    return Array.from(map.values()).map((entry, index) => {
      const jitterX = ((index % 3) - 1) * 2
      const jitterY = ((index % 2) - 0.5) * 0.8
      return {
      group: entry.group,
      occurrences: entry.count,
      daysSince: Math.max(0, daysBetween(now, entry.lastDate) + jitterX),
      occurrencesPlot: Math.max(1, entry.count + jitterY),
      z: 1600 + entry.count * 1200,
      fill: clusterPalette[index % clusterPalette.length],
      }
    })
  }, [baseFilteredRows])

  const scatterXTicks = useMemo(() => {
    const maxDays = Math.max(28, ...clusterBubbles.map((item) => Math.ceil(item.daysSince / 7) * 7))
    const ticks: number[] = []
    for (let i = 0; i <= maxDays + 7; i += 7) ticks.push(i)
    return ticks
  }, [clusterBubbles])

  const scatterYTicks = useMemo(() => {
    const maxOccurrence = Math.max(20, ...clusterBubbles.map((item) => Math.ceil(item.occurrences / 5) * 5))
    const ticks: number[] = []
    for (let i = 0; i <= maxOccurrence + 5; i += 5) ticks.push(i)
    return ticks
  }, [clusterBubbles])

  const applyAdvancedFilters = () => {
    setAppliedFilters(draftFilters)
  }

  const removeAdvancedFilters = () => {
    setDraftFilters(defaultFilters)
    setAppliedFilters(defaultFilters)
    setTrendRange('1Y')
    setSelectedCustomer(null)
    setSelectedStatus(null)
    setSelectedCluster(null)
  }

  const clearChartSelection = () => {
    setSelectedCustomer(null)
    setSelectedStatus(null)
    setSelectedCluster(null)
  }

  const recurringTooltip = ({ active, payload }: any) => {
    if (!active || !payload || payload.length === 0) return null
    const point = payload[0].payload as { group: string; occurrences: number }
    return (
      <div className="bubble-tooltip">
        <p><strong>Cluster:</strong> {point.group}</p>
        <p><strong>Discrepancies:</strong> {point.occurrences}</p>
      </div>
    )
  }

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <h1>
          <Plane size={22} /> Aviation IFE Discrepancy Dashboard
        </h1>
        <button
          className="secondary"
          onClick={() => {
            removeAdvancedFilters()
          }}
        >
          <RefreshCw size={16} /> Reset Filters
        </button>
      </header>

      <section className="cards">
        <article className="card stat">
          <p>Open Discrepancies</p>
          <h2 className="kpi-red">{openCount}</h2>
        </article>
        <article className="card stat">
          <p>Created This Month</p>
          <h2 className="kpi-blue">{createdThisMonth}</h2>
          <small>{monthDeltaText}</small>
        </article>
        <article className="card stat">
          <p>Recurring Groups (2Y)</p>
          <h2 className="kpi-purple">{recurringGroups2Y}</h2>
        </article>
      </section>

      <section className="card collapsible-wrap">
        <button className="collapsible-btn" onClick={() => setChartsOpen((v) => !v)}>
          <span>Charts Section</span>
          {chartsOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {chartsOpen && (
          <div className="analytics-wrap">
            <div className="analytics-head">
              <h3>Analytics</h3>
              <button className="secondary" onClick={clearChartSelection}>Clear Chart Selection</button>
            </div>

            <div className="charts two-col">
              <article className="card chart-card">
                <h3>Customer Discrepancy Summary</h3>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={barData} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 5 }}>
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis type="category" dataKey="customer" width={130} />
                    <RechartsTooltip />
                    <Legend />
                    <Bar
                      dataKey="Open"
                      fill="#ef4444"
                      onClick={(point: any) => {
                        setSelectedCustomer(point?.payload?.customer ?? null)
                        setSelectedStatus('Open')
                        setSelectedCluster(null)
                      }}
                    />
                    <Bar
                      dataKey="Closed"
                      fill="#22c55e"
                      onClick={(point: any) => {
                        setSelectedCustomer(point?.payload?.customer ?? null)
                        setSelectedStatus('Closed')
                        setSelectedCluster(null)
                      }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </article>

              <article className="card chart-card">
                <div className="chart-title-row">
                  <h3>Discrepancy Trend Analysis</h3>
                  <select value={trendRange} onChange={(e) => setTrendRange(e.target.value as TrendRange)}>
                    <option value="3M">3M</option>
                    <option value="6M">6M</option>
                    <option value="9M">9M</option>
                    <option value="1Y">1Y</option>
                  </select>
                </div>
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart data={trendData} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} label={{ value: 'No. of Discrepancies', angle: -90, position: 'insideLeft' }} />
                    <RechartsTooltip />
                    <Legend />
                    <Line type="monotone" dataKey="Open" stroke="#ef4444" strokeWidth={2} />
                    <Line type="monotone" dataKey="Closed" stroke="#22c55e" strokeWidth={2} />
                    <Line type="monotone" dataKey="Deferred" stroke="#f59e0b" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </article>
            </div>

            <article className="card chart-card recurring-card">
              <h3>Recurring Discrepancy Clusters</h3>
              <ResponsiveContainer width="100%" height={320}>
                <ScatterChart margin={{ top: 20, right: 20, bottom: 10, left: 10 }}>
                  <XAxis
                    type="number"
                    dataKey="daysSince"
                    ticks={scatterXTicks}
                    name="Days since last occurrence"
                    label={{ value: 'Days Since Last Occurrence', position: 'insideBottom', dy: 12 }}
                  />
                  <YAxis
                    type="number"
                    dataKey="occurrencesPlot"
                    ticks={scatterYTicks}
                    name="No. of Occurrence"
                    allowDecimals={false}
                    label={{ value: 'No. of Occurrence', angle: -90, position: 'insideLeft' }}
                  />
                  <ZAxis type="number" dataKey="z" range={[1800, 9800]} />
                  <RechartsTooltip content={recurringTooltip} cursor={{ strokeDasharray: '3 3' }} />
                  <Scatter
                    data={clusterBubbles}
                    onClick={(point: any) => {
                      const group = point?.payload?.group ?? point?.group
                      if (!group) return
                      setSelectedCluster(group)
                      setSelectedCustomer(null)
                      setSelectedStatus(null)
                    }}
                  >
                    {clusterBubbles.map((entry) => (
                      <Cell key={entry.group} fill={entry.fill} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
              <div className="cluster-legend">
                {clusterBubbles.map((entry) => (
                  <span key={entry.group} className="cluster-pill">
                    <i style={{ background: entry.fill }} />
                    {entry.group}
                  </span>
                ))}
              </div>
            </article>
          </div>
        )}
      </section>

      <section className="card collapsible-wrap">
        <button className="collapsible-btn" onClick={() => setFiltersOpen((v) => !v)}>
          <span>Advanced Filters</span>
          {filtersOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {filtersOpen && (
          <div className="filters advanced-grid">
            <div>
              <label htmlFor="equipmentCategory">Equipment Category</label>
              <select
                id="equipmentCategory"
                value={draftFilters.equipmentCategory}
                onChange={(e) => setDraftFilters((prev) => ({ ...prev, equipmentCategory: e.target.value }))}
              >
                <option value="All">All</option>
                {equipmentCategories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="status">Status</label>
              <select
                id="status"
                value={draftFilters.status}
                onChange={(e) => setDraftFilters((prev) => ({ ...prev, status: e.target.value as Status | 'All' }))}
              >
                <option value="All">All</option>
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
                <option value="Deferred">Deferred</option>
              </select>
            </div>

            <div>
              <label htmlFor="deferred">Deferred?</label>
              <select
                id="deferred"
                value={draftFilters.deferred}
                onChange={(e) => setDraftFilters((prev) => ({ ...prev, deferred: e.target.value as DeferredFilter }))}
              >
                <option value="All">All</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>

            <div>
              <label htmlFor="defectType">Defect Type</label>
              <select
                id="defectType"
                value={draftFilters.defectType}
                onChange={(e) => setDraftFilters((prev) => ({ ...prev, defectType: e.target.value }))}
              >
                <option value="All">All</option>
                {defectTypes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="recurringCluster">Recurring Cluster</label>
              <select
                id="recurringCluster"
                value={draftFilters.recurringCluster}
                onChange={(e) => setDraftFilters((prev) => ({ ...prev, recurringCluster: e.target.value }))}
              >
                <option value="All">All</option>
                {recurringClusters.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="search">
              <label htmlFor="elasticSearch">Elastic Search</label>
              <input
                id="elasticSearch"
                value={draftFilters.search}
                onChange={(e) => setDraftFilters((prev) => ({ ...prev, search: e.target.value }))}
                placeholder="Search discrepancy fields"
              />
            </div>

            <div className="filter-actions">
              <button className="primary" onClick={applyAdvancedFilters}>Apply Filters</button>
              <button className="secondary" onClick={removeAdvancedFilters}>Remove Filters</button>
            </div>
          </div>
        )}
      </section>

      <section className="card table-wrap">
        <h3>Discrepancy Details (Multiline View) - {filteredRows.length}</h3>
        {(selectedCustomer || selectedStatus || selectedCluster) && (
          <div className="active-selection">
            {selectedCustomer && <span className="tag">Customer: {selectedCustomer}</span>}
            {selectedStatus && <span className="tag">Status: {selectedStatus}</span>}
            {selectedCluster && <span className="tag">Cluster: {selectedCluster}</span>}
          </div>
        )}

        <div className="multiline-list">
          {filteredRows.map((row) => (
            <article key={row.id} className="multiline-item">
              <p>
                <strong>{row.id}</strong> | {row.date} | {row.customer} | {row.aircraftModel} ({row.reg}) | Flight {row.flight}
              </p>
              <p>
                Status: {row.status} | Severity: {row.severity} | Component: {row.component} | ATA: {row.ata}
              </p>
              <p>
                Station: {row.reportedStation ?? 'N/A'} | Defect Type: {row.defectType ?? 'N/A'} | Equipment: {row.equipmentCategory ?? 'N/A'}
              </p>
              <p>
                Cluster: {row.recurringGroup ?? 'N/A'} | Description: {row.description}
              </p>
            </article>
          ))}
          {filteredRows.length === 0 && <p className="empty">No discrepancies found for the current filter selection.</p>}
        </div>
      </section>
    </main>
  )
}

export default App
