import React from 'react';
import { 
  Users, 
  Dumbbell, 
  LayoutDashboard, 
  Activity, 
  LogOut, 
  ShieldCheck, 
  PlusCircle, 
  Clock, 
  Sparkles,
  ClipboardList,
  CreditCard,
  Coins,
  Apple
} from 'lucide-react';
import { UserSession } from '../types';

interface SidebarProps {
  session: UserSession;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  theme?: string;
}

export default function Sidebar({ session, activeTab, setActiveTab, onLogout }: SidebarProps) {
  // Configuro los items según su rol
  const menuItems = [
    {
      id: 'dashboard',
      label: 'Panel General',
      icon: LayoutDashboard,
      roles: ['admin', 'trainer', 'client'],
    },
    {
      id: 'miembros',
      label: 'Control de Miembros',
      icon: Users,
      roles: ['admin'],
    },
    {
      id: 'admin-payments',
      label: 'Caja y Transacciones',
      icon: Coins,
      roles: ['admin'],
    },
    {
      id: 'trainer-rutinas',
      label: 'Asignar Rutinas',
      icon: PlusCircle,
      roles: ['trainer'],
    },
    {
      id: 'trainer-nutrition',
      label: 'Asignar Nutrición',
      icon: Apple,
      roles: ['trainer'],
    },
    {
      id: 'client-rutinas',
      label: 'Mi Rutina',
      icon: Dumbbell,
      roles: ['client'],
    },
    {
      id: 'client-nutrition',
      label: 'Mi Alimentación',
      icon: Apple,
      roles: ['client'],
    },
    {
      id: 'client-achievements',
      label: 'Mis Logros y Desafíos',
      icon: Sparkles,
      roles: ['client'],
    },
    {
      id: 'client-payments',
      label: 'Mi Suscripción',
      icon: CreditCard,
      roles: ['client'],
    },
    {
      id: 'historial-accesos',
      label: 'Accesos Body Solid',
      icon: Clock,
      roles: ['admin', 'trainer'],
    },
    {
      id: 'mi-progreso',
      label: 'Mi Auto Check-In',
      icon: Activity,
      roles: ['client'],
    }
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(session.rol));

  return (
    <aside className="w-64 bg-bg-paper border-r border-border-thin text-text-primary flex flex-col h-screen fixed left-0 top-0 select-none transition-colors duration-200 z-20">
      
      {/* Brand Header */}
      <div className="p-6 border-b border-border-thin flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary-light border border-primary/20 flex items-center justify-center shadow-sm">
          <Dumbbell className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-base font-black tracking-tight leading-none text-text-primary">
            BODY<span className="text-primary"> SOLID</span>
          </h2>
          <span className="text-[9px] uppercase tracking-wider text-text-secondary font-mono">
            Gym Management v3
          </span>
        </div>
      </div>

      {/* User Session status */}
      <div className="p-4 mx-4 my-4 bg-bg-default border border-border-thin rounded-xl flex items-center gap-3 shadow-sm">
        <div className="w-10 h-10 rounded-full bg-bg-paper border border-border-thin flex items-center justify-center relative">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-bg-default rounded-full" />
        </div>
        <div className="overflow-hidden">
          <h3 className="text-xs font-black text-text-primary truncate max-w-[130px]">{session.nombre}</h3>
          <span className="text-[9px] text-primary font-mono tracking-wider font-extrabold uppercase block mt-0.5">
            {session.rol === 'admin' ? 'Administrador' : session.rol === 'trainer' ? 'Entrenador' : 'Socio VIP'}
          </span>
        </div>
      </div>

      {/* Dynamic menu items filtered by RBAC role */}
      <nav className="flex-1 px-4 space-y-1">
        <span className="block text-[9px] text-text-secondary font-mono uppercase tracking-widest mb-3 px-2 font-bold">MENÚ PRINCIPAL</span>
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition duration-150 cursor-pointer ${
                isActive 
                  ? 'bg-primary-light text-primary border-l-2 border-primary shadow-xs' 
                  : 'text-text-secondary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              <Icon className={`w-4 h-4 transition ${isActive ? 'text-primary' : 'text-text-secondary group-hover:text-text-primary'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Logout button */}
      <div className="p-4 border-t border-border-thin">
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 p-2 rounded-lg text-xs font-bold text-red-500 hover:bg-red-500/10 hover:text-red-400 border border-transparent hover:border-red-500/20 transition duration-150 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar Sesión</span>
        </button>
      </div>

    </aside>
  );
}
