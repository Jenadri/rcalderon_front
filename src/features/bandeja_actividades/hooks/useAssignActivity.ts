import { useMutation, useQueryClient } from "@tanstack/react-query";
import { actividadDashboardService } from "../api/actividadDashboardService";
import type { ActividadDTO } from "../models/ActividadDTO";

export function useAssignActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (actividad: ActividadDTO) =>
      actividadDashboardService.assignActivity(actividad),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["actividad_dashboard_general"],
      });

      queryClient.invalidateQueries({
        queryKey: ["actividad_dashboard"],
      });
    },
  });
}