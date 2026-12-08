'use client';

import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { useNotifications } from '@/hooks/useNotifications';

export default function NotificationsPage() {
  const { useMyNotifications, markRead } = useNotifications();
  const { data: notifications, isLoading } = useMyNotifications();

  const handleMarkRead = async (id: string, alreadyRead: boolean) => {
    if (alreadyRead) return;
    try {
      await markRead.mutateAsync(id);
    } catch {
      toast.error('Failed to mark notification as read');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Notifications</h2>
        <p className="text-white/60 text-sm sm:text-base">
          Order updates, verification status, and account alerts.
        </p>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden">
        {isLoading ? (
          <div className="p-16 flex justify-center">
            <Loader2 className="animate-spin text-[#98E32F]" size={28} />
          </div>
        ) : !notifications?.length ? (
          <div className="p-16 text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-white/5 rounded-full flex items-center justify-center text-white/20">
              <Bell size={28} />
            </div>
            <h4 className="text-xl font-bold">No notifications yet</h4>
            <p className="text-white/40 text-sm">
              You&apos;ll see updates here as activity happens.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.03]">
            {notifications.map((n) => (
              <button
                key={n._id}
                type="button"
                onClick={() => handleMarkRead(n._id, n.read)}
                className={`w-full text-left p-6 sm:p-8 hover:bg-white/[0.02] transition-colors ${
                  n.read ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                        n.read
                          ? 'bg-white/5 text-white/40'
                          : 'bg-[#98E32F]/10 text-[#98E32F]'
                      }`}
                    >
                      <Bell size={18} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold truncate">{n.title || 'Notification'}</h3>
                      <p className="text-sm text-white/60 mt-1">{n.message}</p>
                      <p className="text-[10px] text-white/30 uppercase tracking-widest mt-2 font-bold">
                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                  {!n.read && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[#98E32F]">
                      <CheckCheck size={12} />
                      Mark read
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
