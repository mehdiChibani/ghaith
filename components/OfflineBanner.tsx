import { WifiOff, RefreshCw, CloudUpload, AlertTriangle, Trash2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { offlineQueue, typeLabels, type OfflineQueueItem } from '../services/offlineQueue';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface OfflineBannerProps {
  isOnline: boolean;
  pendingCount: number;
  isSyncing: boolean;
  conflicts: OfflineQueueItem[];
  onSync: () => void;
  onResolveConflict: (id: string, choice: 'local' | 'server') => void;
  onDiscard: (id: string) => void;
}

export const OfflineBanner = ({
  isOnline,
  pendingCount,
  isSyncing,
  conflicts,
  onSync,
  onResolveConflict,
  onDiscard,
}: OfflineBannerProps) => {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [conflictDialog, setConflictDialog] = useState<OfflineQueueItem | null>(null);

  if (isOnline && pendingCount === 0 && conflicts.length === 0) return null;

  const allItems = offlineQueue.getAll();

  return (
    <>
      {/* Banner */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetTrigger asChild>
          <button
            className={cn(
              'w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium rounded-xl transition-all',
              !isOnline
                ? 'bg-destructive/10 text-destructive border border-destructive/20'
                : conflicts.length > 0
                ? 'bg-amber-500/10 text-amber-700 border border-amber-500/20'
                : 'bg-primary/10 text-primary border border-primary/20'
            )}
          >
            {!isOnline ? (
              <WifiOff className="w-4 h-4 shrink-0" />
            ) : conflicts.length > 0 ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <CloudUpload className="w-4 h-4 shrink-0" />
            )}
            <span className="flex-1 text-left">
              {!isOnline
                ? `Hors ligne — ${pendingCount} en attente`
                : conflicts.length > 0
                ? `${conflicts.length} conflit(s) à résoudre`
                : `${pendingCount} élément(s) à synchroniser`}
            </span>
            {isOnline && pendingCount > 0 && (
              <RefreshCw className={cn('w-3.5 h-3.5', isSyncing && 'animate-spin')} />
            )}
          </button>
        </SheetTrigger>

        <SheetContent side="bottom" className="rounded-t-2xl max-h-[70vh] overflow-auto pb-safe">
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">File d'attente hors ligne</h3>
              {isOnline && pendingCount > 0 && (
                <Button size="sm" variant="outline" className="rounded-xl text-xs gap-1.5" onClick={onSync} disabled={isSyncing}>
                  <RefreshCw className={cn('w-3.5 h-3.5', isSyncing && 'animate-spin')} />
                  Synchroniser
                </Button>
              )}
            </div>

            {allItems.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">Aucun élément en attente</p>
            ) : (
              <div className="space-y-2">
                {allItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-border/50">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate">{typeLabels[item.type]}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {new Date(item.createdAt).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {item.status === 'conflict' ? (
                        <Button size="sm" variant="outline" className="h-7 text-[10px] rounded-lg border-amber-500/30 text-amber-700" onClick={() => setConflictDialog(item)}>
                          Résoudre
                        </Button>
                      ) : item.status === 'syncing' ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-primary" />
                      ) : (
                        <span className={cn(
                          'text-[10px] font-medium px-2 py-0.5 rounded-full',
                          item.status === 'pending' ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'
                        )}>
                          {item.status === 'pending' ? 'En attente' : 'Échoué'}
                        </span>
                      )}
                      <button onClick={() => onDiscard(item.id)} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-destructive/10 transition-colors">
                        <Trash2 className="w-3.5 h-3.5 text-destructive" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Conflict Resolution Dialog */}
      <Dialog open={!!conflictDialog} onOpenChange={(open) => !open && setConflictDialog(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Conflit détecté
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Les données sur le serveur ont changé depuis votre saisie hors ligne. Que souhaitez-vous faire ?
          </p>
          {conflictDialog && (
            <div className="bg-muted/50 rounded-xl p-3">
              <p className="text-xs font-semibold">{typeLabels[conflictDialog.type]}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Créé le {new Date(conflictDialog.createdAt).toLocaleString('fr-FR')}
              </p>
            </div>
          )}
          <DialogFooter className="gap-2 flex-col sm:flex-col">
            <Button
              className="rounded-xl w-full gap-2"
              onClick={() => {
                if (conflictDialog) {
                  onResolveConflict(conflictDialog.id, 'local');
                  setConflictDialog(null);
                }
              }}
            >
              <Check className="w-4 h-4" />
              Garder mes données locales
            </Button>
            <Button
              variant="outline"
              className="rounded-xl w-full gap-2"
              onClick={() => {
                if (conflictDialog) {
                  onResolveConflict(conflictDialog.id, 'server');
                  setConflictDialog(null);
                }
              }}
            >
              Garder les données du serveur
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
