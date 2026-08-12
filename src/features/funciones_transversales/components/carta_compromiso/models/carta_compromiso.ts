export interface CartaCompromiso {
    id_carta_compromiso: number;
    id_expediente: number;
    email_constructora: string;
    entidad: string;
    estado_proceso: string;
    carta_emitida: boolean;
    motivo_rechazo: string;
    ruta_pdf: string;
    fecha_hora: string;
    usuario_o_proceso_ejecutor: string;
}

export interface CartaCompromisoHistorico {
    id_carta_compromiso: number;
    fecha_hora?: string;
    usuario_o_proceso_ejecutor?: string;
    estado_proceso?: string;
    carta_emitida: boolean;
    motivo_rechazo?: string;
    ruta_pdf?: string;
}

export interface GenerarCartaCompromiso {
    email_constructora: string;
    entidad: string;
    inmueble: string;
    direccion_inmueble: string;
    conjunto_proyecto: string;
    ciudad: string;
    matricula_inmobiliaria: string;
    banco_destinatario: string;
    constructora: string;
}