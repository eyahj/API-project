'use client';

import { useState } from 'react';
import { 
  Bell, 
  CheckCircle2, 
  AlertCircle, 
  Info, 
  Trash2,
  Check,
  Settings,
  AlertTriangle
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Notification } from '@/types/user.types';
import { Link } from '@/i18n/routing';

// Mock Data
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    type: 'urgent',
    title: 'Action requise : Document manquant',
    message: 'Votre demande de remboursement #R-2025-003 nécessite une copie certifiée de l\'ordonnance.',
    date: '2026-01-07T10:30:00',
    read: false,
    action_link: '/dashboard/procedures/125/documents',
    action_label: 'Ajouter le document'
  },
  {
    id: '2',
    type: 'success',
    title: 'Remboursement effectué',
    message: 'Le virement de 45.500 TND a été effectué sur votre compte bancaire.',
    date: '2026-01-06T14:20:00',
    read: false,
    action_link: '/dashboard/reimbursements/R-2025-001',
    action_label: 'Voir détails'
  },
  {
    id: '3',
    type: 'info',
    title: 'Mise à jour du plafonnement',
    message: 'Le nouveau plafond annuel pour 2026 a été calculé et est maintenant disponible.',
    date: '2026-01-01T08:00:00',
    read: true
  },
  {
    id: '4',
    type: 'warning',
    title: 'Carnet de soins expire bientôt',
    message: 'Votre carnet de soins expirera le 15 Février. Pensez à le renouveler.',
    date: '2025-12-28T09:15:00',
    read: true
  }
];

export default function NotificationsPage() {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = (id: string) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const handleDelete = (id: string) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const filteredNotifications = filter === 'all' 
    ? notifications 
    : notifications.filter(n => !n.read);

  const getIcon = (type: string) => {
    switch (type) {
      case 'urgent': return <AlertCircle className="h-5 w-5 text-red-600" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-orange-600" />;
      case 'success': return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      default: return <Info className="h-5 w-5 text-blue-600" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'urgent': return 'bg-red-50 hover:bg-red-100';
      case 'warning': return 'bg-orange-50 hover:bg-orange-100';
      case 'success': return 'bg-green-50 hover:bg-green-100';
      default: return 'bg-blue-50 hover:bg-blue-100';
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 flex items-center gap-3">
            Notifications
            {unreadCount > 0 && (
              <Badge variant="destructive" className="rounded-full h-6 min-w-[1.5rem] px-2">
                {unreadCount}
              </Badge>
            )}
          </h1>
          <p className="text-slate-500 mt-1">
            Restez informé de l'état de vos demandes
          </p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" onClick={handleMarkAllAsRead} className="gap-2">
              <Check className="h-4 w-4" />
              Tout marquer comme lu
            </Button>
          )}
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5 text-slate-500" />
          </Button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-1">
        <Button 
          variant={filter === 'all' ? 'secondary' : 'ghost'} 
          onClick={() => setFilter('all')}
          className="rounded-full px-6"
        >
          Toutes
        </Button>
        <Button 
          variant={filter === 'unread' ? 'secondary' : 'ghost'} 
          onClick={() => setFilter('unread')}
          className="rounded-full px-6"
        >
          Non lues
        </Button>
      </div>

      <div className="space-y-4">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((notification) => (
            <div 
              key={notification.id}
              className={`
                relative p-5 rounded-xl border transition-all duration-200 group
                ${notification.read ? 'bg-white border-slate-100' : 'bg-slate-50 border-slate-200 shadow-sm'}
              `}
            >
              <div className="flex gap-4">
                <div className={`mt-0.5 h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${getBgColor(notification.type)}`}>
                  {getIcon(notification.type)}
                </div>
                
                <div className="flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className={`font-bold ${notification.read ? 'text-slate-700' : 'text-slate-900'}`}>
                      {notification.title}
                    </h4>
                    <span className="text-xs text-slate-400 whitespace-nowrap">
                      {new Date(notification.date).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {notification.message}
                  </p>

                  <div className="flex items-center gap-4 pt-2">
                    {notification.action_link && (
                      <Link href={notification.action_link}>
                        <Button size="sm" variant="link" className="px-0 h-auto font-bold text-primary">
                          {notification.action_label || 'Voir détails'}
                        </Button>
                      </Link>
                    )}
                    
                    <div className="flex items-center gap-2 ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                      {!notification.read && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="text-xs text-slate-500 h-8"
                        >
                          Marquer comme lu
                        </Button>
                      )}
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDelete(notification.id)}
                        className="h-8 w-8 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              
              {!notification.read && (
                <div className="absolute top-5 right-5 h-2 w-2 rounded-full bg-blue-500 ring-2 ring-white" />
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="h-12 w-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <Bell className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-medium text-slate-900">Aucune notification</h3>
            <p className="text-slate-500">Vous êtes à jour !</p>
          </div>
        )}
      </div>
    </div>
  );
}
