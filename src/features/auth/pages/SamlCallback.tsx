import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ProgressSpinner } from "primereact/progressspinner";
import { useAuth } from "@/app/providers/AuthProvider";

const DEFAULT_ERROR = "No fue posible iniciar sesión con BBVA. Intenta nuevamente.";

/**
 * Ruta de transito del login SAML: lee el token o error del fragmento de la URL,
 * persiste la sesion igual que el login tradicional y redirige.
 *
 * @returns Vista de transito mientras se procesa el resultado del login SAML.
 */
export default function SamlCallback() {
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const token = hash.get("token");
    const error = hash.get("error");

    window.history.replaceState(null, "", window.location.pathname);

    if (token) {
      login(token);
      navigate("/home/bandeja", { replace: true });
      return;
    }

    navigate("/login", {
      replace: true,
      state: { samlError: error ? decodeURIComponent(error) : DEFAULT_ERROR },
    });
  }, [login, navigate]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <section className="w-full max-w-md rounded-lg bg-white p-6 text-center shadow-sm">
        <ProgressSpinner aria-label="Procesando inicio de sesión con BBVA" />
        <h1 className="mt-4 text-xl font-semibold text-slate-900">Iniciando sesión</h1>
      </section>
    </main>
  );
}
