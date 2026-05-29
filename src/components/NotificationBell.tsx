import React, { useEffect, useState, useRef } from 'react';
import { 
  Bell, 
  Flame, 
  AlertCircle, 
  Sparkles, 
  Info, 
  CheckCircle, 
  Trash2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserNotification } from '../types';

interface NotificationBellProps {
  clientId: string;
}

export default function NotificationBell({ clientId }: NotificationBellProps) {
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const response = await fetch(`/api/notifications/${clientId}`);
      if (response.ok) {
        const data = await response.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll every 15 seconds for new notifications
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, [clientId]);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const response = await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (response.ok) {
        setNotifications(prev => 
          prev.map(n => n.id === id ? { ...n, leido: true } : n)
        );
      }
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const handleClearAll = async () => {
    try {
      const response = await fetch('/api/notifications/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId })
      });
      if (response.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, leido: true })));
      }
    } catch (err) {
      console.error('Error clearing notifications:', err);
    }
  };

  const unreadCount = notifications.filter(n => !n.leido).length;

  const getNotifDetails = (tipo: 'warning' | 'info' | 'success' | 'alert') => {
    switch (tipo) {
      case 'warning':
        return {
          icon: Flame,
          color: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
          borderColor: 'border-l-amber-500'
        };
      case 'alert':
        return {
          icon: AlertCircle,
          color: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
          borderColor: 'border-l-rose-500'
        };
      case 'success':
        return {
          icon: Sparkles,
          color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
          borderColor: 'border-l-emerald-500'
        };
      case 'info':
      default:
        return {
          icon: Info,
          color: 'text-sky-500 bg-sky-500/10 border-sky-500/20',
          borderColor: 'border-l-sky-500'
        };
    }
  };

  return (
    <div className="relative inline-block font-sans z-30" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2.5 rounded-lg border border-border-thin bg-bg-paper text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800/50 transition duration-150 cursor-pointer flex items-center justify-center relative shadow-xs"
        title="Ver notificaciones de motivación"
      >
        <Bell className={`w-4 h-4 text-text-primary ${unreadCount > 0 ? 'animate-bounce' : ''}`} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white font-mono text-[9px] font-black h-4 min-w-4 px-1 rounded-full flex items-center justify-center border-2 border-bg-paper shadow-sm">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 mt-2 w-80 max-w-sm bg-bg-paper border border-border-thin rounded-2xl shadow-xl overflow-hidden z-50 text-xs"
          >
            {/* Dropdown Header */}
            <div className="p-4 border-b border-border-thin flex justify-between items-center bg-bg-default">
              <div className="flex items-center gap-1.5 font-bold text-text-primary font-mono uppercase tracking-wider text-[11px]">
                <Bell className="w-3.5 h-3.5 text-primary" /> Alertas Empáticas / Exigentes
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={handleClearAll}
                  className="text-[10px] font-mono text-primary hover:text-primary-hover flex items-center gap-1 font-bold cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Marcar todo</span>
                </button>
              )}
            </div>

            {/* Notifications List */}
            <div className="max-h-80 overflow-y-auto divide-y divide-border-thin">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-text-secondary font-mono text-[11px]">
                  No tienes alertas pendientes de entrenamiento.
                </div>
              ) : (
                notifications.map((notif) => {
                  const details = getNotifDetails(notif.tipo);
                  const Icon = details.icon;
                  return (
                    <div
                      key={notif.id}
                      onClick={(e) => handleMarkAsRead(notif.id, e)}
                      className={`p-3.5 flex gap-3 hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition border-l-3 ${details.borderColor} cursor-pointer relative ${notif.leido ? 'opacity-60 bg-transparent' : 'bg-primary/5 dark:bg-primary/10'}`}
                    >
                      <div className={`p-1.5 h-8 w-8 rounded-lg border flex-shrink-0 flex items-center justify-center ${details.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-text-primary font-medium leading-relaxed overflow-hidden">
                          {notif.contenido}
                        </p>
                        <div className="flex justify-between items-center pt-1">
                          <span className="text-[9px] font-mono text-text-secondary">
                            {new Date(notif.fechaCreacion).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {!notif.leido && (
                            <button
                              onClick={(e) => handleMarkAsRead(notif.id, e)}
                              className="text-[9px] text-primary hover:underline font-mono font-bold"
                              title="Marcar como leída"
                            >
                              Comprendido
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-3 text-center border-t border-border-thin bg-bg-default">
              <span className="text-[9px] font-mono text-text-secondary uppercase tracking-widest block">
                Tono de Motivación: Duolingo / Body Solid
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
