import { axiosClient } from '@/core/api/axiosClient';

import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  administracion_menu,
  menu_item_dto,
  save_role_menu_dto,
  save_role_menu_response_dto,
} from '../models/administracion_menus_dto';

import { API_BASE_URL } from '../../../../config';

const BASE_URL = `${API_BASE_URL}/api/Menu`;

export const administracion_menus_service = {
  async get_menus(): Promise<ApiResponse<administracion_menu[]>> {
    const response = await axiosClient.get<ApiResponse<administracion_menu[]>>(
      `${BASE_URL}/GetMenus`,
    );

    return response.data;
  },

  async get_menu_jerarquico(): Promise<ApiResponse<menu_item_dto[]>> {
    const response = await axiosClient.get<ApiResponse<menu_item_dto[]>>(
      `${BASE_URL}/GetMenuJerarquico`,
    );

    return response.data;
  },

  async get_menu_by_role(
    role_id: number,
  ): Promise<ApiResponse<menu_item_dto[]>> {
    const response = await axiosClient.get<ApiResponse<menu_item_dto[]>>(
      `${BASE_URL}/GetMenuByRole/${role_id}`,
    );

    return response.data;
  },

  async get_menu_view_role(): Promise<ApiResponse<menu_item_dto[]>> {
    const response = await axiosClient.get<ApiResponse<menu_item_dto[]>>(
      `${BASE_URL}/GetMenuViewRole`,
    );

    return response.data;
  },

  async save_role_menu(
    payload: save_role_menu_dto,
  ): Promise<ApiResponse<save_role_menu_response_dto>> {
    const response = await axiosClient.post<
      ApiResponse<save_role_menu_response_dto>
    >(`${BASE_URL}/SaveRoleMenu`, payload);

    return response.data;
  },

  async create(
    payload: administracion_menu,
  ): Promise<ApiResponse<administracion_menu>> {
    const response = await axiosClient.post<ApiResponse<administracion_menu>>(
      `${BASE_URL}/Create`,
      payload,
    );

    return response.data;
  },

  async update(
    payload: administracion_menu,
  ): Promise<ApiResponse<administracion_menu>> {
    const response = await axiosClient.put<ApiResponse<administracion_menu>>(
      `${BASE_URL}/Update`,
      payload,
    );

    return response.data;
  },

  async delete(menu_id: number): Promise<ApiResponse<boolean>> {
    const response = await axiosClient.delete<ApiResponse<boolean>>(
      `${BASE_URL}/Delete/${menu_id}`,
    );

    return response.data;
  },
};
