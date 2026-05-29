import React, { useEffect, useState } from 'react';
import { Clock, RefreshCw, Search, ShieldCheck } from 'lucide-react';
import { Checkin, Member } from '../types';

export default function AccessHistorial() {
  const [logs, setLogs] = useState<Checkin[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const [mRes, cRes] = await Promise.all([
        fetch('/api/members'),
        fetch('/api/checkins')
      ]);

      const [mData, cData] = await Promise.all([
        mRes.json(),
        cRes.json()
      ]);

      setMembers(mData);
      setLogs(cData);
    } catch (err) {
      console.error('Error fetching doors history logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const getClientName = (clientId: string) => {
    const client = members.find(m => m.id === clientId);
    return client ? client.nombre : 'Socio Body Solid';
  };

  const getClientEmail = (clientId: string) => {
    const client = members.find(m => m.id === clientId);
    return client ? client.email : 'socio@bodysolid.com';
  };

  const filteredLogs = logs.filter(log => {
    const name = getClientName(log.clientId).toLowerCase();
    const email = getClientEmail(log.clientId).toLowerCase();
    return name.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6 select-none animate-fadeIn">
      
      {/* Header section */}
      <div className="bg-[#121214] border border-[#222226] p-6 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-[#00D4FF] mb-1">
            <Clock className="w-4.5 h-4.5" />
            <span className="text-xs font-mono uppercase font-bold tracking-wider">Bitácora de Accesos Automáticos</span>
          </div>
          <h1 className="text-2xl font-black text-white">Ingresos Torniquetes</h1>
          <p className="text-xs text-gray-400 mt-1">Supervisa en directo los accesos físicos confirmados de todos los socios.</p>
        </div>

        <button
          onClick={fetchLogs}
          disabled={loading}
          className="bg-[#18181C] border border-[#2C2C35] hover:border-[#00D4FF]/30 text-white font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refrescar Registro</span>
        </button>
      </div>

      {/* Search filtration */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          placeholder="Filtrar bitácora por nombre, correo de socio..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#121214] border border-[#222226] text-white rounded-xl py-3 pl-10 pr-4 text-xs font-semibold outline-none focus:border-[#00D4FF]"
        />
      </div>

      {/* Big logs table */}
      <div className="bg-[#121214] border border-[#222226] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-500 font-mono text-xs">Cargando bitácora torniquete de puertas...</div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-gray-500 font-mono text-xs">Ningún acceso registrado con este nombre de socio.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#1A1A1E] border-b border-[#222226] text-gray-400 uppercase font-mono font-bold">
                  <th className="py-4 px-6">ID Bitácora</th>
                  <th className="py-4 px-6">Socio Asociado</th>
                  <th className="py-4 px-6">Correo de Registro</th>
                  <th className="py-4 px-6 text-center">Fecha y Hora exacta</th>
                  <th className="py-4 px-6 text-center">Autorización Puerta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1E]">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-[#151518] transition">
                    <td className="py-4 px-6 font-mono text-gray-500 select-all">
                      #{log.id}
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-extrabold text-white text-sm">
                        {getClientName(log.clientId)}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-400 font-mono">
                      {getClientEmail(log.clientId)}
                    </td>
                    <td className="py-4 px-6 text-center text-gray-300 font-mono">
                      {new Date(log.fecha).toLocaleString('es-AR')}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex justify-center">
                        <span className="flex items-center gap-1 text-[10px] font-bold font-mono tracking-wide uppercase bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span>AUT_OK_ACCESO</span>
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
