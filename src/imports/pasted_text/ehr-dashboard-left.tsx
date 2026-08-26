// Context: EHR Dashboard - Left Column Component + Overlay Modal.
import React, { useState } from 'react';
import { useEhrStore } from './useEhrStore';
import { SymptomChip } from './UiComponents';
import { Search, ChevronDown, AlertCircle, X } from 'lucide-react';

export const LeftColumn: React.FC = () => {
  const { activeSymptoms, toggleSymptom } = useEhrStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <aside className="w-full h-full bg-[#F7F9FC] p-4 flex flex-col gap-6 border-r border-gray-200 overflow-y-auto">
      {/* Header & NLP Search */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xs font-bold tracking-wider text-gray-500 uppercase">Context</h2>
          <span className="text-[10px] text-gray-400">Inputs · Differentials</span>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Add symptom or finding..." 
            className="w-full pl-9 pr-16 py-2 bg-white text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="absolute right-2 top-2 px-1.5 py-0.5 bg-gray-100 text-[10px] text-gray-400 font-mono rounded">SNOMED-CT</span>
        </div>
      </div>

      {/* Symptom Cluster */}
      <div className="flex flex-wrap gap-2">
        {activeSymptoms.map((symptom) => (
          <SymptomChip 
            key={symptom.id} 
            label={symptom.label} 
            status={symptom.status} 
            onClick={() => toggleSymptom(symptom.id)} 
          />
        ))}
      </div>

      {/* Differential Diagnoses */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-xs font-bold text-gray-500 uppercase">Differential Diagnoses</h3>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="text-xs text-blue-600 font-medium hover:underline flex items-center gap-1"
          >
            <AlertCircle className="w-3.5 h-3.5" /> Rule out ACS
          </button>
        </div>

        <div className="space-y-2">
          <div className="bg-white p-3 rounded-xl border border-blue-100 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <span className="font-bold text-sm text-gray-800">GERD <span className="text-xs font-normal text-gray-400">K21.9</span></span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </div>
            <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
              <div className="bg-blue-600 h-full w-[85%]"></div>
            </div>
            <span className="text-[10px] font-semibold text-blue-600 mt-1 block">85% match</span>
          </div>
        </div>
      </div>

      {/* Patient History & Allergies */}
      <div className="space-y-3 mt-auto">
        <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
          <h4 className="text-[10px] font-bold text-gray-400 uppercase mb-2">Comorbidities</h4>
          <div className="flex flex-wrap gap-1.5">
            <span className="px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded-md border border-gray-200">Hypertension</span>
            <span className="px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded-md border border-gray-200">Type 2 Diabetes</span>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-rose-100 shadow-sm">
          <h4 className="text-[10px] font-bold text-gray-400 uppercase mb-2">Medication Allergies</h4>
          <div className="flex flex-wrap gap-1.5">
            <span className="px-2 py-1 bg-rose-50 text-rose-600 text-xs font-semibold rounded-md border border-rose-200 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> Penicillin <span className="text-[9px] bg-rose-500 text-white px-1 rounded">ALLERGY</span>
            </span>
          </div>
        </div>
      </div>

      {/* Dismissal Overlay Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-gray-900 text-base">Diagnostic Exclusion</h3>
                <p className="text-xs text-gray-500">Acute Coronary Syndrome (CIE-11: BA80)</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 space-y-2">
              <span className="text-xs font-bold text-rose-700 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" /> Red Flags / Mandatory Exclusion
              </span>
              <label className="flex items-center gap-2 text-xs text-rose-900 cursor-pointer">
                <input type="checkbox" className="rounded text-rose-600 focus:ring-rose-500" />
                Severe Dyspnea / Hemodynamic Instability
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg">Confirm Exclusion</button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};