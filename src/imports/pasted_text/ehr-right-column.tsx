// Context: EHR Dashboard - Right Column Component (Copilot & Prescriptions).
import React, { useState } from 'react';
import { useEhrStore } from './useEhrStore';
import { ActionButton } from './UiComponents';
import { ChevronDown, AlertCircle, ShieldAlert } from 'lucide-react';

export const RightColumn: React.FC = () => {
  const { orders, approveOrder, generateRipsPayload } = useEhrStore();
  const [activeTab, setActiveTab] = useState<'recommendations' | 'confirmed'>('recommendations');

  const handleCloseConsultation = () => {
    const ripsData = generateRipsPayload();
    console.log("RIPS Payload (Res. 2275):", JSON.stringify(ripsData, null, 2));
    alert("Consulta cerrada con éxito. Archivo RIPS generado y enviado a facturación.");
  };

  return (
    <aside className="w-full h-full bg-[#F7F9FC] p-4 flex flex-col gap-5 border-l border-gray-200 overflow-y-auto">
      {/* Header & Segmented Control */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xs font-bold tracking-wider text-gray-500 uppercase">Copilot</h2>
          <span className="text-[10px] text-gray-400">Orders · Risk scales</span>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-2 gap-1 bg-gray-200/60 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('recommendations')}
            className={`py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTab === 'recommendations' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            AI Recommendations
          </button>
          <button
            onClick={() => setActiveTab('confirmed')}
            className={`py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTab === 'confirmed' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Confirmed Orders
          </button>
        </div>
      </div>

      {/* Clinical Risk Scales Accordion */}
      <div>
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Clinical Risk Scales</h3>
        
        <div className="space-y-2">
          {/* Framingham Risk Scale (Expanded) */}
          <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm space-y-2">
            <div className="flex justify-between items-center cursor-pointer">
              <span className="font-bold text-xs text-gray-800">Framingham Cardiovascular Risk</span>
              <ChevronDown className="w-4 h-4 text-gray-400 transform rotate-180" />
            </div>
            <div className="flex items-center justify-between bg-rose-50 p-2 rounded-lg border border-rose-100">
              <span className="text-xs font-semibold text-rose-700">High Risk</span>
              <span className="text-xs font-bold text-rose-600">18%</span>
            </div>
          </div>

          {/* Glasgow Coma Scale (Collapsed) */}
          <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex justify-between items-center cursor-pointer">
            <span className="font-medium text-xs text-gray-700">Glasgow Coma Scale</span>
            <span className="text-[11px] text-gray-400">Score 15 · fully alert</span>
          </div>
        </div>
      </div>

      {/* CUPS Diagnostic Studies */}
      <div>
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Diagnostic Orders (CUPS)</h3>
        <div className="space-y-2">
          {orders.filter(o => o.type === 'CUPS').map(order => (
            <div key={order.id} className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <h4 className="font-bold text-xs text-gray-800">{order.name}</h4>
                <span className="text-[10px] font-mono text-gray-400">CUPS: {order.code}</span>
              </div>
              <ActionButton 
                variant={order.status === 'approved' ? 'approved' : 'approve'} 
                label="Approve" 
                onClick={() => approveOrder(order.id)} 
              />
            </div>
          ))}
        </div>
      </div>

      {/* CUM Medication Prescriptions */}
      <div>
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Medication Orders (CUM)</h3>
        <div className="space-y-2">
          {orders.filter(o => o.type === 'CUM').map(order => (
            <div 
              key={order.id} 
              className={`p-3 rounded-xl border shadow-sm flex items-center justify-between ${
                order.status === 'blocked' ? 'bg-rose-50/40 border-rose-200' : 'bg-white border-gray-200'
              }`}
            >
              <div>
                <h4 className="font-bold text-xs text-gray-800">{order.name}</h4>
                <span className="text-[10px] font-mono text-gray-400">CUM: {order.code}</span>
              </div>
              <ActionButton 
                variant={order.status === 'blocked' ? 'blocked' : order.status === 'approved' ? 'approved' : 'approve'} 
                label="Approve" 
                blockedReason={order.blockedReason}
                onClick={() => approveOrder(order.id)} 
              />
            </div>
          ))}
        </div>
      </div>

      {/* RIPS Generation Action Button */}
      <div className="mt-auto pt-2">
        <ActionButton 
          variant="rips" 
          label="Close Consultation & Generate RIPS" 
          onClick={handleCloseConsultation} 
        />
      </div>
    </aside>
  );
};