import React, { useEffect, useState } from 'react';
import { 
  DollarSign, 
  Coins, 
  CreditCard, 
  Search, 
  PlusCircle, 
  TrendingUp, 
  Layers, 
  CheckCircle, 
  X, 
  AlertTriangle, 
  UserPlus, 
  RefreshCw,
  Users,
  Download
} from 'lucide-react';
import { Member } from '../types';

interface Invoice {
  id: string;
  clientId: string;
  clientNombre: string;
  clientEmail: string;
  plan: 'mensual' | 'trimestral' | 'anual';
  monto: number;
  pasarela: 'Stripe' | 'Efectivo';
  transaccionId: string;
  estado: 'Aprobado' | 'Rechazado' | 'Pendiente';
  fecha: string;
}

export default function CajaYTransacciones() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Registrar Pago Manual modal state
  const [showManualModal, setShowManualModal] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<'mensual' | 'trimestral' | 'anual'>('mensual');
  const [manualMonto, setManualMonto] = useState(30);
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    totalCaja: 0,
    stripeCaja: 0,
    efectivoCaja: 0,
    cantTransacciones: 0
  });

  const fetchPaymentsData = async () => {
    setLoading(true);
    try {
      const [iRes, mRes] = await Promise.all([
        fetch('/api/invoices'),
        fetch('/api/members')
      ]);

      if (iRes.ok && mRes.ok) {
        const iData: Invoice[] = await iRes.json();
        const mData: Member[] = await mRes.json();
        
        setInvoices(iData);
        // Filtrar solo los de rol de cliente para el desplegable del cobro manual
        setMembers(mData.filter(m => m.rol === 'client'));

        // Calcular Métricas
        let total = 0;
        let stripe = 0;
        let cash = 0;
        let activeI = 0;

        iData.forEach((inv) => {
          if (inv.estado === 'Aprobado') {
            total += inv.monto;
            if (inv.pasarela === 'Stripe') stripe += inv.monto;
            if (inv.pasarela === 'Efectivo') cash += inv.monto;
          }
          activeI++;
        });

        setStats({
          totalCaja: total,
          stripeCaja: stripe,
          efectivoCaja: cash,
          cantTransacciones: activeI
        });
      }
    } catch (err) {
      console.error('Error fetching admin transaction data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentsData();
  }, []);

  // Update payment value if plan changes in manual checkout
  useEffect(() => {
    if (selectedPlan === 'anual') setManualMonto(300);
    else if (selectedPlan === 'trimestral') setManualMonto(80);
    else setManualMonto(30);
  }, [selectedPlan]);

  const handleRegisterManualPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError('');

    if (!selectedClientId) {
      setRegisterError('Por favor seleccione un socio de la lista');
      return;
    }

    setRegistering(true);

    try {
      const response = await fetch('/api/invoices/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: selectedClientId,
          plan: selectedPlan,
          monto: Number(manualMonto)
        })
      });

      const data = await response.json();

      if (response.ok) {
        setRegisterSuccess(true);
        setTimeout(() => {
          setShowManualModal(false);
          setRegisterSuccess(false);
          setSelectedClientId('');
          setSelectedPlan('mensual');
          fetchPaymentsData();
        }, 2000);
      } else {
        setRegisterError(data.error || 'Error al guardar el pago manual.');
      }
    } catch (err) {
      setRegisterError('Error de comunicación con el servidor.');
    } finally {
      setRegistering(false);
    }
  };

  const filteredInvoices = invoices.filter(inv => {
    const term = searchTerm.toLowerCase();
    return (
      inv.clientNombre.toLowerCase().includes(term) ||
      inv.clientEmail.toLowerCase().includes(term) ||
      inv.transaccionId.toLowerCase().includes(term) ||
      inv.id.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6 select-none animate-fadeIn">
      
      {/* Header Admin Section */}
      <div className="bg-bg-paper border border-border-thin p-6 rounded-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-1.5 text-primary mb-1">
            <Coins className="w-5 h-5" />
            <span className="text-xs font-mono uppercase font-bold tracking-wider">Sección de Cobranzas e Ingresos Reales</span>
          </div>
          <h1 className="text-2xl font-black text-text-primary tracking-tight">Gestión de Caja y Transacciones</h1>
          <p className="text-xs text-text-secondary mt-1">
            Supervisión integral de ingresos por pasarela Stripe, efectivización física y habilitación manual de accesos a socios del gimnasio Body Solid.
          </p>
        </div>

        <button
          onClick={() => {
            setRegisterError('');
            setShowManualModal(true);
          }}
          className="bg-primary hover:bg-primary-hover text-white px-5 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition shadow-xs"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Registrar Pago Manual (Recepción)</span>
        </button>
      </div>

      {/* Admin Quick Metrics Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1 */}
        <div className="bg-bg-paper border border-border-thin p-5 rounded-2xl shadow-xs relative overflow-hidden flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-text-secondary uppercase">Ingresos Totales (Caja)</span>
            <h3 className="text-2xl font-black text-text-primary font-mono tracking-tight">
              ${stats.totalCaja}.00 USD
            </h3>
            <span className="text-[9px] text-green-500 font-bold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> +100% Recaudación Real
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary-light/10 text-primary border border-primary/20 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-bg-paper border border-border-thin p-5 rounded-2xl shadow-xs relative overflow-hidden flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-text-secondary uppercase">Pasarela Stripe</span>
            <h3 className="text-2xl font-black text-text-primary font-mono tracking-tight">
              ${stats.stripeCaja}.00 USD
            </h3>
            <span className="text-[9px] text-text-secondary font-mono">
              Cobros online automatizados
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-500/10 text-sky-500 border border-sky-500/15 flex items-center justify-center">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-bg-paper border border-border-thin p-5 rounded-2xl shadow-xs relative overflow-hidden flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-text-secondary uppercase">Efectivo Habilitado</span>
            <h3 className="text-2xl font-black text-text-primary font-mono tracking-tight">
              ${stats.efectivoCaja}.00 USD
            </h3>
            <span className="text-[9px] text-text-secondary font-mono">
              Recibidos en recepción física
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/15 flex items-center justify-center">
            <Coins className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-bg-paper border border-border-thin p-5 rounded-2xl shadow-xs relative overflow-hidden flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-text-secondary uppercase">Volumen de Transacciones</span>
            <h3 className="text-2xl font-black text-text-primary font-mono tracking-tight">
              {stats.cantTransacciones}
            </h3>
            <span className="text-[9px] text-text-secondary font-mono">
              Tickets creados totales
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/15 flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Main Table + Filter */}
      <div className="space-y-4">
        
        {/* Search Filtration Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-text-secondary">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Filtre transacciones por nombre de socio, correo, ID de factura o hash de transacción..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-bg-paper border border-border-thin text-text-primary rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold outline-none focus:border-primary placeholder:text-text-secondary/60 shadow-xs"
            />
          </div>

          <button
            onClick={fetchPaymentsData}
            disabled={loading}
            className="bg-bg-paper border border-border-thin hover:border-primary/40 text-text-primary rounded-xl text-xs font-mono font-bold uppercase tracking-wider px-4 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refrescar</span>
          </button>
        </div>

        {/* Global Transactions Table */}
        <div className="bg-bg-paper border border-border-thin rounded-2xl overflow-hidden shadow-xs">
          {loading ? (
            <div className="p-16 text-center text-text-secondary font-mono text-xs flex flex-col items-center justify-center gap-3">
              <RefreshCw className="w-8 h-8 text-primary animate-spin" />
              <span>Cargando transacciones en tiempo real de Carlos Admin...</span>
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="p-16 text-center text-text-secondary font-mono text-xs">
              No se registran transacciones que coincidan con la búsqueda.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-bg-default border-b border-border-thin text-text-secondary font-mono text-[10px] uppercase font-bold">
                    <th className="py-4 px-6">Factura ID</th>
                    <th className="py-4 px-6">Socio de Body Solid</th>
                    <th className="py-4 px-6">Plan</th>
                    <th className="py-4 px-6 text-right">Monto Neto</th>
                    <th className="py-4 px-6 text-center">Pasarela</th>
                    <th className="py-4 px-6">ID Transacción (Cifrado)</th>
                    <th className="py-4 px-6 text-center">Estado</th>
                    <th className="py-4 px-6 text-center">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-thin">
                  {filteredInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-neutral-100/20 dark:hover:bg-neutral-800/10 transition-colors">
                      <td className="py-4 px-6 font-mono text-text-secondary select-all font-bold">
                        {inv.id}
                      </td>
                      <td className="py-4 px-6">
                        <div>
                          <div className="font-extrabold text-text-primary text-sm">{inv.clientNombre}</div>
                          <div className="text-[10px] text-text-secondary font-mono mt-0.5">{inv.clientEmail}</div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-mono bg-bg-default text-text-primary px-2.2 py-0.8 rounded-md border border-border-thin font-bold uppercase text-[10px]">
                          Plan {inv.plan === 'anual' ? 'Anual' : inv.plan === 'trimestral' ? 'Trimestral' : 'Mensual'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right font-mono font-extrabold text-text-primary text-sm">
                        ${inv.monto}.00 USD
                      </td>
                      <td className="py-4 px-6 text-center font-mono font-bold text-text-primary">
                        <span className={`inline-flex items-center gap-1 text-[10px] tracking-wide rounded-md px-2 py-0.5 border ${
                          inv.pasarela === 'Stripe' 
                            ? 'bg-sky-500/10 text-sky-500 border-sky-500/15' 
                            : 'bg-amber-500/10 text-amber-500 border-amber-500/15'
                        }`}>
                          {inv.pasarela === 'Stripe' ? (
                            <>
                              <CreditCard className="w-3 h-3" />
                              Stripe
                            </>
                          ) : (
                            <>
                              <Coins className="w-3 h-3" />
                              Efectivo
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-mono text-[11px] text-text-secondary select-all truncate max-w-[150px]" title={inv.transaccionId}>
                        {inv.transaccionId}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-block text-[10px] font-black font-mono tracking-wide px-2.5 py-0.5 rounded-md ${
                          inv.estado === 'Aprobado' 
                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/15'
                            : inv.estado === 'Rechazado'
                              ? 'bg-rose-500/10 text-rose-500 border border-rose-500/15'
                              : 'bg-amber-500/10 text-amber-500 border border-amber-500/15'
                        }`}>
                          {inv.estado === 'Aprobado' ? 'APROBADO' : inv.estado === 'Rechazado' ? 'RECHAZADO' : 'PENDIENTE'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center text-text-secondary font-mono text-[11px]">
                        {new Date(inv.fecha).toLocaleDateString('es-AR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* Manual Registration Modal (Registrar Pago Manual) */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-fadeIn">
          <div className="bg-bg-paper border border-border-thin w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scaleUp">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-border-thin flex justify-between items-center bg-bg-default">
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-primary" />
                <h3 className="text-sm font-black text-text-primary uppercase tracking-wide">
                  Registrar Pago Manual en Recepción
                </h3>
              </div>
              <button
                onClick={() => setShowManualModal(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-text-secondary transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {registerSuccess ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-14 h-14 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto text-emerald-500 border border-emerald-500/20">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h2 className="text-lg font-black text-text-primary">¡Pago en Efectivo Registrado!</h2>
                <p className="text-xs text-text-secondary leading-relaxed max-w-xs mx-auto">
                  Hemos registrado la cobranza física en la base de datos de Body Solid. La membresía del socio ha sido extendida y su acceso habilitado de inmediato.
                </p>
              </div>
            ) : (
              <form onSubmit={handleRegisterManualPayment} className="p-6 space-y-5">
                
                {/* 1. Select Member */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono font-bold text-text-secondary uppercase">1. Seleccionar Socio Beneficiario</label>
                  <select
                    required
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value)}
                    className="w-full bg-bg-paper border border-border-thin rounded-xl p-3 text-xs font-semibold outline-none focus:border-primary text-text-primary cursor-pointer"
                  >
                    <option value="">-- Elija un socio de la grilla --</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.nombre} ({m.username}) - [ {m.estado.toUpperCase()} • Vence: {m.vencimientoMembresia || 'Sin plan'} ]
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Select Plan */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono font-bold text-text-secondary uppercase">2. Plan de Membresía Adquirido</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'mensual', label: 'Plan Mensual', price: '$30 USD' },
                      { id: 'trimestral', label: 'Plan Trimestral', price: '$80 USD' },
                      { id: 'anual', label: 'Plan Anual', price: '$300 USD' }
                    ].map((p) => (
                      <div
                        key={p.id}
                        onClick={() => setSelectedPlan(p.id as any)}
                        className={`p-3 rounded-xl border text-center cursor-pointer transition flex flex-col justify-between ${
                          selectedPlan === p.id 
                            ? 'border-primary bg-primary-light/10 text-primary shadow-xs' 
                            : 'border-border-thin bg-bg-default hover:border-neutral-400 dark:hover:border-neutral-600'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-text-primary tracking-tight block">{p.label}</span>
                        <span className="text-sm font-black text-text-primary block mt-1">{p.price}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Manual Monto & Receipts details */}
                <div className="space-y-3 p-4 rounded-xl border border-border-thin bg-bg-default">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-secondary">Monto Recibido Neto (USD):</span>
                    <div className="relative w-28">
                      <span className="absolute left-3 top-2 text-text-secondary font-mono">$</span>
                      <input
                        type="number"
                        required
                        min="1"
                        value={manualMonto}
                        onChange={(e) => setManualMonto(Number(e.target.value))}
                        className="w-full bg-bg-paper border border-border-thin rounded-lg p-1.5 pl-6 text-right font-mono text-xs font-bold outline-none focus:border-primary text-text-primary"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-border-thin/60">
                    <span className="text-text-secondary">Vía de canalización:</span>
                    <span className="font-mono font-extrabold text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 py-0.5 px-2.5 rounded-md">
                      EFECTIVO RECEPCIÓN
                    </span>
                  </div>
                </div>

                {registerError && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-lg text-xs font-mono flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                    <span>{registerError}</span>
                  </div>
                )}

                {/* Submit Buttons */}
                <div className="flex gap-3 justify-end pt-4 border-t border-border-thin">
                  <button
                    type="button"
                    onClick={() => setShowManualModal(false)}
                    className="p-2 px-4 rounded-xl border border-border-thin hover:bg-neutral-100 dark:hover:bg-neutral-800 text-text-secondary text-xs font-semibold cursor-pointer transition"
                  >
                    Cerrar
                  </button>
                  <button
                    type="submit"
                    disabled={registering}
                    className="p-2 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition disabled:opacity-50"
                  >
                    {registering ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Habilitando Socio...</span>
                      </>
                    ) : (
                      <>
                        <span>Registrar Cobro</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
