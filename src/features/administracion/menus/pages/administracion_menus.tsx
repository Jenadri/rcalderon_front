import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Column } from 'primereact/column';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { InputSwitch } from 'primereact/inputswitch';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Toast } from 'primereact/toast';

import type { administracion_menu } from '../models/administracion_menus_dto';

import { use_administracion_menus } from '../hooks/use_administracion_menus';
import { use_create_administracion_menu } from '../hooks/use_create_administracion_menu';
import { use_update_administracion_menu } from '../hooks/use_update_administracion_menu';
import { use_delete_administracion_menu } from '../hooks/use_delete_administracion_menu';

const renderResponsiveCell = (value: ReactNode, titulo: string) => (
  <div data-titulo={titulo}>{value ?? ''}</div>
);

const now = () => new Date().toISOString();

const build_initial_state = (): administracion_menu => ({
  menu_id: 0,
  menu_padre_id: null,
  name: '',
  icon_name: '',
  description_alt: '',
  menu_url: '',
  is_show_navbar: true,
  is_show_home_menu: false,
  orden: 0,
  is_active: true,
  row_status: true,
  created_by: 0,
  created_date: now(),
  modified_by: null,
  modified_date: null,
});

type menu_parent_option = {
  label: string;
  value: number | null;
};

const normalize_menu_parent_id = (
  value: unknown,
): number | null => {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value === 'number') {
    return value;
  }

  if (
    typeof value === 'object' &&
    value !== null &&
    'value' in value
  ) {
    const option_value = (
      value as { value?: unknown }
    ).value;

    return typeof option_value === 'number'
      ? option_value
      : null;
  }

  const parsed_value = Number(value);

  return Number.isFinite(parsed_value)
    ? parsed_value
    : null;
};

export default function AdministracionMenusPage() {
  const toast = useRef<Toast>(null);

  const [visible, set_visible] = useState(false);

  const [menu_filter, set_menu_filter] = useState('');

  const [form, set_form] = useState<administracion_menu>(
    build_initial_state(),
  );

  const {
    menus,
    loading: loading_menus,
    reload_menus,
  } = use_administracion_menus();

  const {
    create_menu,
    loading: creating_menu,
  } = use_create_administracion_menu();

  const {
    update_menu,
    loading: updating_menu,
  } = use_update_administracion_menu();

  const {
    delete_menu,
    loading: deleting_menu,
  } = use_delete_administracion_menu();

  const menus_visibles = useMemo(
    () =>
      [...(menus ?? [])]
        .filter((menu) => menu.row_status === true)
        .sort((a, b) => {
          const parent_a = a.menu_padre_id ?? 0;
          const parent_b = b.menu_padre_id ?? 0;

          if (parent_a !== parent_b) {
            return parent_a - parent_b;
          }

          return (a.orden ?? 0) - (b.orden ?? 0);
        }),
    [menus],
  );

  const menu_name_by_id = useMemo(() => {
    const map = new Map<number, string>();

    menus_visibles.forEach((menu) => {
      map.set(menu.menu_id, menu.name);
    });

    return map;
  }, [menus_visibles]);

  const menus_filtrados = useMemo(() => {
    const search = menu_filter.trim().toLocaleLowerCase();

    if (!search) {
      return menus_visibles;
    }

    return menus_visibles.filter((menu) => {
      const parent_name = menu.menu_padre_id
        ? menu_name_by_id.get(menu.menu_padre_id) ?? ''
        : 'Raíz';

      return [
        menu.menu_id,
        menu.name,
        menu.menu_url,
        parent_name,
        menu.orden,
        menu.is_active ? 'Activo' : 'Inactivo',
      ].some((value) =>
        String(value ?? '')
          .toLocaleLowerCase()
          .includes(search),
      );
    });
  }, [menu_filter, menu_name_by_id, menus_visibles]);

  const parent_options = useMemo<menu_parent_option[]>(() => {
    const options: menu_parent_option[] = [
      {
        label: 'Sin menú padre',
        value: null,
      },
    ];

    menus_visibles
      .filter((menu) => menu.menu_id !== form.menu_id)
      .forEach((menu) => {
        options.push({
          label: build_menu_path(menu, menus_visibles),
          value: menu.menu_id,
        });
      });

    return options;
  }, [form.menu_id, menus_visibles]);

  const is_busy =
    creating_menu ||
    updating_menu ||
    deleting_menu;

  useEffect(() => {
    load_menus();
  }, []);

  const load_menus = async () => {
    try {
      await reload_menus();
    } catch (error) {
      console.error(error);

      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudieron cargar los menús.',
        life: 3000,
      });
    }
  };

  const update_field = <
    K extends keyof administracion_menu,
  >(
    field: K,
    value: administracion_menu[K],
  ) => {
    set_form((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validate_form = () => {
    const errors: string[] = [];

    if (!form.name?.trim()) {
      errors.push('Debe ingresar el nombre del menú.');
    }

    if ((form.orden ?? 0) < 0) {
      errors.push('El orden no puede ser menor a cero.');
    }

    if (
      form.menu_id > 0 &&
      normalize_menu_parent_id(form.menu_padre_id) === form.menu_id
    ) {
      errors.push('El menú padre no puede ser el mismo menú.');
    }

    return errors;
  };

  const handle_nuevo = () => {
    set_form(build_initial_state());
    set_visible(true);
  };

  const handle_editar = (menu: administracion_menu) => {
    set_form({
      ...build_initial_state(),
      ...menu,
      menu_padre_id: normalize_menu_parent_id(
        menu.menu_padre_id,
      ),
      icon_name: menu.icon_name ?? '',
      description_alt: menu.description_alt ?? '',
      menu_url: menu.menu_url ?? '',
      is_show_navbar: menu.is_show_navbar ?? true,
      is_show_home_menu: menu.is_show_home_menu ?? false,
    });

    set_visible(true);
  };

  const handle_eliminar = async (menu_id: number) => {
    try {
      const response = await delete_menu(menu_id);

      if (!response.status) {
        throw new Error(
          response.message ||
            'No se pudo eliminar el menú.',
        );
      }

      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail:
          response.message ||
          'Menú eliminado correctamente.',
        life: 3000,
      });

      await load_menus();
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

  const confirmar_eliminar = (menu: administracion_menu) => {
    const has_children = menus_visibles.some(
      (item) => item.menu_padre_id === menu.menu_id,
    );

    confirmDialog({
      message: has_children
        ? 'Este menú tiene submenús asociados. ¿Deseas desactivarlo de todas formas?'
        : '¿Deseas eliminar este menú?',
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',

      acceptLabel: 'Sí',
      rejectLabel: 'No',

      acceptClassName: 'ml-3',
      rejectClassName: 'mr-3',

      accept: () => {
        (document.activeElement as HTMLElement)?.blur();
        handle_eliminar(menu.menu_id);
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
      const payload: administracion_menu = {
        ...form,
        menu_padre_id: normalize_menu_parent_id(
          form.menu_padre_id,
        ),
        name: form.name.trim(),
        icon_name: form.icon_name?.trim() ?? '',
        description_alt: form.description_alt?.trim() ?? '',
        menu_url: form.menu_url?.trim() ?? '',
        is_show_navbar: form.is_show_navbar ?? true,
        is_show_home_menu: form.is_show_home_menu ?? false,
        orden: form.orden ?? 0,
        row_status: true,
        created_date: form.created_date || now(),
        modified_date:
          form.menu_id === 0
            ? null
            : now(),
      };

      const response =
        payload.menu_id === 0
          ? await create_menu(payload)
          : await update_menu(payload);

      if (!response.status) {
        throw new Error(
          response.message ||
            'No se pudo guardar el menú.',
        );
      }

      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail:
          response.message ||
          'Menú guardado correctamente.',
        life: 3000,
      });

      set_visible(false);

      await load_menus();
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
        Administración de Menús
      </h2>

      <Card className="w-full shadow-md card-presto-form">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:w-80">
            <i className="pi pi-search pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-gray-500" />
            <InputText
              value={menu_filter}
              onChange={(event) => set_menu_filter(event.target.value)}
              placeholder="Filtro de búsqueda"
              className="w-full rounded-md border border-gray-300 py-2"
              style={{ paddingLeft: '2.75rem', paddingRight: '0.75rem' }}
            />
          </div>

          <Button
            label="Nuevo Menú"
            icon="pi pi-plus"
            severity="success"
            onClick={handle_nuevo}
          />
        </div>

        <DataTable
          value={menus_filtrados}
          paginator
          rows={10}
          loading={loading_menus}
          size="small"
          className="text-sm datatable-presto"
          emptyMessage="No existen menús registrados"
        >
          <Column
            field="menu_id"
            header="ID"
            body={(row_data: administracion_menu) =>
              renderResponsiveCell(row_data.menu_id, 'ID: ')
            }
          />

          <Column
            field="name"
            header="Nombre"
            body={(row_data: administracion_menu) =>
              renderResponsiveCell(row_data.name, 'Nombre: ')
            }
          />

          <Column
            field="menu_url"
            header="URL"
            body={(row_data: administracion_menu) =>
              renderResponsiveCell(row_data.menu_url, 'URL: ')
            }
          />

          <Column
            header="Padre"
            body={(row_data: administracion_menu) =>
              renderResponsiveCell(
                row_data.menu_padre_id
                  ? menu_name_by_id.get(row_data.menu_padre_id) ?? ''
                  : 'Raíz',
                'Padre: ',
              )
            }
          />

          <Column
            field="orden"
            header="Orden"
            body={(row_data: administracion_menu) =>
              renderResponsiveCell(row_data.orden, 'Orden: ')
            }
          />

          <Column
            header="Estado"
            body={(row_data: administracion_menu) =>
              renderResponsiveCell(
                row_data.is_active ? 'Activo' : 'Inactivo',
                'Estado: ',
              )
            }
          />

          <Column
            header="Acciones"
            body={(row_data: administracion_menu) =>
              renderResponsiveCell(
                <div className="flex gap-2">
                  <Button
                    icon="pi pi-pencil"
                    severity="info"
                    rounded
                    outlined
                    onClick={(e) => {
                      handle_editar(row_data);
                      (
                        e.currentTarget as HTMLButtonElement
                      ).blur();
                    }}
                  />

                  <Button
                    icon="pi pi-trash"
                    severity="danger"
                    rounded
                    outlined
                    loading={deleting_menu}
                    onClick={(e) => {
                      (
                        e.currentTarget as HTMLButtonElement
                      ).blur();
                      confirmar_eliminar(row_data);
                    }}
                  />
                </div>,
                'Acciones: ',
              )
            }
          />
        </DataTable>
      </Card>

      <Dialog
        header={
          form.menu_id === 0
            ? 'Nuevo Menú'
            : 'Editar Menú'
        }
        visible={visible}
        modal
        draggable={false}
        resizable={false}
        onHide={() => set_visible(false)}
        style={{ width: 'min(900px, 95vw)' }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">
              Nombre del Menú *
            </label>

            <InputText
              value={form.name ?? ''}
              onChange={(e) =>
                update_field('name', e.target.value)
              }
              className="form-input-presto w-full"
              disabled={is_busy}
              placeholder="Ingrese nombre del menú"
              maxLength={100}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">
              Menú Padre
            </label>

            <Dropdown
              value={normalize_menu_parent_id(
                form.menu_padre_id,
              )}
              options={parent_options}
              optionLabel="label"
              optionValue="value"
              onChange={(e) =>
                update_field(
                  'menu_padre_id',
                  normalize_menu_parent_id(e.value),
                )
              }
              className="form-dropdown-presto w-full"
              disabled={is_busy}
              placeholder="Seleccione menú padre"
              filter
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">
              URL
            </label>

            <InputText
              value={form.menu_url ?? ''}
              onChange={(e) =>
                update_field('menu_url', e.target.value)
              }
              className="form-input-presto w-full"
              disabled={is_busy}
              placeholder="/home/ruta_menu"
              maxLength={250}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">
              Icono
            </label>

            <InputText
              value={form.icon_name ?? ''}
              onChange={(e) =>
                update_field('icon_name', e.target.value)
              }
              className="form-input-presto w-full"
              disabled={is_busy}
              placeholder="pi pi-bars"
              maxLength={100}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">
              Orden
            </label>

            <InputNumber
              value={form.orden ?? 0}
              onValueChange={(e) =>
                update_field(
                  'orden',
                  e.value ?? 0,
                )
              }
              className="w-full"
              inputClassName="form-input-presto w-full"
              disabled={is_busy}
              min={0}
              useGrouping={false}
            />
          </div>

          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="font-semibold text-sm">
              Descripción
            </label>

            <InputTextarea
              value={form.description_alt ?? ''}
              onChange={(e) =>
                update_field(
                  'description_alt',
                  e.target.value,
                )
              }
              className="form-input-presto w-full"
              disabled={is_busy}
              placeholder="Descripción o texto alternativo"
              rows={3}
              autoResize
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-semibold text-sm">
              Mostrar en Navbar
            </label>

            <InputSwitch
              checked={form.is_show_navbar ?? true}
              disabled={is_busy}
              onChange={(e) =>
                update_field(
                  'is_show_navbar',
                  e.value,
                )
              }
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-semibold text-sm">
              Mostrar en Home
            </label>

            <InputSwitch
              checked={form.is_show_home_menu ?? false}
              disabled={is_busy}
              onChange={(e) =>
                update_field(
                  'is_show_home_menu',
                  e.value,
                )
              }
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
        </div>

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
    </>
  );
}

const build_menu_path = (
  menu: administracion_menu,
  menus: administracion_menu[],
) => {
  const by_id = new Map<number, administracion_menu>();

  menus.forEach((item) => {
    by_id.set(item.menu_id, item);
  });

  const names: string[] = [menu.name];
  let current_parent_id = menu.menu_padre_id;
  let safe_guard = 0;

  while (current_parent_id && safe_guard < 20) {
    const parent = by_id.get(current_parent_id);

    if (!parent) {
      break;
    }

    names.unshift(parent.name);
    current_parent_id = parent.menu_padre_id;
    safe_guard += 1;
  }

  return names.join(' > ');
};
