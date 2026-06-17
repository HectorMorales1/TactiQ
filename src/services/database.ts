// Servicio cliente para llamadas al backend que gestiona la base de datos SQL.
// Preparado para usar un `API_BASE_URL` y un token de autorización.

import AsyncStorage from '@react-native-async-storage/async-storage';

export type Player = {
	id: string;
	nombre: string;
	edad?: number;
	dorsal?: number;
	idPosicion?: number;
	posicion?: string;
	rolEspecifico?: string;
	isPortero?: boolean;
	foto_url?: string;
	stats?: {
		lanzados?: number;
		goles?: number;
		sanciones?: number;
		valoracion?: number;
		paradas?: number;
		postes?: number;
		fuera?: number;
		eficaciaParadas?: number;
	};
	zonas?: Array<{ zona: string; lanz: number; gol: number; ef: string }>;
	golesRecibidos?: Array<{ idZona: number }>;
	partidosJugados?: Array<{
		id: string;
		jornada: number;
		fecha: string;
		nombreLocal: string;
		logoLocal: string;
		nombreVisitante: string;
		logoVisitante: string;
		golesLocal: number;
		golesRival: number;
		resultado: string;
	}>;
};

export type Team = {
	id: string;
	nombre: string;
	logo?: string;
	ciudad?: string;
	idPabellon?: number;
};

export type MatchEvent = {
	id: string;
	minute: number;
	type: string;
	playerId?: number;
	playerName: string;
	playerNumber?: number;
	second?: number;
	tipoLanzamiento?: string;
	resultadoLanzamiento?: string;
	idSituacion?: number;
	idZona?: number;
	idEquipo?: number;
	marcadorPropio?: number;
	marcadorRival?: number;
	descripcion?: string;
<<<<<<< HEAD
	// Propiedades alternativas de la API (snake_case)
=======
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
	idEvento?: string;
	minuto?: number;
	segundo?: number;
	tipoEvento?: string;
	idJugador?: number;
	nombreJugador?: string;
	dorsal?: number;
	id_situacion?: number;
	id_zona?: number;
	id_equipo?: number;
	marcador_propio?: number;
	marcador_rival?: number;
};

export type CreateMatchEventPayload = Omit<MatchEvent, 'id'>;
export type UpdateMatchEventPayload = Omit<MatchEvent, 'id'>;

export type CreateMatchPayload = {
	idEquipoLocal: number;
	idEquipoVisitante: number;
	fecha: string;
	hora: string;
	idTemporada?: number;
	jornada?: number;
	idPabellon?: number;
	condicion?: string;
};

let API_BASE = (global as any).__API_BASE_URL || 'https://tactiq-tfg-api.onrender.com';
let authToken: string | null = null;
const MATCH_EVENTS_CACHE_PREFIX = 'tactiq.match.events:';

export function setApiBase(url: string) {
	API_BASE = url;
	console.log(`API Base URL set to: ${url}`);
}

export function setAuthToken(token: string | null) {
	authToken = token;
}

function headers(extra: Record<string, string> = {}) {
	const h: Record<string, string> = {
		'Accept': 'application/json',
		'Content-Type': 'application/json',
		...extra,
	};
	if (authToken) h['Authorization'] = `Bearer ${authToken}`;
	return h;
}

function normalizeImageUri(uri?: string | null): string | undefined {
	if (!uri) return undefined;
	const trimmed = uri.trim();
	if (!trimmed) return undefined;
	if (/^\/\//.test(trimmed)) return `https:${trimmed}`;
	if (/^https?:\/\//i.test(trimmed) || /^data:/i.test(trimmed)) {
		try {
			return encodeURI(trimmed);
		} catch {
			return trimmed;
		}
	}
	try {
		return encodeURI(trimmed);
	} catch {
		return trimmed;
	}
}

function unwrapListResponse(data: any): any[] {
	if (Array.isArray(data)) return data;
	if (Array.isArray(data?.value)) return data.value;
	if (Array.isArray(data?.Value)) return data.Value;
	return [];
}

async function readCachedMatchEvents(matchId: string): Promise<any[]> {
	try {
		const raw = await AsyncStorage.getItem(`${MATCH_EVENTS_CACHE_PREFIX}${matchId}`);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

async function writeCachedMatchEvent(matchId: string, event: any): Promise<void> {
	try {
		const current = await readCachedMatchEvents(matchId);
		const normalizedId = String(event?.id ?? event?.id_evento ?? event?.IdEvento ?? `${matchId}-${Date.now()}`);
		const nextEvent = { ...event, id: normalizedId };
		const next = [nextEvent, ...current.filter((item: any) => String(item?.id) !== normalizedId)];
		await AsyncStorage.setItem(`${MATCH_EVENTS_CACHE_PREFIX}${matchId}`, JSON.stringify(next));
	} catch (error) {
		console.warn('writeCachedMatchEvent failed', error);
	}
}

// Position mapping removed: the API now exposes `posicion`/`Posicion`
// which comes from the DB `posicion` table via the backend join.
// Frontend will use the `posicion` / `Posicion` / `rolEspecifico` fields from the API response.

export async function getPlayers(): Promise<Player[]> {
	try {
		const url = `${API_BASE}/api/jugadores`;
		console.log(`Fetching players from: ${url}`);
		const res = await fetch(url, { headers: headers() });
		if (!res.ok) throw new Error(`Status ${res.status}`);
		const data = await res.json();
		const rows = unwrapListResponse(data);
		return rows.map((j: any) => ({
			id: j.idJugador?.toString(),
			nombre: j.nombreJugador,
			edad: j.edad ?? j.Edad,
			dorsal: j.dorsal,
			idPosicion: j.idPosicion ?? j.IdPosicion,
			posicion: j.rolEspecifico ?? j.RolEspecifico ?? j.posicion ?? j.Posicion,
			rolEspecifico: j.rolEspecifico ?? j.RolEspecifico,
			isPortero: Number(j.idPosicion ?? j.IdPosicion) === 1 || /portero/i.test(`${j.rolEspecifico ?? j.RolEspecifico ?? ''} ${j.posicion ?? j.Posicion ?? ''}`),
			foto_url: j.imagenJugador || j.ImagenJugador || j.foto_url || 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
		}));
	} catch (err) {
		console.warn('getPlayers failed, returning empty list', err);
		return [];
	}
}

// Fallback teams map in case API endpoint fails
const FALLBACK_TEAMS: Record<number, Team> = {
	1: { id: '1', nombre: 'Equipo 1', logo: 'https://via.placeholder.com/60' },
	2: { id: '2', nombre: 'Equipo 2', logo: 'https://via.placeholder.com/60' },
	3: { id: '3', nombre: 'Equipo 3', logo: 'https://via.placeholder.com/60' },
	5: { id: '5', nombre: 'Equipo 5', logo: 'https://via.placeholder.com/60' },
	7: { id: '7', nombre: 'Equipo 7', logo: 'https://via.placeholder.com/60' },
	8: { id: '8', nombre: 'Equipo 8', logo: 'https://via.placeholder.com/60' },
	10: { id: '10', nombre: 'Equipo 10', logo: 'https://via.placeholder.com/60' },
	11: { id: '11', nombre: 'Equipo 11', logo: 'https://via.placeholder.com/60' },
	12: { id: '12', nombre: 'Equipo 12', logo: 'https://via.placeholder.com/60' },
	13: { id: '13', nombre: 'Zaragoza', logo: 'https://via.placeholder.com/60' },
	14: { id: '14', nombre: 'Equipo 14', logo: 'https://via.placeholder.com/60' },
	15: { id: '15', nombre: 'Equipo 15', logo: 'https://via.placeholder.com/60' },
};

export async function getTeams(): Promise<Team[]> {
	try {
		const url = `${API_BASE}/api/equipos`;
		console.log(`Fetching teams from: ${url}`);
		const res = await fetch(url, { headers: headers() });
		if (!res.ok) {
			console.warn('getTeams returned status', res.status, 'using fallback');
			return Object.values(FALLBACK_TEAMS);
		}
		const data = await res.json();
		const rows = unwrapListResponse(data);
		return rows.map((t: any) => ({
			id: t.idEquipo?.toString(),
			nombre: t.nombreEquipo,
			logo: normalizeImageUri(t.imagenLogo) || 'https://via.placeholder.com/60',
			ciudad: t.ciudad,
			idPabellon: t.idPabellon,
		}));
	} catch (err) {
		console.warn('getTeams failed, using fallback teams', err);
		return Object.values(FALLBACK_TEAMS);
	}
}

export async function getMatches(): Promise<any[]> {
	try {
		const url = `${API_BASE}/api/partidos`;
		console.log(`Fetching matches from: ${url}`);
		const matchesRes = await fetch(url, { headers: headers() });
		if (!matchesRes.ok) throw new Error(`Status ${matchesRes.status}`);

		const matchesData = await matchesRes.json();
		const matches = unwrapListResponse(matchesData);

		// Try to get teams, use fallback if fails
		const teamsRes = await fetch(`${API_BASE}/api/equipos`, { headers: headers() });
		const teamsData = teamsRes.ok ? await teamsRes.json() : [];
		const teamsArray = teamsData.length > 0 ? unwrapListResponse(teamsData) : Object.values(FALLBACK_TEAMS).map((t: any) => ({
			idEquipo: Number(t.id),
			nombreEquipo: t.nombre,
			imagenLogo: t.logo,
		}));

		const teamMap = new Map<number, any>(
			teamsArray
				.map((t: any) => ({
					id: Number(t.idEquipo ?? t.IdEquipo),
					name: t.nombreEquipo ?? t.NombreEquipo,
					logo: t.imagenLogo ?? t.ImagenLogo,
				}))
				.filter((t: any) => Number.isFinite(t.id) && t.id > 0)
				.map((t: any) => [t.id, t])
		);

		console.log('Team map:', Array.from(teamMap.entries()));

		return matches.map((p: any) => {
			const localId = Number(p.idEquipoLocal ?? p.IdEquipoLocal);
			const rivalId = Number(p.idEquipoVisitante ?? p.IdEquipoVisitante);
			const localTeam = teamMap.get(localId);
			const rivalTeam = teamMap.get(rivalId);

			const result = {
				idPartido: p.idPartido ?? p.IdPartido,
				idEquipoLocal: localId,
				idEquipoVisitante: rivalId,
				local_nombre: localTeam?.name || p.nombreEquipoLocal || `Equipo ${localId || ''}`,
				rival_nombre: rivalTeam?.name || p.nombreEquipoVisitante || `Equipo ${rivalId || ''}`,
				nombreEquipoLocal: localTeam?.name || p.nombreEquipoLocal || `Equipo ${localId || ''}`,
				nombreEquipoVisitante: rivalTeam?.name || p.nombreEquipoVisitante || `Equipo ${rivalId || ''}`,
				local_logo: normalizeImageUri(localTeam?.logo) || normalizeImageUri(p.local_logo) || normalizeImageUri(p.imagenLogoLocal) || 'https://via.placeholder.com/50',
				rival_logo: normalizeImageUri(rivalTeam?.logo) || normalizeImageUri(p.rival_logo) || normalizeImageUri(p.imagenLogoVisitante) || 'https://via.placeholder.com/50',
				jornada: p.jornada,
				fecha: p.fecha,
				hora: p.hora,
				golesLocal: p.golesLocal ?? p.GolesLocal ?? 0,
				golesVisitante: p.golesVisitante ?? p.GolesVisitante ?? 0,
				condicion: p.condicion,
				sanciones: {
					amarillas: p.sancionesAmarillas ?? p.SancionesAmarillas ?? 0,
					rojas: p.sancionesRojas ?? p.SancionesRojas ?? 0,
					dos_minutos: p.sanciones2Min ?? p.Sanciones2Min ?? 0,
				},
			};
			console.log('Match result:', result);
			return result;
		});
	} catch (err) {
		console.warn('getMatches failed, returning empty list', err);
		return [];
	}
}

export async function getPlayer(id: string): Promise<Player | null> {
	try {
		const baseUrl = `${API_BASE}/api/jugadores/${id}`;
		const statsUrl = `${API_BASE}/api/jugadores/${id}/estadisticas-temporada`;
		const matchesUrl = `${API_BASE}/api/partidos`;

		const [baseRes, statsRes, listRes, matchesRes, playerMatchesRes, teamsRes] = await Promise.all([
			fetch(baseUrl, { headers: headers() }),
			fetch(statsUrl, { headers: headers() }),
			fetch(`${API_BASE}/api/jugadores`, { headers: headers() }),
			fetch(matchesUrl, { headers: headers() }),
			fetch(`${API_BASE}/api/jugadores/${id}/partidos`, { headers: headers() }),
			fetch(`${API_BASE}/api/equipos`, { headers: headers() }),
		]);

		const listData = listRes.ok ? unwrapListResponse(await listRes.json()) : [];
		const listPlayer = listData.find((j: any) => String(j.idJugador ?? j.IdJugador) === String(id));

		let j: any = null;
		if (baseRes.ok) {
			j = await baseRes.json();
		} else if (listPlayer) {
			j = listPlayer;
		} else {
			return null;
		}

		const statsPayload = statsRes.ok ? await statsRes.json() : null;
		console.log('statsPayload portero:', JSON.stringify(statsPayload));
		const playerMatchesData = playerMatchesRes.ok ? await playerMatchesRes.json() : [];

		// Construir el mapa de equipos para enriquecer los partidos del jugador
		const teamsData = teamsRes.ok ? unwrapListResponse(await teamsRes.json()) : [];
		const playerTeamMap = new Map<number, any>(
			teamsData
				.map((t: any) => ({
					id: Number(t.idEquipo ?? t.IdEquipo),
					name: t.nombreEquipo ?? t.NombreEquipo,
					logo: t.imagenLogo ?? t.ImagenLogo,
				}))
				.filter((t: any) => Number.isFinite(t.id) && t.id > 0)
				.map((t: any) => [t.id, t])
		);

		const asNumber = (...values: any[]) => {
			for (const value of values) {
				if (value !== undefined && value !== null && value !== '') {
					const n = Number(value);
					if (!Number.isNaN(n)) return n;
				}
			}
			return 0;
		};

		const rawPosicion = j.posicion ?? j.Posicion;
		const rawRolEspecifico = j.rolEspecifico ?? j.RolEspecifico;
		const isPortero = Number(j.idPosicion ?? j.IdPosicion) === 1 || /portero/i.test(`${rawRolEspecifico ?? ''} ${rawPosicion ?? ''}`);

		// --- CÁLCULOS ORIGINALES DE JUGADOR DE CAMPO ---
		const totalLanzamientos = asNumber(statsPayload?.totalLanzamientos, statsPayload?.total_lanzamientos);
		const totalGoles = asNumber(statsPayload?.totalGoles, statsPayload?.total_goles);
		const totalParadas = asNumber(statsPayload?.totalParadas, statsPayload?.total_paradas);
		const totalPostes = asNumber(statsPayload?.totalPostes, statsPayload?.total_postes);
		const totalFuera = asNumber(statsPayload?.totalFuera, statsPayload?.total_fuera);

		let totalValoracionPartidos = 0;
		let totalSancionesPartidos = 0;
		const playerId = Number(id);
		const partidos = matchesRes.ok ? unwrapListResponse(await matchesRes.json()) : [];

		if (!isPortero) {
			for (const partido of partidos) {
				const partidoId = partido?.idPartido ?? partido?.IdPartido;
				if (!partidoId) continue;
				const matchRes = await fetch(`${API_BASE}/api/partidos/${partidoId}`, { headers: headers() });
				if (!matchRes.ok) continue;
				const matchData = await matchRes.json();
				const statJugador = (matchData?.estadisticasJugadores || []).find((row: any) => Number(row?.idJugador) === playerId);
				if (!statJugador) continue;

				totalValoracionPartidos += asNumber(statJugador?.valoracion);
				totalSancionesPartidos +=
					asNumber(statJugador?.sanciones?.amarillas) +
					asNumber(statJugador?.sanciones?.dos_minutos_1) +
					asNumber(statJugador?.sanciones?.dos_minutos_2) +
					asNumber(statJugador?.sanciones?.roja) +
					asNumber(statJugador?.sanciones?.azul);
			}
		}

		const totalSanciones = totalSancionesPartidos > 0
			? totalSancionesPartidos
			: asNumber(statsPayload?.sanciones2Mins, statsPayload?.sanciones_2mins_1, statsPayload?.sancion_2mins_1)
			+ asNumber(statsPayload?.sancionesRojas, statsPayload?.sanciones_rojas, statsPayload?.sancion_roja)
			+ asNumber(statsPayload?.sancionesAmarillas, statsPayload?.sanciones_amarillas, statsPayload?.sancion_amarilla);

		const eficaciaParadas = totalLanzamientos > 0 ? Math.round((totalParadas / totalLanzamientos) * 100) : 0;

		const zoneRows = [
			{
				zona: '9m',
				lanz: asNumber(statsPayload?.m9Lanz, statsPayload?.m9_lanz, statsPayload?.m9_lanzamientos, statsPayload?.m9Lanzamientos),
				gol: asNumber(statsPayload?.m9Goles, statsPayload?.m9_goles, statsPayload?.m9Goles),
			},
			{
				zona: 'Extremo',
				lanz: asNumber(statsPayload?.extLanz, statsPayload?.ext_lanz, statsPayload?.extremo_lanzamientos, statsPayload?.extremeLanzamientos),
				gol: asNumber(statsPayload?.extGoles, statsPayload?.ext_goles, statsPayload?.extremo_goles, statsPayload?.extremeGoles),
			},
			{
				zona: '6m',
				lanz: asNumber(statsPayload?.m6Lanz, statsPayload?.m6_lanz, statsPayload?.m6_lanzamientos, statsPayload?.m6Lanzamientos),
				gol: asNumber(statsPayload?.m6Goles, statsPayload?.m6_goles, statsPayload?.m6Goles),
			},
			{
				zona: '7m',
				lanz: asNumber(statsPayload?.m7Lanz, statsPayload?.m7_lanz, statsPayload?.m7_lanzamientos, statsPayload?.m7Lanzamientos),
				gol: asNumber(statsPayload?.m7Goles, statsPayload?.m7_goles, statsPayload?.m7Goles),
			},
		].map((row) => ({
			...row,
			ef: row.lanz > 0 ? `${Math.round((row.gol / row.lanz) * 100)}%` : '0%',
		}));

		// --- MAPEO DE ZONAS DEL PORTERO ---
		const zonasArray = statsPayload?.golesRecibidosPorZona || statsPayload?.GolesRecibidosPorZona || [];

		const porteroZonas = Array.from({ length: 9 }, (_, index) => {
			const idDeLaZona = index + 1;
			const zonaData = zonasArray.find((z: any) => Number(z.idZona ?? z.idzona ?? z.IdZona) === idDeLaZona);
			const golesEnZona = zonaData ? asNumber(zonaData.golesRecibidos, zonaData.GolesRecibidos) : 0;
			return {
				zona: String(idDeLaZona),
				lanz: golesEnZona,
				gol: golesEnZona,
				ef: golesEnZona > 0 ? '100%' : '0%',
			};
		});
		const golesRecibidosExpandidos: { idZona: number }[] = [];
		if (isPortero) {
			for (const zona of zonasArray) {
				const idZona = Number(zona.idZona ?? zona.idzona ?? zona.IdZona);
				const cantidad = asNumber(zona.golesRecibidos, zona.GolesRecibidos);
				for (let i = 0; i < cantidad; i++) {
					golesRecibidosExpandidos.push({ idZona });
				}
			}
		}
		return {
			id: (j.idJugador ?? j.IdJugador)?.toString(),
			nombre: j.nombreJugador ?? j.NombreJugador,
			edad: j.edad ?? j.Edad,
			dorsal: j.dorsal ?? j.Dorsal,
			idPosicion: j.idPosicion ?? j.IdPosicion,
			posicion: rawRolEspecifico ?? rawPosicion,
			rolEspecifico: rawRolEspecifico,
			isPortero,
			foto_url: j.imagenJugador || j.ImagenJugador || j.foto_url || 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
			stats: {
				lanzados: isPortero ? asNumber(statsPayload?.LanzamientosRecibidos, statsPayload?.lanzamientosRecibidos) : totalLanzamientos,
				goles: isPortero ? asNumber(statsPayload?.GolesRecibidos, statsPayload?.golesRecibidos) : totalGoles,
				paradas: isPortero ? asNumber(statsPayload?.Paradas, statsPayload?.paradas) : totalParadas,
				eficaciaParadas: isPortero ? asNumber(statsPayload?.PctParadas, statsPayload?.pctParadas) : eficaciaParadas,
				postes: totalPostes,
				fuera: totalFuera,
				sanciones: isPortero
					? asNumber(statsPayload?.SancionesAmarillas, statsPayload?.sancionesAmarillas) + asNumber(statsPayload?.Sanciones2Mins, statsPayload?.sanciones2Mins)
					: totalSanciones,
				valoracion: isPortero
					? asNumber(statsPayload?.ValoracionGlobal, statsPayload?.valoracionGlobal)
					: (totalValoracionPartidos !== 0 ? Number(totalValoracionPartidos.toFixed(1)) : Number(statsPayload?.valoracionGlobal ?? statsPayload?.porcentajeGol ?? 0)),
			},
			zonas: isPortero ? porteroZonas : zoneRows,
			golesRecibidos: golesRecibidosExpandidos,
			partidosJugados: Array.isArray(playerMatchesData)
				? playerMatchesData.map((m: any) => {
					const localId = Number(m.idEquipoLocal ?? m.IdEquipoLocal ?? 0);
					const visitanteId = Number(m.idEquipoVisitante ?? m.IdEquipoVisitante ?? 0);
					const localTeam = playerTeamMap.get(localId);
					const visitanteTeam = playerTeamMap.get(visitanteId);
					return {
						id: m.idPartido?.toString() ?? '0',
						jornada: m.jornada ?? 0,
						fecha: m.fechaPartido ?? m.fecha ?? '',
						nombreLocal: localTeam?.name ?? m.nombreLocal ?? 'Local',
						logoLocal: localTeam?.logo ?? m.logoLocal ?? 'https://placehold.co/45x45',
						nombreVisitante: visitanteTeam?.name ?? m.nombreVisitante ?? 'Visitante',
						logoVisitante: visitanteTeam?.logo ?? m.logoVisitante ?? 'https://placehold.co/45x45',
						resultado: `${m.golesLocal ?? 0} - ${m.golesVisitante ?? 0}`,
						golesLocal: m.golesLocal ?? 0,
						golesRival: m.golesVisitante ?? 0,
					};
				})
				: [],
		};
	} catch (err) {
		console.warn('getPlayer failed', err);
		return null;
	}
}

export async function addEvent(matchId: string, event: CreateMatchEventPayload): Promise<MatchEvent | null> {
	try {
		const url = `${API_BASE}/api/partidos/${matchId}/eventos`;
		console.log(`Adding event to: ${url}`, event);
		const res = await fetch(url, {
			method: 'POST',
			headers: headers(),
			body: JSON.stringify(event),
		});
		//if (!res.ok) throw new Error(`Status ${res.status}`);
		if (!res.ok) {
			const errorText = await res.text();
			console.error("🚨 ERROR REAL DEL BACKEND:", errorText);
			throw new Error(`Status ${res.status}`);
		}
		const data = await res.json();
		const savedEvent: MatchEvent = {
			...event,
			id: (data?.id ?? data?.id_evento ?? data?.IdEvento ?? `${matchId}-${Date.now()}`).toString(),
			minute: data?.minute ?? event.minute,
			type: data?.type ?? event.type,
			playerId: data?.playerId ?? event.playerId,
			playerName: data?.playerName ?? event.playerName,
			playerNumber: data?.playerNumber ?? event.playerNumber,
			second: data?.second ?? data?.segundo ?? event.second,
			tipoLanzamiento: data?.tipoLanzamiento ?? event.tipoLanzamiento,
			resultadoLanzamiento: data?.resultadoLanzamiento ?? event.resultadoLanzamiento,
			idSituacion: data?.idSituacion ?? data?.id_situacion ?? event.idSituacion,
			idZona: data?.idZona ?? data?.id_zona ?? event.idZona,
			idEquipo: data?.idEquipo ?? data?.id_equipo ?? event.idEquipo,
			marcadorPropio: data?.marcadorPropio ?? data?.marcador_propio ?? event.marcadorPropio,
			marcadorRival: data?.marcadorRival ?? data?.marcador_rival ?? event.marcadorRival,
			descripcion: data?.descripcion ?? event.descripcion,
		};
		await writeCachedMatchEvent(matchId, savedEvent);
		return savedEvent;
	} catch (err) {
		console.warn('addEvent failed', err);
		return null;
	}
}

export async function updateEvent(matchId: string, eventId: string, event: UpdateMatchEventPayload): Promise<MatchEvent | null> {
	try {
		const url = `${API_BASE}/api/partidos/${matchId}/eventos/${eventId}`;
		console.log(`Updating event at: ${url}`, event);
		const res = await fetch(url, {
			method: 'PUT',
			headers: headers(),
			body: JSON.stringify(event),
		});
		if (!res.ok) throw new Error(`Status ${res.status}`);
		const data = await res.json();
		const updatedEvent: MatchEvent = {
			...event,
			id: (data?.id ?? eventId).toString(),
			minute: data?.minute ?? event.minute,
			type: data?.type ?? event.type,
			playerId: data?.playerId ?? event.playerId,
			playerName: data?.playerName ?? event.playerName,
			playerNumber: data?.playerNumber ?? event.playerNumber,
			second: data?.second ?? data?.segundo ?? event.second,
			tipoLanzamiento: data?.tipoLanzamiento ?? event.tipoLanzamiento,
			resultadoLanzamiento: data?.resultadoLanzamiento ?? event.resultadoLanzamiento,
			idSituacion: data?.idSituacion ?? data?.id_situacion ?? event.idSituacion,
			idZona: data?.idZona ?? data?.id_zona ?? event.idZona,
			idEquipo: data?.idEquipo ?? data?.id_equipo ?? event.idEquipo,
			marcadorPropio: data?.marcadorPropio ?? data?.marcador_propio ?? event.marcadorPropio,
			marcadorRival: data?.marcadorRival ?? data?.marcador_rival ?? event.marcadorRival,
			descripcion: data?.descripcion ?? event.descripcion,
		};
		await writeCachedMatchEvent(matchId, updatedEvent);
		return updatedEvent;
	} catch (err) {
		console.warn('updateEvent failed', err);
		return null;
	}
}

export async function addMatch(payload: CreateMatchPayload): Promise<any | null> {
	try {
		const url = `${API_BASE}/api/partidos`;
		console.log(`Adding match to: ${url}`, payload);
		const res = await fetch(url, {
			method: 'POST',
			headers: headers(),
			body: JSON.stringify({
				idEquipoLocal: payload.idEquipoLocal,
				idEquipoVisitante: payload.idEquipoVisitante,
				fecha: payload.fecha,
				hora: payload.hora,
				idTemporada: payload.idTemporada,
				jornada: payload.jornada,
				idPabellon: payload.idPabellon,
				condicion: payload.condicion,
			}),
		});

		if (!res.ok) throw new Error(`Status ${res.status}`);
		return await res.json();
	} catch (err) {
		console.warn('addMatch failed', err);
		return null;
	}
}

export async function getMatch(matchId: string): Promise<any | null> {
	try {
		const url = `${API_BASE}/api/partidos/${matchId}`;
		console.log(`Fetching match from: ${url}`);
		const [res, matchesRes, teamsRes, eventsRes] = await Promise.all([
			fetch(url, { headers: headers() }),
			fetch(`${API_BASE}/api/partidos`, { headers: headers() }),
			fetch(`${API_BASE}/api/equipos`, { headers: headers() }),
			fetch(`${API_BASE}/api/partidos/${matchId}/eventos`, { headers: headers() }),
		]);

		const matchesData = matchesRes.ok ? unwrapListResponse(await matchesRes.json()) : [];
		const fallbackMatch = matchesData.find((m: any) => String(m.idPartido ?? m.IdPartido) === String(matchId));
		const teamsData = teamsRes.ok ? unwrapListResponse(await teamsRes.json()) : [];
		const teamMap = new Map<number, any>(
			teamsData
				.map((t: any) => ({
					id: Number(t.idEquipo ?? t.IdEquipo),
					name: t.nombreEquipo ?? t.NombreEquipo,
					logo: t.imagenLogo ?? t.ImagenLogo,
				}))
				.filter((t: any) => Number.isFinite(t.id) && t.id > 0)
				.map((t: any) => [t.id, t])
		);

		let j: any = null;
		if (res.ok) {
			j = await res.json();
		} else if (fallbackMatch) {
			j = {
				idPartido: fallbackMatch.idPartido ?? fallbackMatch.IdPartido ?? Number(matchId),
				jornada: fallbackMatch.jornada ?? fallbackMatch.Jornada,
				fecha: fallbackMatch.fecha ?? fallbackMatch.Fecha,
				hora: fallbackMatch.hora ?? fallbackMatch.Hora,
				pabellon: fallbackMatch.pabellon ?? fallbackMatch.NombrePabellon,
				equipoLocal: {
					id: fallbackMatch.idEquipoLocal,
					nombre: fallbackMatch.local_nombre,
					goles: fallbackMatch.golesLocal,
					imagenLogo: teamMap.get(Number(fallbackMatch.idEquipoLocal))?.logo || fallbackMatch.local_logo,
				},
				equipoVisitante: {
					id: fallbackMatch.idEquipoVisitante,
					nombre: fallbackMatch.rival_nombre,
					goles: fallbackMatch.golesVisitante,
					imagenLogo: teamMap.get(Number(fallbackMatch.idEquipoVisitante))?.logo || fallbackMatch.rival_logo,
				},
				estadisticasJugadores: [],
				condicion: fallbackMatch.condicion,
			};
		} else {
			console.warn('getMatch returned status', res.status);
			return null;
		}
		// Parse events response (may be absent)
		const eventsData = eventsRes && eventsRes.ok ? await eventsRes.json() : [];
		let eventsList = Array.isArray(eventsData) ? eventsData : unwrapListResponse(eventsData);
		if (!eventsList.length) {
			eventsList = await readCachedMatchEvents(matchId);
		}

		// Map response to match object
		// Note: Detail endpoint returns equipoLocal/equipoVisitante with id, nombre, goles, imagenLogo
		return {
			id: j.idPartido,
			jornada: j.jornada,
			fecha: j.fecha,
			hora: j.hora,
			pabellon: j.pabellon,
			equipoLocal: j.equipoLocal || {},
			equipoVisitante: j.equipoVisitante || {},
			score_local: j.equipoLocal?.goles ?? null,
			score_rival: j.equipoVisitante?.goles ?? null,
			condicion: j.condicion,
			estadisticasJugadores: j.estadisticasJugadores || [],
			eventos: eventsList.map((ev: any, idx: number) => ({
				id: ev.idEvento ?? ev.id_evento ?? ev.id ?? `${matchId}-${idx}`,
				minuto: ev.minuto ?? ev.minute ?? 0,
				tipoEvento: ev.tipoEvento ?? ev.tipoEvento ?? ev.type ?? ev.tipo_evento,
				nombreJugador: ev.nombreJugador ?? ev.playerName ?? ev.nombreJugador ?? null,
				nombreEquipo: ev.nombreEquipo ?? ev.nombreEquipo ?? null,
				playerId: ev.playerId ?? ev.id_jugador ?? ev.idJugador ?? undefined,
				playerNumber: ev.playerNumber ?? ev.dorsal ?? undefined,
				second: ev.second ?? ev.segundo ?? undefined,
				tipoLanzamiento: ev.tipoLanzamiento ?? ev.tipo_lanzamiento ?? undefined,
				resultadoLanzamiento: ev.resultadoLanzamiento ?? ev.resultado_lanzamiento ?? undefined,
				idSituacion: ev.idSituacion ?? ev.id_situacion ?? undefined,
				idZona: ev.idZona ?? ev.id_zona ?? undefined,
				idEquipo: ev.idEquipo ?? ev.id_equipo ?? undefined,
				marcadorPropio: ev.marcadorPropio ?? ev.marcador_propio ?? undefined,
				marcadorRival: ev.marcadorRival ?? ev.marcador_rival ?? undefined,
				descripcion: ev.descripcion ?? ev.Descripcion ?? undefined,
			})),
			sanciones: j.sanciones || j.Sanciones || { amarillas: 0, rojas: 0, dos_minutos: 0 },
		};
	} catch (err) {
		console.warn('getMatch failed', err);
		return null;
	}
}

export type LoginUser = {
	idUsuario: number;
	nombreUsuario: string;
	correo: string;
	rol: string;
	mensaje?: string;
};

export async function login(correo: string, contrasena: string): Promise<LoginUser | null> {
	try {
		const url = `${API_BASE}/api/auth/login`;
		console.log(`Logging in to: ${url}`);
		const res = await fetch(url, {
			method: 'POST',
			headers: headers(),
			body: JSON.stringify({ correo, contrasena }),
		});
		if (!res.ok) {
			let details = '';
			try {
				const err = await res.json();
				details = err?.error ? `: ${err.error}` : '';
			} catch {
				// Ignore parse errors for non-json error responses.
			}
			throw new Error(`Status ${res.status}${details}`);
		}

		const data = await res.json();
		return {
			idUsuario: Number(data?.idUsuario ?? data?.IdUsuario),
			nombreUsuario: data?.nombreUsuario ?? data?.NombreUsuario ?? '',
			correo: data?.correo ?? data?.Correo ?? '',
			rol: data?.rol ?? data?.Rol ?? '',
			mensaje: data?.mensaje ?? data?.Mensaje,
		};
	} catch (err) {
		console.warn('login failed', err);
		return null;
	}
}

export async function deleteEvent(matchId: string, eventId: string): Promise<boolean> {
	try {
		const url = `${API_BASE}/api/partidos/${matchId}/eventos/${eventId}`;
		console.log(`Deleting event at: ${url}`);
		console.log("Headers enviados:", headers());
		const res = await fetch(url, {
			method: 'DELETE',
			headers: headers(),
		});
		if (!res.ok) throw new Error(`Status ${res.status}`);

		// Remove from cache
		const cached = await readCachedMatchEvents(matchId);
		const remaining = cached.filter((item: any) => String(item?.id) !== String(eventId));
		await AsyncStorage.setItem(`${MATCH_EVENTS_CACHE_PREFIX}${matchId}`, JSON.stringify(remaining));

		return true;
	} catch (err) {
		console.warn('deleteEvent failed', err);
		console.log("Intentando borrar evento con ID:", eventId, "y tipo:", typeof eventId);
		return false;
	}
}

export async function deleteMatch(matchId: string): Promise<boolean> {
	try {
		const url = `${API_BASE}/api/partidos/${matchId}`;
		console.log(`Deleting match at: ${url}`);
		const res = await fetch(url, {
			method: 'DELETE',
			headers: headers(),
		});

		// Si el partido ya no existe (404), para nosotros es un éxito
		if (res.status === 404) {
			console.log("El partido ya no existía en el servidor.");
			return true;
		}

		if (!res.ok) {
			const errorText = await res.text();
			console.error("!!!!!!!!!!!!!!!!!!!!!!! ERROR REAL AL BORRAR PARTIDO:", errorText);
			throw new Error(`Status ${res.status}`);
		}

		// Clear events cache for this match
		await AsyncStorage.removeItem(`${MATCH_EVENTS_CACHE_PREFIX}${matchId}`);

		return true;
	} catch (err) {
		console.warn('deleteMatch failed', err);
		return false;
	}
}


//obteber partidos de un jugador por su id
export async function getMatchesByPlayer(playerId: number) {
	try {
		const response = await fetch(`${API_BASE}/api/jugadores/${playerId}/partidos`, {
			method: 'GET',
			headers: headers(), // Asegúrate de que headers() sea tu función de cabeceras
		});

		if (!response.ok) throw new Error('Error al obtener partidos del jugador');
		return await response.json();
	} catch (error) {
		console.error("Error en getMatchesByPlayer:", error);
		return [];
	}
}
// Exports utility so app can configure base url and auth token at runtime.
export default {
	setApiBase,
	setAuthToken,
	getPlayers,
	getTeams,
	getMatches,
	getPlayer,
	getMatch,
	addEvent,
	updateEvent,
	deleteEvent,
	addMatch,
	deleteMatch,
	login,
	getMatchesByPlayer,
};
