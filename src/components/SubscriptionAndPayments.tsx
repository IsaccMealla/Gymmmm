import React, { useEffect, useState } from 'react';
import { 
  CreditCard, 
  Download, 
  Calendar, 
  CheckCircle, 
  AlertTriangle, 
  X, 
  ArrowRight, 
  Plus, 
  Receipt,
  Printer,
  ShieldCheck,
  RefreshCw,
  Dumbbell
} from 'lucide-react';
import { UserSession, Member } from '../types';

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

interface SubscriptionAndPaymentsProps {
  session: UserSession;
}

export default function SubscriptionAndPayments({ session }: SubscriptionAndPaymentsProps) {
  const [member, setMember] = useState<Member | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState<Invoice | null>(null);
  
  // Checkout form state
  const [selectedPlan, setSelectedPlan] = useState<'mensual' | 'trimestral' | 'anual'>('mensual');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const fetchPaymentData = async () => {
    setLoading(true);
    try {
      // Fetch member's profile
      const mRes = await fetch(`/api/members`);
      if (mRes.ok) {
        const mData: Member[] = await mRes.json();
        const currentM = mData.find(m => m.id === session.id);
        if (currentM) {
          setMember(currentM);
          if (currentM.planAsignado) {
            setSelectedPlan(currentM.planAsignado);
          }
        }
      }

      // Fetch member's invoices
      const iRes = await fetch(`/api/invoices/${session.id}`);
      if (iRes.ok) {
        const iData: Invoice[] = await iRes.json();
        setInvoices(iData);
      }
    } catch (err) {
      console.error('Error fetching billing data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentData();
  }, [session.id]);

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    const matched = value.match(/.{1,4}/g);
    setCardNumber(matched ? matched.join(' ') : value);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length >= 2) {
      setCardExpiry(`${value.slice(0, 2)}/${value.slice(2)}`);
    } else {
      setCardExpiry(value);
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 4) setCardCvv(value);
  };

  const processPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    
    if (!cardName.trim()) {
      setSubmitError('Por favor ingrese el nombre del titular');
      return;
    }
    if (cardNumber.replace(/\s/g, '').length < 16) {
      setSubmitError('Ingrese una tarjeta válida de 16 dígitos');
      return;
    }
    if (cardExpiry.length < 5) {
      setSubmitError('Ingrese la fecha de vencimiento (MM/AA)');
      return;
    }
    if (cardCvv.length < 3) {
      setSubmitError('Ingrese un código de validación de 3 o 4 dígitos (CVV)');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/subscriptions/renew', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: session.id,
          plan: selectedPlan,
          cardLast4: cardNumber.replace(/\s/g, '').slice(-4),
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitSuccess(true);
        setTimeout(() => {
          setShowCheckoutModal(false);
          setSubmitSuccess(false);
          setCardName('');
          setCardNumber('');
          setCardExpiry('');
          setCardCvv('');
          fetchPaymentData();
        }, 2000);
      } else {
        setSubmitError(data.error || 'Ocurrió un error al procesar el pago.');
      }
    } catch (err) {
      setSubmitError('Error de red. Asegúrese de que el servidor está respondiendo.');
    } finally {
      setSubmitting(false);
    }
  };

  const getPlanPrice = (planName: 'mensual' | 'trimestral' | 'anual') => {
    if (planName === 'trimestral') return 80;
    if (planName === 'anual') return 300;
    return 30; // mensual
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 select-none animate-fadeIn">
      
      {/* Upper Title Section */}
      <div className="bg-bg-paper border border-border-thin p-6 rounded-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-1.5 text-primary mb-1">
            <CreditCard className="w-5 h-5" />
            <span className="text-xs font-mono uppercase font-bold tracking-wider">Módulo de Autogestión Financiera</span>
          </div>
          <h1 className="text-2xl font-black text-text-primary tracking-tight">Mi Suscripción y Pagos</h1>
          <p className="text-xs text-text-secondary mt-1">
            Consulta el estado de tu membresía, renueva tu plan inmediato mediante pasarela segura, o descarga tus facturas emitidas.
          </p>
        </div>

        <button
          onClick={fetchPaymentData}
          disabled={loading}
          className="bg-bg-default border border-border-thin hover:border-primary/30 text-text-primary px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 inline-flex"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Sincronizar Panel</span>
        </button>
      </div>

      {loading ? (
        <div className="bg-bg-paper border border-border-thin rounded-2xl p-12 text-center text-xs font-mono text-text-secondary flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 text-primary animate-spin" />
          <span>Recuperando tu estado de cuenta certificado de body solid...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Plan Status Left Grid */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-bg-paper border border-border-thin rounded-2xl p-6 shadow-xs relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-primary" />
              
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-[10px] font-mono font-bold tracking-widest text-text-secondary uppercase">Estado del Plan</span>
                  <h3 className="text-xl font-black text-text-primary mt-1 uppercase">
                    Plan {member?.planAsignado || 'Mensual'}
                  </h3>
                </div>
                
                {member?.estado === 'activo' ? (
                  <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-bold font-mono uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                    ACTIVO
                  </span>
                ) : (
                  <span className="bg-rose-500/10 text-rose-500 border border-rose-500/20 text-[10px] font-bold font-mono uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                    <span className="w-1.5 h-1.5 bg-rose-500 rounded-full" />
                    VENCIDO / INACTIVO
                  </span>
                )}
              </div>

              <div className="space-y-3.5 py-4 border-t border-b border-border-thin">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-secondary flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-text-secondary" /> Próximo cobro:
                  </span>
                  <span className="font-mono text-text-primary font-bold">
                    {member?.vencimientoMembresia 
                      ? new Date(member.vencimientoMembresia).toLocaleDateString('es-AR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })
                      : 'No especificado'
                    }
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-secondary">Costo del plan:</span>
                  <span className="font-mono text-text-primary font-bold">
                    ${getPlanPrice(member?.planAsignado || 'mensual')}.00 USD / {member?.planAsignado === 'anual' ? 'año' : member?.planAsignado === 'trimestral' ? 'trimestre' : 'mes'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-secondary">Método predeterminado:</span>
                  <span className="font-mono text-text-primary flex items-center gap-1 font-bold">
                    <CreditCard className="w-3.5 h-3.5 text-primary" /> Visa **** 4242
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <button
                  onClick={() => {
                    setSubmitSuccess(false);
                    setSubmitError('');
                    setShowCheckoutModal(true);
                  }}
                  className="w-full bg-primary hover:bg-primary-hover text-white text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition shadow-xs"
                >
                  <span>Renovar o Cambiar Plan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Info Box Security */}
            <div className="bg-bg-paper border border-border-thin rounded-2xl p-5 shadow-xs text-xs text-text-secondary">
              <div className="flex gap-3">
                <ShieldCheck className="w-7 h-7 text-emerald-500 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-text-primary mb-1">Pagos encriptados de extremo a extremo</h4>
                  <p className="leading-relaxed">
                    Utilizamos cifrado AES-256 proporcionado por Stripe Elements. Body Solid nunca almacena de manera local tus números de tarjeta íntegros ni códigos de seguridad.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Table Right Grid */}
          <div className="lg:col-span-2 bg-bg-paper border border-border-thin rounded-2xl overflow-hidden shadow-xs">
            <div className="p-6 border-b border-border-thin flex justify-between items-center">
              <div>
                <h3 className="text-sm font-black text-text-primary">Historial de Facturas</h3>
                <p className="text-[11px] text-text-secondary mt-0.5">Control certificado de todas tus transacciones.</p>
              </div>
              <span className="text-[10px] font-mono font-bold bg-bg-default border border-border-thin text-text-secondary py-1 px-2.5 rounded-lg">
                Registros: {invoices.length}
              </span>
            </div>

            {invoices.length === 0 ? (
              <div className="p-12 text-center text-text-secondary text-xs font-mono">
                No se registran facturas emitidas para esta cuenta de socio.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-bg-default border-b border-border-thin text-text-secondary font-mono text-[10px] font-bold uppercase">
                      <th className="py-4 px-6">ID Factura</th>
                      <th className="py-4 px-6">Concepto</th>
                      <th className="py-4 px-6 text-right">Monto</th>
                      <th className="py-4 px-6 text-center">Pasarela</th>
                      <th className="py-4 px-6 text-center">Estado</th>
                      <th className="py-4 px-6 text-center">Recibo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-thin">
                    {invoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/20 transition-colors">
                        <td className="py-4 px-6 font-mono text-text-secondary select-all">
                          {inv.id}
                        </td>
                        <td className="py-4 px-6 font-bold text-text-primary">
                          Plan {inv.plan === 'anual' ? 'Anual' : inv.plan === 'trimestral' ? 'Trimestral' : 'Mensual'}
                        </td>
                        <td className="py-4 px-6 text-right font-mono font-bold text-text-primary">
                          ${inv.monto}.00 USD
                        </td>
                        <td className="py-4 px-6 text-center text-text-secondary font-mono">
                          {inv.pasarela}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className={`inline-block text-[9px] font-black font-mono tracking-wide px-2 py-0.5 rounded-md ${
                            inv.estado === 'Aprobado' 
                              ? 'bg-emerald-500/10 text-emerald-500' 
                              : inv.estado === 'Rechazado'
                                ? 'bg-rose-500/10 text-rose-500'
                                : 'bg-amber-500/10 text-amber-500'
                          }`}>
                            {inv.estado === 'Aprobado' ? 'APROBADO' : inv.estado === 'Rechazado' ? 'RECHAZADO' : 'PENDIENTE'}
                          </span>
                        </td>
                        <td className="py-3 px-6 text-center">
                          <button
                            onClick={() => setShowInvoiceModal(inv)}
                            className="p-1.5 rounded-lg border border-border-thin hover:border-primary/40 text-text-secondary hover:text-primary transition cursor-pointer inline-flex items-center justify-center gap-1 text-[11px] font-bold"
                            title="Ver o descargar recibo de pago"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>PDF</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      )}

      {/* Modern Checkout Modal simulating Stripe Elements */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="bg-bg-paper border border-border-thin w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scaleUp">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-border-thin flex justify-between items-center bg-bg-default">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                <h3 className="text-sm font-black text-text-primary uppercase tracking-wide">
                  Pasarela de Pago Segura (Stripe)
                </h3>
              </div>
              <button
                onClick={() => setShowCheckoutModal(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-text-secondary transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitSuccess ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-14 h-14 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto text-emerald-500 border border-emerald-500/20">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h2 className="text-lg font-black text-text-primary">¡Pago de Membresía Exitoso!</h2>
                <p className="text-xs text-text-secondary leading-relaxed max-w-xs mx-auto">
                  Hemos procesado electrónicamente tu transacción. El plan se ha actualizado y las barreras físicas en los accesos han sido autorizadas.
                </p>
              </div>
            ) : (
              <form onSubmit={processPayment} className="p-6 space-y-5">
                
                {/* Plan Selection Boxes */}
                <div className="space-y-2">
                  <label className="text-[10px] font-mono font-bold text-text-secondary uppercase">1. Selecciona tu Plan de Membresía</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'mensual', label: 'Mensual', price: '$30', duration: '30 días' },
                      { id: 'trimestral', label: 'Trimestral', price: '$80', duration: '90 días' },
                      { id: 'anual', label: 'Anual', price: '$300', duration: '1 año' }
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
                        <span className="text-[11px] font-bold text-text-primary tracking-tight block">{p.label}</span>
                        <span className="text-base font-black text-text-primary block.mt-1">{p.price}</span>
                        <span className="text-[9px] font-mono text-text-secondary block mt-0.5">{p.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Simulated Payment Cards Form (Stripe Elements design) */}
                <div className="space-y-4 p-4 rounded-xl border border-border-thin bg-bg-default">
                  <span className="text-[10px] font-mono font-bold text-text-secondary uppercase block -mt-1">
                    2. Detalles de Tarjeta de Crédito / Débito
                  </span>

                  <div className="space-y-3">
                    {/* cardName */}
                    <div>
                      <label className="block text-[10px] font-bold text-text-secondary mb-1">Titular de la Tarjeta</label>
                      <input
                        type="text"
                        required
                        placeholder="Juan Manuel Pérez"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        className="w-full bg-bg-paper border border-border-thin rounded-lg p-2.5 text-xs font-semibold outline-none focus:border-primary text-text-primary"
                      />
                    </div>

                    {/* cardNumber */}
                    <div>
                      <label className="block text-[10px] font-bold text-text-secondary mb-1">Número de Tarjeta</label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          placeholder="4242 4242 4242 4242"
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          className="w-full bg-bg-paper border border-border-thin rounded-lg p-2.5 pr-10 text-xs font-mono font-semibold outline-none focus:border-primary text-text-primary"
                        />
                        <span className="absolute right-3 top-3 text-text-secondary">
                          <CreditCard className="w-4 h-4 text-text-secondary" />
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* expiry */}
                      <div>
                        <label className="block text-[10px] font-bold text-text-secondary mb-1">Expiración (MM/AA)</label>
                        <input
                          type="text"
                          required
                          placeholder="12/30"
                          value={cardExpiry}
                          onChange={handleExpiryChange}
                          className="w-full bg-bg-paper border border-border-thin rounded-lg p-2.5 text-xs font-mono font-semibold text-center outline-none focus:border-primary text-text-primary"
                        />
                      </div>

                      {/* cvv */}
                      <div>
                        <label className="block text-[10px] font-bold text-text-secondary mb-1">CVV / CVC</label>
                        <input
                          type="password"
                          required
                          placeholder="***"
                          value={cardCvv}
                          onChange={handleCvvChange}
                          className="w-full bg-bg-paper border border-border-thin rounded-lg p-2.5 text-xs font-mono font-semibold text-center outline-none focus:border-primary text-text-primary"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {submitError && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-lg text-xs font-mono flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Submit Buttons */}
                <div className="flex gap-3 justify-end pt-4 border-t border-border-thin">
                  <button
                    type="button"
                    onClick={() => setShowCheckoutModal(false)}
                    className="p-2 px-4 rounded-xl border border-border-thin hover:bg-neutral-100 dark:hover:bg-neutral-800 text-text-secondary text-xs font-semibold cursor-pointer transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="p-2 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Verificando Fondos...</span>
                      </>
                    ) : (
                      <>
                        <span>Pagar ${getPlanPrice(selectedPlan)}.00 USD</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modern Receipt Invoice Modal (Descargar un recibo simulado) */}
      {showInvoiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="bg-white text-slate-900 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden animate-scaleUp print:my-0 print:border-none print:shadow-none font-sans">
            
            {/* Modal Actions */}
            <div className="p-4 bg-slate-100 border-b border-slate-200 flex justify-between items-center print:hidden">
              <span className="text-xs font-bold font-mono text-slate-500 uppercase flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-primary" /> Recibo de Operación Electrónica
              </span>
              <div className="flex gap-2">
                <button
                  onClick={handlePrint}
                  className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs py-1.5 px-3 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Imprimir / PDF</span>
                </button>
                <button
                  onClick={() => setShowInvoiceModal(null)}
                  className="p-1.5 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg text-slate-600 cursor-pointer shadow-sm"
                  title="Cerrar modal"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Printable Area - Style of Stripe Clean Receipt */}
            <div className="p-8 space-y-8 print:p-0" id="printable-receipt">
              
              {/* Gym Header */}
              <div className="flex justify-between items-start border-b border-dashed border-slate-300 pb-6">
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <span className="bg-sky-500 text-white p-1 rounded-lg"><Dumbbell className="w-5 h-5" /></span>
                    BODY SOLID GYM
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">Av. Santa Fe 3400, CABA</p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">CUIT: 30-7489562-9 • CABA, Argentina</p>
                </div>
                <div className="text-right">
                  <span className="inline-block text-[10px] font-black font-mono bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full border border-emerald-200 uppercase tracking-widest leading-none">
                    PAGADO
                  </span>
                  <p className="text-[10px] text-slate-500 font-mono mt-2">Factura No: {showInvoiceModal.id}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">Fecha: {new Date(showInvoiceModal.fecha).toLocaleString('es-AR')}</p>
                </div>
              </div>

              {/* Addresses */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <h4 className="font-bold text-slate-400 uppercase tracking-wide text-[9px] font-mono">EMITIDO POR</h4>
                  <p className="font-bold text-slate-900 mt-0.5">Body Solid S.A.</p>
                  <p className="text-slate-500">Administración de Cobros Deportivos</p>
                  <p className="text-slate-500">soporte@bodysolid.com</p>
                </div>
                <div>
                  <h4 className="font-bold text-slate-400 uppercase tracking-wide text-[9px] font-mono">CLIENTE / SOCIO</h4>
                  <p className="font-bold text-slate-900 mt-0.5">{showInvoiceModal.clientNombre}</p>
                  <p className="text-slate-500">Socio Identificador: #{showInvoiceModal.clientId}</p>
                  <p className="text-slate-500 font-mono">{showInvoiceModal.clientEmail}</p>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden mt-2">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[10px] uppercase font-bold text-left">
                      <th className="py-2.5 px-4 font-bold">Concepto / Servicio</th>
                      <th className="py-2.5 px-4 font-bold text-center">Cant.</th>
                      <th className="py-2.5 px-4 font-bold text-right">Monto Unitario</th>
                      <th className="py-2.5 px-4 font-bold text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-950">Acceso Libre Body Solid - Plan {showInvoiceModal.plan.toUpperCase()}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Acceso a sala de musculación, entrenamientos personalizados y casillero privado.</p>
                      </td>
                      <td className="py-3.5 px-4 text-center">1</td>
                      <td className="py-3.5 px-4 text-right font-mono">${showInvoiceModal.monto}.00</td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-950">${showInvoiceModal.monto}.00</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Total calculations */}
              <div className="flex justify-end pt-2">
                <div className="w-64 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Subtotal Neto:</span>
                    <span className="font-mono text-slate-800 font-semibold">${showInvoiceModal.monto}.00 USD</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">IVA (0% Recargo Gym):</span>
                    <span className="font-mono text-slate-800 font-semibold">$0.00 USD</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-sm">
                    <span className="text-slate-950">Total Cancelado:</span>
                    <span className="font-mono text-sky-600 font-black">${showInvoiceModal.monto}.00 USD</span>
                  </div>
                </div>
              </div>

              {/* Payment Details footer inside receipt */}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-[11px] text-slate-500 grid grid-cols-2 gap-4">
                <div>
                  <h5 className="font-bold text-slate-700 uppercase tracking-wider text-[8px] font-mono">MÉTODO DE PAGO</h5>
                  <p className="mt-1 font-semibold text-slate-800 flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5 text-sky-600" />
                    {showInvoiceModal.pasarela === 'Stripe' ? 'Tarjeta de Crédito (Visa **** 4242)' : 'Pago Manual Efectivo en Recepción'}
                  </p>
                </div>
                <div>
                  <h5 className="font-bold text-slate-700 uppercase tracking-wider text-[8px] font-mono">ID DE TRANSACCIÓN</h5>
                  <p className="mt-1 font-mono text-slate-800 truncate select-all font-semibold" title={showInvoiceModal.transaccionId}>
                    {showInvoiceModal.transaccionId}
                  </p>
                </div>
              </div>

              {/* Legal and thank you */}
              <div className="text-center text-[10px] text-slate-400 border-t border-slate-100 pt-6">
                <p>Este comprobante cuenta con validez legal digital directa de la base de datos centralizada de Body Solid.</p>
                <p className="mt-0.5">¡Gracias por entrenar con nosotros! ¡Go Solid!</p>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
