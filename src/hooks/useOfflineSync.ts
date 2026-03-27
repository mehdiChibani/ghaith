import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { Alert } from 'react-native';
import { offlineQueue, type OfflineItemType, type OfflineQueueItem } from '@/services/offlineQueue';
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
  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(offlineQueue.count());
  const [conflicts, setConflicts] = useState<OfflineQueueItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const syncingRef = useRef(false);

  const refreshState = useCallback(() => {
    setPendingCount(offlineQueue.count());
    setConflicts(offlineQueue.getConflicts());
  }, []);

  useEffect(() => {
    const checkConnectivity = async () => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        await fetch('https://clients3.google.com/generate_204', { signal: controller.signal });
        clearTimeout(timeout);
        setIsOnline(true);
      } catch {
        setIsOnline(false);
      }
    };

    checkConnectivity();

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        checkConnectivity();
      }
    });

    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (isOnline && offlineQueue.getPending().length > 0) {
      syncAll();
    }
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
        await offlineQueue.updateStatus(item.id, 'syncing');
        const createFn = serviceMap[item.type];
        await createFn(item.payload);
        await offlineQueue.remove(item.id);
        successCount++;
        queryClient.invalidateQueries({ queryKey: [queryKeyMap[item.type]] });
      } catch (error: any) {
        if (error?.status === 409 || error?.message?.includes('conflit') || error?.message?.includes('conflict')) {
          await offlineQueue.updateStatus(item.id, 'conflict', error?.serverData);
          conflictCount++;
        } else {
          await offlineQueue.updateStatus(item.id, 'failed');
        }
      }
    }

    if (successCount > 0) {
      Alert.alert('Synchronisation', `${successCount} élément(s) synchronisé(s) avec succès`);
    }
    if (conflictCount > 0) {
      Alert.alert('Conflits', `${conflictCount} conflit(s) détecté(s) — action requise`);
    }

    syncingRef.current = false;
    setIsSyncing(false);
    refreshState();
  }, [queryClient, refreshState]);

  const createWithOfflineFallback = useCallback(
    async (type: OfflineItemType, payload: any, onSuccess?: () => void) => {
      if (!isOnline) {
        await offlineQueue.add(type, payload);
        Alert.alert('Hors ligne', 'Sauvegardé localement — sera synchronisé au retour de la connexion');
        refreshState();
        onSuccess?.();
        return null;
      }

      try {
        const createFn = serviceMap[type];
        const result = await createFn(payload);
        queryClient.invalidateQueries({ queryKey: [queryKeyMap[type]] });
        onSuccess?.();
        return result;
      } catch (error: any) {
        if (error?.message?.includes('fetch') || error?.message?.includes('network') || error?.message?.includes('Network')) {
          await offlineQueue.add(type, payload);
          Alert.alert('Hors ligne', 'Connexion perdue — sauvegardé localement');
          refreshState();
          onSuccess?.();
          return null;
        }
        throw error;
      }
    },
    [isOnline, queryClient, refreshState]
  );

  const resolveConflict = useCallback(
    async (itemId: string, choice: 'local' | 'server') => {
      if (choice === 'server') {
        await offlineQueue.remove(itemId);
      } else {
        await offlineQueue.updateStatus(itemId, 'pending');
      }
      refreshState();
    },
    [refreshState]
  );

  const discardItem = useCallback(
    async (itemId: string) => {
      await offlineQueue.remove(itemId);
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
