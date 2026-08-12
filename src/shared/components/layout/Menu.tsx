import { useNavigate, useLocation } from "react-router-dom";
import { Fragment, useEffect, useMemo, useState } from "react";
import { useResponsive } from "../../hooks/useResponsive";
import { useAuth } from "@/app/providers/AuthProvider";
import { use_get_menu_view_role } from "@/features/administracion/menus/hooks/use_get_menu_view_role";
import type { menu_item_dto } from "@/features/administracion/menus/models/administracion_menus_dto";
import type { JSX } from 'react';

interface sidebar_item {
  key: string;
  label: string;
  icon: string;
  path?: string | null;
  children: sidebar_item[];
}

function normalize_icon(icon?: string | null): string {
  if (!icon || !icon.trim()) return "pi pi-circle";
  return icon;
}

function normalize_path(path?: string | null): string | null {
  if (!path || !path.trim() || path.trim() === "#") return null;
  return path.startsWith("/") ? path : `/${path}`;
}

function map_menu_items(items: menu_item_dto[]): sidebar_item[] {
  return (items ?? [])
    .filter((item) => item.is_active && !item.disabled)
    .map((item) => ({
      key: String(item.menu_id),
      label: item.name,
      icon: normalize_icon(item.icon_name),
      path: normalize_path(item.menu_url),
      children: map_menu_items(item.children ?? []),
    }));
}

function is_item_active(path: string | null | undefined, pathname: string): boolean {
  if (!path) return false;

  if (path === "/home") {
    return pathname === "/home";
  }

  return pathname === path || pathname.startsWith(`${path}/`);
}

function has_active_child(item: sidebar_item, pathname: string): boolean {
  return item.children.some((child) => {
    return is_item_active(child.path, pathname) || has_active_child(child, pathname);
  });
}

function same_open_keys(
  left: Record<string, boolean>,
  right: Record<string, boolean>,
): boolean {
  const left_keys = Object.keys(left);
  const right_keys = Object.keys(right);

  return (
    left_keys.length === right_keys.length &&
    left_keys.every((key) => left[key] === right[key])
  );
}

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { isMobile } = useResponsive();

  const [openMobile, setOpenMobile] = useState(false);
  const [openKeys, setOpenKeys] = useState<Record<string, boolean>>({});

  const { menus, loading, error } = use_get_menu_view_role(isAuthenticated);

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    return JSON.parse(localStorage.getItem("sidebar-collapsed") || "false");
  });

  const items = useMemo(() => map_menu_items(menus), [menus]);

  useEffect(() => {
    if (isMobile) {
      setCollapsed(false);
      setOpenMobile(false);
    } else {
      const saved = JSON.parse(
        localStorage.getItem("sidebar-collapsed") || "false"
      );
      setCollapsed(saved);
    }
  }, [isMobile]);

  useEffect(() => {
    if (!isMobile) {
      localStorage.setItem("sidebar-collapsed", JSON.stringify(collapsed));
    }
  }, [collapsed, isMobile]);

  useEffect(() => {
    const keys_to_open: Record<string, boolean> = {};

    const scan = (nodes: sidebar_item[]) => {
      nodes.forEach((node) => {
        if (has_active_child(node, location.pathname)) {
          keys_to_open[node.key] = true;
        }

        if (node.children.length > 0) {
          scan(node.children);
        }
      });
    };

    scan(items);

    setOpenKeys((current) => {
      const next = {
        ...keys_to_open,
        ...current,
      };

      return same_open_keys(current, next) ? current : next;
    });
  }, [items, location.pathname]);

  const toggle_open = (key: string) => {
    setOpenKeys((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const navigate_to = (path?: string | null) => {
    if (!path) return;

    navigate(path);

    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const render_item = (item: sidebar_item, level = 0): JSX.Element => {
    const has_children = item.children.length > 0;
    const active = is_item_active(item.path, location.pathname);
    const child_active = has_active_child(item, location.pathname);

    // Si el usuario ya abrió/cerró el nodo, se respeta su decisión.
    // Si todavía no hay decisión del usuario, se abre automáticamente solo cuando hay una ruta hija activa.
    const is_open = openKeys[item.key] ?? child_active;

    const level_margin = collapsed && !isMobile ? 0 : level * 20;

    return (
      <Fragment key={item.key}>
        <div
          onClick={() => {
            if (has_children) {
              toggle_open(item.key);
              return;
            }

            navigate_to(item.path);
          }}
          className={`flex items-center rounded-lg cursor-pointer 
          transition-all duration-200 ease-in-out min-w-0
          ${level > 0 ? "p-2.5" : "p-3"}
          ${collapsed && !isMobile ? "justify-center px-3" : "gap-3"}
          ${
            active
              ? "bg-white text-[#03298e] shadow-md"
              : child_active
                ? "bg-white/10"
                : "hover:bg-white/20"
          }`}
          style={{
            marginLeft: level_margin,
            maxWidth: collapsed && !isMobile ? undefined : `calc(100% - ${level_margin}px)`,
          }}
          title={item.label}
        >
          <i
            className={`${item.icon} text-lg w-5 min-w-[20px] text-center flex-shrink-0 ${
              active ? "text-[#03298e]" : "text-white"
            }`}
          />

          {!collapsed || isMobile ? (
            <>
              <span className="font-medium ml-2 flex-1 min-w-0 truncate">
                {item.label}
              </span>

              {has_children && (
                <i
                  className={`pi ${
                    is_open ? "pi-angle-down" : "pi-angle-right"
                  } text-xs flex-shrink-0 transition-transform duration-300 ease-in-out ${
                    is_open ? "rotate-0" : ""
                  }`}
                />
              )}
            </>
          ) : null}
        </div>

        {has_children && (!collapsed || isMobile) && (
          <div
            className="grid transition-all duration-300 ease-in-out"
            style={{
              gridTemplateRows: is_open ? "1fr" : "0fr",
              opacity: is_open ? 1 : 0,
            }}
          >
            <div className="overflow-hidden">
              <div className="space-y-1 mt-1 overflow-x-hidden">
                {item.children.map((child) => render_item(child, level + 1))}
              </div>
            </div>
          </div>
        )}
      </Fragment>
    );
  };

  const render_menu_content = () => {
    if (loading) {
      return (
        <div className="text-white/80 text-sm px-3 py-2">
          Cargando menú...
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-white/80 text-sm px-3 py-2">
          No fue posible cargar el menú.
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <div className="text-white/80 text-sm px-3 py-2">
          No hay menús asignados.
        </div>
      );
    }

    return items.map((item) => render_item(item));
  };

  return (
    <>
      {/* BOTÓN HAMBURGUESA SOLO EN MOBILE */}
      {isMobile && (
        <button
          onClick={() => setOpenMobile(!openMobile)}
          className="fixed top-3 left-3 z-50 bg-[#03298e] text-white 
                     w-10 h-10 rounded-lg shadow-lg flex items-center justify-center"
        >
          <i className="pi pi-bars text-lg"></i>
        </button>
      )}

      {/* FONDO OSCURO */}
      {isMobile && openMobile && (
        <div
          onClick={() => setOpenMobile(false)}
          className="fixed inset-0 bg-black/40 z-40"
        />
      )}

      {/* SIDEBAR */}
      <div
        className={`fixed md:relative z-50 h-screen flex flex-col 
        bg-[#03298e] text-white shadow-2xl transition-all duration-300 ease-in-out overflow-x-hidden
        ${
          isMobile
            ? openMobile
              ? "w-72 left-0"
              : "w-72 -left-72"
            : collapsed
            ? "w-20"
            : "w-72"
        }`}
      >
        {/* LOGO */}
        <div className="h-14 flex items-center justify-center bg-white shadow flex-shrink-0">
          <img
            src={collapsed && !isMobile ? "/IconoCG.jpeg" : "/LogoCG.png"}
            alt="Logo"
            className="h-8 object-contain"
          />
        </div>

        {/* MENÚ DINÁMICO DESDE BASE DE DATOS */}
        <div className="flex-1 p-3 space-y-2 overflow-y-auto overflow-x-hidden">
          {render_menu_content()}
        </div>

        {/* BOTÓN COLAPSAR SOLO DESKTOP */}
        {!isMobile && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="absolute -right-3 top-1/2 -translate-y-1/2 
                       bg-white text-[#03298e] shadow-lg 
                       w-8 h-8 flex items-center justify-center 
                       rounded-full hover:scale-110 transition-all"
          >
            <i
              className={`pi ${
                collapsed ? "pi-angle-right" : "pi-angle-left"
              } text-xs`}
            ></i>
          </button>
        )}
      </div>
    </>
  );
}
