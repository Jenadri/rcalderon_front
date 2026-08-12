import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';

interface PermissionItem {
  code: string;
  is_assigned: boolean;
}

export const permissionService = {
  async getPermissionCodesByRole(roleId: number): Promise<string[]> {
    const response = await axiosClient.get<ApiResponse<PermissionItem[]>>(
      `/api/RolePermission/GetPermissionByRole/${roleId}`,
    );
    return response.data.detail.filter((item) => item.is_assigned).map((item) => item.code);
  },
};
