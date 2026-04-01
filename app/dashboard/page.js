'use client'
import { createClient } from '../../lib/supabase'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { SESSIONS, ATHLETES, TYPE_COLORS, ZONE_COLORS } from '../../lib/data'

const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function getMonday() {
  const now = new Date()
  const mon = new Date(now)
  mon.setDate(now.getDate() - (now.getDay() === 0 ? 6 : now.getDay() - 1))
  return mon
}

function fmt(d) {
  return MONTHS[d.getMonth()] + ' ' + d.getDate()
}

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [tab, setTab] = useState('plan')
  const [openSess, setOpenSess] = useState(null)
  const [rpeLog, setRpeLog] = useState([])
  const supabase = createClient()
  const router = useRouter()
  const mon = getMonday()
  const todayDow = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1
  const daysOut = Math.ceil((new Date('2026-05-11') - new Date()) / (1000*60*60*24))

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) router.push('/login')
      else setUser(user)
    })
    // Load RPE logs from Supabase
    loadLogs()
  }, [])

  async function loadLogs() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('rpe_logs')
      .select('*')
      .eq('coach_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)
    if (data) setRpeLog(data)
  }

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (!user) return <div style={s.loading}>Loading...</div>

  const name = user.user_metadata?.full_name?.split(' ')[0] || 'Coach'
  const ini = name.slice(0,2).toUpperCase()

  return (
    <div style={s.app}>
      {/* NAV */}
      <div style={s.nav}>
        <div style={s.navLeft}>
          <div style={s.logo}>AC</div>
          <div style={s.brand}>Adamo Crew</div>
          <span style={s.badge}>Coach</span>
        </div>
        <div style={s.navTabs}>
          {['plan','athletes','load','taper'].map(t => (
            <button key={t} style={{...s.tab, ...(tab===t ? s.tabOn : {})}} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase()+t.slice(1)}
            </button>
          ))}
        </div>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{...s.ava, background:'#D85A30'}}>{ini}</div>
          <button style={s.signOut} onClick={signOut}>Sign out</button>
        </div>
      </div>

      {/* PLAN TAB */}
      {tab === 'plan' && (
        <div style={s.view}>
          <div style={s.grid4}>
            <div style={s.mc}><div style={s.mlabel}>Weekly TSS</div><div style={s.mval}>468</div><div style={s.msub}>Target 480</div></div>
            <div style={s.mc}><div style={s.mlabel}>Total hours</div><div style={s.mval}>11.5h</div><div style={s.msub}>Swim 2h · Bike 6h · Run 3h</div></div>
            <div style={s.mc}><div style={s.mlabel}>Phase</div><div style={s.mval}>Build 2</div><div style={s.msub}>Peak in 3 weeks</div></div>
            <div style={s.mc}><div style={s.mlabel}>Race day</div><div style={s.mval}>May 11</div><div style={s.msub}>Los Cabos 70.3 · {daysOut}d</div></div>
          </div>
          <div style={s.card}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14,flexWrap:'wrap',gap:8}}>
              <div>
                <div style={s.cardTitle}>Los Cabos build · current week</div>
                <div style={s.cardSub}>{fmt(mon)} – {fmt(new Date(mon.getTime()+6*86400000))} · 6 weeks to race</div>
              </div>
            </div>
            {/* Week grid */}
            <div style={s.weekGrid}>
              {DAYS.map((d, i) => {
                const sessions = SESSIONS.filter(s => s.day === i)
                const isToday = i === todayDow
                const dayDate = new Date(mon); dayDate.setDate(mon.getDate() + i)
                return (
                  <div key={i} style={{...s.dayCol, ...(isToday ? s.dayColToday : {})}}>
                    <div style={s.dayHead}>
                      <div style={s.dayName}>{d}</div>
                      <div style={{...s.dayNum, ...(isToday ? {color:'#D85A30'} : {})}}>{MONTHS[dayDate.getMonth()].slice(0,3)} {dayDate.getDate()}</div>
                    </div>
                    <div style={s.daySess}>
                      {sessions.length === 0 && <div style={s.restText}>Rest</div>}
                      {sessions.map((sess, si) => (
                        <div key={si}>
                          <div
                            style={{...s.sessP, background: TYPE_COLORS[sess.cls]?.bg, color: TYPE_COLORS[sess.cls]?.text, cursor:'pointer'}}
                            onClick={() => setOpenSess(openSess?.label === sess.label ? null : sess)}
                          >
                            <div style={s.sessType}>{sess.type}</div>
                            <div style={s.sessName}>{sess.label}</div>
                            <div style={s.sessDur}>{sess.dur}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
            {/* Session detail */}
            {openSess && (
              <div style={s.sessDetail}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                  <div style={{fontSize:13,fontWeight:600,color:'#1a1a18'}}>{openSess.label} · {openSess.dur} · {openSess.tss} TSS</div>
                  <button style={s.btnSm} onClick={() => setOpenSess(null)}>close</button>
                </div>
                <div style={{overflowX:'auto'}}>
                  <table style={s.tbl}>
                    <thead><tr><th style={s.th}>Set</th><th style={s.th}>Reps</th><th style={s.th}>Pace/power</th><th style={s.th}>Zone</th><th style={s.th}>Rest</th></tr></thead>
                    <tbody>
                      {openSess.intervals.map((r,i) => (
                        <tr key={i}>
                          <td style={s.td}>{r.set}</td>
                          <td style={s.td}>{r.reps}</td>
                          <td style={s.td}>{r.pace}</td>
                          <td style={s.td}><span style={{...s.zb, background:ZONE_COLORS[r.zone]?.bg, color:ZONE_COLORS[r.zone]?.text}}>{r.zone.toUpperCase()}</span></td>
                          <td style={s.td}>{r.rest}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ATHLETES TAB */}
      {tab === 'athletes' && (
        <div style={s.view}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
            <div style={{fontSize:15,fontWeight:700,color:'#1a1a18'}}>Adamo Crew · {ATHLETES.length} athletes</div>
          </div>
          <div style={s.athGrid}>
            {ATHLETES.map((a,i) => (
              <div key={i} style={s.athCard}>
                <div style={s.athTop}>
                  <div style={{...s.athAv, background:a.color}}>{a.name.split(' ').map(n=>n[0]).join('')}</div>
                  <div>
                    <div style={s.athName}>{a.name}</div>
                    <div style={s.athSub}>{a.tag}</div>
                  </div>
                </div>
                <div style={s.athStats}>
                  <div style={s.as}><div style={s.asl}>CTL</div><div style={s.asv}>{a.ctl}</div></div>
                  <div style={s.as}><div style={s.asl}>TSS/wk</div><div style={s.asv}>{a.tss}</div></div>
                  <div style={s.as}><div style={s.asl}>Status</div><div style={{...s.asv,fontSize:11,color:'#1D9E75'}}>Active</div></div>
                </div>
                <div style={{fontSize:11,color:'#9e9b92',marginTop:6}}>{a.email}</div>
              </div>
            ))}
          </div>
          {/* RPE logs from athletes */}
          {rpeLog.length > 0 && (
            <div style={{...s.card, marginTop:16}}>
              <div style={s.cardTitle}>Recent athlete logs</div>
              {rpeLog.map((l,i) => (
                <div key={i} style={{padding:'10px 0',borderBottom:'1px solid #e2e0d8'}}>
                  <div style={{display:'flex',justifyContent:'space-between'}}>
                    <span style={{fontSize:12,fontWeight:600,color:'#1a1a18'}}>{l.athlete_email} · {l.session_name}</span>
                    <span style={{fontSize:11,color:'#9e9b92'}}>RPE {l.rpe}/10</span>
                  </div>
                  <div style={{fontSize:12,color:'#6b6960',marginTop:4}}>{l.notes}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* LOAD TAB */}
      {tab === 'load' && (
        <div style={s.view}>
          <div style={s.grid4}>
            <div style={s.mc}><div style={s.mlabel}>CTL (fitness)</div><div style={s.mval}>72</div><div style={s.msub}>+4 vs last week</div></div>
            <div style={s.mc}><div style={s.mlabel}>ATL (fatigue)</div><div style={s.mval}>88</div><div style={s.msub}>High load week</div></div>
            <div style={s.mc}><div style={s.mlabel}>TSB (form)</div><div style={s.mval}>−16</div><div style={s.msub}>Building fitness</div></div>
            <div style={s.mc}><div style={s.mlabel}>Weeks to race</div><div style={s.mval}>{daysOut}</div><div style={s.msub}>Los Cabos 70.3</div></div>
          </div>
          <div style={s.card}>
            <div style={s.cardTitle}>Sport distribution · W14</div>
            {[{l:'Bike',v:155,c:'#378ADD'},{l:'Track',v:75,c:'#D4537E'},{l:'Run',v:70,c:'#D85A30'},{l:'Swim',v:105,c:'#1D9E75'},{l:'Strength',v:20,c:'#7F77DD'}].map(sp => {
              const pct = Math.round(sp.v / 425 * 100)
              return (
                <div key={sp.l} style={{marginBottom:10}}>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'#6b6960',marginBottom:4}}>
                    <span>{sp.l}</span><span>{pct}%</span>
                  </div>
                  <div style={{height:7,background:'#f1f0ec',borderRadius:4,overflow:'hidden'}}>
                    <div style={{height:7,width:`${pct}%`,background:sp.c,borderRadius:4}} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAPER TAB */}
      {tab === 'taper' && (
        <div style={s.view}>
          <div style={s.grid4}>
            <div style={s.mc}><div style={s.mlabel}>Race date</div><div style={s.mval}>May 11</div><div style={s.msub}>Los Cabos 70.3</div></div>
            <div style={s.mc}><div style={s.mlabel}>Days out</div><div style={s.mval}>{daysOut}</div><div style={s.msub}>2 peak · 2 taper · race</div></div>
            <div style={s.mc}><div style={s.mlabel}>Taper starts</div><div style={s.mval}>Apr 27</div><div style={s.msub}>2 weeks out</div></div>
            <div style={s.mc}><div style={s.mlabel}>Phase</div><div style={s.mval}>Build 2</div><div style={s.msub}>Peak in 3 weeks</div></div>
          </div>
          <div style={s.card}>
            <div style={s.cardTitle}>Load progression to race day</div>
            {[
              {label:'W14 · Apr 1–7',tss:480,type:'build',color:'#378ADD'},
              {label:'W15 · Apr 8–14',tss:500,type:'peak',color:'#D85A30'},
              {label:'W16 · Apr 15–21',tss:490,type:'peak',color:'#D85A30'},
              {label:'W17 · Apr 22–28',tss:360,type:'taper',color:'#1D9E75'},
              {label:'W18 · Apr 29–May 4',tss:220,type:'taper',color:'#1D9E75'},
              {label:'Race week',tss:95,type:'race',color:'#D4537E'},
            ].map(w => {
              const p = Math.round(w.tss / 500 * 100)
              return (
                <div key={w.label} style={{marginBottom:13}}>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'#6b6960',marginBottom:5}}>
                    <span>{w.label}</span><span style={{fontWeight:600}}>{w.tss} TSS</span>
                  </div>
                  <div style={{height:10,background:'#f1f0ec',borderRadius:5,overflow:'hidden'}}>
                    <div style={{height:10,width:`${p}%`,background:w.color,borderRadius:5}} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

const s = {
  app:{minHeight:'100vh',background:'#f8f7f4'},
  loading:{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',color:'#6b6960'},
  nav:{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 20px',background:'#fff',borderBottom:'1px solid #e2e0d8',flexWrap:'wrap',gap:8,position:'sticky',top:0,zIndex:100},
  navLeft:{display:'flex',alignItems:'center',gap:9},
  logo:{width:28,height:28,borderRadius:7,background:'#D85A30',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:10,fontWeight:700},
  brand:{fontSize:15,fontWeight:700,color:'#1a1a18'},
  badge:{fontSize:9,padding:'2px 7px',borderRadius:4,background:'#FAECE7',color:'#4A1B0C',fontWeight:700},
  navTabs:{display:'flex',gap:2,flexWrap:'wrap'},
  tab:{padding:'6px 13px',fontSize:12,borderRadius:7,border:'none',background:'transparent',color:'#6b6960',cursor:'pointer',fontWeight:500},
  tabOn:{background:'#f1f0ec',color:'#1a1a18'},
  ava:{width:30,height:30,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:10,fontWeight:700,color:'white'},
  signOut:{fontSize:11,padding:'5px 10px',borderRadius:6,border:'1px solid #e2e0d8',background:'transparent',color:'#9e9b92',cursor:'pointer'},
  view:{padding:20,maxWidth:1200,margin:'0 auto'},
  grid4:{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10,marginBottom:16},
  mc:{background:'#f1f0ec',borderRadius:9,padding:13},
  mlabel:{fontSize:11,color:'#6b6960',marginBottom:3,fontWeight:500},
  mval:{fontSize:22,fontWeight:700,color:'#1a1a18'},
  msub:{fontSize:11,color:'#9e9b92',marginTop:2},
  card:{background:'#fff',border:'1px solid #e2e0d8',borderRadius:12,padding:16,marginBottom:14},
  cardTitle:{fontSize:13,fontWeight:600,color:'#1a1a18',marginBottom:4},
  cardSub:{fontSize:11,color:'#9e9b92'},
  weekGrid:{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:6,marginBottom:10},
  dayCol:{background:'#fff',border:'1px solid #e2e0d8',borderRadius:10,overflow:'hidden',minHeight:140},
  dayColToday:{borderColor:'#D85A30',borderWidth:2},
  dayHead:{padding:'7px 8px',borderBottom:'1px solid #e2e0d8'},
  dayName:{fontSize:9,color:'#9e9b92',textTransform:'uppercase',letterSpacing:'.06em',fontWeight:600},
  dayNum:{fontSize:13,fontWeight:700,color:'#1a1a18',marginTop:2},
  daySess:{padding:6,display:'flex',flexDirection:'column',gap:4},
  restText:{fontSize:11,color:'#9e9b92',padding:'6px 4px'},
  sessP:{borderRadius:5,padding:'5px 6px',marginBottom:2},
  sessType:{fontSize:8,fontWeight:700,textTransform:'uppercase',letterSpacing:'.04em',opacity:.7},
  sessName:{fontSize:10,fontWeight:600,marginTop:1},
  sessDur:{fontSize:9,opacity:.65,marginTop:1},
  sessDetail:{marginTop:12,paddingTop:12,borderTop:'1px solid #e2e0d8'},
  btnSm:{padding:'4px 10px',fontSize:11,borderRadius:6,border:'1px solid #e2e0d8',background:'#fff',color:'#6b6960',cursor:'pointer'},
  tbl:{width:'100%',borderCollapse:'collapse',fontSize:12,minWidth:420},
  th:{textAlign:'left',padding:'5px 8px',fontSize:10,color:'#6b6960',fontWeight:600,borderBottom:'1px solid #e2e0d8',whiteSpace:'nowrap'},
  td:{padding:'7px 8px',borderBottom:'1px solid #e2e0d8',color:'#1a1a18',whiteSpace:'nowrap'},
  zb:{padding:'2px 6px',borderRadius:4,fontSize:10,fontWeight:600},
  athGrid:{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))',gap:12},
  athCard:{background:'#fff',border:'1px solid #e2e0d8',borderRadius:12,padding:14},
  athTop:{display:'flex',alignItems:'center',gap:10,marginBottom:11},
  athAv:{width:38,height:38,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,color:'white',flexShrink:0},
  athName:{fontSize:13,fontWeight:600,color:'#1a1a18'},
  athSub:{fontSize:11,color:'#6b6960',marginTop:1},
  athStats:{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:5,marginBottom:6},
  as:{background:'#f1f0ec',borderRadius:6,padding:'6px 7px'},
  asl:{fontSize:9,color:'#6b6960',textTransform:'uppercase',letterSpacing:'.04em',fontWeight:600},
  asv:{fontSize:14,fontWeight:700,color:'#1a1a18',marginTop:2},
}
