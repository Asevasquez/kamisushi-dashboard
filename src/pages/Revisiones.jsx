import React, { useState, useEffect, useRef, useContext, createContext } from 'react';
import {
  Box, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TablePagination, Chip, IconButton,
  TextField, MenuItem, Grid, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, Typography, CircularProgress,
  Divider, Tooltip, Tabs, Tab, LinearProgress, ImageList,
  ImageListItem, Accordion, AccordionSummary, AccordionDetails,
  Autocomplete, Checkbox, createFilterOptions, Popper,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  PictureAsPdf as PdfIcon,
  ExpandMore as ExpandMoreIcon,
  Cancel as CancelIcon,
  Image as ImageIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { es } from 'date-fns/locale';
import api from '../services/api';
import { useTheme, alpha, lighten } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE = 'https://supervision-back.vertigs.net';

// ─── Diccionario de preguntas ─────────────────────────────
const PREGUNTAS = {
  'SC-01': '¿El local cumple con la presentación y estado físico?',
  'SC-02': '¿Hay presencia del encargado en el local?',
  'SC-03': '¿Utilizan correctamente los discursos de persuasión de agua PCM?',
  'SC-04': '¿Cumple con el protocolo de atención al cliente?',
  'SC-05': '¿Cumple con persuasión de promociones LUX? — Presencial',
  'SC-06': '¿Cumple con persuasión de promociones LUX? — Llamadas',
  'SC-07': '¿Cumple con persuasión de promociones LUX? — WhatsApp',
  'SC-08': '¿Cuenta con publicidad física vigente y en buen estado?',
  'SC-09': '¿Se realiza el ofrecimiento de adicionales?',
  'SC-10': '¿Tiene respuestas rápidas en WhatsApp Business?',
  'SC-11': '¿Tiene promociones vigentes y actualizadas?',
  'SC-12': 'Cuenta con la cuenta de Whatsapp verificado',
  'SC-13': '¿Tiene contactos de clientes guardados correctamente?',
  'SC-14': '¿Existe conocimiento de carta por parte del equipo?',
  'SC-15': '¿Cuentan con equipos operativos?',
  'SC-16': 'Ruta de flyers realizada (menos de 2 días)',
  'SC-17': '¿Cumple con el protocolo de empaque?',
  'CF-01': '¿Realizan el lavado de arroz correctamente?',
  'CF-02': '¿Realizan el aliño del arroz correctamente?',
  'CF-03': '¿Realizan la cocción del arroz correctamente?',
  'CF-04': '¿Se encuentra el mise en place en condiciones adecuadas?',
  'CF-05': '¿Cumple con los gramajes estándar y control de calidad?',
  'CF-06': '¿Se realiza la rotulación de salsas y preparaciones?',
  'CF-07': '¿Cuenta con plaquetas con gramaje adecuado?',
  'CF-09': '¿Realizan correctamente la dilución de antioxidante?',
  'CF-10': '¿Realizan el lavado y almacenamiento de verduras correctamente?',
  'CF-11': '¿Se mantiene control de temperatura en refrigeración?',
  'CF-12': '¿Se realiza la descongelación correcta de pollo y reineta?',
  'CF-13': '¿Se realiza correctamente el Ceviche?',
  'CF-14': '¿Se realiza correctamente el sellado de rollos (no fritos)?',
  'CC-01': '¿Se realiza correctamente el batido del huevo?',
  'CC-02': '¿Se realiza correctamente el proceso de apanado?',
  'CC-03': '¿Se mantiene el control de temperatura de la freidora?',
  'CC-04': '¿Se realiza correctamente el sellado de puntas en rolls fritos?',
  'CC-05': '¿Se realiza correctamente el control de grumos?',
  'CC-06': '¿Se usan correctamente las tablas de cortar?',
  'CC-07': 'Estandarización de cortes del roll',
  'CC-08': '¿Se realiza afilado y mantenimiento de cuchillos?',
  'CC-09': '¿Se realiza correctamente el aliñado del pollo?',
  'CC-10': '¿Cumple con la elaboración correcta de recetas de salsas?',
  'CC-11': 'Calidad y estado del aceite de fritura',
  'CC-12': '¿Presentan dudas en elaboraciones básicas o complejas?',
  'CC-13': '¿La campana extractora está operativa y limpia?',
  'CC-14': '¿Se realiza limpieza diaria y profunda de las áreas?',
  'CC-15': '¿Se realiza la limpieza y sanitización del área de trabajo?',
  'CC-16': '¿Utilizan elementos de protección e higiene personal?',
};

const getCategoriaColor = (categoria) => {
  const map = { 'EXCELENTE': 'success', 'MUY BUENO': 'success', 'BUENO': 'primary', 'REGULAR': 'warning', 'MALO': 'error', 'PÉSIMO': 'error' };
  return map[categoria] || 'default';
};

const getPorcentajeColor = (p) => {
  if (p >= 95) return '#4caf50';
  if (p >= 80) return '#2196f3';
  if (p >= 70) return '#ff9800';
  if (p >= 60) return '#f44336';
  return '#d32f2f';
};

const getImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('data:image')) return url;  // base64 directo
  if (url.startsWith('http')) return url;
  if (url.startsWith('/uploads')) return `${API_BASE}${url}`;
  return null;
};

function FotoItem({ src, alt }) {
  const [open, setOpen] = useState(false);
  const url = getImageUrl(src);
  if (!url) return null;
  return (
    <>
      <ImageListItem onClick={() => setOpen(true)}
        sx={{ cursor: 'pointer', borderRadius: 1, overflow: 'hidden', border: '2px solid #eee',
          '&:hover': { borderColor: '#d32f2f', transform: 'scale(1.02)', transition: 'all 0.2s' } }}>
        <img src={url} alt={alt} style={{ width: '100%', height: 100, objectFit: 'cover' }} />
      </ImageListItem>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md">
        <DialogContent sx={{ p: 0 }}>
          <img src={url} alt={alt} style={{ width: '100%', maxHeight: '80vh', objectFit: 'contain' }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cerrar</Button>
          <Button href={url} target="_blank" variant="contained" sx={{ bgcolor: '#d32f2f' }}>Abrir en nueva pestaña</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

function SeccionDetalle({ titulo, respuestas, color, isDark = false }) {
  const items = Object.entries(respuestas || {});
  const cumplidos = items.filter(([, v]) => v.cumple === true).length;
  const total = items.length;
  const pct = total > 0 ? (cumplidos / total) * 100 : 0;
  const incumplidos = items.filter(([, v]) => v.cumple === false);
  const todasFotos = items.flatMap(([id, v]) => (v.fotos || []).map(f => ({ id, foto: f })));

  return (
    <Accordion defaultExpanded={incumplidos.length > 0}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ bgcolor: color + '15' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
          <Typography fontWeight={700} sx={{ color }}>{titulo}</Typography>
          <Chip label={`${cumplidos}/${total}`} size="small" />
          <Box sx={{ flex: 1, mx: 2 }}>
            <LinearProgress variant="determinate" value={pct} sx={{ height: 8, borderRadius: 4,
              '& .MuiLinearProgress-bar': { bgcolor: getPorcentajeColor(pct) } }} />
          </Box>
          <Typography fontWeight={700} sx={{ color: getPorcentajeColor(pct) }}>{pct.toFixed(0)}%</Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        {todasFotos.length > 0 && (
          <Box mb={2}>
            <Typography variant="caption" color="textSecondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <ImageIcon fontSize="small" /> {todasFotos.length} imagen(es) de evidencia
            </Typography>
            <ImageList cols={4} gap={8} sx={{ mt: 1 }}>
              {todasFotos.map(({ id, foto }, i) => <FotoItem key={i} src={foto} alt={`Evidencia ${id}`} />)}
            </ImageList>
          </Box>
        )}
        {incumplidos.length === 0 ? (
          <Typography color="success.main" variant="body2">✅ Sin incumplimientos en esta sección</Typography>
        ) : (
          incumplidos.map(([id, v]) => (
            <Box key={id} sx={{ mb: 1.5, p: 2, bgcolor: isDark ? '#2d1515' : '#fff5f5', borderRadius: 1, borderLeft: '3px solid #d32f2f' }}>
              <Box display="flex" alignItems="flex-start" gap={1} mb={0.5}>
                <CancelIcon fontSize="small" color="error" sx={{ mt: 0.3, flexShrink: 0 }} />
                <Box>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="caption" fontWeight={800} color="error"
                      sx={{ bgcolor: '#fee2e2', px: 0.8, py: 0.1, borderRadius: 1 }}>
                      {id}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.primary" fontWeight={500} sx={{ mt: 0.3 }}>
                    {PREGUNTAS[id] || id}
                  </Typography>
                </Box>
              </Box>
              {v.observacion && (
                <Box sx={{ ml: 3.5, mt: 0.5, p: 1, bgcolor: isDark ? '#1a1a1a' : '#fff', borderRadius: 1, border: `1px solid ${isDark ? '#5d2020' : '#fecaca'}` }}>
                  <Typography variant="caption" color="error" fontWeight={600}>Observación: </Typography>
                  <Typography variant="caption" color="textSecondary">{v.observacion}</Typography>
                </Box>
              )}
              {v.fotos?.length > 0 && (
                <ImageList cols={4} gap={4} sx={{ mt: 1, ml: 3.5 }}>
                  {v.fotos.map((f, i) => <FotoItem key={i} src={f} alt={`${id} foto ${i + 1}`} />)}
                </ImageList>
              )}
            </Box>
          ))
        )}
      </AccordionDetails>
    </Accordion>
  );
}

// ─── Compromisos de la revisión (pestaña del detalle) ────────────────────────
// "max" = cupo de cada sección (3, 3 y 5): se muestra como "2/5" junto al nombre
const SECCIONES_COMP = [
  { key: 'servicioCliente', label: 'Servicio al Cliente', max: 3 },
  { key: 'cocina', label: 'Cocina', max: 3 },
  { key: 'general', label: 'Generales', max: 5 },
];
const ESTADO_COMP = {
  abierto: { label: 'Abierto', color: '#0a4a8a' },
  en_revision: { label: 'En revisión', color: '#8a5200' },
  vencido: { label: 'Vencido', color: '#a40000' },
  cerrado: { label: 'Cerrado', color: '#1b6b28' },
};
const fmtFechaComp = (str) => {
  if (!str) return '—';
  const [y, m, d] = String(str).slice(0, 10).split('-');
  return `${d}-${m}-${y}`;
};

function CompromisosDeRevision({ compromisos, esBorrador, puedeVerSeguimiento, onVer }) {
  const theme = useTheme();
  const dark = theme.palette.mode === 'dark';
  const tono = (c) => (dark ? lighten(c, 0.55) : c);
  const fondo = (c) => alpha(c, dark ? 0.28 : 0.13);
  const lista = compromisos || [];

  if (lista.length === 0) {
    return (
      <Box textAlign="center" py={4}>
        <Typography color="textSecondary">Esta revisión no tiene compromisos.</Typography>
      </Box>
    );
  }

  const conteo = {};
  lista.forEach((c) => { conteo[c.estadoVisible] = (conteo[c.estadoVisible] || 0) + 1; });

  return (
    <Box>
      <Box display="flex" flexWrap="wrap" alignItems="center" gap={1} mb={2}>
        {Object.keys(ESTADO_COMP).filter((k) => conteo[k]).map((k) => (
          <Chip key={k} size="small" label={`${conteo[k]} ${ESTADO_COMP[k].label.toLowerCase()}${conteo[k] > 1 && k !== 'en_revision' ? 's' : ''}`}
            sx={{ bgcolor: fondo(ESTADO_COMP[k].color), color: tono(ESTADO_COMP[k].color), fontWeight: 700 }} />
        ))}
      </Box>
      {esBorrador && (
        <Paper variant="outlined" sx={{ p: 1.5, mb: 2 }}>
          <Typography variant="body2" color="textSecondary">
            Revisión en borrador: los compromisos recién se activan y empiezan su seguimiento cuando se finaliza.
          </Typography>
        </Paper>
      )}
      {SECCIONES_COMP.map((sec) => {
        const items = lista.filter((c) => c.seccion === sec.key);
        if (items.length === 0) return null;
        return (
          <Box key={sec.key} mb={2.5}>
            <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.5, color: 'text.secondary', mb: 1 }}>
              {sec.label.toUpperCase()} · {items.length}/{sec.max}
            </Typography>
            <Box display="flex" flexDirection="column" gap={1}>
              {items.map((c, i) => {
                const e = ESTADO_COMP[c.estadoVisible] || ESTADO_COMP.abierto;
                return (
                  <Paper key={c._id || c.clientId} variant="outlined" sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1.75, flexWrap: 'wrap' }}>
                    <Box sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: 'text.primary', color: 'background.paper', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {i + 1}
                    </Box>
                    <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
                      <Typography sx={{ fontSize: 14, lineHeight: 1.4 }}>{c.texto}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        Responsable: {c.responsableNombre || '—'} · Vence {fmtFechaComp(c.fechaLimite)}
                      </Typography>
                    </Box>
                    <Chip size="small" label={e.label} sx={{ bgcolor: fondo(e.color), color: tono(e.color), fontWeight: 700 }} />
                    {puedeVerSeguimiento && !esBorrador && (
                      <Button size="small" sx={{ fontWeight: 700 }} onClick={() => onVer(c._id)}>Ver seguimiento</Button>
                    )}
                  </Paper>
                );
              })}
            </Box>
          </Box>
        );
      })}
      <Typography variant="caption" color="textSecondary">
        Las evidencias y el historial completo están en la página Compromisos Revisión.
      </Typography>
    </Box>
  );
}

// ─── Hora de inicio y fin de la revisión ────────────────────────────────────
// Una revisión no debería durar más de 12 h. Si pasa (o el fin quedó antes del inicio),
// lo normal es que sea un dato anterior a la corrección de inicio/fin (se pisaba al editar
// o al retomar un borrador): se muestra marcado para revisar, no como un dato confiable.
const MAX_DURACION_FIABLE_MIN = 12 * 60;
function analizarDuracion(geo) {
  const i = geo?.inicio?.timestamp;
  const f = geo?.fin?.timestamp;
  if (!i || !f) return null;
  const min = Math.round((new Date(f) - new Date(i)) / 60000);
  if (isNaN(min)) return null;
  const abs = Math.abs(min);
  return { minutos: min, texto: `${Math.floor(abs / 60)}h ${abs % 60}m`, negativa: min < 0, larga: min > MAX_DURACION_FIABLE_MIN };
}
// Días de calendario entre el inicio y el fin (0 = mismo día), para no confundir "09:20" de otro día.
function diasEntreMarcas(geo) {
  const i = geo?.inicio?.timestamp;
  const f = geo?.fin?.timestamp;
  if (!i || !f) return 0;
  const a = new Date(i); a.setHours(0, 0, 0, 0);
  const b = new Date(f); b.setHours(0, 0, 0, 0);
  return Math.round((b - a) / 86400000);
}
const fmtMarca = (ts) => (ts
  ? new Date(ts).toLocaleString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  : '—');

function TarjetaMarca({ titulo, icono, colorBorde, fondoIcono, punto }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, borderTop: `3px solid ${colorBorde}` }}>
      <Box display="flex" alignItems="center" gap={1} mb={1.5}>
        <Box sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: fondoIcono, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography fontSize={14}>{icono}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="textSecondary">{titulo}</Typography>
          <Typography variant="body2" fontWeight={600}>{fmtMarca(punto.timestamp)}</Typography>
        </Box>
      </Box>
      {punto.latitude ? (
        <>
          <Typography variant="caption" color="textSecondary" display="block">Coordenadas</Typography>
          <Typography variant="body2" fontWeight={500} sx={{ fontFamily: 'monospace' }}>
            {Number(punto.latitude).toFixed(6)}, {Number(punto.longitude).toFixed(6)}
          </Typography>
          {punto.accuracy && (
            <Typography variant="caption" color="textSecondary" display="block" mt={0.5}>
              Precisión: ±{Math.round(punto.accuracy)}m
            </Typography>
          )}
          <Button size="small" variant="outlined" sx={{ mt: 1.5, fontSize: 11 }}
            href={`https://www.google.com/maps?q=${punto.latitude},${punto.longitude}`} target="_blank">
            Ver en Google Maps
          </Button>
        </>
      ) : (
        <Typography variant="caption" color="textSecondary">Sin ubicación: el celular no entregó coordenadas, solo la hora.</Typography>
      )}
    </Paper>
  );
}

// ─── Filtro de locales: selección múltiple con buscador ─────────────────────
const CtxFiltroLocales = createContext(null);

const sinTildes = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Se busca solo por el nombre del local (si también contara la ciudad, "san" traería todos los de Santiago)
const filtrarLocales = createFilterOptions({ ignoreAccents: true, stringify: (l) => l.nombre || '' });

// Pone en negrita la parte del nombre que coincide con lo escrito
function resaltar(nombre, texto) {
  const buscado = sinTildes(texto).trim();
  if (!buscado) return nombre;
  const i = sinTildes(nombre).indexOf(buscado);
  if (i < 0) return nombre;
  return <>{nombre.slice(0, i)}<strong>{nombre.slice(i, i + buscado.length)}</strong>{nombre.slice(i + buscado.length)}</>;
}

// La lista desplegable no debe depender del ancho del campo: en una pantalla o una columna angosta el campo es
// pequeño y la lista heredaba ese ancho (ilegible). Se pide un ancho mínimo propio, sin pasarse del ancho de la pantalla.
function PopperLocales(props) {
  return <Popper {...props} placement="bottom-start" style={{ ...props.style, width: 'fit-content', minWidth: 'min(340px, 92vw)', maxWidth: '92vw' }} />;
}

// Lista desplegable: arriba "N de M locales" + seleccionar todos los resultados; abajo, cuántos hay elegidos
const PaperLocales = React.forwardRef(function PaperLocales({ children, ...props }, ref) {
  const ctx = useContext(CtxFiltroLocales);
  if (!ctx) return <Paper ref={ref} {...props}>{children}</Paper>;
  const visibles = ctx.visiblesRef.current || [];
  const elegidos = new Set(ctx.value.map((l) => l._id));
  const faltan = visibles.filter((l) => !elegidos.has(l._id));
  const sinPerderFoco = (e) => e.preventDefault(); // que tocar un botón no cierre la lista
  return (
    <Paper ref={ref} {...props}>
      <Box onMouseDown={sinPerderFoco} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.5, px: 1.75, py: 0.75, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary">{visibles.length} de {ctx.total} locales</Typography>
        <Button size="small" disabled={faltan.length === 0} onClick={() => ctx.agregar(faltan)} sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
          {visibles.length === ctx.total ? 'Seleccionar todos' : `Seleccionar los ${visibles.length} resultados`}
        </Button>
      </Box>
      {children}
      <Box onMouseDown={sinPerderFoco} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.5, px: 1.75, py: 0.75, borderTop: 1, borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary">
          {ctx.value.length === 0 ? 'Ningún local elegido: se muestran todos' : `${ctx.value.length} ${ctx.value.length === 1 ? 'local elegido' : 'locales elegidos'}`}
        </Typography>
        <Button size="small" disabled={ctx.value.length === 0} onClick={ctx.limpiar} sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Limpiar selección</Button>
      </Box>
    </Paper>
  );
});

function FiltroLocales({ locales, value, onChange }) {
  const visiblesRef = useRef(locales);
  const [texto, setTexto] = useState('');
  const ctx = {
    visiblesRef, value, total: locales.length,
    agregar: (lista) => {
      const ya = new Set(value.map((l) => l._id));
      onChange([...value, ...lista.filter((l) => !ya.has(l._id))]);
    },
    limpiar: () => onChange([]),
  };
  return (
    <CtxFiltroLocales.Provider value={ctx}>
      <Autocomplete
        multiple disableCloseOnSelect fullWidth size="small" limitTags={3}
        options={locales} value={value}
        getOptionLabel={(l) => l.nombre || ''}
        isOptionEqualToValue={(a, b) => a._id === b._id}
        filterOptions={(opciones, estado) => { const r = filtrarLocales(opciones, estado); visiblesRef.current = r; return r; }}
        onChange={(_, v) => onChange(v)}
        // lo escrito se conserva al marcar un local (para marcar varios del mismo grupo) y se limpia al salir
        inputValue={texto}
        onInputChange={(_, v, motivo) => { if (motivo === 'input') setTexto(v); else if (motivo === 'clear' || motivo === 'blur') setTexto(''); }}
        renderOption={(props, option, { selected }) => {
          const { key, ...resto } = props;
          return (
            <li key={key} {...resto}>
              <Checkbox size="small" checked={selected} sx={{ mr: 1, p: 0.5 }} tabIndex={-1} disableRipple />
              <Box sx={{ flex: 1, minWidth: 0, wordBreak: 'break-word' }}>{resaltar(option.nombre || '', texto)}</Box>
              {option.ciudad && <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>{option.ciudad}</Typography>}
            </li>
          );
        }}
        renderInput={(params) => <TextField {...params} label="Locales" placeholder={value.length ? '' : 'Todos los locales'} />}
        slots={{ paper: PaperLocales, popper: PopperLocales }}
        noOptionsText="Ningún local coincide con lo escrito"
        clearText="Quitar todos los locales" openText="Abrir la lista de locales" closeText="Cerrar la lista"
        getLimitTagsText={(mas) => `+${mas}`}
      />
    </CtxFiltroLocales.Provider>
  );
}

// ─── Observaciones de la revisión (pestaña del detalle) ──────────────────────
// Reúne todas las observaciones: las de cada pregunta, las generales de cada sección y los comentarios generales
const SECCIONES_OBS = [
  { key: 'servicioCliente', label: 'Servicio al Cliente', peso: 40, color: '#2196f3', etiquetaGeneral: 'Observaciones principales', general: (r) => r.servicioCliente?.observacionesPrincipales },
  { key: 'cuartoFrio', label: 'Cuarto Frío', peso: 30, color: '#4caf50', etiquetaGeneral: 'Observaciones generales', general: (r) => r.cuartoFrio?.observacionesGenerales },
  { key: 'cuartoCaliente', label: 'Cuarto Caliente', peso: 30, color: '#ff9800', etiquetaGeneral: 'Observaciones generales', general: (r) => r.cuartoCaliente?.observacionesGenerales },
];
const hayTexto = (t) => typeof t === 'string' && t.trim() !== '';
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const unir = (partes) => (partes.length <= 1 ? partes.join('') : `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`);

function listarObservaciones(rev) {
  if (!rev) return [];
  const grupos = SECCIONES_OBS.map((s) => {
    const items = Object.entries(rev[s.key]?.respuestas || {})
      .filter(([, v]) => v && hayTexto(v.observacion))
      .sort(([a], [b]) => a.localeCompare(b, 'es', { numeric: true }))
      .map(([id, v]) => ({ tipo: 'pregunta', id, cumple: v.cumple, texto: v.observacion.trim() }));
    const general = s.general(rev);
    if (hayTexto(general)) items.push({ tipo: 'general', etiqueta: s.etiquetaGeneral, texto: general.trim() });
    return { key: s.key, label: s.label, peso: s.peso, color: s.color, items };
  });
  const comentario = hayTexto(rev.comentariosGenerales) ? [{ tipo: 'general', etiqueta: 'Comentarios generales', texto: rev.comentariosGenerales.trim() }] : [];
  grupos.push({ key: 'generales', label: 'Generales de la revisión', peso: null, color: '#78909c', items: comentario });
  return grupos.filter((g) => g.items.length > 0);
}

function TabObservaciones({ grupos, isDark }) {
  const [filtro, setFiltro] = useState('todas');
  const c = isDark
    ? { card: '#262626', borde: '#3a3a3a', cita: '#303030', citaTxt: '#e0e0e0', malo: '#ffb4ab', maloBg: '#4a1f1f', bueno: '#a5d6a7', buenoBg: '#1f3d24', tag: '#e1e8eb', tagBg: '#37474f', selBg: '#ff8a80', selTxt: '#1e1e1e', noBorde: '#5a5a5a', noTxt: '#e0e0e0', cnt: '#3a3a3a', cntSel: 'rgba(0,0,0,0.15)' }
    : { card: '#ffffff', borde: '#e0e0e0', cita: '#f5f5f5', citaTxt: '#333333', malo: '#b71c1c', maloBg: '#fdecea', bueno: '#1b5e20', buenoBg: '#e8f5e9', tag: '#37474f', tagBg: '#eceff1', selBg: '#d32f2f', selTxt: '#ffffff', noBorde: '#bdbdbd', noTxt: '#333333', cnt: '#eeeeee', cntSel: 'rgba(255,255,255,0.25)' };

  const total = grupos.reduce((n, g) => n + g.items.length, 0);
  if (total === 0) {
    return (
      <Box textAlign="center" py={6}>
        <Typography variant="h6" fontWeight={500}>Esta revisión no tiene observaciones</Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1, maxWidth: 480, mx: 'auto' }}>
          Las observaciones que escribe el supervisor en las preguntas y en cada sección aparecen aquí, agrupadas por sección.
        </Typography>
      </Box>
    );
  }

  const visibles = filtro === 'todas' ? grupos : grupos.filter((g) => g.key === filtro);
  const mostradas = visibles.reduce((n, g) => n + g.items.length, 0);
  const dePregunta = grupos.reduce((n, g) => n + g.items.filter((i) => i.tipo === 'pregunta').length, 0);
  const deSeccion = grupos.filter((g) => g.key !== 'generales').reduce((n, g) => n + g.items.filter((i) => i.tipo === 'general').length, 0);
  const comentario = grupos.filter((g) => g.key === 'generales').reduce((n, g) => n + g.items.length, 0);
  const desglose = unir([
    dePregunta > 0 && `${dePregunta} ${dePregunta === 1 ? 'de pregunta' : 'de preguntas'}`,
    deSeccion > 0 && `${deSeccion} ${deSeccion === 1 ? 'general de sección' : 'generales de sección'}`,
    comentario > 0 && `${comentario} ${comentario === 1 ? 'comentario general' : 'comentarios generales'}`,
  ].filter(Boolean));
  const etiquetaFiltro = grupos.find((g) => g.key === filtro)?.label;

  const pildora = (key, label, n, punto) => {
    const sel = filtro === key;
    return (
      <Chip key={key} clickable aria-pressed={sel} aria-label={`${label}: ${plural(n, 'observación', 'observaciones')}`} onClick={() => setFiltro(key)} variant={sel ? 'filled' : 'outlined'}
        icon={punto ? <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: punto, ml: '10px !important' }} /> : undefined}
        label={
          <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
            {label}
            <Box component="span" sx={{ fontSize: 12, fontWeight: 700, px: 0.9, borderRadius: 3, bgcolor: sel ? c.cntSel : c.cnt }}>{n}</Box>
          </Box>
        }
        sx={{ height: 36, fontSize: 14, fontWeight: 500, borderRadius: 5, ...(sel ? { bgcolor: c.selBg, color: c.selTxt, '&:hover': { bgcolor: c.selBg } } : { color: c.noTxt, borderColor: c.noBorde }) }} />
    );
  };

  return (
    <Box>
      <Typography variant="body2" color="textSecondary">
        {filtro === 'todas'
          ? `${plural(total, 'observación', 'observaciones')} en esta revisión: ${desglose}`
          : `Mostrando ${mostradas} de ${total} observaciones · ${etiquetaFiltro}`}
      </Typography>
      <Box role="group" aria-label="Filtrar observaciones por sección" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
        {pildora('todas', 'Todas', total)}
        {grupos.map((g) => pildora(g.key, g.label.replace(' de la revisión', ''), g.items.length, g.color))}
      </Box>

      {visibles.map((g) => (
        <Box key={g.key} sx={{ mt: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, pb: 1, borderBottom: 1, borderColor: 'divider' }}>
            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: g.color }} />
            <Typography component="h3" variant="subtitle1" fontWeight={700}>{g.label}</Typography>
            {g.peso != null && <Typography variant="body2" color="textSecondary">({g.peso}%)</Typography>}
            <Typography variant="body2" color="textSecondary" sx={{ ml: 'auto' }}>{plural(g.items.length, 'observación', 'observaciones')}</Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, mt: 1.25 }}>
            {g.items.map((it, i) => (
              <Paper key={`${g.key}-${it.id || it.etiqueta}-${i}`} variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: c.card, borderColor: c.borde }}>
                <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.25 }}>
                  {it.tipo === 'pregunta' ? (
                    <>
                      <Typography component="span" sx={{ fontSize: 12, fontWeight: 700, color: c.malo, bgcolor: c.maloBg, px: 1, py: 0.25, borderRadius: 1 }}>{it.id}</Typography>
                      <Typography variant="body2" fontWeight={500}>{PREGUNTAS[it.id] || it.id}</Typography>
                      {it.cumple === false && <Chip size="small" label="No cumple" sx={{ ml: 'auto', fontWeight: 700, color: c.malo, bgcolor: c.maloBg }} />}
                      {it.cumple === true && <Chip size="small" label="Cumple" sx={{ ml: 'auto', fontWeight: 700, color: c.bueno, bgcolor: c.buenoBg }} />}
                    </>
                  ) : (
                    <>
                      <Typography component="span" sx={{ fontSize: 12, fontWeight: 700, color: c.tag, bgcolor: c.tagBg, px: 1, py: 0.25, borderRadius: 1 }}>General</Typography>
                      <Typography variant="body2" fontWeight={500}>{it.etiqueta}</Typography>
                    </>
                  )}
                </Box>
                <Box sx={{ mt: 1.25, px: 1.5, py: 1.25, borderRadius: 1.5, bgcolor: c.cita, color: c.citaTxt, fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                  {it.tipo === 'pregunta' && <Box component="span" sx={{ fontWeight: 700, color: c.malo }}>Observación: </Box>}
                  {it.texto}
                </Box>
              </Paper>
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

export default function Revisiones() {
  const [revisiones, setRevisiones] = useState([]);
  const [locales, setLocales] = useState([]);
  const [supervisores, setSupervisores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(null);
  const [finalizandoId, setFinalizandoId] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({ localIds: [], supervisorId: '', fechaInicio: null, fechaFin: null });
  const [total, setTotal] = useState(0);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });
  const [detailDialog, setDetailDialog] = useState({ open: false, revision: null });
  const [tabDetalle, setTabDetalle] = useState(0);
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  useEffect(() => { loadData(); }, []);
  useEffect(() => { setPage(0); }, [filters]);
  useEffect(() => { loadRevisiones(); }, [filters, page, rowsPerPage]);

  const loadData = async () => {
    try {
      const [localesRes, supervisoresRes] = await Promise.all([
        api.get('/locales/activos'),
        // Separado con su propio catch: si /supervisores sigue restringido a
        // master/gerencia en el backend, esto no debe romper la carga de
        // locales para las demás personas.
        api.get('/supervisores').catch(() => ({ data: [] })),
      ]);
      setLocales(localesRes.data);
      setSupervisores(supervisoresRes.data);
    } catch (error) { console.error(error); }
  };

  const loadRevisiones = async () => {
    setLoading(true);
    try {
      const params = { page: page + 1, limit: rowsPerPage };
      if (filters.localIds.length > 0) params.localIds = filters.localIds.map((l) => l._id).join(',');
      if (filters.supervisorId) params.supervisorId = filters.supervisorId;
      if (filters.fechaInicio) params.fechaInicio = filters.fechaInicio.toISOString();
      if (filters.fechaFin) params.fechaFin = filters.fechaFin.toISOString();
      const response = await api.get('/revisiones', { params });
      setRevisiones(response.data.data);
      setTotal(response.data.total);
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const handleVerDetalle = async (id) => {
    try {
      const response = await api.get(`/revisiones/${id}`);
      setDetailDialog({ open: true, revision: response.data });
      setTabDetalle(0);
    } catch (error) { console.error(error); }
  };

  const handleDescargarPDF = async (id) => {
    setPdfLoading(id);
    try {
      const response = await api.get(`/revisiones/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `revision_${id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) { console.error(error); }
    finally { setPdfLoading(null); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/revisiones/${deleteDialog.id}`);
      loadRevisiones();
      setDeleteDialog({ open: false, id: null });
    } catch (error) { console.error(error); }
  };

  const handleFinalizarBorrador = async (id) => {
    setFinalizandoId(id);
    try {
      await api.put(`/revisiones/${id}/marcar-finalizada`);
      loadRevisiones();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.error || 'No se pudo pasar la revisión a Finalizada');
    } finally {
      setFinalizandoId(null);
    }
  };

  const getNombreLocal = (revision) => {
    if (revision.localNombre) return revision.localNombre;
    const local = locales.find(l => l._id === revision.localId);
    return local?.nombre || revision.localId || '—';
  };

  const rev = detailDialog.revision;
  const gruposObs = listarObservaciones(rev);
  const totalObs = gruposObs.reduce((n, g) => n + g.items.length, 0);

  const todasLasFotos = rev ? [
    ...Object.entries(rev.servicioCliente?.respuestas || {}).flatMap(([id, v]) => (v.fotos || []).map(f => ({ seccion: 'Servicio al Cliente', id, url: f }))),
    ...Object.entries(rev.cuartoFrio?.respuestas || {}).flatMap(([id, v]) => (v.fotos || []).map(f => ({ seccion: 'Cuarto Frío', id, url: f }))),
    ...Object.entries(rev.cuartoCaliente?.respuestas || {}).flatMap(([id, v]) => (v.fotos || []).map(f => ({ seccion: 'Cuarto Caliente', id, url: f }))),
    ...(rev.servicioCliente?.reclamos || []).filter(r => r.foto).map(r => ({ seccion: 'Reclamo', id: r.tipo, url: r.foto })),
  ] : [];

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight={600}>Revisiones</Typography>
        <Typography variant="body2" color="textSecondary">
          {total} revisión(es){filters.localIds.length > 0 ? ` en ${filters.localIds.length} ${filters.localIds.length === 1 ? 'local' : 'locales'}` : ''}
        </Typography>
      </Box>

      <Paper sx={{ p: 2, mb: 2 }}>
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={es}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={12} md={4} sx={{ flex: '1 1 280px', minWidth: 'min(280px, 100%)' }}>
              <FiltroLocales locales={locales} value={filters.localIds}
                onChange={(lista) => setFilters({ ...filters, localIds: lista })} />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <TextField select fullWidth label="Supervisor" size="small" value={filters.supervisorId}
                onChange={(e) => setFilters({ ...filters, supervisorId: e.target.value })}>
                <MenuItem value="">Todos los supervisores</MenuItem>
                {supervisores.map(s => <MenuItem key={s._id} value={s._id}>{s.nombre}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <DatePicker label="Desde" value={filters.fechaInicio}
                onChange={(date) => setFilters({ ...filters, fechaInicio: date })}
                slotProps={{ textField: { fullWidth: true, size: 'small' } }} />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <DatePicker label="Hasta" value={filters.fechaFin}
                onChange={(date) => setFilters({ ...filters, fechaFin: date })}
                slotProps={{ textField: { fullWidth: true, size: 'small' } }} />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <Button variant="outlined" fullWidth
                onClick={() => setFilters({ localIds: [], supervisorId: '', fechaInicio: null, fechaFin: null })}>
                Limpiar
              </Button>
            </Grid>
          </Grid>
        </LocalizationProvider>
      </Paper>

      {loading ? (
        <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
      ) : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: '#d32f2f' }}>
                {['Local', 'Supervisor', 'Fecha', 'Porcentaje', 'Categoría', 'Tipo', 'Acciones'].map(h => (
                  <TableCell key={h} sx={{ color: '#fff', fontWeight: 600 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {revisiones.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No hay revisiones con los filtros aplicados
                  </TableCell>
                </TableRow>
              ) : (
                revisiones.map((revision) => (
                  <TableRow key={revision._id} hover>
                    <TableCell><strong>{getNombreLocal(revision)}</strong></TableCell>
                    <TableCell>{revision.supervisorNombre || '—'}</TableCell>
                    <TableCell>{new Date(revision.fechaRevision).toLocaleDateString('es-CL')}</TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <LinearProgress variant="determinate" value={revision.porcentajeTotal || 0}
                          sx={{ width: 60, height: 6, borderRadius: 3,
                            '& .MuiLinearProgress-bar': { bgcolor: getPorcentajeColor(revision.porcentajeTotal) } }} />
                        <strong>{revision.porcentajeTotal?.toFixed(1) || 0}%</strong>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip label={revision.categoria || '—'} color={getCategoriaColor(revision.categoria)} size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip label={revision.esBorrador ? 'Borrador' : 'Final'} size="small" variant="outlined"
                        color={revision.esBorrador ? 'warning' : 'success'} />
                    </TableCell>
                    <TableCell>
                      <Tooltip title="Ver detalle">
                        <IconButton size="small" color="primary" onClick={() => handleVerDetalle(revision._id)}>
                          <ViewIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Descargar PDF">
                        <IconButton size="small" color="secondary"
                          onClick={() => handleDescargarPDF(revision._id)}
                          disabled={pdfLoading === revision._id}>
                          {pdfLoading === revision._id ? <CircularProgress size={16} /> : <PdfIcon fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                      {revision.esBorrador && !['administrador', 'supervisor'].includes(user?.rol) && (
                        <Tooltip title="Pasar a Finalizada">
                          <IconButton size="small" color="success"
                            onClick={() => handleFinalizarBorrador(revision._id)}
                            disabled={finalizandoId === revision._id}>
                            {finalizandoId === revision._id ? <CircularProgress size={16} /> : <CheckCircleIcon fontSize="small" />}
                          </IconButton>
                        </Tooltip>
                      )}
                      {user?.rol === 'master' && (
                        <Tooltip title="Eliminar">
                          <IconButton size="small" color="error"
                            onClick={() => setDeleteDialog({ open: true, id: revision._id })}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <TablePagination rowsPerPageOptions={[5, 10, 25]} component="div"
            count={total} rowsPerPage={rowsPerPage} page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            labelRowsPerPage="Filas por página" />
        </TableContainer>
      )}

      {/* DIALOG DETALLE */}
      <Dialog open={detailDialog.open} onClose={() => setDetailDialog({ open: false, revision: null })} maxWidth="lg" fullWidth>
        <DialogTitle sx={{ bgcolor: '#d32f2f', color: '#fff', pb: 1 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">{rev?.localNombre || '—'} — {rev ? new Date(rev.fechaRevision).toLocaleDateString('es-CL') : ''}</Typography>
            {rev && (
              <Chip label={`${rev.porcentajeTotal?.toFixed(1)}% — ${rev.categoria}`}
                sx={{ bgcolor: getPorcentajeColor(rev.porcentajeTotal), color: '#fff', fontWeight: 700 }} />
            )}
          </Box>
        </DialogTitle>

        <Tabs value={tabDetalle} onChange={(_, v) => setTabDetalle(v)}
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tab label="Resumen" />
          <Tab label={`Observaciones (${totalObs})`} />
          <Tab label="Secciones" />
          <Tab label={`Fotos (${todasLasFotos.length})`} />
          <Tab label={`Reclamos (${rev?.servicioCliente?.reclamos?.length || 0})`} />
          <Tab label={`Compromisos (${rev?.compromisos?.length || 0})`} />
          {['master', 'gerencia'].includes(user?.rol) && (
            <Tab label="Ubicación" />
          )}
        </Tabs>

        <DialogContent sx={{ pt: 2, minHeight: 400 }}>
          {rev && (
            <>
              {tabDetalle === 0 && (
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Typography variant="caption" color="textSecondary">Local</Typography>
                    <Typography fontWeight={600}>{rev.localNombre || '—'}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Typography variant="caption" color="textSecondary">Supervisor</Typography>
                    <Typography fontWeight={600}>{rev.supervisorNombre || '—'}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Typography variant="caption" color="textSecondary">Fecha</Typography>
                    <Typography>{new Date(rev.fechaRevision).toLocaleDateString('es-CL', { day: '2-digit', month: 'long', year: 'numeric' })}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Typography variant="caption" color="textSecondary">Tipo</Typography>
                    <Box mt={0.5}>
                      <Chip label={rev.esBorrador ? 'Borrador' : 'Final'} color={rev.esBorrador ? 'warning' : 'success'} size="small" />
                    </Box>
                  </Grid>
                  <Grid item xs={12}><Divider /></Grid>
                  {[
                    { key: 'servicioCliente', label: 'Servicio al Cliente', peso: 40, color: '#2196f3' },
                    { key: 'cuartoFrio', label: 'Cuarto Frío', peso: 30, color: '#4caf50' },
                    { key: 'cuartoCaliente', label: 'Cuarto Caliente', peso: 30, color: '#ff9800' },
                  ].map(({ key, label, peso, color }) => {
                    const respuestas = rev[key]?.respuestas || {};
                    const total = Object.keys(respuestas).length;
                    const cumplidos = Object.values(respuestas).filter(r => r.cumple).length;
                    const incumplidos = total - cumplidos;
                    const pct = total > 0 ? (cumplidos / total) * 100 : 0;
                    const pColor = getPorcentajeColor(pct);
                    return (
                      <Grid item xs={12} sm={4} key={key}>
                        <Paper variant="outlined" sx={{ p: 2, borderTop: `4px solid ${color}`, borderRadius: 2, bgcolor: isDark ? '#1e1e1e' : 'background.paper' }}>
                          <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                            <Box>
                              <Typography variant="subtitle2" fontWeight={700}>{label}</Typography>
                              <Typography variant="caption" color="textSecondary">Peso: {peso}%</Typography>
                            </Box>
                            <Typography variant="h5" fontWeight={800} sx={{ color: pColor }}>
                              {pct.toFixed(0)}%
                            </Typography>
                          </Box>
                          <Box mt={1.5}>
                            <LinearProgress variant="determinate" value={pct}
                              sx={{ height: 8, borderRadius: 4, bgcolor: `${pColor}22`,
                                '& .MuiLinearProgress-bar': { bgcolor: pColor } }} />
                          </Box>
                          <Box display="flex" justifyContent="space-between" mt={1}>
                            <Box display="flex" alignItems="center" gap={0.5}>
                              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#4caf50' }} />
                              <Typography variant="caption" color="textSecondary">{cumplidos} cumplidos</Typography>
                            </Box>
                            <Box display="flex" alignItems="center" gap={0.5}>
                              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#f44336' }} />
                              <Typography variant="caption" color="textSecondary">{incumplidos} incumplidos</Typography>
                            </Box>
                          </Box>
                        </Paper>
                      </Grid>
                    );
                  })}
                  <Grid item xs={12}><Divider /></Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="textSecondary">Administrador</Typography>
                    <Typography>{rev.administrador?.nombre || '—'} {rev.administrador?.presente ? '✅' : '❌'}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="textSecondary">Sub-Administrador</Typography>
                    <Typography>{rev.subAdministrador?.nombre || '—'} {rev.subAdministrador?.presente ? '✅' : '❌'}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="textSecondary">¿Borran Reclamos?</Typography>
                    <Typography>{rev.borranReclamos || '—'}</Typography>
                  </Grid>
                  {rev.comentariosGenerales && (
                    <Grid item xs={12}>
                      <Typography variant="caption" color="textSecondary">Comentarios Generales</Typography>
                      <Typography sx={{ mt: 0.5, p: 1.5, bgcolor: '#f5f5f5', borderRadius: 1 }}>{rev.comentariosGenerales}</Typography>
                    </Grid>
                  )}
                  <Grid item xs={12}><Divider /></Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" color="textSecondary">Creado por</Typography>
                    <Typography variant="body2">{rev.creadoPor || '—'} · {rev.creadoEn ? new Date(rev.creadoEn).toLocaleDateString('es-CL') : ''}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" color="textSecondary">Última modificación</Typography>
                    <Typography variant="body2">{rev.modificadoPor || '—'} · {rev.modificadoEn ? new Date(rev.modificadoEn).toLocaleDateString('es-CL') : ''}</Typography>
                  </Grid>
                </Grid>
              )}

              {tabDetalle === 1 && (
                <TabObservaciones key={rev._id} grupos={gruposObs} isDark={isDark} />
              )}

              {tabDetalle === 2 && (
                <Box>
                  <SeccionDetalle isDark={isDark} titulo="Servicio al Cliente (40%)" respuestas={rev.servicioCliente?.respuestas} color="#2196f3" />
                  <SeccionDetalle isDark={isDark} titulo="Cuarto Frío (30%)" respuestas={rev.cuartoFrio?.respuestas} color="#4caf50" />
                  <SeccionDetalle isDark={isDark} titulo="Cuarto Caliente (30%)" respuestas={rev.cuartoCaliente?.respuestas} color="#ff9800" />
                </Box>
              )}

              {tabDetalle === 3 && (
                <Box>
                  {todasLasFotos.length === 0 ? (
                    <Typography color="textSecondary" align="center" py={4}>No hay imágenes en esta revisión</Typography>
                  ) : (
                    <>
                      <Typography variant="body2" color="textSecondary" mb={2}>
                        {todasLasFotos.length} imagen(es) — haz clic para ampliar
                      </Typography>
                      <ImageList cols={4} gap={8}>
                        {todasLasFotos.map(({ seccion, id, url }, i) => (
                          <Box key={i}>
                            <FotoItem src={url} alt={`${seccion} - ${id}`} />
                            <Typography variant="caption" color="textSecondary" noWrap>{seccion} · {id}</Typography>
                          </Box>
                        ))}
                      </ImageList>
                    </>
                  )}
                </Box>
              )}

              {tabDetalle === 4 && (
                <Box>
                  {(rev.servicioCliente?.reclamos || []).length === 0 ? (
                    <Typography color="success.main" align="center" py={4}>✅ No se registraron reclamos</Typography>
                  ) : (
                    rev.servicioCliente.reclamos.map((r, i) => (
                      <Paper key={i} variant="outlined" sx={{ p: 2, mb: 2, borderLeft: '4px solid #d32f2f' }}>
                        <Grid container spacing={2} alignItems="center">
                          <Grid item xs={12} sm={r.foto ? 8 : 12}>
                            <Typography fontWeight={700} color="error">Reclamo #{i + 1}: {r.tipo}</Typography>
                            {r.telefono && <Typography variant="body2">📞 {r.telefono}</Typography>}
                            {r.fecha && <Typography variant="body2">📅 {new Date(r.fecha).toLocaleDateString('es-CL')}</Typography>}
                            <Typography variant="body2">
                              Solución: <Chip label={r.entregoSolucion || 'No'} size="small"
                                color={r.entregoSolucion === 'Sí' || r.entregoSolucion === 'Si' ? 'success' : 'error'} />
                            </Typography>
                            {r.montoCompensacion && r.montoCompensacion !== '0' && (
                              <Typography variant="body2">💰 Compensación: ${r.montoCompensacion}</Typography>
                            )}
                          </Grid>
                          {r.foto && getImageUrl(r.foto) && (
                            <Grid item xs={12} sm={4}>
                              <FotoItem src={r.foto} alt={`Reclamo ${r.tipo}`} />
                            </Grid>
                          )}
                        </Grid>
                      </Paper>
                    ))
                  )}
                </Box>
              )}

              {/* TAB 5: Compromisos de la revisión */}
              {tabDetalle === 5 && (
                <CompromisosDeRevision
                  compromisos={rev.compromisos}
                  esBorrador={rev.esBorrador}
                  puedeVerSeguimiento={['master', 'gerencia', 'administrador', 'supervisor', 'supervisorinterno'].includes(user?.rol)}
                  onVer={(id) => { setDetailDialog({ open: false, revision: null }); navigate(`/compromisos?id=${id}`); }}
                />
              )}

              {/* TAB 6: Ubicación — solo master/gerencia */}
              {tabDetalle === 6 && ['master', 'gerencia'].includes(user?.rol) && (
                <Box>
                  {!(rev?.geolocalizacion?.inicio?.latitude || rev?.geolocalizacion?.inicio?.timestamp || rev?.geolocalizacion?.fin?.latitude || rev?.geolocalizacion?.fin?.timestamp) ? (
                    <Box textAlign="center" py={4}>
                      <Typography color="textSecondary">Sin datos de geolocalización para esta revisión</Typography>
                      <Typography variant="caption" color="textSecondary" display="block" mt={1}>
                        Solo las revisiones realizadas con la app actualizada incluyen ubicación
                      </Typography>
                    </Box>
                  ) : (
                    <Grid container spacing={2}>
                      {/* Inicio */}
                      {(rev?.geolocalizacion?.inicio?.latitude || rev?.geolocalizacion?.inicio?.timestamp) && (
                        <Grid item xs={12} sm={6}>
                          <TarjetaMarca titulo="Inicio de revisión" icono="📍" colorBorde="#4caf50" fondoIcono="#e8f5e9" punto={rev.geolocalizacion.inicio} />
                        </Grid>
                      )}

                      {/* Fin */}
                      {(rev?.geolocalizacion?.fin?.latitude || rev?.geolocalizacion?.fin?.timestamp) && (
                        <Grid item xs={12} sm={6}>
                          <TarjetaMarca titulo="Fin de revisión" icono="🏁" colorBorde="#e65100" fondoIcono="#fff3e0" punto={rev.geolocalizacion.fin} />
                        </Grid>
                      )}

                      {/* Duración */}
                      {(() => {
                        const dur = analizarDuracion(rev?.geolocalizacion);
                        if (!dur) return null;
                        return (
                          <Grid item xs={12} sm={6}>
                            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                              <Typography variant="caption" color="textSecondary">Duración total</Typography>
                              <Typography variant="h5" fontWeight={600} mt={0.5}>{dur.negativa ? '—' : dur.texto}</Typography>
                              {dur.negativa && (
                                <Typography variant="caption" color="error" display="block">
                                  Horas inconsistentes: el fin quedó antes del inicio.
                                </Typography>
                              )}
                              {dur.larga && (
                                <Typography variant="caption" color="warning.main" display="block">
                                  Más de 12 h: el borrador se retomó otro día o la revisión se editó antes de la corrección de inicio/fin. No es un tiempo de trabajo confiable.
                                </Typography>
                              )}
                            </Paper>
                          </Grid>
                        );
                      })()}

                      {/* Auditoría */}
                      <Grid item xs={12} sm={6}>
                        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                          <Typography variant="caption" color="textSecondary" fontWeight={600} display="block" mb={1}>
                            Auditoría
                          </Typography>
                          {[
                            { label: 'Creado por', value: rev.creadoPor },
                            { label: 'Creado el', value: rev.creadoEn ? new Date(rev.creadoEn).toLocaleString('es-CL') : '—' },
                            { label: 'Modificado por', value: rev.modificadoPor },
                            { label: 'Modificado el', value: rev.modificadoEn ? new Date(rev.modificadoEn).toLocaleString('es-CL') : '—' },
                          ].map(({ label, value }) => (
                            <Box key={label} display="flex" justifyContent="space-between" py={0.4}
                              sx={{ borderBottom: '0.5px solid #f0f0f0', '&:last-child': { borderBottom: 0 } }}>
                              <Typography variant="caption" color="textSecondary">{label}</Typography>
                              <Typography variant="caption" fontWeight={500}>{value || '—'}</Typography>
                            </Box>
                          ))}
                        </Paper>
                      </Grid>
                    </Grid>
                  )}
                </Box>
              )}
            </>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDetailDialog({ open: false, revision: null })}>Cerrar</Button>
          {rev && (
            <Button variant="contained" startIcon={pdfLoading === rev._id ? <CircularProgress size={16} color="inherit" /> : <PdfIcon />}
              onClick={() => handleDescargarPDF(rev._id)} disabled={pdfLoading === rev._id} sx={{ bgcolor: '#d32f2f' }}>
              Descargar PDF
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null })}>
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          <Typography>¿Estás seguro que deseas eliminar esta revisión?</Typography>
          <Typography variant="caption" color="error">Esta acción no se puede deshacer.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Eliminar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
