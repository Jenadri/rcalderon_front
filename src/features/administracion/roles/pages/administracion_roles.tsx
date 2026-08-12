import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Checkbox } from 'primereact/checkbox';
import { Column } from 'primereact/column';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { InputSwitch } from 'primereact/inputswitch';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { Tree } from 'primereact/tree';
import type { TreeNode } from 'primereact/treenode';

import type { administracion_rol } from '../models/administracion_roles_dto';
import type { menu_item_dto } from '../../menus/models/administracion_menus_dto';
import type { permission_item_dto } from '../../permisos/models/administracion_permisos_dto';

import { use_administracion_roles } from '../hooks/use_administracion_roles';
import { use_create_administracion_rol } from '../hooks/use_create_administracion_rol';
import { use_update_administracion_rol } from '../hooks/use_update_administracion_rol';
import { use_delete_administracion_rol } from '../hooks/use_delete_administracion_rol';
import { use_get_menu_jerarquico } from '../../menus/hooks/use_get_menu_jerarquico';
import { use_get_menu_by_role } from '../../menus/hooks/use_get_menu_by_role';
import { use_save_role_menu } from '../../menus/hooks/use_save_role_menu';
import { use_get_permissions } from '../../permisos/hooks/use_get_permissions';
import { use_get_permission_by_role } from '../../permisos/hooks/use_get_permission_by_role';
import { use_save_role_permission } from '../../permisos/hooks/use_save_role_permission';

const renderResponsiveCell = (value: ReactNode, titulo: string) => <div data-titulo={titulo}>{value ?? ''}</div>;

const now = () => new Date().toISOString();

const ROLE_CODE_LENGTH = 23;
const ROLE_CODE_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';

const ACTION_ORDER = ['consultar', 'editar', 'avanzar', 'eliminar'];

const normalize_code = (value?: string | null) =>
  (value ?? '').trim().toLowerCase();

const generate_role_code = () => {
  const values = new Uint32Array(ROLE_CODE_LENGTH - 1);
  window.crypto.getRandomValues(values);

  const suffix = Array.from(values)
    .map((value) => ROLE_CODE_CHARS[value % ROLE_CODE_CHARS.length])
    .join('');

  return `_${suffix}`;
};

const build_initial_state = (): administracion_rol => ({
  role_id: 0,
  code: generate_role_code(),
  name: '',
  is_active: true,
  row_status: true,
  created_by: 0,
  created_date: now(),
  modified_by: null,
  modified_date: null,
});

const build_tree_nodes = (menus: menu_item_dto[]): TreeNode[] =>
  menus.map((menu) => ({
    key: String(menu.menu_id),
    label: menu.name,
    data: menu,
    icon: menu.children?.length ? 'pi pi-folder' : 'pi pi-file',
    children: build_tree_nodes(menu.children ?? []),
    selectable: !menu.disabled,
  }));

const collect_menu_ids = (menus: menu_item_dto[]) => {
  const ids = new Set<number>();

  const visit = (menu: menu_item_dto) => {
    if (menu.menu_id > 0) {
      ids.add(menu.menu_id);
    }

    (menu.children ?? []).forEach(visit);
  };

  menus.forEach(visit);

  return ids;
};

const build_selection_keys_from_ids = (
  menus: menu_item_dto[],
  selected_ids: Set<number>,
) => {
  const selection_keys: Record<string, { checked: boolean; partialChecked: boolean }> = {};

  const visit = (menu: menu_item_dto): { selected: boolean; partial: boolean } => {
    const child_results = (menu.children ?? []).map(visit);
    const has_children = child_results.length > 0;

    const own_selected = selected_ids.has(menu.menu_id);
    const all_children_selected =
      has_children &&
      child_results.every((result) => result.selected && !result.partial);

    const has_selected_children = child_results.some(
      (result) => result.selected || result.partial,
    );

    const is_selected = own_selected || all_children_selected;
    const is_partial = !is_selected && has_selected_children;

    if (is_selected || is_partial) {
      selection_keys[String(menu.menu_id)] = {
        checked: is_selected,
        partialChecked: is_partial,
      };
    }

    return {
      selected: is_selected,
      partial: is_partial,
    };
  };

  menus.forEach(visit);

  return selection_keys;
};

const collect_descendant_menu_ids = (node: TreeNode): number[] => {
  const ids: number[] = [];

  const menu_id = Number(node.key);

  if (!Number.isNaN(menu_id) && menu_id > 0) {
    ids.push(menu_id);
  }

  (node.children ?? []).forEach((child) => {
    ids.push(...collect_descendant_menu_ids(child));
  });

  return ids;
};

const get_checked_menu_ids = (
  nodes: TreeNode[],
  selection_keys: Record<string, { checked?: boolean; partialChecked?: boolean }>,
) => {
  const ids = new Set<number>();

  const visit = (node: TreeNode) => {
    const key = String(node.key ?? '');
    const selection = selection_keys[key];

    if (selection?.checked) {
      collect_descendant_menu_ids(node).forEach((menu_id) => ids.add(menu_id));
      return;
    }

    (node.children ?? []).forEach(visit);
  };

  nodes.forEach(visit);

  return Array.from(ids);
};

type action_column = {
  action_id: number;
  action_code: string;
  action_name: string;
};

type permission_matrix_row = {
  business_entity_id: number;
  business_entity_code: string;
  business_entity_name: string;
  permissions_by_action: Record<string, permission_item_dto>;
};

const sort_actions = (actions: action_column[]) =>
  [...actions].sort((a, b) => {
    const a_index = ACTION_ORDER.indexOf(normalize_code(a.action_code));
    const b_index = ACTION_ORDER.indexOf(normalize_code(b.action_code));

    if (a_index !== -1 || b_index !== -1) {
      return (a_index === -1 ? 999 : a_index) - (b_index === -1 ? 999 : b_index);
    }

    return a.action_name.localeCompare(b.action_name);
  });

const build_permission_matrix = (
  permissions: permission_item_dto[],
): {
  actions: action_column[];
  rows: permission_matrix_row[];
} => {
  const actions_by_code = new Map<string, action_column>();
  const rows_by_entity = new Map<number, permission_matrix_row>();

  permissions
    .filter((permission) => permission.row_status !== false)
    .forEach((permission) => {
      const action_code = normalize_code(permission.action_code);
      const business_entity_id = permission.business_entity_id;

      if (!action_code || !business_entity_id) {
        return;
      }

      if (!actions_by_code.has(action_code)) {
        actions_by_code.set(action_code, {
          action_id: permission.action_id,
          action_code,
          action_name: permission.action_name,
        });
      }

      if (!rows_by_entity.has(business_entity_id)) {
        rows_by_entity.set(business_entity_id, {
          business_entity_id,
          business_entity_code: permission.business_entity_code,
          business_entity_name: permission.business_entity_name,
          permissions_by_action: {},
        });
      }

      rows_by_entity.get(business_entity_id)!.permissions_by_action[action_code] = {
        ...permission,
        action_code,
      };
    });

  const rows = Array.from(rows_by_entity.values()).sort((a, b) =>
    a.business_entity_name.localeCompare(b.business_entity_name),
  );

  return {
    actions: sort_actions(Array.from(actions_by_code.values())),
    rows,
  };
};

const filter_permission_matrix_rows = (
  rows: permission_matrix_row[],
  filter: string,
) => {
  const normalized_filter = normalize_code(filter);

  if (!normalized_filter) {
    return rows;
  }

  return rows.filter((row) => {
    const name = normalize_code(row.business_entity_name);
    const code = normalize_code(row.business_entity_code);

    return name.includes(normalized_filter) || code.includes(normalized_filter);
  });
};

const get_assigned_permission_ids = (
  role_permissions: permission_item_dto[],
) => {
  const ids = new Set<number>();

  role_permissions.forEach((permission) => {
    const action_code = normalize_code(permission.action_code);

    if (action_code === 'eliminar') {
      return;
    }

    // IMPORTANTE:
    // is_active pertenece al catálogo permission.
    // is_assigned indica si el permiso está asignado al rol mediante role_permission.
    // Por eso el checkbox solo debe marcarse cuando is_assigned = true.
    if (permission.is_assigned === true && permission.permission_id > 0) {
      ids.add(permission.permission_id);
    }
  });

  return ids;
};

export default function AdministracionRolesPage() {
  const toast = useRef<Toast>(null);

  const [visible, set_visible] = useState(false);
  const [visible_menu, set_visible_menu] = useState(false);
  const [visible_permission, set_visible_permission] = useState(false);

  const [form, set_form] = useState<administracion_rol>(
    build_initial_state(),
  );

  const [selected_role, set_selected_role] = useState<administracion_rol | null>(null);

  const [menu_nodes, set_menu_nodes] = useState<TreeNode[]>([]);
  const [menu_selection_keys, set_menu_selection_keys] = useState<Record<string, { checked?: boolean; partialChecked?: boolean }>>({});

  const [permission_items, set_permission_items] = useState<permission_item_dto[]>([]);
  const [selected_permission_ids, set_selected_permission_ids] = useState<Set<number>>(new Set());
  const [permission_filter, set_permission_filter] = useState('');
  const [role_filter, set_role_filter] = useState('');

  const {
    roles,
    loading: loading_roles,
    reload_roles,
  } = use_administracion_roles();

  const {
    create_role,
    loading: creating_role,
  } = use_create_administracion_rol();

  const {
    update_role,
    loading: updating_role,
  } = use_update_administracion_rol();

  const {
    delete_role,
    loading: deleting_role,
  } = use_delete_administracion_rol();

  const {
    get_menu_jerarquico,
    loading: loading_menu_jerarquico,
  } = use_get_menu_jerarquico();

  const {
    get_menu_by_role,
    loading: loading_menu_by_role,
  } = use_get_menu_by_role();

  const {
    save_role_menu,
    loading: saving_role_menu,
  } = use_save_role_menu();

  const {
    get_permissions,
    loading: loading_permissions,
  } = use_get_permissions();

  const {
    get_permission_by_role,
    loading: loading_permission_by_role,
  } = use_get_permission_by_role();

  const {
    save_role_permission,
    loading: saving_role_permission,
  } = use_save_role_permission();

  const roles_visibles = roles?.filter(
    (role) => role.row_status === true,
  );

  const filtered_roles = useMemo(() => {
    const term = role_filter.trim().toLowerCase();

    if (!term) {
      return roles_visibles ?? [];
    }

    return (roles_visibles ?? []).filter((role) =>
      [
        role.role_id,
        role.code,
        role.name,
        role.is_active ? 'Activo' : 'Inactivo',
      ]
        .some((value) =>
          String(value ?? '').toLowerCase().includes(term),
        ),
    );
  }, [roles_visibles, role_filter]);

  const is_busy =
    creating_role ||
    updating_role ||
    deleting_role;

  const is_menu_busy =
    loading_menu_jerarquico ||
    loading_menu_by_role ||
    saving_role_menu;

  const is_permission_busy =
    loading_permissions ||
    loading_permission_by_role ||
    saving_role_permission;

  const permission_matrix = useMemo(
    () => build_permission_matrix(permission_items),
    [permission_items],
  );

  const filtered_permission_rows = useMemo(
    () => filter_permission_matrix_rows(permission_matrix.rows, permission_filter),
    [permission_matrix.rows, permission_filter],
  );

  useEffect(() => {
    load_roles();
  }, []);

  const load_roles = async () => {
    try {
      await reload_roles();
    } catch (error) {
      console.error(error);

      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudieron cargar los roles.',
        life: 3000,
      });
    }
  };

  const update_field = <
    K extends keyof administracion_rol,
  >(
    field: K,
    value: administracion_rol[K],
  ) => {
    set_form((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validate_form = () => {
    const errors: string[] = [];
    const code = form.code?.trim() ?? '';

    if (!form.name?.trim()) {
      errors.push('Debe ingresar el nombre del rol.');
    }

    if (!code) {
      errors.push('Debe ingresar el código del rol.');
    }

    if (code && !/^[a-zA-Z0-9_-]+$/.test(code)) {
      errors.push(
        'El código del rol solo permite letras, números, guion bajo (_) y guion medio (-).',
      );
    }

    if (code.length > 50) {
      errors.push(
        'El código del rol no debe superar los 50 caracteres.',
      );
    }

    return errors;
  };

  const handle_nuevo = () => {
    set_form(build_initial_state());
    set_visible(true);
  };

  const handle_editar = (role: administracion_rol) => {
    set_form({
      ...role,
      code: role.code ?? '',
    });

    set_visible(true);
  };

  const handle_asignar_menu = async (role: administracion_rol) => {
    if (!role.role_id || role.role_id <= 0) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Debe guardar el rol antes de asignar menús.',
        life: 3000,
      });

      return;
    }

    try {
      set_selected_role(role);
      set_visible_menu(true);
      set_menu_nodes([]);
      set_menu_selection_keys({});

      const [
        all_menus_response,
        role_menus_response,
      ] = await Promise.all([
        get_menu_jerarquico(),
        get_menu_by_role(role.role_id),
      ]);

      if (!all_menus_response.status) {
        throw new Error(
          all_menus_response.message ||
            'No se pudieron cargar los menús disponibles.',
        );
      }

      if (!role_menus_response.status) {
        throw new Error(
          role_menus_response.message ||
            'No se pudieron cargar los menús asignados al rol.',
        );
      }

      const all_menus = all_menus_response.detail ?? [];
      const role_menus = role_menus_response.detail ?? [];
      const assigned_menu_ids = collect_menu_ids(role_menus);

      set_menu_nodes(build_tree_nodes(all_menus));
      set_menu_selection_keys(
        build_selection_keys_from_ids(all_menus, assigned_menu_ids),
      );
    } catch (error) {
      console.error(error);

      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail:
          error instanceof Error ? error.message : 'No se pudieron cargar los menús del rol.',
        life: 3000,
      });
    }
  };

  const handle_asignar_permisos = async (role: administracion_rol) => {
    if (!role.role_id || role.role_id <= 0) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Debe guardar el rol antes de asignar permisos.',
        life: 3000,
      });

      return;
    }

    try {
      set_selected_role(role);
      set_visible_permission(true);
      set_permission_items([]);
      set_selected_permission_ids(new Set());
      set_permission_filter('');

      const [
        permissions_response,
        role_permissions_response,
      ] = await Promise.all([
        get_permissions(),
        get_permission_by_role(role.role_id),
      ]);

      if (!permissions_response.status) {
        throw new Error(
          permissions_response.message ||
            'No se pudieron cargar los permisos.',
        );
      }

      if (!role_permissions_response.status) {
        throw new Error(
          role_permissions_response.message ||
            'No se pudieron cargar los permisos del rol.',
        );
      }

      const permissions = permissions_response.detail ?? [];
      const role_permissions = role_permissions_response.detail ?? [];

      set_permission_items(permissions);

      // Los checks iniciales NO salen de permission.is_active.
      // Salen exclusivamente de role_permission, representado por is_assigned.
      set_selected_permission_ids(get_assigned_permission_ids(role_permissions));
    } catch (error) {
      console.error(error);

      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail:
          error instanceof Error ? error.message : 'No se pudieron cargar los permisos.',
        life: 3000,
      });
    }
  };

  const handle_guardar_menu = async () => {
    if (!selected_role?.role_id) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Debe seleccionar un rol válido.',
        life: 3000,
      });

      return;
    }

    try {
      const menu_ids = get_checked_menu_ids(
        menu_nodes,
        menu_selection_keys,
      );

      const response = await save_role_menu({
        role_id: selected_role.role_id,
        menu_ids,
      });

      if (!response.status) {
        throw new Error(
          response.message ||
            'No se pudo guardar la asignación de menús.',
        );
      }

      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail:
          response.message ||
          'Menús asignados correctamente.',
        life: 3000,
      });

      set_visible_menu(false);
      set_selected_role(null);
      set_menu_nodes([]);
      set_menu_selection_keys({});
    } catch (error) {
      console.error(error);

      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail:
          error instanceof Error ? error.message : 'Ocurrió un error.',
        life: 3000,
      });
    }
  };

  const handle_guardar_permisos = async () => {
    if (!selected_role?.role_id) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Debe seleccionar un rol válido.',
        life: 3000,
      });

      return;
    }

    try {
      const permission_ids = Array.from(selected_permission_ids);

      const response = await save_role_permission({
        role_id: selected_role.role_id,
        permission_ids,
      });

      if (!response.status) {
        throw new Error(
          response.message ||
            'No se pudo guardar la asignación de permisos.',
        );
      }

      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail:
          response.message ||
          'Permisos asignados correctamente.',
        life: 3000,
      });

      set_visible_permission(false);
      set_selected_role(null);
      set_permission_items([]);
      set_selected_permission_ids(new Set());
      set_permission_filter('');
    } catch (error) {
      console.error(error);

      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail:
          error instanceof Error ? error.message : 'Ocurrió un error.',
        life: 3000,
      });
    }
  };

  const toggle_permission = (
    permission: permission_item_dto,
    checked: boolean,
  ) => {
    const action_code = normalize_code(permission.action_code);

    if (action_code === 'eliminar') {
      return;
    }

    set_selected_permission_ids((prev) => {
      const next = new Set(prev);

      if (checked) {
        next.add(permission.permission_id);
      } else {
        next.delete(permission.permission_id);
      }

      return next;
    });
  };

  const get_visible_permission_ids_by_action = (action_code: string) => {
    const normalized_action_code = normalize_code(action_code);

    if (normalized_action_code === 'eliminar') {
      return [];
    }

    return filtered_permission_rows
      .map((row) => row.permissions_by_action[normalized_action_code])
      .filter((permission): permission is permission_item_dto =>
        Boolean(permission?.permission_id),
      )
      .map((permission) => permission.permission_id);
  };

  const is_action_all_checked = (action_code: string) => {
    const permission_ids = get_visible_permission_ids_by_action(action_code);

    return permission_ids.length > 0 &&
      permission_ids.every((permission_id) => selected_permission_ids.has(permission_id));
  };

  const is_action_partially_checked = (action_code: string) => {
    const permission_ids = get_visible_permission_ids_by_action(action_code);

    return permission_ids.some((permission_id) => selected_permission_ids.has(permission_id)) &&
      !is_action_all_checked(action_code);
  };

  const toggle_action_permissions = (
    action_code: string,
    checked: boolean,
  ) => {
    const normalized_action_code = normalize_code(action_code);

    if (normalized_action_code === 'eliminar') {
      return;
    }

    const permission_ids = get_visible_permission_ids_by_action(normalized_action_code);

    set_selected_permission_ids((prev) => {
      const next = new Set(prev);

      permission_ids.forEach((permission_id) => {
        if (checked) {
          next.add(permission_id);
        } else {
          next.delete(permission_id);
        }
      });

      return next;
    });
  };

  const handle_eliminar = async (role_id: number) => {
    try {
      const response = await delete_role(role_id);

      if (!response.status) {
        throw new Error(
          response.message ||
            'No se pudo eliminar el rol.',
        );
      }

      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail:
          response.message ||
          'Rol eliminado correctamente.',
        life: 3000,
      });

      await load_roles();
    } catch (error) {
      console.error(error);

      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail:
          error instanceof Error ? error.message : 'Ocurrió un error.',
        life: 3000,
      });
    }
  };

  const confirmar_eliminar = (role_id: number) => {
    confirmDialog({
      message: '¿Deseas eliminar este rol?',
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',

      acceptLabel: 'Sí',
      rejectLabel: 'No',

      acceptClassName: 'ml-3',
      rejectClassName: 'mr-3',

      accept: () => {
        (document.activeElement as HTMLElement)?.blur();
        handle_eliminar(role_id);
      },

      reject: () => {
        (document.activeElement as HTMLElement)?.blur();
      },
    });
  };

  const handle_guardar = async () => {
    const validation_errors = validate_form();

    if (validation_errors.length > 0) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: validation_errors.join('\n'),
        life: 3000,
      });

      return;
    }

    try {
      const payload: administracion_rol = {
        ...form,
        name: form.name.trim(),
        code: (form.code ?? '').trim(),
        row_status: true,
        created_date: form.created_date || now(),
        modified_date:
          form.role_id === 0
            ? null
            : now(),
      };

      const response =
        payload.role_id === 0
          ? await create_role(payload)
          : await update_role(payload);

      if (!response.status) {
        throw new Error(
          response.message ||
            'No se pudo guardar el rol.',
        );
      }

      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail:
          response.message ||
          'Rol guardado correctamente.',
        life: 3000,
      });

      set_visible(false);

      await load_roles();
    } catch (error) {
      console.error(error);

      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail:
          error instanceof Error ? error.message : 'Ocurrió un error.',
        life: 3000,
      });
    }
  };

  return (
    <>
      <ConfirmDialog />
      <Toast ref={toast} />

      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Administración de Roles
      </h2>

      <Card className="w-full shadow-md card-presto-form">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:w-80">
            <i className="pi pi-search pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-gray-500" />
            <InputText
              value={role_filter}
              onChange={(event) => set_role_filter(event.target.value)}
              placeholder="Filtro de búsqueda"
              className="w-full rounded-md border border-gray-300 py-2"
              style={{ paddingLeft: '2.75rem', paddingRight: '0.75rem' }}
            />
          </div>

          <Button
            label="Nuevo Rol"
            icon="pi pi-plus"
            severity="success"
            onClick={handle_nuevo}
          />
        </div>

        <DataTable
          value={filtered_roles}
          paginator
          rows={10}
          loading={loading_roles}
          size="small"
          className="text-sm datatable-presto"
          emptyMessage="No existen roles registrados"
        >
          <Column
            field="role_id"
            header="ID"
            body={(row_data) => renderResponsiveCell(row_data.role_id, 'ID: ')}
          />

          <Column
            field="name"
            header="Nombre"
            body={(row_data) => renderResponsiveCell(row_data.name, 'Nombre: ')}
          />

          <Column
            header="Estado"
            body={(row_data) =>
              renderResponsiveCell(
                row_data.is_active ? 'Activo' : 'Inactivo',
                'Estado: ',
              )
            }
          />

          <Column
            header="Acciones"
            body={(row_data) => renderResponsiveCell(
              <div className="flex gap-2">
                <Button
                  icon="pi pi-pencil"
                  severity="info"
                  rounded
                  outlined
                  tooltip="Editar rol"
                  onClick={(e) => {
                    handle_editar(row_data);
                    (
                      e.currentTarget as HTMLButtonElement
                    ).blur();
                  }}
                />

                <Button
                  icon="pi pi-sitemap"
                  severity="warning"
                  rounded
                  outlined
                  tooltip="Asignar menús"
                  onClick={(e) => {
                    (
                      e.currentTarget as HTMLButtonElement
                    ).blur();
                    handle_asignar_menu(row_data);
                  }}
                />

                <Button
                  icon="pi pi-lock"
                  severity="help"
                  rounded
                  outlined
                  tooltip="Asignar permisos"
                  onClick={(e) => {
                    (
                      e.currentTarget as HTMLButtonElement
                    ).blur();
                    handle_asignar_permisos(row_data);
                  }}
                />

                <Button
                  icon="pi pi-trash"
                  severity="danger"
                  rounded
                  outlined
                  tooltip="Eliminar rol"
                  loading={deleting_role}
                  onClick={(e) => {
                    (
                      e.currentTarget as HTMLButtonElement
                    ).blur();
                    confirmar_eliminar(row_data.role_id);
                  }}
                />
              </div>,
              'Acciones: ',
            )}
          />
        </DataTable>
      </Card>

      <Dialog
        header={
          form.role_id === 0
            ? 'Nuevo Rol'
            : 'Editar Rol'
        }
        visible={visible}
        modal
        draggable={false}
        resizable={false}
        onHide={() => set_visible(false)}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">
              Nombre del Rol *
            </label>

            <InputText
              value={form.name ?? ''}
              onChange={(e) =>
                update_field('name', e.target.value)
              }
              className="form-input-presto w-full"
              disabled={is_busy}
              placeholder="Ingrese nombre del rol"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">
              Código *
            </label>

            <InputText
              value={form.code ?? ''}
              className="form-input-presto w-full"
              disabled
              placeholder="Código autogenerado"
              maxLength={50}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-semibold text-sm">
              Activo
            </label>

            <InputSwitch
              checked={form.is_active}
              disabled={is_busy}
              onChange={(e) =>
                update_field(
                  'is_active',
                  e.value,
                )
              }
            />
          </div>

          {form.role_id > 0 && (
            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">
                Menús del Rol
              </label>

              <Button
                label="Asignar Menús"
                icon="pi pi-sitemap"
                severity="warning"
                outlined
                disabled={is_busy || is_menu_busy}
                onClick={() => handle_asignar_menu(form)}
              />
            </div>
          )}

          {form.role_id > 0 && (
            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">
                Permisos del Rol
              </label>

              <Button
                label="Asignar Permisos"
                icon="pi pi-lock"
                severity="help"
                outlined
                disabled={is_busy || is_permission_busy}
                onClick={() => handle_asignar_permisos(form)}
              />
            </div>
          )}
        </div>

        {form.role_id === 0 && (
          <div className="mt-5 border border-yellow-200 bg-yellow-50 text-yellow-800 rounded-md p-3 text-sm">
            Guarda el rol antes de asignarle menús y permisos.
          </div>
        )}

        <div className="flex justify-end gap-3 mt-8">
          <Button
            label="Cancelar"
            icon="pi pi-times"
            severity="secondary"
            outlined
            onClick={() => set_visible(false)}
          />

          <Button
            label="Guardar"
            icon="pi pi-save"
            severity="success"
            loading={is_busy}
            onClick={handle_guardar}
          />
        </div>
      </Dialog>

      <Dialog
        header={
          selected_role
            ? `Asignar Menús - ${selected_role.name}`
            : 'Asignar Menús'
        }
        visible={visible_menu}
        modal
        draggable={false}
        resizable={false}
        style={{ width: 'min(720px, 95vw)' }}
        onHide={() => {
          if (!is_menu_busy) {
            set_visible_menu(false);
            set_selected_role(null);
            set_menu_nodes([]);
            set_menu_selection_keys({});
          }
        }}
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-gray-600 m-0">
            Selecciona los menús que estarán disponibles para el rol.
          </p>

          <div className="border border-gray-200 rounded-md p-3 max-h-[460px] overflow-auto">
            <Tree
              value={menu_nodes}
              selectionMode="checkbox"
              selectionKeys={menu_selection_keys as any}
              onSelectionChange={(e) =>
                set_menu_selection_keys((e.value ?? {}) as Record<string, { checked?: boolean; partialChecked?: boolean }>)
              }
              loading={loading_menu_by_role}
              className="w-full"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-8">
          <Button
            label="Cancelar"
            icon="pi pi-times"
            severity="secondary"
            outlined
            disabled={is_menu_busy}
            onClick={() => {
              set_visible_menu(false);
              set_selected_role(null);
              set_menu_nodes([]);
              set_menu_selection_keys({});
            }}
          />

          <Button
            label="Guardar Menús"
            icon="pi pi-save"
            severity="success"
            loading={saving_role_menu}
            disabled={loading_menu_by_role}
            onClick={handle_guardar_menu}
          />
        </div>
      </Dialog>

      <Dialog
        header={
          selected_role
            ? `Asignar Permisos - ${selected_role.name}`
            : 'Asignar Permisos'
        }
        visible={visible_permission}
        modal
        draggable={false}
        resizable={false}
        style={{ width: 'min(980px, 96vw)' }}
        onHide={() => {
          if (!is_permission_busy) {
            set_visible_permission(false);
            set_selected_role(null);
            set_permission_items([]);
            set_selected_permission_ids(new Set());
            set_permission_filter('');
          }
        }}
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-gray-600 m-0">
            Selecciona las acciones permitidas para cada actividad o entidad de negocio.
            La acción eliminar queda visible, pero deshabilitada por seguridad.
          </p>

          <div className="flex flex-col md:flex-row md:items-end gap-3">
            <div className="flex flex-col gap-1 w-full md:max-w-md">
              <label className="font-semibold text-sm">
                Buscar entidad
              </label>

              <span className="p-input-icon-left w-full">
                <i className="pi pi-search" />

                <InputText
                  value={permission_filter}
                  onChange={(e) => set_permission_filter(e.target.value)}
                  placeholder="Buscar por nombre o código"
                  className="form-input-presto w-full pl-10"
                  disabled={is_permission_busy}
                />
              </span>
            </div>

            <Button
              label="Limpiar"
              icon="pi pi-times"
              severity="secondary"
              outlined
              disabled={is_permission_busy || !permission_filter}
              onClick={() => set_permission_filter('')}
            />
          </div>

          <div className="text-xs text-gray-500">
            Mostrando {filtered_permission_rows.length} de {permission_matrix.rows.length} entidades.
          </div>

          <div className="border border-gray-200 rounded-md overflow-auto max-h-[520px]">
            <table className="w-full text-sm border-collapse min-w-[760px]">
              <thead className="bg-gray-50 sticky top-0 z-10">
                <tr>
                  <th className="text-left p-3 border-b border-gray-200 font-semibold text-gray-700">
                    Actividad / Entidad
                  </th>

                  {permission_matrix.actions.map((action) => {
                    const action_code = normalize_code(action.action_code);
                    const is_delete_action = action_code === 'eliminar';
                    const all_checked = is_action_all_checked(action_code);
                    const partially_checked = is_action_partially_checked(action_code);
                    const visible_permission_ids = get_visible_permission_ids_by_action(action_code);

                    return (
                      <th
                        key={action.action_code}
                        className="text-center p-3 border-b border-gray-200 font-semibold text-gray-700 capitalize"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <span>{action.action_name}</span>

                          <div className="flex items-center gap-2 text-xs font-normal normal-case text-gray-600">
                            <Checkbox
                              inputId={`permission-all-${action_code}`}
                              checked={all_checked}
                              disabled={
                                is_permission_busy ||
                                is_delete_action ||
                                visible_permission_ids.length === 0
                              }
                              onChange={(e) =>
                                toggle_action_permissions(action_code, e.checked ?? false)
                              }
                            />

                            <label
                              htmlFor={`permission-all-${action_code}`}
                              className={
                                is_delete_action || visible_permission_ids.length === 0
                                  ? 'cursor-not-allowed text-gray-400'
                                  : 'cursor-pointer'
                              }
                              title={
                                partially_checked
                                  ? 'Hay permisos parcialmente seleccionados'
                                  : undefined
                              }
                            >
                              Todo
                            </label>
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody>
                {filtered_permission_rows.length === 0 && (
                  <tr>
                    <td
                      colSpan={permission_matrix.actions.length + 1}
                      className="p-4 text-center text-gray-500"
                    >
                      {permission_filter ? 'No se encontraron entidades con el filtro aplicado.' : 'No existen permisos configurados.'}
                    </td>
                  </tr>
                )}

                {filtered_permission_rows.map((row) => (
                  <tr
                    key={row.business_entity_id}
                    className="hover:bg-gray-50"
                  >
                    <td className="p-3 border-b border-gray-100">
                      <div className="font-medium text-gray-800">
                        {row.business_entity_name}
                      </div>

                      <div className="text-xs text-gray-500">
                        {row.business_entity_code}
                      </div>
                    </td>

                    {permission_matrix.actions.map((action) => {
                      const action_code = normalize_code(action.action_code);
                      const permission = row.permissions_by_action[action_code];
                      const is_delete_action = action_code === 'eliminar';
                      const checked = permission
                        ? selected_permission_ids.has(permission.permission_id)
                        : false;

                      return (
                        <td
                          key={`${row.business_entity_id}-${action.action_code}`}
                          className="p-3 text-center border-b border-gray-100"
                        >
                          {permission ? (
                            <Checkbox
                              inputId={`permission-${permission.permission_id}`}
                              checked={checked}
                              disabled={is_permission_busy || is_delete_action}
                              onChange={(e) =>
                                toggle_permission(permission, e.checked ?? false)
                              }
                            />
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-8">
          <Button
            label="Cancelar"
            icon="pi pi-times"
            severity="secondary"
            outlined
            disabled={is_permission_busy}
            onClick={() => {
              set_visible_permission(false);
              set_selected_role(null);
              set_permission_items([]);
              set_selected_permission_ids(new Set());
              set_permission_filter('');
            }}
          />

          <Button
            label="Guardar Permisos"
            icon="pi pi-save"
            severity="success"
            loading={saving_role_permission}
            disabled={loading_permissions || loading_permission_by_role}
            onClick={handle_guardar_permisos}
          />
        </div>
      </Dialog>
    </>
  );
}
