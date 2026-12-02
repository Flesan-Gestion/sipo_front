import axios from 'axios';
import { ApiResponse } from '../../../shared/interfaces/api-response.interface';

export interface SipoFichaListItem {
	id: number;
	rut: string;
	nombre_colaborador: string;
	centro_costo: string;
	centro_costo_id?: string;
	centro_costo_nombre?: string;
	razon_social: string;
	razon_social_id?: string;
	razon_social_nombre?: string;
	fecha_ingreso: string | null;
	cargo?: string;
	estado?: string;
	estado_label?: string;
	can_aprobar?: boolean;
	can_editar?: boolean;
	can_retroceder?: boolean;
	can_eliminar?: boolean;
	correo_jefe_directo?: string;
	correo_admin_obra?: string;
	created_at?: string;
}

export interface SipoContextoJefeTerreno {
	encontrado: boolean;
	cc_valido: boolean;
	jefe_user_id: string;
	jefe_nombre: string;
	jefe_correo: string;
	jefe_label: string;
	razon_social_id: string;
	razon_social_nombre: string;
	centro_costo_id: string;
	centro_costo_nombre: string;
	external_code_pais: string;
	mensaje: string;
	cargos?: { external_code: string; nombre: string }[];
}

export interface SipoRangoSueldo {
	id: number;
	cargo: string;
	sueldo: number;
	actualizado_por?: string | null;
	updated_at?: string | null;
}

export class SipoFichasService {
	private static url = import.meta.env.APP_API_URL;

	static async getContextoJefeTerreno(): Promise<ApiResponse<SipoContextoJefeTerreno>> {
		const response = await axios.get(`${SipoFichasService.url}/sipo/fichas/contexto-jefe-terreno/`);
		return response.data;
	}

	static async getRangosSueldo(): Promise<ApiResponse<SipoRangoSueldo[]>> {
		const response = await axios.get(`${SipoFichasService.url}/sipo/fichas/rangos-sueldo/`);
		return response.data;
	}

	static async list(
		search?: string,
		aprobadas?: boolean,
		razonSocialId?: string | null
	): Promise<ApiResponse<SipoFichaListItem[]>> {
		const response = await axios.get(`${SipoFichasService.url}/sipo/fichas/`, {
			params: {
				search: search || undefined,
				aprobadas: aprobadas ? true : undefined,
				razon_social_id: razonSocialId || undefined,
			},
		});
		return response.data;
	}

	static async exportarExcel(params: {
		search?: string;
		estado?: string | null;
		razonSocialId?: string | null;
		centroCostoId?: string | null;
	} = {}): Promise<Blob> {
		const response = await axios.get(
			`${SipoFichasService.url}/sipo/fichas/exportar-excel/`,
			{
				params: {
					search: params.search || undefined,
					estado: params.estado || undefined,
					razon_social_id: params.razonSocialId || undefined,
					centro_costo_id: params.centroCostoId || undefined,
				},
				responseType: 'blob',
			}
		);
		return response.data;
	}

	static async create(formData: FormData): Promise<ApiResponse<Record<string, unknown>>> {
		const response = await axios.post(`${SipoFichasService.url}/sipo/fichas/`, formData);
		return response.data;
	}

	static async update(
		id: number,
		formData: FormData
	): Promise<ApiResponse<Record<string, unknown>>> {
		const response = await axios.patch(`${SipoFichasService.url}/sipo/fichas/${id}/`, formData);
		return response.data;
	}

	static async getById(id: number): Promise<ApiResponse<Record<string, unknown>>> {
		const response = await axios.get(`${SipoFichasService.url}/sipo/fichas/${id}/`);
		return response.data;
	}

	static async aprobar(id: number): Promise<ApiResponse<Record<string, unknown>>> {
		const response = await axios.post(`${SipoFichasService.url}/sipo/fichas/${id}/aprobar/`);
		return response.data;
	}

	static async retroceder(id: number): Promise<ApiResponse<Record<string, unknown>>> {
		const response = await axios.post(`${SipoFichasService.url}/sipo/fichas/${id}/retroceder/`);
		return response.data;
	}

	static async rechazar(
		id: number,
		comentario: string
	): Promise<ApiResponse<Record<string, unknown>>> {
		const response = await axios.post(`${SipoFichasService.url}/sipo/fichas/${id}/rechazar/`, {
			comentario,
		});
		return response.data;
	}

	/** Inducción de seguridad (plataforma IRL) de la ficha: avance y estado del enlace que se envió por correo. */
	static async getInduccion(id: number): Promise<ApiResponse<Record<string, any>>> {
		const response = await axios.get(`${SipoFichasService.url}/sipo/fichas/${id}/induccion/`);
		return response.data;
	}

	/** RRHH reenvía a la persona el correo con el enlace a su inducción de seguridad (IRL crea uno nuevo; el anterior deja de
	 * servir). También sirve si el envío falló al aprobar la ficha. */
	static async reenviarCorreoInduccion(
		id: number
	): Promise<ApiResponse<{ enviado: boolean; correo: string; error: string | null }>> {
		const response = await axios.post(`${SipoFichasService.url}/sipo/fichas/${id}/induccion/correo/`);
		return response.data;
	}

	static async generarAcceso(id: number) {
		const response = await axios.post(`${SipoFichasService.url}/sipo/fichas/${id}/acceso/`);
		return response.data;
	}

	static async reenviarInvitacion(id: number) {
		const response = await axios.post(
			`${SipoFichasService.url}/sipo/fichas/${id}/reenviar-invitacion/`
		);
		return response.data;
	}

	static async eliminar(id: number): Promise<ApiResponse<{ id: number; deleted: boolean }>> {
		const response = await axios.delete(`${SipoFichasService.url}/sipo/fichas/${id}/`);
		return response.data;
	}

	static async getPdfBlob(id: number): Promise<Blob> {
		const response = await axios.get(`${SipoFichasService.url}/sipo/fichas/${id}/pdf/`, {
			responseType: 'blob',
		});
		return response.data;
	}

	static pdfUrl(id: number): string {
		return `${SipoFichasService.url}/sipo/fichas/${id}/pdf/`;
	}
}
