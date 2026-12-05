import Seo from "@/components/Seo";
import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { EmptyState } from '@/components/EmptyState';
import { Header } from '@/components/Header';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useLanguage } from '@/contexts/LanguageContext';
import { MessageSquareText, Trash2, MoreVertical, Phone as PhoneIcon, ArrowLeft, ImageIcon, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { messageSchema, getSafeErrorMessage } from '@/lib/validation';
import { ChatImageUpload, MAX_CHAT_IMAGES } from '@/components/ChatImageUpload';
import { ChatImageLightbox } from '@/components/ChatImageLightbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  message: string | null;
  attachments?: string[] | null;
  created_at: string;
  is_read: boolean;
}

interface Conversation {
  userId: string;
  userName: string;
  avatarUrl: string | null;
  category: string | null;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  phone: string | null;
}

const Messages = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserInfo, setSelectedUserInfo] = useState<{ name: string; avatarUrl: string | null; category: string | null; phone: string | null } | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [attachFiles, setAttachFiles] = useState<File[]>([]);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [lightbox, setLightbox] = useState<{ images: string[]; index: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'message' | 'conversation'; id?: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    fetchConversations();
    const channel = supabase.channel('messages-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `receiver_id=eq.${user.id}` }, () => {
        fetchConversations();
        if (selectedUserId) fetchMessages(selectedUserId);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `sender_id=eq.${user.id}` }, () => {
        fetchConversations();
        if (selectedUserId) fetchMessages(selectedUserId);
      })
      .subscribe();

    // Handle navigation state for new conversations
    const state = location.state as { providerId?: string; providerName?: string } | null;
    if (state?.providerId) {
      setSelectedUserId(state.providerId);
      // Fetch user info for the new conversation partner
      fetchUserInfo(state.providerId);
    }

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  useEffect(() => {
    if (selectedUserId && user) fetchMessages(selectedUserId);
  }, [selectedUserId, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchUserInfo = async (userId: string) => {
    const [{ data: profile }, { data: provider }] = await Promise.all([
      supabase.from('profiles').select('full_name, avatar_url, phone').eq('id', userId).maybeSingle(),
      supabase.from('service_providers').select('category').eq('user_id', userId).maybeSingle(),
    ]);
    setSelectedUserInfo({
      name: profile?.full_name || 'Unknown User',
      avatarUrl: profile?.avatar_url || null,
      category: provider?.category || null,
      phone: profile?.phone || null,
    });
  };

  const fetchConversations = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('messages').select('*')
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order('created_at', { ascending: false });
    if (error) return;

    const convMap = new Map<string, Conversation>();
    const userIds = new Set<string>();

    data?.forEach((msg) => {
      const partnerId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;
      userIds.add(partnerId);
      if (!convMap.has(partnerId)) {
        convMap.set(partnerId, {
          userId: partnerId, userName: '', avatarUrl: null, category: null,
          lastMessage: msg.message, lastMessageTime: msg.created_at, unreadCount: 0, phone: null,
        });
      }
      if (msg.receiver_id === user.id && !msg.is_read) {
        convMap.get(partnerId)!.unreadCount++;
      }
    });

    if (userIds.size > 0) {
      const ids = Array.from(userIds);
      const [{ data: profiles }, { data: providers }] = await Promise.all([
        supabase.from('profiles').select('id, full_name, avatar_url, phone').in('id', ids),
        supabase.from('public_service_providers').select('user_id, category').in('user_id', ids),
      ]);
      const providerMap = new Map(providers?.map(p => [p.user_id, p.category]) || []);
      profiles?.forEach((profile) => {
        const conv = convMap.get(profile.id);
        if (conv) {
          conv.userName = profile.full_name || 'Unknown User';
          conv.avatarUrl = profile.avatar_url;
          conv.phone = profile.phone;
          conv.category = providerMap.get(profile.id) || null;
        }
      });
    }

    setConversations(Array.from(convMap.values()));
  };

  const fetchMessages = async (partnerId: string) => {
    if (!user) return;
    const { data } = await supabase.from('messages').select('*')
      .or(`and(sender_id.eq.${user.id},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${user.id})`)
      .order('created_at', { ascending: true });

    const normalized: Message[] = (data || []).map((m: any) => ({
      id: m.id,
      sender_id: m.sender_id,
      receiver_id: m.receiver_id,
      message: m.message,
      attachments: Array.isArray(m.attachments) ? (m.attachments as string[]) : [],
      created_at: m.created_at,
      is_read: m.is_read,
    }));
    setMessages(normalized);

    const paths = normalized.flatMap((m) => m.attachments || []);
    if (paths.length > 0) {
      const { data: signed } = await supabase.storage
        .from('chat-images')
        .createSignedUrls(paths, 3600);
      if (signed) {
        setImageUrls((prev) => {
          const next = { ...prev };
          signed.forEach((s: any) => { if (s.path && s.signedUrl) next[s.path] = s.signedUrl; });
          return next;
        });
      }
    }

    await supabase.from('messages').update({ is_read: true }).eq('receiver_id', user.id).eq('sender_id', partnerId);
  };

  const sendMessage = async () => {
    if (!selectedUserId || !user) return;
    const text = newMessage.trim();
    if (!text && attachFiles.length === 0) return;

    if (text) {
      const validation = messageSchema.safeParse({ message: text });
      if (!validation.success) {
        toast({ title: 'Validation Error', description: validation.error.errors[0].message, variant: 'destructive' });
        return;
      }
    }

    setLoading(true);
    const uploaded: string[] = [];
    for (const file of attachFiles.slice(0, MAX_CHAT_IMAGES)) {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('chat-images').upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (upErr) {
        toast({ title: 'Error', description: getSafeErrorMessage(upErr), variant: 'destructive' });
        setLoading(false);
        return;
      }
      uploaded.push(path);
    }

    const { error } = await supabase.from('messages').insert({
      sender_id: user.id,
      receiver_id: selectedUserId,
      message: text || '',
      attachments: uploaded,
    } as any);

    if (error) {
      toast({ title: 'Error', description: getSafeErrorMessage(error), variant: 'destructive' });
    } else {
      setNewMessage('');
      setAttachFiles([]);
      setAnnouncement('Message sent.');
      await fetchMessages(selectedUserId);
      await fetchConversations();
    }
    setLoading(false);
  };

  const handleDeleteMessage = (messageId: string) => {
    setDeleteTarget({ type: 'message', id: messageId });
    setDeleteDialogOpen(true);
  };

  const handleDeleteConversation = () => {
    if (!selectedUserId) return;
    setDeleteTarget({ type: 'conversation' });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!user || !deleteTarget) return;
    if (deleteTarget.type === 'message' && deleteTarget.id) {
      await supabase.from('messages').delete().eq('id', deleteTarget.id);
      if (selectedUserId) await fetchMessages(selectedUserId);
    } else if (deleteTarget.type === 'conversation' && selectedUserId) {
      await supabase.from('messages').delete()
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${selectedUserId}),and(sender_id.eq.${selectedUserId},receiver_id.eq.${user.id})`);
      setSelectedUserId(null);
      setSelectedUserInfo(null);
      setMessages([]);
    }
    await fetchConversations();
    setDeleteDialogOpen(false);
    setDeleteTarget(null);
    toast({ title: 'Deleted', description: deleteTarget.type === 'message' ? 'Message deleted' : 'Conversation deleted' });
  };

  const handleCall = async (partnerId: string, phone: string | null) => {
    if (!phone || !user) {
      toast({ title: 'No Phone', description: 'This user has not added a phone number.', variant: 'destructive' });
      return;
    }
    const cleanPhone = phone.replace(/[^0-9+]/g, '');
    const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);

    await supabase.from('call_history').insert({
      caller_id: user.id, receiver_id: partnerId, call_type: isMobile ? 'direct' : 'whatsapp', phone_number: cleanPhone,
    });

    if (isMobile) {
      const useWhatsApp = confirm('Open WhatsApp? (Cancel for direct call)');
      if (useWhatsApp) {
        window.open(`https://wa.me/${cleanPhone.replace('+', '')}`, '_blank');
      } else {
        window.open(`tel:${cleanPhone}`, '_self');
      }
    } else {
      window.open(`https://wa.me/${cleanPhone.replace('+', '')}`, '_blank');
    }
    toast({ title: 'Call Initiated', description: `Connecting to ${phone}` });
  };

  const selectConversation = (userId: string) => {
    const selected = conversations.find(c => c.userId === userId);
    setAnnouncement(selected ? `Conversation opened with ${selected.userName}.` : 'Conversation opened.');
    setSelectedUserId(userId);
    const conv = conversations.find(c => c.userId === userId);
    if (conv) {
      setSelectedUserInfo({ name: conv.userName, avatarUrl: conv.avatarUrl, category: conv.category, phone: conv.phone });
    } else {
      fetchUserInfo(userId);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center">{t('login')} to view messages</p>
        </div>
      </div>
    );
  }

  const showChatOnMobile = !!selectedUserId;
  const chatPartnerName = selectedUserInfo?.name || 'Unknown User';
  const chatPartnerAvatar = selectedUserInfo?.avatarUrl;
  const chatPartnerCategory = selectedUserInfo?.category;
  const chatPartnerPhone = selectedUserInfo?.phone;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">

      <Seo title={"Messages | Skill Serve"} description={"Chat directly with your service providers on Skill Serve to discuss job details, timing and pricing."} noindex />
      <Header />
      <div className="container mx-auto px-4 py-4 md:py-8">
        <h1 className="text-2xl md:text-3xl font-bold mb-4 md:mb-6">{t('messages')}</h1>
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</p>

        <div className="grid md:grid-cols-3 gap-4 h-[calc(100dvh-240px)] md:h-[600px]">
          {/* Conversation List */}
          <Card className={`md:col-span-1 ${showChatOnMobile ? 'hidden md:block' : ''}`}>
            <CardHeader className="pb-3"><CardTitle className="text-lg">{t('all_messages')}</CardTitle></CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100dvh-360px)] md:h-[500px]">
                {conversations.length === 0 ? (
                  <EmptyState compact kind="messages" title={t('no_messages')} description={t('empty_messages_desc')} action={t('browse_providers')} onAction={() => navigate('/providers')} />
                ) : conversations.map((conv) => (
                  <button
                    type="button"
                    key={conv.userId}
                    onClick={() => selectConversation(conv.userId)}
                    aria-pressed={selectedUserId === conv.userId}
                    aria-label={`Open conversation with ${conv.userName}${conv.unreadCount > 0 ? `, ${conv.unreadCount} unread messages` : ''}`}
                    className={`block w-full p-3 md:p-4 border-b text-start hover:bg-muted/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${selectedUserId === conv.userId ? 'bg-muted' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 shrink-0">
                        <AvatarImage src={conv.avatarUrl || undefined} alt={`Profile photo of ${conv.userName}`} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {conv.userName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{conv.userName}</p>
                        {conv.category && (
                          <p className="text-xs text-accent capitalize">{conv.category}</p>
                        )}
                        <p className="text-sm text-muted-foreground truncate">{conv.lastMessage}</p>
                      </div>
                      {conv.unreadCount > 0 && (
                        <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs shrink-0">
                          {conv.unreadCount}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Chat Area */}
          <Card className={`md:col-span-2 ${!showChatOnMobile ? 'hidden md:block' : ''}`}>
            {selectedUserId ? (
              <>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" aria-label="Back to conversations" className="md:hidden shrink-0" onClick={() => { setSelectedUserId(null); setSelectedUserInfo(null); }}>
                      <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarImage src={chatPartnerAvatar || undefined} alt={`Profile photo of ${chatPartnerName}`} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {chatPartnerName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base truncate">{chatPartnerName}</CardTitle>
                      {chatPartnerCategory && (
                        <p className="text-xs text-accent capitalize">{chatPartnerCategory}</p>
                      )}
                    </div>
                    <Button variant="outline" size="icon" aria-label="Call" className="shrink-0" onClick={() => handleCall(selectedUserId, chatPartnerPhone)} title="Call">
                      <PhoneIcon className="h-4 w-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="More options" className="shrink-0"><MoreVertical className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={handleDeleteConversation} className="text-destructive">
                          <Trash2 className="h-4 w-4 me-2" /> Delete Conversation
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col h-[calc(100dvh-380px)] md:h-[520px]">
                  <ScrollArea className="flex-1 pr-2 md:pr-4">
                    <div className="space-y-3">
                      {messages.length === 0 && (
                        <EmptyState compact kind="messages" title={t('no_messages')} description={t('first_message_desc')} action={t('say_hello')} onAction={() => { setNewMessage(t('hello_message')); document.getElementById('chat-message-input')?.focus(); }} />
                      )}
                      <div role="log" aria-label={`Messages with ${chatPartnerName}`} aria-live="polite" aria-relevant="additions text" aria-atomic="false">
                      {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.sender_id === user.id ? 'justify-end' : 'justify-start'} group`}>
                          <div className={`max-w-[80%] md:max-w-[70%] rounded-lg p-3 relative ${msg.sender_id === user.id ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                            {msg.attachments && msg.attachments.length > 0 && (
                              <div className={`grid gap-1.5 mb-2 ${msg.attachments.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                                {msg.attachments.map((path, i) => {
                                  const url = imageUrls[path];
                                  const all = (msg.attachments || []).map((p) => imageUrls[p]).filter(Boolean) as string[];
                                  return url ? (
                                    <button
                                      key={path}
                                      type="button"
                                      onClick={() => setLightbox({ images: all, index: Math.min(i, all.length - 1) })}
                                      className="block overflow-hidden rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                      aria-label={`Open shared photo ${i + 1}`}
                                    >
                                      <img src={url} alt={`Photo shared by ${msg.sender_id === user.id ? 'you' : chatPartnerName}`}  loading="lazy" className="h-28 w-full object-cover" />
                                    </button>
                                  ) : (
                                    <div key={path} className="h-28 w-full rounded-md bg-background/40 flex items-center justify-center">
                                      <ImageIcon className="h-5 w-5 opacity-60" />
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                            {msg.message && <p className="break-words text-sm">{msg.message}</p>}
                            <p className="text-[10px] opacity-70 mt-1">{new Date(msg.created_at).toLocaleTimeString()}</p>
                            <button type="button" onClick={() => handleDeleteMessage(msg.id)}
                              className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-opacity"
                              aria-label="Delete message" title="Delete message">
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                      </div>
                      <div ref={messagesEndRef} />
                    </div>
                  </ScrollArea>
                  <form className="mt-3" onSubmit={(event) => { event.preventDefault(); void sendMessage(); }}>
                    <div className="flex gap-2 items-center">
                      <ChatImageUpload files={attachFiles} onChange={setAttachFiles} disabled={loading} />
                      <label htmlFor="chat-message-input" className="sr-only">{t('type_message')}</label>
                      <Input id="chat-message-input" value={newMessage} onChange={(e) => setNewMessage(e.target.value)}
                        placeholder={t('type_message')} disabled={loading} className="text-sm" />
                      <Button type="submit" aria-label="Send message" disabled={loading || (!newMessage.trim() && attachFiles.length === 0)} size="sm">
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <MessageSquareText className="h-4 w-4" aria-hidden="true" />}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </>
            ) : (
              <div className="h-full flex items-center justify-center">
                <EmptyState kind="messages" title={t('select_conversation')} description={t(conversations.length ? 'select_conversation_desc' : 'empty_messages_desc')} action={t('view_bookings')} onAction={() => navigate('/bookings')} />
              </div>
            )}
          </Card>
        </div>
      </div>

      {lightbox && (
        <ChatImageLightbox images={lightbox.images} startIndex={lightbox.index} onClose={() => setLightbox(null)} />
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('common_are_sure')}</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.type === 'conversation'
                ? 'This will delete the entire conversation. This action cannot be undone.'
                : 'This will delete the selected message. This action cannot be undone.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common_cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Messages;
