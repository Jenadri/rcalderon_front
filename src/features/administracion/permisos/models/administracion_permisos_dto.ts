export interface security_action {
  action_id: number;
  code: string;
  name: string;
  description_alt?: string | null;
  is_active: boolean;
  row_status: boolean;
  created_by?: number;
  created_date?: string;
  modified_by?: number | null;
  modified_date?: string | null;
}

export interface business_entity {
  business_entity_id: number;
  application_id?: number | null;
  code: string;
  name: string;
  description_alt?: string | null;
  is_active: boolean;
  row_status: boolean;
  created_by?: number;
  created_date?: string;
  modified_by?: number | null;
  modified_date?: string | null;
}

export interface permission_item_dto {
  permission_id: number;
  code: string;
  description?: string | null;

  business_entity_id: number;
  business_entity_code: string;
  business_entity_name: string;

  action_id: number;
  action_code: string;
  action_name: string;

  is_active: boolean;
  row_status?: boolean;

  /**
   * Indica si el permiso está asignado al rol consultado.
   * No confundir con is_active, que pertenece al catálogo de permisos.
   */
  is_assigned?: boolean;
}

export interface save_role_permission_dto {
  role_id: number;
  permission_ids: number[];
}

export interface save_role_permission_response_dto {
  saved: boolean;
  permissions: permission_item_dto[];
}
