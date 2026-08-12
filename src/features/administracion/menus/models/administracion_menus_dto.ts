export interface administracion_menu {
  menu_id: number;
  menu_padre_id?: number | null;
  name: string;
  icon_name?: string | null;
  description_alt?: string | null;
  menu_url?: string | null;
  is_show_navbar?: boolean | null;
  is_show_home_menu?: boolean | null;
  orden: number;
  is_active: boolean;
  row_status: boolean;
  created_by: number;
  created_date: string;
  modified_by?: number | null;
  modified_date?: string | null;
}

export interface menu_item_dto {
  menu_id: number;
  name: string;
  menu_url?: string | null;
  menu_padre_id?: number | null;
  icon_name?: string | null;
  disabled: boolean;
  is_active: boolean;
  children: menu_item_dto[];
}

export interface save_role_menu_dto {
  role_id: number;
  menu_ids: number[];
}

export interface save_role_menu_response_dto {
  saved: boolean;
  menus: menu_item_dto[];
}
