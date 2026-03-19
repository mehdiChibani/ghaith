import { apiService } from './api.service';
import type { 
  NomenclatureItem, 
  NomenclatureCategory,
  CreateNomenclatureDTO,
  UpdateNomenclatureDTO 
} from '@/types/parametrage.types';

const BASE_URL = '/parametrage/nomenclatures';

class NomenclatureService {
  async getAllByCategory(category: NomenclatureCategory): Promise<NomenclatureItem[]> {
    return apiService.get<NomenclatureItem[]>(`${BASE_URL}/${category}`);
  }

  async getById(id: number): Promise<NomenclatureItem> {
    return apiService.get<NomenclatureItem>(`${BASE_URL}/item/${id}`);
  }

  async create(payload: CreateNomenclatureDTO): Promise<NomenclatureItem> {
    return apiService.post<NomenclatureItem>(BASE_URL, payload);
  }

  async update(id: number, payload: UpdateNomenclatureDTO): Promise<NomenclatureItem> {
    return apiService.put<NomenclatureItem>(`${BASE_URL}/${id}`, payload);
  }

  async delete(id: number): Promise<void> {
    return apiService.delete(`${BASE_URL}/${id}`);
  }

  async toggleStatus(id: number): Promise<NomenclatureItem> {
    return apiService.patch<NomenclatureItem>(`${BASE_URL}/${id}/toggle`);
  }
}

export const nomenclatureService = new NomenclatureService();
