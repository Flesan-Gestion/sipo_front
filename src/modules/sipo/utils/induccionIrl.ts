import { ToastSeverityMessageEnum } from '../../../shared/interfaces/toast-message.interface';

/** Lo que pasó con el correo de la inducción de seguridad (plataforma IRL) al aprobar la ficha: `induccion_irl` en la respuesta de
 * la aprobación (null si IRL no está conectado o la ficha aún no queda aprobada). */
interface ResultadoInduccionIrl {
	enviado?: boolean;
	correo?: string;
	error?: string | null;
}

/** Aviso para quien aprueba: a quién se envió el enlace de la inducción o por qué no. Si falló, la ficha queda aprobada igual y el
 * correo se reintenta con «Enviar correo» en el detalle de la ficha. */
export const avisoInduccionIrl = (
	datosAprobacion: unknown
): { severidad: ToastSeverityMessageEnum; mensaje: string } | null => {
	const r = (datosAprobacion as { induccion_irl?: ResultadoInduccionIrl | null } | null)?.induccion_irl;
	if (!r) return null;
	if (r.enviado) {
		return {
			severidad: ToastSeverityMessageEnum.SUCCESS,
			mensaje: `Se envió el enlace de la inducción de seguridad a ${r.correo}.`,
		};
	}
	return {
		severidad: ToastSeverityMessageEnum.WARN,
		mensaje: `La ficha quedó aprobada, pero no se envió la inducción de seguridad: ${r.error || 'motivo desconocido.'} Inténtalo de nuevo con «Enviar correo» en el detalle de la ficha.`,
	};
};
