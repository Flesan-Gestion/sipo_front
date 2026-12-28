export const MSG_LISTA_NEGRA_CHECK =
	'Hubo un problema con agregar el candidato, por favor contactarse con el equipo de RRHH';
export const MSG_RUT_VALIDADO = 'Candidato validado correctamente';
export const MSG_RUT_INVALIDO_CHECK = 'RUT inválido o vacío';
export const MSG_RUT_NO_VERIFICADO = 'No fue posible verificar el RUT ingresado.';

export const esDetalleListaNegra = (detail: string): boolean => {
	const normalized = detail.trim().toLowerCase();
	return (
		normalized.includes('lista negra') ||
		normalized.includes('bloqueado') ||
		normalized.includes('oficina central')
	);
};
