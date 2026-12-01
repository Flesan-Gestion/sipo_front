<template>
	<section v-if="estado && estado.configurado" class="ficha-section border-1 border-300 border-round bg-white p-3">
		<h3 class="ficha-section__title">Inducción de seguridad (IRL)</h3>

		<p v-if="estado.error" class="text-sm text-red-700 m-0 mb-2">{{ estado.error }}</p>
		<p v-if="!induccion && !estado.aprobada" class="text-sm text-color-secondary m-0">
			La inducción se crea al aprobar la ficha: a la persona le llega por correo<template v-if="estado.correo">
			({{ estado.correo }})</template> el enlace para hacerla en su teléfono. Es su única entrada.
		</p>
		<p v-else-if="!induccion && !estado.error" class="text-sm text-color-secondary m-0">
			La persona todavía no tiene su inducción: el correo no se pudo enviar al aprobar la ficha. Envíalo de nuevo.
		</p>

		<template v-if="induccion">
			<div class="flex flex-wrap align-items-center gap-3 text-sm mb-3">
				<Tag :value="etiquetaEstado" :severity="induccion.estado === 'completada' ? 'success' : 'info'" />
				<span>En su teléfono: {{ induccion.aDistancia?.listos }} de {{ induccion.aDistancia?.total }} hojas</span>
				<span class="text-color-secondary">Total: {{ induccion.listos }} de {{ induccion.total }}</span>
			</div>
			<p class="text-sm m-0">
				<template v-if="induccion.enlace?.vigente">
					Enlace enviado por correo<template v-if="estado.correo"> a {{ estado.correo }}</template> el
					{{ fecha(induccion.enlace.creadoAt) }}.
					{{
						induccion.enlace.ultimoIngresoAt
							? `La persona lo abrió por última vez el ${fecha(induccion.enlace.ultimoIngresoAt)}.`
							: 'La persona aún no lo abre.'
					}}
				</template>
				<template v-else>El enlace de la inducción no está vigente.</template>
				<span v-if="induccion.venceAt" class="text-color-secondary"> La inducción vence el {{ dia(induccion.venceAt) }}.</span>
			</p>
		</template>

		<div v-if="estado.puede_reenviar" class="flex flex-wrap align-items-center gap-3 mt-3">
			<Button
				type="button"
				:label="induccion ? 'Reenviar correo' : 'Enviar correo'"
				icon="pi pi-envelope"
				size="small"
				:loading="enviando"
				@click="reenviar"
			/>
			<small class="text-color-secondary">Envía un enlace nuevo a la persona; el anterior deja de servir.</small>
		</div>
	</section>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue';
import { useGlobalStore } from '../../../store/global';
import { ToastSeverityMessageEnum } from '../../../shared/interfaces/toast-message.interface';
import { SipoFichasService } from '../services/SipoFichasService';

/**
 * Inducción de seguridad (plataforma IRL) de la ficha. Se crea al aprobarla y a la persona le llega por correo el enlace, su única
 * entrada (con el mismo enlace vuelve y sigue donde quedó). Aquí se ve su avance y el estado de ese enlace, y RRHH puede reenviar
 * el correo. La sección 7 de la declaración de salud se marca en IRL. Si IRL no está conectado, no se muestra.
 */
const props = defineProps<{ fichaId: number | null }>();

const global = useGlobalStore();
const estado = ref<Record<string, any> | null>(null);
const enviando = ref(false);

const ESTADOS: Record<string, string> = {
	seleccionado: 'Sin empezar',
	en_curso: 'En curso',
	listo_para_firma: 'Lista para firmar en la obra',
	reprobada: 'Detenida: test reprobado',
	en_firma: 'En firma',
	completada: 'Completada',
	vencida: 'Vencida',
	anulada: 'Anulada',
	rechazada: 'Firma rechazada',
};

const induccion = computed(() => estado.value?.induccion ?? null);
const etiquetaEstado = computed(() => ESTADOS[induccion.value?.estado] ?? induccion.value?.estado ?? '');

const fecha = (iso: string | null | undefined) =>
	iso ? new Date(iso).toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
const dia = (iso: string | null | undefined) =>
	iso ? new Date(iso).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';

const cargar = async (id: number | null) => {
	estado.value = null;
	if (!id) return;
	try {
		const res = await SipoFichasService.getInduccion(id);
		estado.value = (res?.data as Record<string, any>) ?? null;
	} catch {
		estado.value = null;
	}
};

const reenviar = async () => {
	if (!props.fichaId) return;
	enviando.value = true;
	try {
		const res = await SipoFichasService.reenviarCorreoInduccion(props.fichaId);
		const correo = res?.data?.correo;
		global.utl.genCustomeToast(
			ToastSeverityMessageEnum.SUCCESS,
			'Inducción',
			correo ? `Se envió el enlace de la inducción a ${correo}.` : 'Se envió el enlace de la inducción.'
		);
		await cargar(props.fichaId);
	} catch (err: any) {
		const data = err?.response?.data;
		const mensaje = data?.errors?.induccion?.[0] || data?.detail || 'No se pudo enviar el correo.';
		global.utl.genCustomeToast(ToastSeverityMessageEnum.ERROR, 'Inducción', String(mensaje));
	} finally {
		enviando.value = false;
	}
};

watch(
	() => props.fichaId,
	(id) => void cargar(id),
	{ immediate: true }
);
</script>

<style scoped>
/* Igual que las secciones de SipoFichaDetalleModal.vue (sus estilos son scoped y no alcanzan a este componente). */
.ficha-section__title {
	margin: 0 0 1rem;
	font-size: 0.95rem;
	font-weight: 700;
	text-transform: uppercase;
	color: #252527;
	border-bottom: 2px solid #dc2626;
	padding-bottom: 0.35rem;
}
</style>
