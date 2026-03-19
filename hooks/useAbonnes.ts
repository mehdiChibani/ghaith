import { useQuery } from '@tanstack/react-query';
import { abonneService } from '@/services/abonne.service';
import { useAuthToken } from './useAuthToken';

export const useAbonnes = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['abonnes'],
    queryFn: () => abonneService.getAbonnes(),
    enabled: !!token,
  });
};

export const useAbonne = (id: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['abonnes', id],
    queryFn: () => abonneService.getAbonneById(id),
    enabled: !!token && !!id,
  });
};

export const useAbonnesByCentres = () => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['abonnes', 'centre', ],
    queryFn: () => abonneService.getAbonnesByCentres(),
    enabled: !!token,
  });
}

export const useAbonnesBySecteur = (secteurId: number) => {
  const token = useAuthToken();
  return useQuery({
    queryKey: ['abonnes', 'secteur', secteurId],
    queryFn: () => abonneService.getAbonnesBySecteur(secteurId),
    enabled: !!token && !!secteurId,
  });
};
