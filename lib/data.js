export const SESSIONS = [
  {day:0,type:'swim',cls:'swim',dot:'#1D9E75',label:'OWS base',dur:'45 min',tss:35,
    intervals:[{set:'Warm-up',reps:'1×400m',pace:'easy',zone:'z1',rest:'—'},{set:'Main',reps:'4×200m',pace:'1:55/100m',zone:'z3',rest:'30s'},{set:'Pull',reps:'4×100m',pace:'1:50/100m',zone:'z3',rest:'20s'},{set:'Cool-down',reps:'200m',pace:'easy',zone:'z1',rest:'—'}]},
  {day:0,type:'strength',cls:'str',dot:'#7F77DD',label:'Core & mobility',dur:'30 min',tss:20,
    intervals:[{set:'Plank circuit',reps:'3×60s',pace:'—',zone:'z1',rest:'30s'},{set:'Single-leg',reps:'3×12',pace:'—',zone:'z2',rest:'45s'}]},
  {day:1,type:'bike',cls:'bike',dot:'#378ADD',label:'Tempo intervals',dur:'1h 30min',tss:90,
    intervals:[{set:'Warm-up',reps:'20 min',pace:'<180w',zone:'z1',rest:'—'},{set:'Threshold',reps:'3×12 min',pace:'215–220w',zone:'z4',rest:'5 min'},{set:'Cool-down',reps:'15 min',pace:'<170w',zone:'z1',rest:'—'}]},
  {day:2,type:'run',cls:'run',dot:'#D85A30',label:'Easy aerobic',dur:'50 min',tss:45,
    intervals:[{set:'Easy run',reps:'50 min',pace:'5:00–5:20/km',zone:'z2',rest:'—'}]},
  {day:2,type:'swim',cls:'swim',dot:'#1D9E75',label:'Pool technique',dur:'1h',tss:40,
    intervals:[{set:'Drills',reps:'6×50m',pace:'form',zone:'z1',rest:'20s'},{set:'Pace work',reps:'10×100m',pace:'1:52/100m',zone:'z3',rest:'25s'}]},
  {day:3,type:'track',cls:'track',dot:'#D4537E',label:'800m speed endurance',dur:'1h 10min',tss:75,
    intervals:[{set:'Warm-up',reps:'2km',pace:'5:00/km',zone:'z1',rest:'—'},{set:'600m reps',reps:'4×600m',pace:'2:30–2:35',zone:'z5',rest:'3 min'},{set:'400m float',reps:'4×400m',pace:'1:50–1:55',zone:'z4',rest:'2 min'},{set:'Cool-down',reps:'1.5km',pace:'easy',zone:'z1',rest:'—'}]},
  {day:4,type:'swim',cls:'swim',dot:'#1D9E75',label:'OWS — Valle de Bravo',dur:'40 min',tss:30,
    intervals:[{set:'Steady',reps:'2×750m',pace:'1:55/100m',zone:'z2',rest:'2 min'},{set:'Race pace',reps:'2×250m',pace:'1:50/100m',zone:'z3',rest:'90s'}]},
  {day:5,type:'bike',cls:'bike',dot:'#378ADD',label:'Long ride + brick',dur:'3h 30min',tss:155,
    intervals:[{set:'Aerobic',reps:'90 min',pace:'185–200w',zone:'z2',rest:'—'},{set:'Race pace',reps:'60 min',pace:'215–220w',zone:'z3',rest:'—'},{set:'Brick run',reps:'20 min',pace:'4:20–4:30/km',zone:'z3',rest:'—'}]},
  {day:6,type:'run',cls:'run',dot:'#D85A30',label:'Long run (heat)',dur:'1h 20min',tss:70,
    intervals:[{set:'Warm-up',reps:'15 min',pace:'5:20/km',zone:'z1',rest:'—'},{set:'Steady',reps:'50 min',pace:'4:40–5:00/km',zone:'z2',rest:'—'},{set:'Cool-down',reps:'15 min',pace:'easy',zone:'z1',rest:'—'}]},
]

export const ATHLETES = [
  {email:'lucreciababatz@gmail.com',name:'Lucrecia B.',color:'#1D9E75',tag:'Track · 800m–5km',ctl:55,tss:312},
  {email:'anamartinez@gmail.com',name:'Ana M.',color:'#378ADD',tag:'Triathlete · 70.3',ctl:61,tss:398},
  {email:'carlosrodriguez@gmail.com',name:'Carlos R.',color:'#7F77DD',tag:'Cyclist · Road',ctl:48,tss:280},
  {email:'sofiavaldez@gmail.com',name:'Sofía V.',color:'#D4537E',tag:'Runner · Marathon',ctl:58,tss:340},
  {email:'miguelangel@gmail.com',name:'Miguel A.',color:'#888780',tag:'Triathlete · Sprint',ctl:41,tss:220},
]

export const ZONE_COLORS = {
  z1:{bg:'#E1F5EE',text:'#085041'},
  z2:{bg:'#E6F1FB',text:'#042C53'},
  z3:{bg:'#FAEEDA',text:'#412402'},
  z4:{bg:'#FAECE7',text:'#4A1B0C'},
  z5:{bg:'#FBEAF0',text:'#4B1528'},
}

export const TYPE_COLORS = {
  swim:{bg:'#E1F5EE',text:'#085041'},
  bike:{bg:'#E6F1FB',text:'#042C53'},
  run:{bg:'#FAECE7',text:'#4A1B0C'},
  track:{bg:'#FBEAF0',text:'#4B1528'},
  str:{bg:'#EEEDFE',text:'#26215C'},
}
