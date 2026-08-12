import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "@/app/providers/AuthProvider";
import { use_get_menu_view_role } from
  "@/features/administracion/menus/hooks/use_get_menu_view_role";
import type { menu_item_dto } from
  "@/features/administracion/menus/models/administracion_menus_dto";

import { useResponsive } from "../../hooks/useResponsive";

const ADMIN_MENU_URLS = {
  users: "/home/administracion_usuarios",
  roles: "/home/administracion_roles",
  menus: "/home/administracion_menus",
  reassign: "/home/reasignacion-desestimacion",
} as const;

function flattenMenus(
  menus: menu_item_dto[],
): menu_item_dto[] {
  return menus.flatMap((menu) => [
    menu,
    ...flattenMenus(menu.children ?? []),
  ]);
}

export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { isMobile } = useResponsive();

  const { menus } = use_get_menu_view_role(Boolean(user));

  const allowedMenuUrls = useMemo(() => {
    return new Set(
      flattenMenus(menus)
        .filter(
          (menu) =>
            menu.is_active &&
            !menu.disabled &&
            Boolean(menu.menu_url),
        )
        .map((menu) => menu.menu_url as string),
    );
  }, [menus]);

  const canViewUsers =
    allowedMenuUrls.has(ADMIN_MENU_URLS.users);

  const canViewRoles =
    allowedMenuUrls.has(ADMIN_MENU_URLS.roles);

  const canViewMenus =
    allowedMenuUrls.has(ADMIN_MENU_URLS.menus);

  const canViewReassign =
    allowedMenuUrls.has(ADMIN_MENU_URLS.reassign);

  const canViewAdministration =
    canViewUsers ||
    canViewRoles ||
    canViewMenus ||
    canViewReassign;

  const [openUser, setOpenUser] = useState(false);
  const [openSettings, setOpenSettings] = useState(false);

  const userRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  const initials =
    user?.user_name
      ?.split(" ")
      .map((name: string) => name[0])
      .join("")
      .toUpperCase() || "U";

  const handleLogout = () => {
    logout();
    setOpenUser(false);
    navigate("/login", { replace: true });
  };

  const navigateFromSettings = (path: string) => {
    navigate(path);
    setOpenSettings(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userRef.current &&
        !userRef.current.contains(event.target as Node)
      ) {
        setOpenUser(false);
      }

      if (
        settingsRef.current &&
        !settingsRef.current.contains(event.target as Node)
      ) {
        setOpenSettings(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenUser(false);
        setOpenSettings(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside,
    );
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside,
      );
      document.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, []);

  useEffect(() => {
    if (!canViewAdministration) {
      setOpenSettings(false);
    }
  }, [canViewAdministration]);

  return (
    <div
      className={`h-14 bg-white shadow flex items-center justify-end pr-4 md:pr-6 transition-all duration-300 ${
        isMobile ? "pl-16" : "pl-6"
      }`}
    >
      <div className="flex items-center gap-4">
        {canViewAdministration && (
          <div
            className="relative"
            ref={settingsRef}
          >
            <button
              type="button"
              aria-label="Abrir administración"
              onClick={() => {
                setOpenSettings(!openSettings);
                setOpenUser(false);
              }}
              className="cursor-pointer hover:bg-gray-100 p-2 rounded-md transition"
            >
              <i
                className={`pi pi-cog text-lg transition-transform ${
                  openSettings ? "rotate-180" : ""
                }`}
              />
            </button>

            {openSettings && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border z-50 py-2 animate-fadeIn">
                <div className="px-4 py-2 border-b text-sm font-semibold text-gray-700">
                  Administración
                </div>

                {canViewUsers && (
                  <button
                    type="button"
                    onClick={() =>
                      navigateFromSettings(
                        ADMIN_MENU_URLS.users,
                      )
                    }
                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                  >
                    <i className="pi pi-users mr-2" />
                    Usuarios
                  </button>
                )}

                {canViewRoles && (
                  <button
                    type="button"
                    onClick={() =>
                      navigateFromSettings(
                        ADMIN_MENU_URLS.roles,
                      )
                    }
                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                  >
                    <i className="pi pi-id-card mr-2" />
                    Roles
                  </button>
                )}

                {canViewMenus && (
                  <button
                    type="button"
                    onClick={() =>
                      navigateFromSettings(
                        ADMIN_MENU_URLS.menus,
                      )
                    }
                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                  >
                    <i className="pi pi-bars mr-2" />
                    Menús
                  </button>
                )}

                {canViewReassign && (
                  <button
                    type="button"
                    onClick={() =>
                      navigateFromSettings(
                        ADMIN_MENU_URLS.reassign,
                      )
                    }
                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                  >
                    <i className="pi pi-refresh mr-2" />
                    Reasignar y Desestimar Actividades
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <div
          className="relative"
          ref={userRef}
        >
          <button
            type="button"
            onClick={() => setOpenUser(!openUser)}
            className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 px-2 py-1 rounded-md transition"
          >
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-semibold">
              {initials}
            </div>

            <div className="hidden md:flex flex-col leading-tight text-left">
              <span className="text-sm font-semibold text-gray-800 truncate">
                {user?.user_name || "Usuario"}
              </span>
              <span className="text-xs text-gray-500 truncate">
                {user?.role_name || "Rol"}
              </span>
            </div>

            <i className="pi pi-angle-down text-xs ml-auto" />
          </button>

          {openUser && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border z-50 py-2 animate-fadeIn">
              <div className="px-4 py-3 border-b">
                <p className="text-sm font-semibold">
                  {user?.user_name}
                </p>
                <p className="text-xs text-gray-500">
                  {user?.role_name}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 text-red-600"
              >
                <i className="pi pi-sign-out mr-2" />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
