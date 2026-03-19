import { useState, useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { offlineQueue, type OfflineItemType, type OfflineQueueItem } from '../services/offlineQueue';
import { releveHydrauliqueService } from '@/services/releveHydraulique.service';
import { releveEnergieService } from '@/services/releveEnergie.service';
import { releveGEPService } from '@/services/releveGEP.service';
import { perteTechniqueService } from '@/services/perteTechnique.service';
import { transactionInterneService } from '@/services/transactionInterne.service';

const serviceMap: Record<OfflineItemType, (payload: any) => Promise<any>> = {
  'releve-hydraulique': (p) => releveHydrauliqueService.createReleveHydraulique(p),
  'releve-energie': (p) => releveEnergieService.createReleveEnergie(p),
  'releve-gep': (p) => releveGEPService.createReleveGEP(p),
  'perte-technique': (p) => perteTechniqueService.createPerte(p),
  'transaction-interne': (p) => transactionInterneService.createTransactionInterne(p),
};

const queryKeyMap: Record<OfflineItemType, string> = {
  'releve-hydraulique': 'releves-hydrauliques',
  'releve-energie': 'releves-energie',
  'releve-gep': 'releves-gep',
  'perte-technique': 'pertes-techniques',
  'transaction-interne': 'transactions-internes',
};

export const useOfflineSync = () => {
  const queryClient = useQueryClient();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(offlineQueue.count());
  const [conflicts, setConflicts] = useState<OfflineQueueItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const syncingRef = useRef(false);

  const refreshState = useCallback(() => {
    setPendingCount(offlineQueue.count());
    setConflicts(offlineQueue.getConflicts());
  }, []);

  // Online/offline detection
  useEffect(() => {
    const goOnline = () => { setIsOnline(true); };
    const goOffline = () => { setIsOnline(false); toast.warning('Mode hors ligne activé — vos saisies seront sauvegardées localement'); };
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => { window.removeEventListener('online', goOnline); window.removeEventListener('offline', goOffline); };
  }, []);

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline && offlineQueue.getPending().length > 0) {
      syncAll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline]);

  const syncAll = useCallback(async () => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    setIsSyncing(true);

    const pending = offlineQueue.getPending();
    let successCount = 0;
    let conflictCount = 0;

    for (const item of pending) {
      try {
        offlineQueue.updateStatus(item.id, 'syncing');
        const createFn = serviceMap[item.type];
        await createFn(item.payload);
        offlineQueue.remove(item.id);
        successCount++;
        queryClient.invalidateQueries({ queryKey: [queryKeyMap[item.type]] });
      } catch (error: any) {
        if (error?.status === 409 || error?.message?.includes('conflit') || error?.message?.includes('conflict')) {
          offlineQueue.updateStatus(item.id, 'conflict', error?.serverData);
          conflictCount++;
        } else {
          offlineQueue.updateStatus(item.id, 'failed');
        }
      }
    }

    if (successCount > 0) {
      toast.success(`${successCount} élément(s) synchronisé(s) avec succès`);
    }
    if (conflictCount > 0) {
      toast.warning(`${conflictCount} conflit(s) détecté(s) — action requise`);
    }

    syncingRef.current = false;
    setIsSyncing(false);
    refreshState();
  }, [queryClient, refreshState]);

  // Wrap a create mutation to save offline when no connection
  const createWithOfflineFallback = useCallback(
    (type: OfflineItemType, payload: any, onSuccess?: () => void) => {
      if (!navigator.onLine) {
        offlineQueue.add(type, payload);
        toast.info('Sauvegardé localement — sera synchronisé au retour de la connexion');
        refreshState();
        onSuccess?.();
        return Promise.resolve(null);
      }

      const createFn = serviceMap[type];
      return createFn(payload)
        .then((result) => {
          queryClient.invalidateQueries({ queryKey: [queryKeyMap[type]] });
          toast.success('Enregistré avec succès');
          onSuccess?.();
          return result;
        })
        .catch((error) => {
          // Network error → save offline
          if (!navigator.onLine || error?.message?.includes('fetch') || error?.message?.includes('network') || error?.message?.includes('Network')) {
            offlineQueue.add(type, payload);
            toast.info('Connexion perdue — sauvegardé localement');
            refreshState();
            onSuccess?.();
            return null;
          }
          throw error;
        });
    },
    [queryClient, refreshState]
  );

  const resolveConflict = useCallback(
    (itemId: string, choice: 'local' | 'server') => {
      if (choice === 'server') {
        offlineQueue.remove(itemId);
      } else {
        // Re-queue as pending to retry
        offlineQueue.updateStatus(itemId, 'pending');
      }
      refreshState();
    },
    [refreshState]
  );

  const discardItem = useCallback(
    (itemId: string) => {
      offlineQueue.remove(itemId);
      refreshState();
    },
    [refreshState]
  );

  return {
    isOnline,
    pendingCount,
    conflicts,
    isSyncing,
    syncAll,
    createWithOfflineFallback,
    resolveConflict,
    discardItem,
    refreshState,
  };
};
