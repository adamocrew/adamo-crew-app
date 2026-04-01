'use client'
import { createClient } from '../../lib/supabase'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { SESSIONS, TYPE_COLORS, ZONE_COLORS } from '../../lib/data'

const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function getMonday() {
  const now = new Date()
  const mon = new Date(now)
  mon.setDate(now.getDate() - (now.getDay() === 0 ? 6 : now.getDay() - 1))
  return mon
}
function wDate(mon, offset) {
  const d = new Date(mon); d.setDate(mon.getDate() + offset); return d
}
function fmt(d) { return MONTHS[d.getMonth()] + ' ' + d.getDate() }

export default function AthletePage() {
  const [user, setUser] = useState(null)
  const [tab, setTab] = useState('week')
  const [openId, setOpenId] = useState(null)
  const [selRPE, setSelRPE] = useState(null)
  const [notes, setNotes] = useState('')
  const [selSess, setSelSess] = useState('')
  const [logs, setLogs] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const supabase = createClient()
  const router = useRouter()
  const mon = getMonday()
  const todayDow = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1
  const daysOut = Math.ceil((new Date('2026-05-11') - new Date()) / (1000*60*60*24))

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push('/login'); return }
      setUser(user)
      loadLogs(user)
    })
  }, [])

  async function loadLogs(u) {
    const { data } = await supabase
      .from('rpe_logs')
      .select('*')
      .eq('athlete_id', u.id)
      .order('created_at', { ascending: false })
      .limit(10)
    if (data) setLogs(data)
    // Default selected session
    if (SESSIONS.length) setSelSess(SESSIONS[0].label)
  }

  async function submitLog() {
    if (!notes.trim() || !selRPE) { alert('Select RPE and add notes first.'); return }
    setSubmitting(true)
    const { data: { user: u } } = await supabase.auth.getUser()
    await supabase.from('rpe_logs').insert({
      athlete_id: u.id,
      athlete_email: u.email,
      athlete_name: u.user_metadata?.full_name || u.email,
      session_name: selSess,
      rpe: selRPE,
      notes: notes.trim(),
    })
    setNotes('')
    setSelRPE(null)
    setSent(true)
    setTimeout(() => setSent(false), 3000)
    await loadLogs(u)
    setSubmitting(false)
  }

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (!user) return <div style={s.loading}>Loading your plan...</div>

  const name = user.user_metadata?.full_name?.split(' ')[0] || 'Athlete'
  const ini = (user.user_metadata?.full_name || user.email || 'AT').slice(0,2).toUpperCase()

  return (
    <div style={s.app}>
      {/* NAV */}
      <div style={s.nav}>
        <div style={s.navLeft}>
          <div style={s.logo}>AC</div>
          <div>
            <div style={s.brand}>Adamo Crew</div>
            <div style={s.navSub}>{name}</div>
          </div>
        </div>
        <div style={{...s.ava, background:'#D85A30'}} onClick={signOut} title="Sign out">{ini}</div>
      </div>

      {/* TABS */}
      <div style={s.tabs}>
        {['week','today','log','stats'].map(t => (
          <button key={t} style={{...s.tab, ...(tab===t ? s.tabOn : {})}} onClick={() => setTab(t)}>
            {t === 'week' ? 'This week' : t === 'log' ? 'Log RPE' : t === 'stats' ? 'My stats' : 'Today'}
          </button>
        ))}
      </div>

      {/* THIS WEEK */}
      {tab === 'week' && (
        <div style={s.view}>
          <div style={s.raceBanner}>
            <div>
              <div style={s.raceName}>Los Cabos 70.3</div>
              <div style={s.raceDate}>Sun, May 11 · Cabo San Lucas</div>
            </div>
            <div style={{textAlign:'right'}}>
              <div style={s.daysOut}>{daysOut}</div>
              <div style={s.daysLabel}>days to go</div>
            </div>
          </div>
          <div style={s.grid3}>
            <div style={s.mc}><div style={s.mlabel}>TSS target</div><div style={s.mval}>480</div></div>
            <div style={s.mc}><div style={s.mlabel}>Hours</div><div style={s.mval}>11.5h</div></div>
            <div style={s.mc}><div style={s.mlabel}>Sessions</div><div style={s.mval}>{SESSIONS.length}</div></div>
          </div>
          <div style={s.card}>
            <div style={s.cardTitle}>{fmt(mon)} – {fmt(wDate(mon,6))}</div>
            {DAYS.map((d, i) => {
              const sessions = SESSIONS.filter(s => s.day === i)
              const isToday = i === todayDow
              const dayD = wDate(mon, i)
              return (
                <div key={i} style={{...s.dayItem, ...(isToday ? s.dayItemToday : {})}}>
                  <div style={s.dateWrap}>
                    <div style={s.dow}>{d}</div>
                    <div style={{...s.dateNum, ...(isToday ? {color:'#D85A30'} : {})}}>{dayD.getDate()}</div>
                  </div>
                  <div style={{flex:1}}>
                    {sessions.length === 0 && <div style={s.restText}>Rest day</div>}
                    {sessions.map((sess, si) => {
                      const uid = `${i}-${si}`
                      return (
                        <div key={si}>
                          <div style={s.sessRow} onClick={() => setOpenId(openId === uid ? null : uid)}>
                            <div style={{...s.sessDot, background:sess.dot}} />
                            <div style={s.sessName}>{sess.label}</div>
                            <div style={s.sessDur}>{sess.dur}</div>
                          </div>
                          {openId === uid && (
                            <div style={s.detailBox}>
                              <div style={{overflowX:'auto'}}>
                                <table style={s.tbl}>
                                  <thead><tr><th style={s.th}>Set</th><th style={s.th}>Reps</th><th style={s.th}>Pace/power</th><th style={s.th}>Zone</th><th style={s.th}>Rest</th></tr></thead>
                                  <tbody>
                                    {sess.intervals.map((r,ri) => (
                                      <tr key={ri}>
                                        <td style={s.td}>{r.set}</td><td style={s.td}>{r.reps}</td><td style={s.td}>{r.pace}</td>
                                        <td style={s.td}><span style={{...s.zb,background:ZONE_COLORS[r.zone]?.bg,color:ZONE_COLORS[r.zone]?.text}}>{r.zone.toUpperCase()}</span></td>
                                        <td style={s.td}>{r.rest}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TODAY */}
      {tab === 'today' && (
        <div style={s.view}>
          {SESSIONS.filter(s => s.day === todayDow).length === 0 ? (
            <div style={s.restCard}>
              <div style={{fontSize:32,marginBottom:12}}>🌿</div>
              <div style={{fontSize:16,fontWeight:700,color:'#1a1a18',marginBottom:6}}>Rest day</div>
              <div style={{fontSize:13,color:'#6b6960',lineHeight:1.6}}>Recovery is part of the training. Sleep, eat well, and come back fresh tomorrow.</div>
            </div>
          ) : (
            SESSIONS.filter(s => s.day === todayDow).map((sess, i) => (
              <div key={i} style={{...s.card, border:'2px solid #D85A30'}}>
                <div style={{fontSize:10,fontWeight:700,color:'#D85A30',textTransform:'uppercase',letterSpacing:'.06em',marginBottom:6}}>{sess.type} · Today</div>
                <div style={{fontSize:18,fontWeight:700,color:'#1a1a18',marginBottom:4}}>{sess.label}</div>
                <div style={{fontSize:12,color:'#6b6960',marginBottom:12}}>{sess.dur} · {sess.tss} TSS</div>
                <div style={{overflowX:'auto'}}>
                  <table style={s.tbl}>
                    <thead><tr><th style={s.th}>Set</th><th style={s.th}>Reps</th><th style={s.th}>Pace/power</th><th style={s.th}>Zone</th><th style={s.th}>Rest</th></tr></thead>
                    <tbody>
                      {sess.intervals.map((r,ri) => (
                        <tr key={ri}>
                          <td style={s.td}>{r.set}</td><td style={s.td}>{r.reps}</td><td style={s.td}>{r.pace}</td>
                          <td style={s.td}><span style={{...s.zb,background:ZONE_COLORS[r.zone]?.bg,color:ZONE_COLORS[r.zone]?.text}}>{r.zone.toUpperCase()}</span></td>
                          <td style={s.td}>{r.rest}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
          <button style={s.btnAccent} onClick={() => setTab('log')}>Log RPE after session →</button>
        </div>
      )}

      {/* LOG RPE */}
      {tab === 'log' && (
        <div style={s.view}>
          <div style={s.card}>
            <div style={s.cardTitle}>Log session feedback</div>
            <label style={s.label}>Session</label>
            <select style={s.select} value={selSess} onChange={e => setSelSess(e.target.value)}>
              {SESSIONS.map((sess, i) => (
                <option key={i} value={sess.label}>{DAYS[sess.day]} — {sess.label}</option>
              ))}
            </select>
            <label style={s.label}>How hard was it? (RPE 1–10)</label>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:10,color:'#9e9b92',marginBottom:4,padding:'0 2px'}}>
              <span>Easy</span><span>Moderate</span><span>Max</span>
            </div>
            <div style={s.rpeGrid}>
              {[1,2,3,4,5,6,7,8,9,10].map(n => (
                <button key={n} style={{...s.rpeBtn, ...(selRPE===n ? s.rpeBtnSel : {})}} onClick={() => setSelRPE(n)}>{n}</button>
              ))}
            </div>
            <label style={s.label}>Notes for your coach</label>
            <textarea style={s.textarea} value={notes} onChange={e => setNotes(e.target.value)} placeholder="How did it feel? Any issues, highlights, niggles..." />
            <button style={s.btnAccent} onClick={submitLog} disabled={submitting}>
              {submitting ? 'Sending...' : 'Send to coach'}
            </button>
            {sent && <div style={s.successMsg}>Sent! Jordi will see this in the coach dashboard.</div>}
          </div>
          {logs.length > 0 && (
            <div style={s.card}>
              <div style={s.cardTitle}>My recent logs</div>
              {logs.map((l,i) => (
                <div key={i} style={{padding:'10px 0',borderBottom:'1px solid #e2e0d8'}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:3}}>
                    <span style={{fontSize:12,fontWeight:600,color:'#1a1a18'}}>{l.session_name}</span>
                    <span style={{fontSize:11,color:'#9e9b92'}}>RPE {l.rpe}/10</span>
                  </div>
                  <div style={{fontSize:12,color:'#6b6960',lineHeight:1.5}}>{l.notes}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* STATS */}
      {tab === 'stats' && (
        <div style={s.view}>
          <div style={s.grid3}>
            <div style={s.mc}><div style={s.mlabel}>CTL fitness</div><div style={s.mval}>72</div></div>
            <div style={s.mc}><div style={s.mlabel}>ATL fatigue</div><div style={s.mval}>88</div></div>
            <div style={s.mc}><div style={s.mlabel}>TSB form</div><div style={s.mval}>−16</div></div>
          </div>
          <div style={s.card}>
            <div style={s.cardTitle}>Phase & countdown</div>
            <div style={{fontSize:13,color:'#6b6960',lineHeight:1.7}}>
              <strong style={{color:'#1a1a18'}}>Phase:</strong> Build 2 · Los Cabos build block<br/>
              <strong style={{color:'#1a1a18'}}>Race:</strong> Los Cabos 70.3 · May 11 · <strong style={{color:'#D85A30'}}>{daysOut} days away</strong><br/>
              <strong style={{color:'#1a1a18'}}>Taper starts:</strong> Apr 27<br/>
              <span style={{color:'#9e9b92',fontSize:11}}>Peak weeks: Apr 8–21 · Deep taper: Apr 29 · Race week: May 5</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const s = {
  app:{minHeight:'100vh',background:'#f8f7f4',maxWidth:480,margin:'0 auto'},
  loading:{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',color:'#6b6960'},
  nav:{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 16px',background:'#fff',borderBottom:'1px solid #e2e0d8',position:'sticky',top:0,zIndex:100},
  navLeft:{display:'flex',alignItems:'center',gap:8},
  logo:{width:26,height:26,borderRadius:6,background:'#D85A30',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:9,fontWeight:700},
  brand:{fontSize:14,fontWeight:700,color:'#1a1a18'},
  navSub:{fontSize:11,color:'#9e9b92',marginTop:1},
  ava:{width:30,height:30,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:10,fontWeight:700,color:'white',cursor:'pointer'},
  tabs:{display:'flex',background:'#fff',borderBottom:'1px solid #e2e0d8',padding:'0 12px'},
  tab:{flex:1,padding:'11px 0',fontSize:12,fontWeight:500,border:'none',background:'transparent',color:'#6b6960',cursor:'pointer',borderBottom:'2px solid transparent'},
  tabOn:{color:'#D85A30',borderBottomColor:'#D85A30'},
  view:{padding:16},
  raceBanner:{background:'#FAECE7',borderRadius:12,padding:14,marginBottom:14,display:'flex',alignItems:'center',justifyContent:'space-between'},
  raceName:{fontSize:13,fontWeight:700,color:'#4A1B0C'},
  raceDate:{fontSize:11,color:'#712B13',marginTop:2},
  daysOut:{fontSize:22,fontWeight:700,color:'#4A1B0C',textAlign:'right'},
  daysLabel:{fontSize:10,color:'#712B13',marginTop:1},
  grid3:{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,marginBottom:14},
  mc:{background:'#f1f0ec',borderRadius:8,padding:'11px 10px',textAlign:'center'},
  mlabel:{fontSize:10,color:'#6b6960',marginTop:2},
  mval:{fontSize:18,fontWeight:700,color:'#1a1a18'},
  card:{background:'#fff',border:'1px solid #e2e0d8',borderRadius:12,padding:14,marginBottom:12},
  cardTitle:{fontSize:12,fontWeight:600,color:'#1a1a18',marginBottom:10},
  dayItem:{display:'flex',alignItems:'flex-start',gap:10,padding:'10px 0',borderBottom:'1px solid #e2e0d8'},
  dayItemToday:{},
  dateWrap:{width:36,textAlign:'center',flexShrink:0,paddingTop:2},
  dow:{fontSize:9,color:'#9e9b92',textTransform:'uppercase',fontWeight:600},
  dateNum:{fontSize:16,fontWeight:700,color:'#1a1a18',marginTop:1},
  sessRow:{display:'flex',alignItems:'center',gap:7,cursor:'pointer',padding:'3px 0'},
  sessDot:{width:8,height:8,borderRadius:'50%',flexShrink:0},
  sessName:{fontSize:12,fontWeight:500,color:'#1a1a18',flex:1},
  sessDur:{fontSize:11,color:'#9e9b92'},
  restText:{fontSize:12,color:'#9e9b92',paddingTop:3},
  detailBox:{background:'#f8f7f4',borderRadius:8,padding:10,marginTop:5,marginBottom:4},
  tbl:{width:'100%',borderCollapse:'collapse',fontSize:12,minWidth:360},
  th:{textAlign:'left',padding:'5px 7px',fontSize:10,color:'#6b6960',fontWeight:600,borderBottom:'1px solid #e2e0d8',whiteSpace:'nowrap'},
  td:{padding:'6px 7px',borderBottom:'1px solid #e2e0d8',color:'#1a1a18',whiteSpace:'nowrap'},
  zb:{padding:'2px 6px',borderRadius:4,fontSize:10,fontWeight:600},
  restCard:{textAlign:'center',padding:'40px 20px',background:'#fff',borderRadius:12,border:'1px solid #e2e0d8',marginBottom:12},
  btnAccent:{width:'100%',padding:12,fontSize:13,fontWeight:600,borderRadius:10,border:'none',background:'#D85A30',color:'white',cursor:'pointer',marginTop:6},
  label:{fontSize:11,color:'#6b6960',fontWeight:500,display:'block',marginTop:12,marginBottom:4},
  select:{fontFamily:'inherit',fontSize:13,color:'#1a1a18',background:'#fff',border:'1px solid #ccc9be',borderRadius:8,padding:'9px 11px',width:'100%',outline:'none'},
  textarea:{fontFamily:'inherit',fontSize:13,color:'#1a1a18',background:'#fff',border:'1px solid #ccc9be',borderRadius:8,padding:'9px 11px',width:'100%',outline:'none',minHeight:80,resize:'vertical',marginTop:4},
  rpeGrid:{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:6,marginBottom:4},
  rpeBtn:{padding:'9px 4px',fontSize:13,fontWeight:600,borderRadius:8,border:'1px solid #e2e0d8',background:'#fff',color:'#6b6960',cursor:'pointer',textAlign:'center'},
  rpeBtnSel:{borderColor:'#D85A30',background:'#FAECE7',color:'#4A1B0C'},
  successMsg:{background:'#E1F5EE',borderRadius:8,padding:'10px 12px',fontSize:12,color:'#085041',fontWeight:500,marginTop:8},
}
