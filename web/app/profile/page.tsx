'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { User as UserIcon, Mail, Phone, MapPin, Lock, Save, Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/authService';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import toast from 'react-hot-toast';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  phone: z.string().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password required'),
  newPassword: z.string().min(8, 'Must be at least 8 characters').regex(/[A-Z]/, 'Need an uppercase letter').regex(/[0-9]/, 'Need a number'),
});

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, fetchMe } = useAuthStore();
  const [tab, setTab] = useState<'profile' | 'security' | 'addresses'>('profile');
  const [saving, setSaving] = useState(false);

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name || '', phone: (user as { phone?: string })?.phone || '' },
  });

  const passwordForm = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });

  useEffect(() => {
    if (!isAuthenticated) router.push('/login');
  }, [isAuthenticated, router]);

  const onSaveProfile = async (data: ProfileForm) => {
    setSaving(true);
    try {
      await authService.updateProfile(data);
      await fetchMe();
      toast.success('Profile updated');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const onChangePassword = async (data: PasswordForm) => {
    setSaving(true);
    try {
      await authService.changePassword(data);
      toast.success('Password changed. Please log in again.');
      passwordForm.reset();
      router.push('/login');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  const TABS = [
    { key: 'profile' as const, label: 'Profile', icon: UserIcon },
    { key: 'security' as const, label: 'Security', icon: Lock },
    { key: 'addresses' as const, label: 'Addresses', icon: MapPin },
  ];

  return (
    <>
      <Navbar />
      <main className="pt-24 lg:pt-32 pb-20 min-h-screen bg-white dark:bg-black">
        <div className="section max-w-5xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-4 mb-10">
              <div className="w-20 h-20 rounded-full bg-brand-500 flex items-center justify-center text-white text-3xl font-black">
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl lg:text-4xl font-black text-gray-900 dark:text-white">{user.name}</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">{user.email}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-[240px_1fr] gap-8">
              {/* Sidebar */}
              <aside className="space-y-1">
                {TABS.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setTab(key)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      tab === key
                        ? 'bg-brand-500 text-white'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </aside>

              {/* Content */}
              <div className="card p-6 lg:p-8">
                {tab === 'profile' && (
                  <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-5">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Personal Information</h2>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
                      <input {...profileForm.register('name')} className="input" />
                      {profileForm.formState.errors.name && (
                        <p className="text-xs text-red-500 mt-1">{profileForm.formState.errors.name.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
                      <input value={user.email} disabled className="input opacity-60 cursor-not-allowed" />
                      <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Phone</label>
                      <input {...profileForm.register('phone')} type="tel" placeholder="+1 (555) 000-0000" className="input" />
                    </div>
                    <button type="submit" disabled={saving} className="btn-primary gap-2">
                      <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </form>
                )}

                {tab === 'security' && (
                  <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-5">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Change Password</h2>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Current Password</label>
                      <input {...passwordForm.register('currentPassword')} type="password" className="input" />
                      {passwordForm.formState.errors.currentPassword && (
                        <p className="text-xs text-red-500 mt-1">{passwordForm.formState.errors.currentPassword.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">New Password</label>
                      <input {...passwordForm.register('newPassword')} type="password" className="input" />
                      {passwordForm.formState.errors.newPassword && (
                        <p className="text-xs text-red-500 mt-1">{passwordForm.formState.errors.newPassword.message}</p>
                      )}
                    </div>
                    <button type="submit" disabled={saving} className="btn-primary gap-2">
                      <Lock className="w-4 h-4" /> {saving ? 'Updating...' : 'Change Password'}
                    </button>
                  </form>
                )}

                {tab === 'addresses' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">Shipping Addresses</h2>
                      <button className="btn-primary gap-2 text-sm py-2">
                        <Plus className="w-4 h-4" /> Add Address
                      </button>
                    </div>

                    {(!user.addresses || user.addresses.length === 0) ? (
                      <div className="text-center py-16 border-2 border-dashed border-gray-200 dark:border-white/10 rounded-2xl">
                        <MapPin className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
                        <p className="text-gray-500 dark:text-gray-400">No addresses saved yet</p>
                        <p className="text-sm text-gray-400 mt-1">Add one during checkout</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {user.addresses.map((addr) => (
                          <div key={addr._id} className="card p-4 flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-gray-900 dark:text-white">{addr.fullName}</p>
                              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                {addr.street}, {addr.city}, {addr.state} {addr.zipCode}
                              </p>
                              <p className="text-sm text-gray-500 dark:text-gray-400">{addr.country} · {addr.phone}</p>
                              {addr.isDefault && (
                                <span className="inline-block mt-2 text-xs font-bold text-brand-500 uppercase tracking-wider">Default</span>
                              )}
                            </div>
                            <button className="text-gray-400 hover:text-red-500 p-2">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
