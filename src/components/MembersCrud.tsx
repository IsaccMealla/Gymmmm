import React, { useEffect, useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Edit3, 
  Trash2, 
  Plus, 
  X, 
  CheckCircle, 
  AlertCircle,
  Dumbbell,
  Phone,
  Calendar,
  Mail,
  ShieldCheck
} from 'lucide-react';
import { Member, AppRole, MemberEstado } from '../types';

export default function MembersCrud() {
  const [members, setMembers] = useState<Member[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal State
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    username: '',
    nombre: '',
    email: '',
    rol: 'client' as AppRole,
    estado: 'activo' as MemberEstado,
    telefono: '',
    fechaNacimiento: '1995-01-01',
    planAsignado: 'mensual' as 'mensual' | 'trimestral' | 'anual',
    vencimientoMembresia: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });

  const fetchMembers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/members');
      if (!response.ok) {
        throw new Error('No se pudieron obtener los miembros.');
      }
      const data = await response.json();
      setMembers(data);
    } catch (err: any) {
      setError(err.message || 'Error de red.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({
      username: '',
      nombre: '',
      email: '',
      rol: 'client',
      estado: 'activo',
      telefono: '',
      fechaNacimiento: '1995-01-01',
      planAsignado: 'mensual',
      vencimientoMembresia: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    });
    setIsOpen(true);
  };

  const handleOpenEditModal = (member: Member) => {
    setIsEditing(true);
    setEditingId(member.id);
    setFormData({
      username: member.username,
      nombre: member.nombre,
      email: member.email,
      rol: member.rol,
      estado: member.estado,
      telefono: member.telefono,
      fechaNacimiento: member.fechaNacimiento,
      planAsignado: member.planAsignado || 'mensual',
      vencimientoMembresia: member.vencimientoMembresia || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    });
    setIsOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Está completamente seguro de eliminar este socio de la base de datos de Body Solid?')) {
      return;
    }
    setError(null);
    setSuccessMsg(null);

    try {
      const response = await fetch(`/api/members/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo eliminar el miembro.');
      }

      setSuccessMsg('Socio eliminado con éxito.');
      fetchMembers();
    } catch (err: any) {
      setError(err.message || 'Error al conectar con la base de datos.');
    }
  };

  const handleRenewMembership = async (id: string, nombre: string) => {
    setError(null);
    setSuccessMsg(null);
    try {
      const response = await fetch(`/api/members/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ estado: 'activo' }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo renovar la membresía.');
      }

      setSuccessMsg(`Membresía de ${nombre} renovada con éxito a estado Activo.`);
      fetchMembers();
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al intentar renovar la membresía.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    try {
      if (isEditing && editingId) {
        // Enviar con PATCH tal como exige el cliente
        const response = await fetch(`/api/members/${editingId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Error al actualizar el usuario.');
        }

        setSuccessMsg(`Información de ${formData.nombre} modificada con éxito.`);
      } else {
        // Registrar Nuevo Usuario
        const response = await fetch('/api/members', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Error al registrar al nuevo usuario.');
        }

        setSuccessMsg(`Usuario ${formData.nombre} registrado con éxito.`);
      }

      setIsOpen(false);
      fetchMembers();
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error en la solicitud.');
    }
  };

  // Filtrado reactivo en cliente basándonos en la API
  const filteredMembers = members.filter((m) => {
    const matchesSearch = 
      m.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.username.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || m.rol === roleFilter;
    const matchesState = stateFilter === 'all' || m.estado === stateFilter;

    return matchesSearch && matchesRole && matchesState;
  });

  const getRemainingDays = (dateStr?: string) => {
    if (!dateStr) return null;
    const diffTime = new Date(dateStr).getTime() - Date.now();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6 select-none animate-fadeIn">
      {/* Header section with Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#08080C] border border-[#00D4FF]/15 p-6 rounded-2xl shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#00D4FF]" />
            <span className="text-xs font-mono text-[#00D4FF] uppercase tracking-wider">Mapeo de Base de Datos</span>
          </div>
          <h1 className="text-2xl font-black text-white mt-1">Control de Miembros</h1>
          <p className="text-xs text-gray-400 mt-1">Registra, edita o deshabilita cuentas en el ecosistema Body Solid.</p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="bg-[#00D4FF] hover:bg-[#33e0ff] text-black font-extrabold text-xs uppercase tracking-wider py-3 px-5 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,212,255,0.2)] hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition duration-200"
        >
          <UserPlus className="w-4 h-4" />
          <span>Inscribir Socio</span>
        </button>
      </div>

      {/* Messages */}
      {successMsg && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-sm font-semibold rounded-xl flex items-center gap-2 animate-fadeIn">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-500/30 text-rose-400 text-sm font-semibold rounded-xl flex items-center gap-2 animate-fadeIn">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-[#08080C] border border-[#00D4FF]/15 p-4 rounded-xl flex flex-col md:flex-row items-center gap-4 shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Buscar por nombre, email o usuario..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#1A1A1E] border border-[#2C2C35] text-white rounded-lg py-2.5 pl-9 pr-4 text-xs font-semibold outline-none focus:border-[#00D4FF] transition"
          />
        </div>

        {/* Filter Role */}
        <div className="w-full md:w-44 flex items-center gap-2">
          <span className="text-[10px] uppercase font-mono text-gray-500 shrink-0">Cargo:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full bg-[#1A1A1E] border border-[#2C2C35] text-white rounded-lg py-2 px-3 text-xs outline-none focus:border-[#00D4FF] transition cursor-pointer"
          >
            <option value="all">Ver Todos</option>
            <option value="admin">Administradores</option>
            <option value="trainer">Entrenadores</option>
            <option value="client">Socios / Clientes</option>
          </select>
        </div>

        {/* Filter State */}
        <div className="w-full md:w-44 flex items-center gap-2">
          <span className="text-[10px] uppercase font-mono text-gray-500 shrink-0">Estatus:</span>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="w-full bg-[#1A1A1E] border border-[#2C2C35] text-white rounded-lg py-2 px-3 text-xs outline-none focus:border-[#00D4FF] transition cursor-pointer"
          >
            <option value="all">Cualquiera</option>
            <option value="activo">Activos</option>
            <option value="inactivo">Inactivos</option>
          </select>
        </div>
      </div>

      {/* Main Grid View / Table */}
      <div className="bg-[#08080C] border border-[#00D4FF]/15 rounded-2xl overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
        {loading ? (
          <div className="p-16 text-center text-gray-500 font-mono text-xs">Cargando base de datos de socios...</div>
        ) : filteredMembers.length === 0 ? (
          <div className="p-16 text-center text-gray-500 font-mono text-xs">Ningún miembro coincide con los criterios de búsqueda.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#101014] border-b border-[#00D4FF]/10 text-gray-400 uppercase font-mono font-bold">
                  <th className="py-4 px-6">Miembro</th>
                  <th className="py-4 px-6 text-center">Filtro / Rol</th>
                  <th className="py-4 px-6 text-center">Acceso Gimnasio</th>
                  <th className="py-4 px-6">Información</th>
                  <th className="py-4 px-6">Ingreso</th>
                  <th className="py-4 px-6 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101014]">
                {filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-[#101015] transition">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#1A1A22] border border-[#2D2D39] flex items-center justify-center text-white font-black">
                          {member.nombre.charAt(0)}
                        </div>
                        <div>
                          <div className="font-extrabold text-white text-sm">{member.nombre}</div>
                          <span className="text-[10px] text-gray-500 font-mono">@{member.username}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className={`px-2.5 py-0.5 rounded font-bold text-[10px] font-mono tracking-wide uppercase border ${
                        member.rol === 'admin' 
                          ? 'bg-blue-950/40 border-blue-500/30 text-[#00D4FF]' 
                          : member.rol === 'trainer'
                          ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400'
                          : 'bg-amber-950/40 border-amber-500/30 text-amber-400'
                      }`}>
                        {member.rol === 'admin' ? 'Administrador' : member.rol === 'trainer' ? 'Entrenador' : 'Socio'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center space-y-1.5 min-w-[140px]">
                      <div className="flex justify-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase ${
                          member.estado === 'activo'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${member.estado === 'activo' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                          {member.estado}
                        </span>
                      </div>
                      {member.rol === 'client' && (
                        <div className="text-[10px] font-mono leading-tight space-y-1 max-w-[125px] mx-auto">
                          <span className="text-gray-400 uppercase font-bold tracking-wider bg-zinc-950 border border-zinc-900 px-1.5 py-0.5 rounded block">
                            Plan: {member.planAsignado || 'mensual'}
                          </span>
                          {member.vencimientoMembresia ? (() => {
                            const days = getRemainingDays(member.vencimientoMembresia);
                            if (days === null) return null;
                            if (days < 0) {
                              return <span className="text-rose-400 font-extrabold block uppercase tracking-tight text-[9px]">Vencido ({Math.abs(days)}d)</span>;
                            } else if (days <= 5) {
                              return <span className="text-amber-400 font-extrabold block text-[9px]">Casi Vencido ({days}d)</span>;
                            } else {
                              return <span className="text-emerald-400 font-medium block text-[9px]">{days} días restantes</span>;
                            }
                          })() : (
                            <span className="text-gray-500 block text-[9px]">Sín vencimiento</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-6 space-y-1">
                      <div className="text-gray-300 flex items-center gap-1 text-[11px]">
                        <Mail className="w-3.5 h-3.5 text-gray-500" />
                        <span>{member.email}</span>
                      </div>
                      <div className="text-gray-400 flex items-center gap-1 text-[11px] font-mono">
                        <Phone className="w-3.5 h-3.5 text-gray-500" />
                        <span>{member.telefono || 'Sin Teléfono'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-400 font-mono">
                      {member.fechaIngreso}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-center gap-2">
                        {member.estado === 'inactivo' && (
                          <button
                            onClick={() => handleRenewMembership(member.id, member.nombre)}
                            className="px-2.5 py-1.5 bg-emerald-950/40 hover:bg-emerald-500 hover:text-black border border-emerald-500/30 rounded text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1.5 duration-200 cursor-pointer shadow-[0_0_10px_rgba(16,185,129,0.1)] hover:shadow-[0_0_12px_rgba(16,185,129,0.35)]"
                            title="Renovar Membresía"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Renovar Pago</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenEditModal(member)}
                          className="p-2 bg-[#1A1A22] border border-[#2D2D39] rounded text-gray-400 hover:text-[#00D4FF] hover:border-[#00D4FF]/40 transition hover:bg-[#21212B]"
                          title="Editar Miembro"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(member.id)}
                          className="p-2 bg-red-950/20 border border-transparent rounded text-red-400 hover:text-red-300 hover:border-red-500/30 hover:bg-red-950/40 transition"
                          title="Eliminar Miembro"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CRUD Modal Dialog (Connected with Real States for PATCH) */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-lg bg-[#08080C] border border-[#00D4FF]/25 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,212,255,0.15)] animate-scaleUp">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#101014] border-b border-[#00D4FF]/10 flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <Dumbbell className="w-5 h-5 text-[#00D4FF]" />
                <h3 className="font-bold text-sm tracking-wide uppercase">
                  {isEditing ? 'Modificar Miembro Body Solid' : 'Inscribir Nuevo Socio'}
                </h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Username */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Usuario / Username
                  </label>
                  <input
                    type="text"
                    required
                    disabled={isEditing}
                    placeholder="Ej. marcos_99"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full bg-[#1A1A1E] border border-[#2C2C35] text-white rounded-lg py-2 px-3 text-xs outline-none focus:border-[#00D4FF] disabled:opacity-50"
                  />
                </div>

                {/* Full name */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Nombre Completo
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Marcos Pérez"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="w-full bg-[#1A1A1E] border border-[#2C2C35] text-white rounded-lg py-2 px-3 text-xs outline-none focus:border-[#00D4FF]"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  required
                  placeholder="Ej. marcos@gmail.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#1A1A1E] border border-[#2C2C35] text-white rounded-lg py-2 px-3 text-xs outline-none focus:border-[#00D4FF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Role */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Rol en el Gimnasio
                  </label>
                  <select
                    value={formData.rol}
                    onChange={(e) => setFormData({ ...formData, rol: e.target.value as AppRole })}
                    className="w-full bg-[#1A1A1E] border border-[#2C2C35] text-white rounded-lg py-2 px-3 text-xs outline-none focus:border-[#00D4FF] cursor-pointer"
                  >
                    <option value="client">Socio (Cliente)</option>
                    <option value="trainer">Entrenador (Team)</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>

                {/* State */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Estado de Cuenta / Acceso
                  </label>
                  <select
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value as MemberEstado })}
                    className="w-full bg-[#1A1A1E] border border-[#2C2C35] text-white rounded-lg py-2 px-3 text-xs outline-none focus:border-[#00D4FF] cursor-pointer"
                  >
                    <option value="activo">Activo (Autorizado)</option>
                    <option value="inactivo">Inactivo (Prohibido)</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Subscription Fields when role is client */}
              {formData.rol === 'client' && (
                <div className="grid grid-cols-2 gap-4 bg-[#101014] p-4 rounded-xl border border-[#00D4FF]/10 animate-fadeIn">
                  <div>
                    <label className="block text-[10px] font-bold text-[#00D4FF] uppercase tracking-wider mb-1.5">
                      Plan de Membresía
                    </label>
                    <select
                      value={formData.planAsignado}
                      onChange={(e) => {
                        const plan = e.target.value as 'mensual' | 'trimestral' | 'anual';
                        let days = 30;
                        if (plan === 'trimestral') days = 90;
                        if (plan === 'anual') days = 365;
                        const calcDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                        setFormData({ 
                          ...formData, 
                          planAsignado: plan,
                          vencimientoMembresia: calcDate
                        });
                      }}
                      className="w-full bg-[#1A1A1E] border border-[#2C2C35] text-white rounded-lg py-2 px-3 text-xs outline-none focus:border-[#00D4FF] cursor-pointer"
                    >
                      <option value="mensual">Mensual (30 días)</option>
                      <option value="trimestral">Trimestral (90 días)</option>
                      <option value="anual">Anual (365 días)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-[#00D4FF] uppercase tracking-wider mb-1.5">
                      Vencimiento de Acceso
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.vencimientoMembresia}
                      onChange={(e) => setFormData({ ...formData, vencimientoMembresia: e.target.value })}
                      className="w-full bg-[#1A1A1E] border border-[#2C2C35] text-white rounded-lg py-1.5 px-3 text-xs outline-none focus:border-[#00D4FF] cursor-pointer font-mono"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {/* Telephone */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Nro. de Celular
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-gray-500">
                      <Phone className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="text"
                      placeholder="+54 9 11..."
                      value={formData.telefono}
                      onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                      className="w-full bg-[#1A1A1E] border border-[#2C2C35] text-white rounded-lg py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#00D4FF]"
                    />
                  </div>
                </div>

                {/* Date of Birth */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Fecha de Nacimiento
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-gray-500">
                      <Calendar className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="date"
                      value={formData.fechaNacimiento}
                      onChange={(e) => setFormData({ ...formData, fechaNacimiento: e.target.value })}
                      className="w-full bg-[#1A1A1E] border border-[#2C2C35] text-white rounded-lg py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#00D4FF] cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="pt-4 border-t border-[#222226] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 bg-[#1A1A1E] hover:bg-[#222228] text-xs font-bold text-gray-400 rounded-lg max-h-10 hover:text-white border border-[#2E2E35] transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#00D4FF] hover:bg-[#33e0ff] text-black font-extrabold text-xs uppercase tracking-wider rounded-lg shadow-[0_0_12px_rgba(0,212,255,0.2)] transition duration-200 cursor-pointer"
                >
                  {isEditing ? 'Confirmar PATCH' : 'Guardar Socio'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
