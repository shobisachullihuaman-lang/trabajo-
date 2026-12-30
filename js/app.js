const defaultTeams = [
  {name:'Halcones', city:'Abancay', wins:8, losses:2, icon:'🦅'},
  {name:'Titanes', city:'Cusco', wins:7, losses:3, icon:'⚡'},
  {name:'Leones', city:'Andahuaylas', wins:6, losses:4, icon:'🦁'},
  {name:'Toros', city:'Chalhuanca', wins:5, losses:5, icon:'🐂'}
];
const defaultPlayers = [
  {name:'Carlos Mendoza', team:'Halcones', position:'Base', number:7},
  {name:'Luis Quispe', team:'Halcones', position:'Alero', number:11},
  {name:'Andrés Rojas', team:'Titanes', position:'Pívot', number:15},
  {name:'Marco Salas', team:'Titanes', position:'Base', number:4},
  {name:'Diego Huamán', team:'Leones', position:'Alero', number:9},
  {name:'Javier Torres', team:'Leones', position:'Pívot', number:12},
  {name:'Pedro Cárdenas', team:'Toros', position:'Base', number:6},
  {name:'Miguel Soto', team:'Toros', position:'Alero', number:10}
];
const defaultMatches = [
  {date:'29 DIC 2026', home:'Halcones', away:'Titanes', time:'18:00', homeScore:null, awayScore:null},
  {date:'30 DIC 2026', home:'Leones', away:'Toros', time:'19:30', homeScore:null, awayScore:null},
  {date:'03 ENE 2027', home:'Titanes', away:'Leones', time:'17:00', homeScore:null, awayScore:null}
];

let teams = [];
let players = [];
let matches = [];
let selectedTeamFilter = 'ALL';

const $ = s => document.querySelector(s);
const views = ['dashboard','teams','players','matches','standings','stats'];

function showView(view){
  views.forEach(v=>$('#'+v).classList.toggle('active',v===view));
  document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
  const names={dashboard:'Panel principal',teams:'Equipos',players:'Jugadores',matches:'Partidos',standings:'Tabla de posiciones',stats:'Estadísticas'};
  $('#page-title').textContent=names[view];
}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.go)));

// Cargar datos desde MySQL (api/datos.php)
async function cargarDatosDesdeMySQL() {
  try {
    const res = await fetch('api/datos.php?action=get_all');
    if (!res.ok) throw new Error('No se pudo conectar con api/datos.php');
    const data = await res.json();

    // Convertir números de texto a Number
    teams = data.teams.map(t => ({
      id: Number(t.id),
      name: t.name,
      city: t.city,
      wins: Number(t.wins),
      losses: Number(t.losses),
      icon: t.icon || '🏀'
    }));

    // Mapa para convertir team_id a nombre del equipo
    const teamById = Object.fromEntries(teams.map(t => [t.id, t.name]));

    players = data.players.map(p => ({
      id: Number(p.id),
      name: p.name,
      team: teamById[Number(p.team_id)] || 'Sin equipo',
      position: p.position,
      number: Number(p.number)
    }));

    matches = data.matches.map(m => ({
      id: Number(m.id),
      date: m.match_date,
      home: teamById[Number(m.home_team_id)] || 'Local',
      away: teamById[Number(m.away_team_id)] || 'Visitante',
      time: m.match_time,
      homeScore: m.home_score !== null ? Number(m.home_score) : null,
      awayScore: m.away_score !== null ? Number(m.away_score) : null
    }));

    render();
  } catch (err) {
    console.warn('No se pudo leer MySQL, usando datos de respaldo:', err);
    teams = [...defaultTeams];
    players = [...defaultPlayers];
    matches = [...defaultMatches];
    render();
  }
}

function recordScore(index) {
  const m = matches[index];
  openModal(
    `Resultado: ${m.home} vs ${m.away}`,
    [
      {label: `Puntos ${m.home}`, name: 'homeScore', type: 'number'},
      {label: `Puntos ${m.away}`, name: 'awayScore', type: 'number'}
    ],
    d => {
      const hs = Number(d.homeScore);
      const as = Number(d.awayScore);
      if (hs === as) {
        alert('En básquet no hay empates. Ingresa un ganador.');
        return;
      }
      m.homeScore = hs;
      m.awayScore = as;
      const homeTeam = teams.find(t => t.name === m.home);
      const awayTeam = teams.find(t => t.name === m.away);
      if (homeTeam && awayTeam) {
        if (hs > as) {
          homeTeam.wins += 1;
          awayTeam.losses += 1;
        } else {
          awayTeam.wins += 1;
          homeTeam.losses += 1;
        }
      }
    }
  );
}

function deleteTeam(index) {
  const team = teams[index];
  if (!confirm(`¿Eliminar el equipo "${team.name}"?`)) return;
  teams.splice(index, 1);
  if (selectedTeamFilter === team.name) selectedTeamFilter = 'ALL';
  render();
}

function deletePlayer(index) {
  const player = players[index];
  if (!confirm(`¿Eliminar al jugador "${player.name}"?`)) return;
  players.splice(index, 1);
  render();
}

function deleteMatch(index) {
  const match = matches[index];
  if (!confirm(`¿Eliminar el partido "${match.home} vs ${match.away}"?`)) return;
  matches.splice(index, 1);
  render();
}

function updateTeamFilterOptions() {
  const filterSelect = $('#team-filter');
  if (!filterSelect) return;
  filterSelect.innerHTML = `<option value="ALL">Todos los equipos</option>` +
    teams.map(t => `<option value="${t.name}">${t.icon} ${t.name}</option>`).join('');
  filterSelect.value = teams.some(t => t.name === selectedTeamFilter) ? selectedTeamFilter : 'ALL';
}

const delBtnStyle = 'background:#ef4444;color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:12px;';

function render(){
  $('#team-count').textContent=teams.length;
  $('#player-count').textContent=players.length;
  $('#match-count').textContent=matches.length;

  $('#team-grid').innerHTML=teams.map((t, i)=>`
    <article class="team-card">
      <div class="team-logo">${t.icon}</div>
      <div><h3>${t.name}</h3><p>${t.city}</p></div>
      <div style="text-align:right;">
        <strong>${t.wins}<small style="display:block;font:10px 'DM Sans';color:#9aa5b4"> victorias</small></strong>
        <button data-del-team="${i}" style="${delBtnStyle}margin-top:6px;">Eliminar</button>
      </div>
    </article>`).join('');

  document.querySelectorAll('[data-del-team]').forEach(btn => {
    btn.onclick = () => deleteTeam(Number(btn.dataset.delTeam));
  });

  updateTeamFilterOptions();
  const filteredPlayers = players
    .map((p, realIndex) => ({...p, realIndex}))
    .filter(p => selectedTeamFilter === 'ALL' || p.team === selectedTeamFilter);

  $('#players-table').innerHTML = filteredPlayers.length
    ? filteredPlayers.map(p=>`
      <tr>
        <td><span class="player-name">${p.name}</span><span class="player-sub">Jugador registrado</span></td>
        <td>${p.team}</td>
        <td>${p.position}</td>
        <td>#${p.number}</td>
        <td><button data-del-player="${p.realIndex}" style="${delBtnStyle}">Eliminar</button></td>
      </tr>`).join('')
    : `<tr><td colspan="5" style="text-align:center;color:#9aa5b4;padding:20px;">No hay jugadores registrados para este equipo.</td></tr>`;

  document.querySelectorAll('[data-del-player]').forEach(btn => {
    btn.onclick = () => deletePlayer(Number(btn.dataset.delPlayer));
  });

  const matchHTML=matches.map((m, i)=>{
    const hasScore = m.homeScore !== null && m.awayScore !== null;
    const scoreText = hasScore ? `${m.home} <b>${m.homeScore} - ${m.awayScore}</b> ${m.away}` : `${m.home} <span>VS</span> ${m.away}`;
    const actionBtn = hasScore
      ? `<span class="match-time">Final</span>`
      : `<button class="btn-result" data-score="${i}" style="background:#ff762f;color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:12px;">Resultado</button>`;
    return `
      <div class="match-row">
        <span class="match-date">${m.date}</span>
        <span class="match-teams">${scoreText}</span>
        <div style="display:flex;gap:6px;align-items:center;">
          ${actionBtn}
          <button data-del-match="${i}" style="${delBtnStyle}">Eliminar</button>
        </div>
      </div>`;
  }).join('');

  $('#dashboard-matches').innerHTML=matchHTML;
  $('#all-matches').innerHTML=matchHTML;
  document.querySelectorAll('[data-score]').forEach(btn => {
    btn.onclick = () => recordScore(Number(btn.dataset.score));
  });
  document.querySelectorAll('[data-del-match]').forEach(btn => {
    btn.onclick = () => deleteMatch(Number(btn.dataset.delMatch));
  });

  const sorted=[...teams].sort((a,b)=>(b.wins*2 + b.losses) - (a.wins*2 + a.losses) || b.wins - a.wins);
  $('#mini-standings').innerHTML=sorted.slice(0,4).map((t,i)=>`<div class="mini-row"><b>0${i+1}</b><strong>${t.icon} ${t.name}</strong><em>${t.wins*2 + t.losses} pts</em></div>`).join('');
  $('#standings-table').innerHTML=sorted.map((t,i)=>`<tr><td><b>${i+1}</b></td><td><strong>${t.icon} ${t.name}</strong></td><td>${t.wins+t.losses}</td><td>${t.wins}</td><td>${t.losses}</td><td><b>${t.wins*2 + t.losses}</b></td></tr>`).join('');
  if(window.lucide) lucide.createIcons();
}

const teamFilterEl = $('#team-filter');
if (teamFilterEl) {
  teamFilterEl.addEventListener('change', e => {
    selectedTeamFilter = e.target.value;
    render();
  });
}

const modal=$('#modal'), fields=$('#modal-fields');
function openModal(title,fieldDefs,onSave){
  $('#modal-title').textContent=title;
  fields.innerHTML=fieldDefs.map(f=>`<label>${f.label}${f.options?`<select name="${f.name}" required>${f.options.map(o=>`<option>${o}</option>`).join('')}</select>`:`<input name="${f.name}" ${f.type==='number'?'type="number" min="0"':'type="text"'} placeholder="${f.placeholder||''}" required>`}</label>`).join('');
  modal.showModal();
  $('#modal-form').onsubmit=e=>{
    e.preventDefault();
    const data=Object.fromEntries(new FormData(e.target));
    onSave(data);
    modal.close();
    e.target.reset();
    render();
  };
}

$('#add-team').onclick=()=>openModal('Agregar equipo',[{label:'Nombre del equipo',name:'name'},{label:'Ciudad',name:'city'},{label:'Símbolo o emoji',name:'icon',placeholder:'🏀'}],d=>teams.push({...d,wins:0,losses:0}));
$('#add-player').onclick=()=>openModal('Agregar jugador',[{label:'Nombre completo',name:'name'},{label:'Equipo',name:'team',options:teams.map(t=>t.name)},{label:'Posición',name:'position',options:['Base','Escolta','Alero','Ala-pívot','Pívot']},{label:'Número de camiseta',name:'number',type:'number'}],d=>players.push({...d,number:Number(d.number)}));
$('#add-match').onclick=()=>openModal('Programar partido',[{label:'Fecha',name:'date',placeholder:'04 ENE 2027'},{label:'Equipo local',name:'home',options:teams.map(t=>t.name)},{label:'Equipo visitante',name:'away',options:teams.map(t=>t.name)},{label:'Hora',name:'time',placeholder:'18:00'}],d=>{if(d.home!==d.away)matches.push({...d,homeScore:null,awayScore:null});else alert('Selecciona dos equipos diferentes.');});
$('#today').textContent=new Date().toLocaleDateString('es-PE',{weekday:'short',day:'numeric',month:'short',year:'numeric'});

cargarDatosDesdeMySQL();