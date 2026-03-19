import { useState } from "react";
import { Bell, Mail, CheckCheck, Send, AlertTriangle, Info, ShieldCheck, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead, useInboxMessages, useMarkMessageRead, useSendMessage, useUtilisateurs } from "@/hooks";
import { toast } from "@/hooks/use-toast";
import type { Notification, MessageInterne } from "@/types/backend.types";
import { authService } from "@/services/auth.service";
import { useQueryClient } from '@tanstack/react-query';

const notifIconMap: Record<string, typeof Bell> = {
  ALERTE: AlertTriangle,
  VALIDATION: ShieldCheck,
  SYSTEME: Settings2,
  INFO: Info,
};

const notifColorMap: Record<string, string> = {
  ALERTE: "text-destructive",
  VALIDATION: "text-primary",
  SYSTEME: "text-muted-foreground",
  INFO: "text-blue-500",
};

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "À l'instant";
  if (diffMin < 60) return `Il y a ${diffMin}min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `Il y a ${diffH}h`;
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return `Il y a ${diffD}j`;
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
};

export const HeaderNotifications = () => {
  const user = authService.getCurrentUser();
  const userId = user?.id;
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<MessageInterne | null>(null);

  // Notifications
  const { data: notifications = [] } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  // Messages
  const { data: inboxMessages = [] } = useInboxMessages();
  const markMsgRead = useMarkMessageRead();
  const sendMessage = useSendMessage();
  const { data: utilisateurs = [] } = useUtilisateurs();

  // Compose state
  const [destId, setDestId] = useState("");
  const [sujet, setSujet] = useState("");
  const [contenu, setContenu] = useState("");

  const unreadNotifs = notifications.filter((n) => !n.lu).length;
  const unreadMsgs = inboxMessages.filter((m) => m.lu === false && m.destinataireId === userId).length;
  const totalUnread = unreadNotifs + unreadMsgs;

  const handleNotifClick = (notif: Notification) => {
    if (!notif.lu) markRead.mutate(notif.id);
  };

  const handleMsgClick = (msg: MessageInterne) => {
    if (!msg.lu) {
      markMsgRead.mutate(msg.id);
      queryClient.setQueryData(['messages', 'inbox'], (old: MessageInterne[] | undefined) =>
        old?.map((m) => (m.id === msg.id ? { ...m, lu: true } : m))
      );
    }
    setSelectedMessage({ ...msg, lu: true });
  };

  const handleSend = () => {
    if (!destId || !sujet.trim() || !contenu.trim()) {
      toast({ title: "Erreur", description: "Veuillez remplir tous les champs", variant: "destructive" });
      return;
    }
    console.log(destId, sujet, contenu);
    sendMessage.mutate(
      { destinataireId: Number(destId), sujet, contenu },
      {
        onSuccess: () => {
          toast({ title: "Message envoyé" });
          setComposeOpen(false);
          setDestId("");
          setSujet("");
          setContenu("");
        },
      }
    );
  };

  return (
    <>
      {/* Remplacement du Popover par un Sheet (plus naturel sur mobile) */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="w-5 h-5" />
            {totalUnread > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                {totalUnread > 99 ? "99+" : totalUnread}
              </span>
            )}
          </Button>
        </SheetTrigger>
        {/* Largeur adaptée : plein écran sur mobile, fixe sur desktop */}
        <SheetContent side="right" className="w-full sm:max-w-md p-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
          <Tabs defaultValue="notifications" className="w-full h-full flex flex-col">
            <SheetHeader className="px-4 py-4 border-b text-left pt-[env(safe-area-inset-top)]">
              <SheetTitle className="text-lg">Centre de communication</SheetTitle>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="notifications" className="text-xs gap-2">
                  <Bell className="w-3.5 h-3.5" />
                  Notifications
                  {unreadNotifs > 0 && (
                    <Badge variant="destructive" className="h-4 min-w-[16px] px-1 text-[10px]">{unreadNotifs}</Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="messages" className="text-xs gap-2">
                  <Mail className="w-3.5 h-3.5" />
                  Messages
                  {unreadMsgs > 0 && (
                    <Badge variant="destructive" className="h-4 min-w-[16px] px-1 text-[10px]">{unreadMsgs}</Badge>
                  )}
                </TabsTrigger>
              </TabsList>
            </SheetHeader>

            {/* Notifications Tab */}
            <TabsContent value="notifications" className="flex-1 m-0 outline-none overflow-hidden">
              <div className="flex items-center justify-end px-3 py-2 bg-muted/20 border-b">
                <Button variant="ghost" size="sm" className="text-xs h-8 gap-1.5" onClick={() => markAllRead.mutate()} disabled={unreadNotifs === 0}>
                  <CheckCheck className="w-3.5 h-3.5" /> Tout marquer lu
                </Button>
              </div>
              <ScrollArea className="h-[min(280px,calc(100dvh-12rem))]">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                    <Bell className="w-10 h-10 mb-3 opacity-20" />
                    <p className="text-sm">Aucune notification</p>
                  </div>
                ) : (
                  notifications.map((notif) => {
                    const Icon = notifIconMap[notif.type] || Info;
                    const color = notifColorMap[notif.type] || "text-muted-foreground";
                    return (
                      <button key={notif.id} onClick={() => handleNotifClick(notif)} className={cn("w-full text-left px-4 py-4 border-b last:border-0 hover:bg-muted/30 transition-colors active:bg-muted/50", !notif.lu && "bg-primary/5")}>
                        <div className="flex gap-4">
                          <div className={cn("p-2 rounded-full bg-background shrink-0 self-start border", color)}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={cn("text-sm leading-tight mb-1", !notif.lu && "font-bold")}>{notif.titre}</p>
                            <p className="text-xs text-muted-foreground line-clamp-2 leading-normal">{notif.message}</p>
                            <p className="text-[10px] text-muted-foreground mt-2">{formatDate(notif.createdAt)}</p>
                          </div>
                          {!notif.lu && <span className="w-2.5 h-2.5 rounded-full bg-primary mt-1 shrink-0" />}
                        </div>
                      </button>
                    );
                  })
                )}
              </ScrollArea>
            </TabsContent>

            {/* Messages Tab */}
            <TabsContent value="messages" className="flex-1 m-0 outline-none overflow-hidden">
              <div className="flex items-center justify-end px-3 py-2 bg-muted/20 border-b">
                <Button variant="ghost" size="sm" className="text-xs h-8 gap-1.5" onClick={() => { setComposeOpen(true); setOpen(false); }}>
                  <Send className="w-3.5 h-3.5" /> Nouveau message
                </Button>
              </div>
              <ScrollArea className="h-[min(280px,calc(100dvh-12rem))]">
                {inboxMessages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                    <Mail className="w-10 h-10 mb-3 opacity-20" />
                    <p className="text-sm">Aucun message</p>
                  </div>
                ) : (
                  inboxMessages.map((msg) => (
                    <button key={msg.id} onClick={() => handleMsgClick(msg)} className={cn("w-full text-left px-4 py-4 border-b last:border-0 hover:bg-muted/30 active:bg-muted/50 transition-colors", msg.lu === false && "bg-primary/5")}>
                      <div className="flex gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0 text-xs font-bold uppercase">
                          {msg.expediteurNom[0]}{msg.expediteurPrenom[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-0.5">
                            <p className={cn("text-sm truncate pr-2", msg.lu === false && "font-bold")}>
                              {msg.expediteurNom} {msg.expediteurPrenom}
                            </p>
                            <span className="text-[10px] text-muted-foreground shrink-0">{formatDate(msg.createdAt)}</span>
                          </div>
                          <p className="text-xs font-semibold truncate text-foreground/90">{msg.sujet}</p>
                          <p className="text-xs text-muted-foreground line-clamp-1">{msg.contenu}</p>
                        </div>
                        {msg.lu === false && <span className="w-2.5 h-2.5 rounded-full bg-primary mt-1 shrink-0" />}
                      </div>
                    </button>
                  ))
                )}
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </SheetContent>
      </Sheet>

      {/* Compose Message Dialog - MOBILE FIX */}
      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent className="w-[92vw] max-w-lg rounded-xl p-5 mx-auto pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1.25rem+env(safe-area-inset-bottom))]">          <DialogHeader>
          <DialogTitle className="text-lg">Nouveau message</DialogTitle>
        </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid gap-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Destinataire</label>
              <Select value={destId} onValueChange={setDestId}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Sélectionner un utilisateur" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {utilisateurs.map((u) => (
                    <SelectItem key={u.id} value={String(u.id)}>
                      {u.nom} {u.prenom} - {u.nomEntite ? u.nomEntite : u.profil.replace('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Sujet</label>
              <Input className="h-11" value={sujet} onChange={(e) => setSujet(e.target.value)} placeholder="Objet du message" />
            </div>
            <div className="grid gap-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Message</label>
              <Textarea className="text-sm" value={contenu} onChange={(e) => setContenu(e.target.value)} placeholder="Votre message..." rows={6} />
            </div>
          </div>
          <DialogFooter className="flex-row gap-3 pt-4">
            <Button variant="outline" className="flex-1 h-11" onClick={() => setComposeOpen(false)}>Annuler</Button>
            <Button className="flex-1 h-11" onClick={handleSend} disabled={sendMessage.isPending}>
              <Send className="w-4 h-4 mr-2" /> Envoyer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Message Dialog - MOBILE FIX */}
      <Dialog open={!!selectedMessage} onOpenChange={() => setSelectedMessage(null)}>
        <DialogContent className="w-[92vw] max-w-lg rounded-xl p-5 mx-auto pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1.25rem+env(safe-area-inset-bottom))]">          {selectedMessage && (
          <>
            <DialogHeader className="text-left border-b pb-4">
              <DialogTitle className="text-base line-clamp-2 leading-snug">{selectedMessage.sujet}</DialogTitle>
              <div className="flex flex-col mt-2">
                <span className="text-sm font-medium">{selectedMessage.expediteurNom} {selectedMessage.expediteurPrenom}</span>
                <span className="text-[11px] text-muted-foreground">{formatDate(selectedMessage.createdAt)}</span>
              </div>
            </DialogHeader>
            <div className="py-4">
              <div className="border rounded-lg p-4 text-sm whitespace-pre-wrap bg-muted/20 min-h-[150px] leading-relaxed">
                {selectedMessage.contenu}
              </div>
            </div>
            <DialogFooter>
              <Button
                className="w-full h-11"
                onClick={() => {
                  const msg = selectedMessage;
                  setSelectedMessage(null);
                  setDestId(String(msg.expediteurId));
                  setSujet(`RE: ${msg.sujet}`);
                  setContenu("");
                  setTimeout(() => setComposeOpen(true), 150);
                }}
              >
                <Send className="w-4 h-4 mr-2" /> Répondre au message
              </Button>
            </DialogFooter>
          </>
        )}
        </DialogContent>
      </Dialog>
    </>
  );
};
