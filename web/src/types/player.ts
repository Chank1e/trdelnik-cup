export interface MatchLogRow {
  match_id: string
  map: string
  date: string
  K: number
  D: number
  A: number
  RP: number
  ADR: number
  HLTV: number
  KAST_pct?: number
  win: boolean
}

export interface PlayerRow {
  name: string
  uid: string
  matches: number
  rounds: number
  wins: number
  losses: number
  win_pct: number
  K: number
  A: number
  D: number
  UD: number
  CK: number
  FK: number
  FD: number
  AWP_kills: number
  k1: number
  k2: number
  k3: number
  k4: number
  k5: number
  cl_1v1: number
  cl_1v2: number
  cl_1v3: number
  cl_1v4: number
  cl_1v5: number
  KPR: number
  DPR: number
  APR: number
  KD: number
  avg_HLTV: number
  avg_ADR: number
  avg_KAST_pct: number
  avg_HS_pct: number
  maps: Record<string, number>
  match_log: MatchLogRow[]
}

export interface H2HStats {
  kills: number
  deaths: number
  matches: number
  kd: number
  diff: number
}

export type H2HMap = Record<string, Record<string, H2HStats>>

export interface RoleInfo {
  icon: string
  role: string
  tagline: string
}

export interface PlayerProfile extends PlayerRow {
  std: number
  tier: string
  tierClass: string
  role: RoleInfo
  commentary: string[]
  nemesis: (H2HStats & { name: string }) | null
  victim: (H2HStats & { name: string }) | null
}

export interface TeamSplit {
  t1: PlayerRow[]
  t2: PlayerRow[]
  sc: number
  h1: number
  h2: number
  a1: number
  a2: number
  k1: number
  k2: number
}
