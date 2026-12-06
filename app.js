/* ════════════════════════════════════════════════════
   Gas Tracker — app.js
   ACLSYS · aclsys.net
   ════════════════════════════════════════════════════ */

// ── TABS ──────────────────────────────────────────────
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
  });
});

// ── CALCULAR RECARGA ──────────────────────────────────
document.getElementById('btnCalcular').addEventListener('click', () => {

  const capacidad = parseFloat(document.getElementById('capacidad').value);
  const precio    = parseFloat(document.getElementById('precio').value);
  const antes     = parseFloat(document.getElementById('antes').value);
  const despues   = parseFloat(document.getElementById('despues').value);
  const cobrado   = parseFloat(document.getElementById('cobrado').value);

  if (isNaN(capacidad) || isNaN(precio) || isNaN(antes) || isNaN(despues)) {
    alert('Por favor llena los campos obligatorios.');
    return;
  }
  if (despues <= antes) {
    alert('La aguja DESPUÉS debe ser mayor que ANTES.');
    return;
  }

  const litrosLlenados = ((despues - antes) / 100) * capacidad;
  const esperado       = litrosLlenados * precio;

  document.getElementById('rLitros').textContent   = litrosLlenados.toFixed(2) + ' L';
  document.getElementById('rEsperado').textContent = '$' + esperado.toFixed(2) + ' MXN';

  const alerta = document.getElementById('alerta');

  if (isNaN(cobrado)) {
    document.getElementById('rCobrado').textContent    = 'No ingresado';
    document.getElementById('rDiferencia').textContent = '—';
    alerta.textContent = '💡 Debes pagar: $' + esperado.toFixed(2) + ' MXN';
    alerta.className   = 'alerta verde';
  } else {
    const diferencia = cobrado - esperado;
    document.getElementById('rCobrado').textContent    = '$' + cobrado.toFixed(2) + ' MXN';
    document.getElementById('rDiferencia').textContent = '$' + Math.abs(diferencia).toFixed(2) + ' MXN';

    if (diferencia > 1) {
      alerta.textContent = '⚠️ Te cobraron $' + diferencia.toFixed(2) + ' MXN DE MÁS';
      alerta.className   = 'alerta rojo';
    } else if (diferencia < -1) {
      alerta.textContent = '✅ Te cobraron $' + Math.abs(diferencia).toFixed(2) + ' MXN DE MENOS';
      alerta.className   = 'alerta verde';
    } else {
      alerta.textContent = '✅ El cobro es correcto';
      alerta.className   = 'alerta verde';
    }
  }

  document.getElementById('resultado').style.display = 'block';
});

// ── GUARDAR EN HISTORIAL ──────────────────────────────
document.getElementById('btnGuardar').addEventListener('click', () => {
  const registro = {
    fecha      : new Date().toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric' }),
    antes      : document.getElementById('antes').value + '%',
    despues    : document.getElementById('despues').value + '%',
    litros     : document.getElementById('rLitros').textContent,
    esperado   : document.getElementById('rEsperado').textContent,
    cobrado    : document.getElementById('rCobrado').textContent,
    diferencia : document.getElementById('rDiferencia').textContent,
  };

  const historial = JSON.parse(localStorage.getItem('gasHistorial') || '[]');
  historial.unshift(registro);
  localStorage.setItem('gasHistorial', JSON.stringify(historial));
  renderHistorial();
  alert('✅ Guardado en historial');
});

// ── HISTORIAL ─────────────────────────────────────────
function renderHistorial() {
  const historial  = JSON.parse(localStorage.getItem('gasHistorial') || '[]');
  const contenedor = document.getElementById('historial');

  if (historial.length === 0) {
    contenedor.innerHTML = '<p class="vacio">Sin registros aún.</p>';
    return;
  }

  contenedor.innerHTML = historial.map(r => `
    <div class="registro">
      <p class="fecha">📅 ${r.fecha}</p>
      <p>🔽 Antes: ${r.antes} → 🔼 Después: ${r.despues}</p>
      <p>💧 Litros llenados: ${r.litros}</p>
      <p>💰 Debía pagar: ${r.esperado}</p>
      <p>🧾 Cobrado: ${r.cobrado}</p>
      <p>📊 Diferencia: ${r.diferencia}</p>
    </div>
  `).join('');
}

document.getElementById('btnLimpiar').addEventListener('click', () => {
  if (confirm('¿Seguro que quieres borrar todo el historial?')) {
    localStorage.removeItem('gasHistorial');
    renderHistorial();
  }
});

// ── RECORDAR PRECIO Y CAPACIDAD ───────────────────────
const inputCapacidad = document.getElementById('capacidad');
const inputPrecio    = document.getElementById('precio');

if (localStorage.getItem('capacidad')) inputCapacidad.value = localStorage.getItem('capacidad');
if (localStorage.getItem('precio'))    inputPrecio.value    = localStorage.getItem('precio');

inputCapacidad.addEventListener('change', () => localStorage.setItem('capacidad', inputCapacidad.value));
inputPrecio.addEventListener('change',    () => localStorage.setItem('precio',    inputPrecio.value));

// ── SIMULADOR ─────────────────────────────────────────
document.getElementById('btnSimular').addEventListener('click', () => {
  const capacidad = parseFloat(document.getElementById('capacidad').value);
  const precio    = parseFloat(document.getElementById('precio').value);
  const simAntes  = parseFloat(document.getElementById('simAntes').value);
  const simLitros = parseFloat(document.getElementById('simLitros').value);

  if (isNaN(capacidad) || isNaN(precio) || isNaN(simAntes) || isNaN(simLitros)) {
    alert('Llena todos los campos del simulador.');
    return;
  }

  const litrosActuales = (simAntes / 100) * capacidad;
  const litrosDespues  = litrosActuales + simLitros;
  const agujaFinal     = (litrosDespues / capacidad) * 100;
  const costo          = simLitros * precio;

  let agujaTexto = agujaFinal.toFixed(1) + '%';
  if (agujaFinal > 85) agujaTexto += ' ⚠️ Excede 85%';

  document.getElementById('sLitrosActuales').textContent = litrosActuales.toFixed(2) + ' L';
  document.getElementById('sLitrosDespues').textContent  = litrosDespues.toFixed(2) + ' L';
  document.getElementById('sAgujaFinal').textContent     = agujaTexto;
  document.getElementById('sCosto').textContent          = '$' + costo.toFixed(2) + ' MXN';

  document.getElementById('simResultado').style.display = 'block';
});

// ══════════════════════════════════════════════════════
// MEDIDOR VISUAL — lógica del gauge SVG
// ══════════════════════════════════════════════════════
const ARC_LEN = Math.PI * 135; // longitud del arco semicircular

function pctToAngleDeg(pct) {
  // 0% = -90° (izquierda), 100% = 90° (derecha)
  return -180 + pct * 1.8;
}

function pctToDash(pct) {
  return (pct / 100) * ARC_LEN;
}

function getStatus(pct, maxPct) {
  if (pct > maxPct)        return ['danger', 'Peligro'];
  if (pct === maxPct)      return ['warn',   'Máximo'];
  if (pct >= maxPct - 15)  return ['good',   'Lleno'];
  if (pct >= 30)           return ['ok',     'Normal'];
  if (pct >= 20)           return ['warn',   'Pedir pronto'];
  if (pct >= 10)           return ['warn',   'Bajo'];
  return ['danger', 'Casi vacío'];
}

const iconMap = { ok: '', warn: '⚠', danger: '⛔', good: '' };
const badgeClass = { ok: 'badge-ok', warn: 'badge-warn', danger: 'badge-danger', good: 'badge-good' };

function updateMedidor() {
  const cap    = parseFloat(document.getElementById('mCap').value)    || 300;
  const maxPct = parseFloat(document.getElementById('mMaxPct').value) || 85;
  const precio = parseFloat(document.getElementById('mPrecio').value) || 0;
  const needle = parseInt(document.getElementById('mNeedle').value);
  const nombre = document.getElementById('mNombre').value || 'Tanque LP';

  // Etiquetas
  document.getElementById('mTankLabel').textContent  = nombre;
  document.getElementById('mNeedleOut').textContent  = needle + '%';
  document.getElementById('mPctLabel').textContent   = needle + '%';

  // Cálculos
  const litros    = Math.round((needle / 100) * cap);
  const maxLitros = Math.round((maxPct / 100) * cap);
  const disp      = Math.max(0, maxLitros - litros);
  const costo     = Math.round(disp * precio);

  document.getElementById('mLitros').textContent = litros + ' L';
  document.getElementById('mDisp').textContent   = disp + ' L';
  document.getElementById('mCosto').textContent  = '$' + costo.toLocaleString('es-MX');

  const [sc, st] = getStatus(needle, maxPct);
  document.getElementById('mEstado').innerHTML =
    `<span class="badge ${badgeClass[sc]}">${st}</span>`;

  // Rotar aguja SVG
  const rad = (pctToAngleDeg(needle) * Math.PI) / 180;
  const x2  = 160 + 115 * Math.sin(rad);
  const y2  = 155 - 115 * Math.cos(rad);
  document.getElementById('needleLine').setAttribute('x2', x2.toFixed(1));
  document.getElementById('needleLine').setAttribute('y2', y2.toFixed(1));

  // Arco verde (nivel actual, hasta maxPct)
  const fillDash = pctToDash(Math.min(needle, maxPct));
  document.getElementById('gaugeFill').setAttribute(
    'stroke-dasharray',
    `${fillDash.toFixed(1)} ${(ARC_LEN - fillDash).toFixed(1)}`
  );

  // Arco rojo (zona de peligro: de maxPct a 100%)
  const maxDash  = pctToDash(maxPct);
  const restDash = ARC_LEN - maxDash;
  document.getElementById('gaugeMax').setAttribute(
    'stroke-dasharray',
    `${restDash.toFixed(1)} ${maxDash.toFixed(1)}`
  );
  document.getElementById('gaugeMax').setAttribute(
    'stroke-dashoffset',
    `${(-maxDash).toFixed(1)}`
  );

  // Tabla de referencia
  const steps = [5,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,100];
  let html = '';
  steps.forEach(p => {
    const l  = Math.round((p / 100) * cap);
    const d  = Math.max(0, maxLitros - l);
    const c  = Math.round(d * precio);
    const [sc2, st2] = getStatus(p, maxPct);
    const rowClass = p === needle  ? 'active-row'
                   : p === maxPct ? 'max-row'
                   : '';
    html += `<tr class="${rowClass}">
      <td>${p}%</td>
      <td>${l} L</td>
      <td>${p <= maxPct ? d + ' L' : '—'}</td>
      <td>${p <= maxPct ? '$' + c.toLocaleString('es-MX') : '—'}</td>
      <td>${iconMap[sc2]} ${st2}</td>
    </tr>`;
  });
  document.getElementById('mTabla').innerHTML = html;
}

// Escuchar cambios en todos los inputs del medidor
['mCap','mMaxPct','mNombre','mPrecio','mNeedle'].forEach(id => {
  document.getElementById(id).addEventListener('input', updateMedidor);
});

// ── EXPORTAR CSV — HISTORIAL RECARGAS ─────────────────
document.getElementById('btnCSV').addEventListener('click', () => {
  const historial = JSON.parse(localStorage.getItem('gasHistorial') || '[]');
  if (historial.length === 0) { alert('No hay registros para exportar.'); return; }

  const headers = ['Fecha','Antes (%)','Despues (%)','Litros llenados','Esperado ($)','Cobrado ($)','Diferencia ($)'];
  const rows = historial.map(r => [
    r.fecha,
    r.antes,
    r.despues,
    r.litros,
    r.esperado,
    r.cobrado,
    r.diferencia
  ].map(v => '"' + String(v).replace(/"/g,'""') + '"').join(','));

  const csv = [headers.join(','), ...rows].join('\r\n');
  descargarCSV(csv, 'gas-tracker-recargas.csv');
});

// ── EXPORTAR CSV — ESTADÍSTICAS ────────────────────────
document.getElementById('btnCSVStats').addEventListener('click', () => {
  const stats = JSON.parse(localStorage.getItem('gasStats') || '[]');
  if (stats.length === 0) { alert('No hay consumos para exportar.'); return; }

  const headers = ['Fecha','Aguja inicio (%)','Aguja fin (%)','Dias','Litros consumidos','L/dia','L/semana','L/mes','$/dia','$/semana','$/mes','Dias restantes est.'];
  const rows = stats.map(s => [
    s.fecha, s.inicio, s.fin, s.dias,
    s.litrosTotales, s.porDia, s.porSemana, s.porMes,
    s.costoDia, s.costoSemana, s.costoMes, s.diasRestantes
  ].map(v => '"' + String(v).replace(/"/g,'""') + '"').join(','));

  const csv = [headers.join(','), ...rows].join('\r\n');
  descargarCSV(csv, 'gas-tracker-consumos.csv');
});

function descargarCSV(csv, nombre) {
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}

// ══════════════════════════════════════════════════════
// ESTADÍSTICAS — calcular consumo por período
// ══════════════════════════════════════════════════════
document.getElementById('btnCalcularStats').addEventListener('click', () => {
  const inicio = parseFloat(document.getElementById('stInicio').value);
  const fin    = parseFloat(document.getElementById('stFin').value);
  const dias   = parseFloat(document.getElementById('stDias').value);
  const cap    = parseFloat(document.getElementById('stCap').value) || 300;
  const precio = parseFloat(document.getElementById('stPrecio').value) || 0;

  if (isNaN(inicio) || isNaN(fin) || isNaN(dias)) {
    alert('Llena todos los campos para calcular.'); return;
  }
  if (fin >= inicio) {
    alert('La aguja fin debe ser menor que la de inicio (el gas bajó).'); return;
  }
  if (dias < 1) {
    alert('Los días deben ser al menos 1.'); return;
  }

  const litrosTotales = ((inicio - fin) / 100) * cap;
  const porDia        = litrosTotales / dias;
  const porSemana     = porDia * 7;
  const porMes        = porDia * 30;

  const costoDia      = porDia    * precio;
  const costoSemana   = porSemana * precio;
  const costoMes      = porMes    * precio;

  // Litros actuales restantes (desde aguja fin)
  const litrosRestantes = (fin / 100) * cap;
  const diasRestantes   = porDia > 0 ? Math.floor(litrosRestantes / porDia) : 0;

  // Fecha estimada de próxima recarga
  const fechaRecarga = new Date();
  fechaRecarga.setDate(fechaRecarga.getDate() + diasRestantes);
  const fechaStr = fechaRecarga.toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric' });

  // Mostrar resultados
  document.getElementById('stLitrosTotales').textContent  = litrosTotales.toFixed(1) + ' L';
  document.getElementById('stPorDia').textContent         = porDia.toFixed(2) + ' L';
  document.getElementById('stPorSemana').textContent      = porSemana.toFixed(1) + ' L';
  document.getElementById('stPorMes').textContent         = porMes.toFixed(1) + ' L';
  document.getElementById('stCostoDia').textContent       = '$' + costoDia.toFixed(2);
  document.getElementById('stCostoSemana').textContent    = '$' + costoSemana.toFixed(2);
  document.getElementById('stCostoMes').textContent       = '$' + costoMes.toFixed(2);
  document.getElementById('stDiasRestantes').textContent  = diasRestantes + ' días';
  document.getElementById('stFechaRecarga').textContent   = fechaStr;

  document.getElementById('stResultado').style.display = 'block';

  // Guardar temp para el botón guardar
  window._statTemp = {
    inicio, fin, dias, cap, precio,
    litrosTotales: litrosTotales.toFixed(2),
    porDia:        porDia.toFixed(2),
    porSemana:     porSemana.toFixed(2),
    porMes:        porMes.toFixed(2),
    costoDia:      costoDia.toFixed(2),
    costoSemana:   costoSemana.toFixed(2),
    costoMes:      costoMes.toFixed(2),
    diasRestantes
  };
});

// ── GUARDAR ESTADÍSTICA ────────────────────────────────
document.getElementById('btnGuardarStat').addEventListener('click', () => {
  if (!window._statTemp) return;
  const s = window._statTemp;
  const registro = {
    fecha         : new Date().toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric' }),
    inicio        : s.inicio,
    fin           : s.fin,
    dias          : s.dias,
    litrosTotales : s.litrosTotales,
    porDia        : s.porDia,
    porSemana     : s.porSemana,
    porMes        : s.porMes,
    costoDia      : s.costoDia,
    costoSemana   : s.costoSemana,
    costoMes      : s.costoMes,
    diasRestantes : s.diasRestantes
  };

  const stats = JSON.parse(localStorage.getItem('gasStats') || '[]');
  stats.unshift(registro);
  localStorage.setItem('gasStats', JSON.stringify(stats));
  renderStatsHistorial();
  alert('✅ Consumo guardado');
});

// ── RENDER HISTORIAL STATS ────────────────────────────
function renderStatsHistorial() {
  const stats      = JSON.parse(localStorage.getItem('gasStats') || '[]');
  const contenedor = document.getElementById('statsHistorial');

  if (stats.length === 0) {
    contenedor.innerHTML = '<p class="vacio">Sin registros de consumo aún.</p>';
    return;
  }

  contenedor.innerHTML = stats.map(s => `
    <div class="consumo-reg">
      <p class="fecha">📅 ${s.fecha} · ${s.inicio}% → ${s.fin}% en ${s.dias} días</p>
      <p>💧 Total consumido: <strong>${s.litrosTotales} L</strong></p>
      <div class="consumo-mini-grid">
        <div class="consumo-mini">
          <div class="consumo-mini-label">Por día</div>
          <div class="consumo-mini-val">${s.porDia} L</div>
        </div>
        <div class="consumo-mini">
          <div class="consumo-mini-label">Por semana</div>
          <div class="consumo-mini-val">${s.porSemana} L</div>
        </div>
        <div class="consumo-mini">
          <div class="consumo-mini-label">Por mes</div>
          <div class="consumo-mini-val">${s.porMes} L</div>
        </div>
        <div class="consumo-mini">
          <div class="consumo-mini-label">$/día</div>
          <div class="consumo-mini-val">$${s.costoDia}</div>
        </div>
        <div class="consumo-mini">
          <div class="consumo-mini-label">$/semana</div>
          <div class="consumo-mini-val">$${s.costoSemana}</div>
        </div>
        <div class="consumo-mini">
          <div class="consumo-mini-label">$/mes</div>
          <div class="consumo-mini-val">$${s.costoMes}</div>
        </div>
      </div>
    </div>
  `).join('');
}

// ── BORRAR ESTADÍSTICAS ────────────────────────────────
document.getElementById('btnLimpiarStats').addEventListener('click', () => {
  if (confirm('¿Borrar todos los consumos guardados?')) {
    localStorage.removeItem('gasStats');
    renderStatsHistorial();
  }
});


// ══════════════════════════════════════════════════════
// JORNADAS — registro de horas del horno
// ══════════════════════════════════════════════════════

// Poner fecha de hoy por defecto
(function() {
  const hoy = new Date().toISOString().split('T')[0];
  const fFecha = document.getElementById('jFecha');
  if (fFecha) fFecha.value = hoy;
})();

// Calcular duración en tiempo real
['jInicio','jFin'].forEach(id => {
  document.getElementById(id).addEventListener('change', calcularDuracionPreview);
});

function calcularDuracionPreview() {
  const inicio = document.getElementById('jInicio').value;
  const fin    = document.getElementById('jFin').value;
  if (!inicio || !fin) return;

  const minutos = calcularMinutos(inicio, fin);
  if (minutos <= 0) return;

  const wrap = document.getElementById('jDuracionWrap');
  wrap.style.display = 'flex';
  document.getElementById('jDuracion').textContent = formatDuracion(minutos);
}

function calcularMinutos(inicio, fin) {
  const [hi, mi] = inicio.split(':').map(Number);
  const [hf, mf] = fin.split(':').map(Number);
  return (hf * 60 + mf) - (hi * 60 + mi);
}

function formatDuracion(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return m + ' min';
  return h + 'h ' + (m > 0 ? m + 'min' : '');
}

// Guardar jornada
document.getElementById('btnGuardarJornada').addEventListener('click', () => {
  const fecha  = document.getElementById('jFecha').value;
  const inicio = document.getElementById('jInicio').value;
  const fin    = document.getElementById('jFin').value;
  const notas  = document.getElementById('jNotas').value.trim();

  if (!fecha || !inicio || !fin) {
    alert('Llena fecha, hora de encendido y hora de apagado.'); return;
  }

  const minutos = calcularMinutos(inicio, fin);
  if (minutos <= 0) {
    alert('La hora de apagado debe ser mayor que la de encendido.'); return;
  }

  const jornada = {
    id        : Date.now().toString(),
    fecha,
    inicio,
    fin,
    minutos,
    notas,
    creadoEn  : new Date().toISOString()
  };

  const jornadas = JSON.parse(localStorage.getItem('gasJornadas') || '[]');
  jornadas.unshift(jornada);
  localStorage.setItem('gasJornadas', JSON.stringify(jornadas));

  // Limpiar form
  document.getElementById('jInicio').value = '';
  document.getElementById('jFin').value    = '';
  document.getElementById('jNotas').value  = '';
  document.getElementById('jDuracionWrap').style.display = 'none';

  renderJornadas();
  alert('✅ Jornada guardada');
});

// Render lista de jornadas
function renderJornadas() {
  const jornadas   = JSON.parse(localStorage.getItem('gasJornadas') || '[]');
  const contenedor = document.getElementById('jornadasHistorial');
  const resumen    = document.getElementById('jornadasResumen');

  if (jornadas.length === 0) {
    contenedor.innerHTML = '<p class="vacio">Sin jornadas registradas aún.</p>';
    resumen.style.display = 'none';
    return;
  }

  contenedor.innerHTML = jornadas.map(j => `
    <div class="jornada-reg">
      <div class="jornada-header">
        <span class="fecha">📅 ${j.fecha}</span>
        <span class="jornada-dur">${formatDuracion(j.minutos)}</span>
      </div>
      <div class="jornada-body">
        🕐 ${j.inicio} → ${j.fin}
        ${j.notas ? '<br>📝 ' + j.notas : ''}
      </div>
    </div>
  `).join('');

  // Resumen
  const totalMin   = jornadas.reduce((s, j) => s + j.minutos, 0);
  const totalHoras = totalMin / 60;
  const promedio   = totalHoras / jornadas.length;
  // Estimar horas/semana usando últimas 4 semanas si hay datos
  const horasSemana = promedio * 4; // 4 jornadas/semana por defecto del doc

  document.getElementById('jrTotal').textContent   = jornadas.length + ' jornadas';
  document.getElementById('jrHoras').textContent   = totalHoras.toFixed(1) + ' h';
  document.getElementById('jrPromedio').textContent = promedio.toFixed(1) + ' h';
  document.getElementById('jrSemana').textContent  = horasSemana.toFixed(1) + ' h';
  resumen.style.display = 'block';
}

// Borrar jornadas
document.getElementById('btnLimpiarJornadas').addEventListener('click', () => {
  if (confirm('¿Borrar todas las jornadas?')) {
    localStorage.removeItem('gasJornadas');
    renderJornadas();
  }
});

// Exportar CSV jornadas
document.getElementById('btnCSVJornadas').addEventListener('click', () => {
  const jornadas = JSON.parse(localStorage.getItem('gasJornadas') || '[]');
  if (jornadas.length === 0) { alert('No hay jornadas para exportar.'); return; }

  const headers = ['Fecha','Inicio','Fin','Minutos','Horas','Notas'];
  const rows = jornadas.map(j => [
    j.fecha, j.inicio, j.fin, j.minutos,
    (j.minutos/60).toFixed(2), j.notas || ''
  ].map(v => '"' + String(v).replace(/"/g,'""') + '"').join(','));

  const csv = [headers.join(','), ...rows].join('\r\n');
  descargarCSV(csv, 'gas-tracker-jornadas.csv');
});

// ── INICIALIZAR ──────────────────────────────────────
renderHistorial();
renderStatsHistorial();
renderJornadas();
