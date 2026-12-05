import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import {
  LayoutDashboard, Users, Briefcase, CalendarDays, MessageSquareText,
  Star, Settings, CheckCircle, XCircle, Eye, Trash2, Plus, Edit,
  Shield, TrendingUp, DollarSign, UserCheck, AlertTriangle, ShieldCheck, Gavel
} from "lucide-react";
import { format } from "date-fns";
import { AdminVerificationTab, AdminDisputesTab } from "@/components/admin/AdminVerificationAndDisputes";
import { AdminAnalyticsTab } from "@/components/admin/AdminAnalytics";
import Seo from "@/components/Seo";
import { useLanguage } from "@/contexts/LanguageContext";


// ─── Dashboard Tab ───
const DashboardTab = () => {
  const { t } = useLanguage();
  const [stats, setStats] = useState({ users: 0, providers: 0, pendingProviders: 0, bookings: 0, revenue: 0 });
  const [bookingCounts, setBookingCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const [profilesRes, providersRes, pendingRes, bookingsRes, revenueRes] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('service_providers').select('id', { count: 'exact', head: true }).eq('is_approved', true),
      supabase.from('service_providers').select('id', { count: 'exact', head: true }).eq('is_approved', false),
      supabase.from('bookings').select('id', { count: 'exact', head: true }),
      supabase.from('bookings').select('total_amount').eq('status', 'completed'),
    ]);

    const revenue = (revenueRes.data || []).reduce((sum, b) => sum + (b.total_amount || 0), 0);
    setStats({
      users: profilesRes.count || 0,
      providers: providersRes.count || 0,
      pendingProviders: pendingRes.count || 0,
      bookings: bookingsRes.count || 0,
      revenue,
    });

    // Booking status counts
    const statuses = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'] as const;
    const counts: Record<string, number> = {};
    await Promise.all(statuses.map(async (s) => {
      const { count } = await supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', s);
      counts[s] = count || 0;
    }));
    setBookingCounts(counts);
  };

  const statCards = [
    { label: "Total Users", value: stats.users, icon: Users, color: "text-accent" },
    { label: "Approved Providers", value: stats.providers, icon: UserCheck, color: "text-green-500" },
    { label: "Pending Approval", value: stats.pendingProviders, icon: AlertTriangle, color: "text-warning" },
    { label: "Total Bookings", value: stats.bookings, icon: CalendarDays, color: "text-primary" },
    { label: "Revenue (PKR)", value: `₨${stats.revenue.toLocaleString()}`, icon: DollarSign, color: "text-emerald-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <s.icon className={`h-8 w-8 ${s.color}`} />
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold">{s.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>{t('admin_booking_breakdown')}</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {Object.entries(bookingCounts).map(([status, count]) => (
              <Badge key={status} variant="outline" className="text-sm py-1 px-3">
                {status.replace('_', ' ')}: {count}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ─── Users Tab ───
const UsersTab = () => {
  const { t } = useLanguage();
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    setUsers(data || []);
    setLoading(false);
  };

  const filtered = users.filter(u =>
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.includes(search) ||
    u.city?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <Input placeholder="Search users by name, phone, or city..." value={search} onChange={(e) => setSearch(e.target.value)} />
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin_name')}</TableHead>
                  <TableHead>{t('admin_phone')}</TableHead>
                  <TableHead>{t('admin_city')}</TableHead>
                  <TableHead>{t('admin_joined')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-8">{t('admin_loading')}</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-8">{t('admin_no_users')}</TableCell></TableRow>
                ) : filtered.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.full_name || '—'}</TableCell>
                    <TableCell>{u.phone || '—'}</TableCell>
                    <TableCell>{u.city || '—'}</TableCell>
                    <TableCell>{format(new Date(u.created_at), 'MMM d, yyyy')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ─── Providers Tab ───
const ProvidersTab = () => {
  const { t } = useLanguage();
  const [providers, setProviders] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchProviders(); }, []);

  const fetchProviders = async () => {
    setLoading(true);

    // service_providers.user_id references auth.users, not profiles.
    // Fetch profiles separately through their shared user ID to avoid
    // requesting a PostgREST relationship that does not exist.
    const { data: providerData, error: providersError } = await supabase
      .from('service_providers')
      .select('id, user_id, business_name, category, specialization, hourly_rate, bio, years_experience, insurance_verified, is_active, is_approved, verification_status, availability_24_7, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (providersError) {
      console.error('Failed to load service providers:', providersError);
      toast({
        title: "Unable to load providers",
        description: providersError.message,
        variant: "destructive",
      });
      setProviders([]);
      setLoading(false);
      return;
    }

    const userIds = [...new Set((providerData || []).map((provider) => provider.user_id))];
    const { data: profileData, error: profilesError } = userIds.length
      ? await supabase.from('profiles').select('id, full_name, phone, avatar_url').in('id', userIds)
      : { data: [], error: null };

    if (profilesError) {
      console.error('Failed to load provider profiles:', profilesError);
      toast({
        title: "Provider profiles could not be loaded",
        description: profilesError.message,
        variant: "destructive",
      });
    }

    const profilesById = new Map((profileData || []).map((profile) => [profile.id, profile]));
    setProviders((providerData || []).map((provider) => ({
      ...provider,
      profiles: profilesById.get(provider.user_id) || null,
    })));
    setLoading(false);
  };

  const handleApprove = async (id: string) => {
    const { error } = await supabase.from('service_providers').update({ is_approved: true }).eq('id', id);
    if (error) toast({ title: "Error", description: "Failed to approve", variant: "destructive" });
    else { toast({ title: "Approved!" }); fetchProviders(); }
  };

  const handleReject = async (id: string) => {
    const { error } = await supabase.from('service_providers').update({ is_approved: false, is_active: false }).eq('id', id);
    if (error) toast({ title: "Error", description: "Failed to reject", variant: "destructive" });
    else { toast({ title: "Rejected" }); fetchProviders(); }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    const { error } = await supabase.from('service_providers').update({ is_active: !currentActive }).eq('id', id);
    if (error) toast({ title: "Error", description: "Failed to update", variant: "destructive" });
    else { fetchProviders(); }
  };

  const filtered = providers.filter(p => {
    if (filter === "pending") return !p.is_approved;
    if (filter === "approved") return p.is_approved && p.is_active;
    if (filter === "suspended") return !p.is_active;
    return true;
  });

  return (
    <div className="space-y-4">
      <Select value={filter} onValueChange={setFilter}>
        <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t('admin_all_providers')}</SelectItem>
          <SelectItem value="pending">{t('admin_pending_approval')}</SelectItem>
          <SelectItem value="approved">{t('admin_approved')}</SelectItem>
          <SelectItem value="suspended">{t('admin_suspended')}</SelectItem>
        </SelectContent>
      </Select>
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin_business')}</TableHead>
                  <TableHead>{t('admin_owner')}</TableHead>
                  <TableHead>{t('admin_category')}</TableHead>
                  <TableHead>{t('admin_rate')}</TableHead>
                  <TableHead>{t('admin_status')}</TableHead>
                  <TableHead>{t('admin_actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">{t('admin_loading')}</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">{t('admin_no_providers')}</TableCell></TableRow>
                ) : filtered.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.business_name}</TableCell>
                    <TableCell>{(p as any).profiles?.full_name || '—'}</TableCell>
                    <TableCell><Badge variant="outline">{p.category}</Badge></TableCell>
                    <TableCell>₨{p.hourly_rate}/hr</TableCell>
                    <TableCell>
                      {!p.is_approved ? (
                        <Badge variant="secondary" className="border border-warning/40 bg-warning/15 text-foreground">{t('admin_pending')}</Badge>
                      ) : p.is_active ? (
                        <Badge variant="secondary" className="bg-green-100 text-green-800">{t('admin_active')}</Badge>
                      ) : (
                        <Badge variant="destructive">{t('admin_suspended')}</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {!p.is_approved && (
                          <>
                            <Button size="sm" variant="outline" onClick={() => handleApprove(p.id)}>
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleReject(p.id)}>
                              <XCircle className="h-4 w-4 text-red-500" />
                            </Button>
                          </>
                        )}
                        {p.is_approved && (
                          <Button size="sm" variant="outline" onClick={() => handleToggleActive(p.id, p.is_active)}>
                            {p.is_active ? 'Suspend' : 'Activate'}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ─── Bookings Tab ───
const BookingsTab = () => {
  const { t } = useLanguage();
  const [bookings, setBookings] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    setLoading(true);
    const { data } = await supabase.from('bookings').select('*').order('created_at', { ascending: false });
    setBookings(data || []);
    setLoading(false);
  };

  const handleStatusChange = async (id: string, status: "pending" | "confirmed" | "in_progress" | "completed" | "cancelled") => {
    const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
    if (error) toast({ title: "Error", description: "Failed to update", variant: "destructive" });
    else { toast({ title: "Updated!" }); fetchBookings(); }
  };

  const filtered = bookings.filter(b => statusFilter === "all" || b.status === statusFilter);

  return (
    <div className="space-y-4">
      <Select value={statusFilter} onValueChange={setStatusFilter}>
        <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t('admin_all_status')}</SelectItem>
          <SelectItem value="pending">{t('admin_pending')}</SelectItem>
          <SelectItem value="confirmed">{t('admin_confirmed')}</SelectItem>
          <SelectItem value="in_progress">{t('admin_progress')}</SelectItem>
          <SelectItem value="completed">{t('admin_completed')}</SelectItem>
          <SelectItem value="cancelled">{t('admin_cancelled')}</SelectItem>
        </SelectContent>
      </Select>
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin_service')}</TableHead>
                  <TableHead>{t('admin_date')}</TableHead>
                  <TableHead>{t('admin_amount')}</TableHead>
                  <TableHead>{t('admin_status')}</TableHead>
                  <TableHead>{t('admin_actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8">{t('admin_loading')}</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8">{t('admin_no_bookings')}</TableCell></TableRow>
                ) : filtered.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-medium max-w-[200px] truncate">{b.service_description}</TableCell>
                    <TableCell>{format(new Date(b.scheduled_date), 'MMM d, yyyy')}</TableCell>
                    <TableCell>{b.total_amount ? `₨${b.total_amount}` : '—'}</TableCell>
                    <TableCell><Badge variant="outline">{b.status}</Badge></TableCell>
                    <TableCell>
                      <Select onValueChange={(val) => handleStatusChange(b.id, val as "pending" | "confirmed" | "in_progress" | "completed" | "cancelled")}>
                        <SelectTrigger className="w-32 h-8"><SelectValue placeholder="Change" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">{t('admin_pending')}</SelectItem>
                          <SelectItem value="confirmed">{t('admin_confirmed')}</SelectItem>
                          <SelectItem value="in_progress">{t('admin_progress')}</SelectItem>
                          <SelectItem value="completed">{t('admin_completed')}</SelectItem>
                          <SelectItem value="cancelled">{t('admin_cancelled')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ─── Content Tab (Testimonials + Feedback) ───
const ContentTab = () => {
  const { t } = useLanguage();
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [editItem, setEditItem] = useState<any>(null);
  const [newItem, setNewItem] = useState({ name: '', role: '', quote: '', rating: 5 });
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    fetchTestimonials();
    fetchFeedback();
  }, []);

  const fetchTestimonials = async () => {
    const { data } = await supabase.from('testimonials').select('*').order('created_at', { ascending: false });
    setTestimonials(data || []);
  };

  const fetchFeedback = async () => {
    const { data } = await supabase.from('website_feedback').select('*').order('created_at', { ascending: false });
    setFeedback(data || []);
  };

  const handleAddTestimonial = async () => {
    const { error } = await supabase.from('testimonials').insert([newItem]);
    if (error) toast({ title: "Error", description: "Failed to add", variant: "destructive" });
    else { toast({ title: "Added!" }); setShowAdd(false); setNewItem({ name: '', role: '', quote: '', rating: 5 }); fetchTestimonials(); }
  };

  const handleUpdateTestimonial = async () => {
    if (!editItem) return;
    const { error } = await supabase.from('testimonials').update({ name: editItem.name, role: editItem.role, quote: editItem.quote, rating: editItem.rating }).eq('id', editItem.id);
    if (error) toast({ title: "Error", description: "Failed to update", variant: "destructive" });
    else { toast({ title: "Updated!" }); setEditItem(null); fetchTestimonials(); }
  };

  const handleDeleteTestimonial = async (id: string) => {
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
    else { toast({ title: "Deleted" }); fetchTestimonials(); }
  };

  const handleDeleteFeedback = async (id: string) => {
    const { error } = await supabase.from('website_feedback').delete().eq('id', id);
    if (error) toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
    else { toast({ title: "Deleted" }); fetchFeedback(); }
  };

  return (
    <div className="space-y-6">
      {/* Testimonials */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t('admin_testimonials')}</CardTitle>
            <CardDescription>{t('admin_manage_testimonials')}</CardDescription>
          </div>
          <Dialog open={showAdd} onOpenChange={setShowAdd}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="h-4 w-4 mr-1" /> Add</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{t('admin_add_testimonial')}</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>{t('admin_name')}</Label><Input value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} /></div>
                <div><Label>{t('admin_role')}</Label><Input value={newItem.role} onChange={(e) => setNewItem({ ...newItem, role: e.target.value })} /></div>
                <div><Label>{t('admin_quote')}</Label><Textarea value={newItem.quote} onChange={(e) => setNewItem({ ...newItem, quote: e.target.value })} /></div>
                <div><Label>{t('admin_rating')}</Label><Input type="number" min={1} max={5} value={newItem.rating} onChange={(e) => setNewItem({ ...newItem, rating: parseInt(e.target.value) || 5 })} /></div>
                <Button onClick={handleAddTestimonial} className="w-full">{t('admin_add_testimonial')}</Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {testimonials.map((t) => (
              <div key={t.id} className="flex items-start justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <p className="font-medium">{t.name} <span className="text-muted-foreground text-sm">— {t.role}</span></p>
                  <p className="text-sm text-muted-foreground mt-1">"{t.quote}"</p>
                  <div className="flex gap-1 mt-1">{Array.from({ length: t.rating }).map((_, i) => <Star key={i} className="h-3 w-3 fill-primary text-primary" />)}</div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" aria-label="Edit testimonial" onClick={() => setEditItem(t)}><Edit className="h-4 w-4" /></Button>
                  <Button size="sm" variant="ghost" aria-label="Delete testimonial" onClick={() => handleDeleteTestimonial(t.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editItem} onOpenChange={() => setEditItem(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{t('admin_edit_testimonial')}</DialogTitle></DialogHeader>
          {editItem && (
            <div className="space-y-3">
              <div><Label>{t('admin_name')}</Label><Input value={editItem.name} onChange={(e) => setEditItem({ ...editItem, name: e.target.value })} /></div>
              <div><Label>{t('admin_role')}</Label><Input value={editItem.role} onChange={(e) => setEditItem({ ...editItem, role: e.target.value })} /></div>
              <div><Label>{t('admin_quote')}</Label><Textarea value={editItem.quote} onChange={(e) => setEditItem({ ...editItem, quote: e.target.value })} /></div>
              <div><Label>{t('admin_rating')}</Label><Input type="number" min={1} max={5} value={editItem.rating} onChange={(e) => setEditItem({ ...editItem, rating: parseInt(e.target.value) || 5 })} /></div>
              <Button onClick={handleUpdateTestimonial} className="w-full">{t('admin_save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Feedback */}
      <Card>
        <CardHeader>
          <CardTitle>{t('admin_feedback')}</CardTitle>
          <CardDescription>{t('admin_feedback_desc')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {feedback.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">{t('admin_no_feedback')}</p>
            ) : feedback.map((f) => (
              <div key={f.id} className="flex items-start justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <div className="flex gap-1">{Array.from({ length: f.rating }).map((_, i) => <Star key={i} className="h-3 w-3 fill-primary text-primary" />)}</div>
                  <p className="text-sm mt-1">{f.comment || 'No comment'}</p>
                  <p className="text-xs text-muted-foreground mt-1">Page: {f.page} • {format(new Date(f.created_at), 'MMM d, yyyy')}</p>
                </div>
                <Button size="sm" variant="ghost" aria-label="Delete feedback" onClick={() => handleDeleteFeedback(f.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ─── Settings Tab ───
const SettingsTab = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updating, setUpdating] = useState(false);
  const [platformSettings, setPlatformSettings] = useState<Record<string, string>>({});
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    supabase.from('platform_settings').select('key, value').then(({ data }) => {
      const map: Record<string, string> = {};
      (data || []).forEach((r) => { map[r.key] = r.value; });
      setPlatformSettings(map);
    });
  }, []);

  const handleUpdateEmail = async () => {
    if (!newEmail) return;
    setUpdating(true);
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else toast({ title: "Email update initiated", description: "Check your new email for confirmation." });
    setUpdating(false);
    setNewEmail('');
  };

  const handleUpdatePassword = async () => {
    if (newPassword.length < 6) {
      toast({ title: "Error", description: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "Error", description: "Passwords do not match", variant: "destructive" });
      return;
    }
    setUpdating(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else toast({ title: "Password updated successfully!" });
    setUpdating(false);
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleSavePlatformSettings = async () => {
    setSavingSettings(true);
    const entries = Object.entries(platformSettings);
    for (const [key, value] of entries) {
      await supabase.from('platform_settings').update({ value, updated_at: new Date().toISOString() }).eq('key', key);
    }
    toast({ title: "Settings saved!" });
    setSavingSettings(false);
  };

  return (
    <div className="space-y-6 max-w-lg">
      <Card>
        <CardHeader>
          <CardTitle>{t('admin_settings_title')}</CardTitle>
          <CardDescription>{t('admin_settings_desc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t('admin_contact_phone')}</Label>
            <Input value={platformSettings.contact_phone || ''} onChange={(e) => setPlatformSettings({ ...platformSettings, contact_phone: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('admin_contact_email')}</Label>
            <Input value={platformSettings.contact_email || ''} onChange={(e) => setPlatformSettings({ ...platformSettings, contact_email: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('admin_support_hours')}</Label>
            <Input value={platformSettings.support_hours || ''} onChange={(e) => setPlatformSettings({ ...platformSettings, support_hours: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('admin_terms_version')}</Label>
            <Input value={platformSettings.terms_version || ''} onChange={(e) => setPlatformSettings({ ...platformSettings, terms_version: e.target.value })} placeholder="e.g. 1.1" />
            <p className="text-xs text-muted-foreground">{t('admin_terms_warning')}</p>
          </div>
          <Button onClick={handleSavePlatformSettings} disabled={savingSettings} size="sm">
            {savingSettings ? 'Saving...' : 'Save Settings'}
          </Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('admin_account')}</CardTitle>
          <CardDescription>Current email: {user?.email}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t('admin_change_email')}</Label>
            <Input value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="New email address" type="email" />
            <Button onClick={handleUpdateEmail} disabled={updating || !newEmail} size="sm">{t('admin_update_email')}</Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('admin_change_password')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t('admin_new_password')}</Label>
            <Input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} type="password" placeholder="••••••••" />
          </div>
          <div className="space-y-2">
            <Label>{t('admin_confirm_password')}</Label>
            <Input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type="password" placeholder="••••••••" />
          </div>
          <Button onClick={handleUpdatePassword} disabled={updating || !newPassword} size="sm">{t('admin_update_password')}</Button>
        </CardContent>
      </Card>
    </div>
  );
};

// ─── Main Admin Page ───
const Admin = () => {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Seo title={"Admin Dashboard | Skill Serve"} description={"Internal Skill Serve admin dashboard for managing providers, bookings, disputes and platform settings."} noindex />
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">{t('admin_panel')}</h1>
            <p className="text-muted-foreground">{t('admin_manage')}</p>
          </div>
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
            <TabsList className="inline-flex md:flex md:flex-wrap h-auto gap-1 w-max md:w-full">
              <TabsTrigger value="dashboard" className="gap-1 whitespace-nowrap"><LayoutDashboard className="h-4 w-4" /> {t('admin_dashboard')}</TabsTrigger>
              <TabsTrigger value="analytics" className="gap-1 whitespace-nowrap"><TrendingUp className="h-4 w-4" /> {t('admin_analytics')}</TabsTrigger>
              <TabsTrigger value="users" className="gap-1 whitespace-nowrap"><Users className="h-4 w-4" /> {t('admin_users')}</TabsTrigger>
              <TabsTrigger value="providers" className="gap-1 whitespace-nowrap"><Briefcase className="h-4 w-4" /> {t('admin_providers')}</TabsTrigger>
              <TabsTrigger value="verification" className="gap-1 whitespace-nowrap"><ShieldCheck className="h-4 w-4" /> {t('admin_verification')}</TabsTrigger>
              <TabsTrigger value="disputes" className="gap-1 whitespace-nowrap"><Gavel className="h-4 w-4" /> {t('admin_disputes')}</TabsTrigger>
              <TabsTrigger value="bookings" className="gap-1 whitespace-nowrap"><CalendarDays className="h-4 w-4" /> {t('admin_bookings')}</TabsTrigger>
              <TabsTrigger value="content" className="gap-1 whitespace-nowrap"><Star className="h-4 w-4" /> {t('admin_tab_content')}</TabsTrigger>
              <TabsTrigger value="settings" className="gap-1 whitespace-nowrap"><Settings className="h-4 w-4" /> {t('admin_tab_settings')}</TabsTrigger>
            </TabsList>
          </div>


          <TabsContent value="dashboard"><DashboardTab /></TabsContent>
          <TabsContent value="analytics"><AdminAnalyticsTab /></TabsContent>
          <TabsContent value="users"><UsersTab /></TabsContent>
          <TabsContent value="providers"><ProvidersTab /></TabsContent>
          <TabsContent value="verification"><AdminVerificationTab /></TabsContent>
          <TabsContent value="disputes"><AdminDisputesTab /></TabsContent>
          <TabsContent value="bookings"><BookingsTab /></TabsContent>
          <TabsContent value="content"><ContentTab /></TabsContent>
          <TabsContent value="settings"><SettingsTab /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;
