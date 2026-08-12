/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { authStorage } from "@/core/auth/authStorage";
import { getTokenClaims } from "@/core/auth/tokenClaims";
import { permissionService } from "@/core/auth/permissionService";
import type { AuthUser } from "@/features/auth/models/AuthUser";

export interface AuthContextType {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isTemporalAccess: boolean;
  login: (token: string, user?: AuthUser) => void;
  /** Autentica sesiones temporales sin datos de usuario persistidos del login tradicional. */
  loginWithToken: (token: string) => void;
  logout: () => void;
  /** true si el rol del usuario autenticado tiene el código de permiso indicado (ej. "TradicionesConocidas-Editar"). */
  hasPermission: (permissionCode: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Provee el estado de autenticacion para sesiones normales y accesos temporales.
 *
 * @param props - Propiedades del proveedor.
 * @param props.children - Arbol de componentes que consumira el contexto de autenticacion.
 * @returns Provider de React con token, usuario y acciones de autenticacion.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(authStorage.getToken());
  const [user, setUser] = useState<AuthUser | null>(authStorage.getUser());
  const [permissions, setPermissions] = useState<string[]>(authStorage.getPermissions());
  const tokenClaims = useMemo(() => getTokenClaims(token), [token]);
  const isTemporalAccess = tokenClaims?.tipo_acceso === 'temporal';

  const fetchPermissions = useCallback((roleId?: number): void => {
    if (!roleId) return;

    permissionService
      .getPermissionCodesByRole(roleId)
      .then((codes) => {
        authStorage.setPermissions(codes);
        setPermissions(codes);
      })
      .catch(() => {
        // Si falla la consulta, se mantienen los permisos ya cacheados (si había).
      });
  }, []);

  /**
   * Autentica una sesion normal y persiste opcionalmente los datos del usuario.
   *
   * @param newToken - JWT emitido por el login tradicional.
   * @param newUser - Datos del usuario autenticado, cuando estan disponibles.
   * @returns No retorna valor.
   */
  const login = useCallback((newToken: string, newUser?: AuthUser): void => {
    authStorage.setToken(newToken);
    if (newUser) {
      authStorage.setUser(newUser);
      setUser(newUser);
      fetchPermissions(newUser.role_id);
    }
    setToken(newToken);
  }, [fetchPermissions]);

  /**
   * Autentica una sesion temporal sin conservar usuario del login tradicional.
   *
   * @param newToken - JWT temporal emitido al validar el link publico.
   * @returns No retorna valor.
   */
  const loginWithToken = useCallback((newToken: string): void => {
    authStorage.clear();
    authStorage.setToken(newToken);
    setUser(null);
    setToken(newToken);
  }, []);

  /**
   * Cierra la sesion actual y limpia el almacenamiento local de autenticacion.
   *
   * @returns No retorna valor.
   */
  const logout = useCallback((): void => {
    authStorage.clear();
    setToken(null);
    setUser(null);
    setPermissions([]);
  }, []);

  const hasPermission = useCallback(
    (permissionCode: string): boolean => permissions.includes(permissionCode),
    [permissions]
  );

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: !!token,
      isTemporalAccess,
      login,
      loginWithToken,
      logout,
      hasPermission,
    }),
    [isTemporalAccess, login, loginWithToken, logout, token, user, hasPermission]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Obtiene el contexto de autenticacion activo dentro del arbol de React.
 *
 * @returns Estado y acciones de autenticacion disponibles para la aplicacion.
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }

  return context;
}
