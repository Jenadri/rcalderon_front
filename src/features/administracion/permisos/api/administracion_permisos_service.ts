import { axiosClient } from '@/core/api/axiosClient';

import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  business_entity,
  permission_item_dto,
  save_role_permission_dto,
  save_role_permission_response_dto,
  security_action,
} from '../models/administracion_permisos_dto';

import { API_BASE_URL } from '../../../../config';

const SECURITY_ACTION_URL = `${API_BASE_URL}/api/SecurityAction`;
const BUSINESS_ENTITY_URL = `${API_BASE_URL}/api/BusinessEntity`;
const PERMISSION_URL = `${API_BASE_URL}/api/Permission`;
const ROLE_PERMISSION_URL = `${API_BASE_URL}/api/RolePermission`;

export const administracion_permisos_service = {
  async get_security_actions(): Promise<ApiResponse<security_action[]>> {
    const response = await axiosClient.get<ApiResponse<security_action[]>>(
      `${SECURITY_ACTION_URL}/GetSecurityActions`,
    );

    return response.data;
  },

  async get_business_entities(): Promise<ApiResponse<business_entity[]>> {
    const response = await axiosClient.get<ApiResponse<business_entity[]>>(
      `${BUSINESS_ENTITY_URL}/GetBusinessEntitys`,
    );

    return response.data;
  },

  async get_permissions(): Promise<ApiResponse<permission_item_dto[]>> {
    const response = await axiosClient.get<ApiResponse<permission_item_dto[]>>(
      `${PERMISSION_URL}/GetPermissions`,
    );

    return response.data;
  },

  async get_permission_by_role(
    role_id: number,
  ): Promise<ApiResponse<permission_item_dto[]>> {
    const response = await axiosClient.get<ApiResponse<permission_item_dto[]>>(
      `${PERMISSION_URL}/GetPermissionByRole/${role_id}`,
    );

    return response.data;
  },

  async save_role_permission(
    payload: save_role_permission_dto,
  ): Promise<ApiResponse<save_role_permission_response_dto>> {
    const response = await axiosClient.post<
      ApiResponse<save_role_permission_response_dto>
    >(`${ROLE_PERMISSION_URL}/SaveRolePermission`, payload);

    return response.data;
  },
};
