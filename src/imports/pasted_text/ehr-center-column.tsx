// Context: EHR Dashboard - Center Column Component (SOAP Workspace).
import React from 'react';
import { LabBadge } from './UiComponents';
import { User, Sparkles, Bold, Italic, Underline } from 'lucide-react';

export const CenterColumn: React.FC = () => {
  return (
    <main className="w-full h-full bg-white p-6 flex flex-col gap-6 overflow-y-auto">
      {/* Patient Header Banner */}
      <div className="bg-[#F7F9FC] p-4 rounded-2xl border border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center text-sm">
            JP
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-gray-900 text-base">Juan Pérez</h1>
              <span className="text-xs text-gray-500 font-medium">45 Y/O · M</span>
            </div>
            <p className="text-xs text-gray-400 font-mono">ID 1.024.887.301 · <span className="text-rose-500 font-semibold">O+</span></p>
          </div>
        </div>

        {/* Vital Signs Grid */}
        <div className="flex items-center gap-6 border-l border-gray-200 pl-6">
          <div>
            <span className="text-[10px] text-gray-400 uppercase font-bold block">BP</span>
            <span className="text-sm font-bold text-gray-800">120/80 <span className="text-[10px] text-gray-400 font-normal">mmHg</span></span>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase font-bold block">HR</span>
            <span className="text-sm font-bold text-gray-800">72 <span className="text-[10px] text-gray-400 font-normal">bpm</span></span>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase font-bold block">TEMP</span>
            <span className="text-sm font-bold text-gray-800">36.7 <span className="text-[10px] text-gray-400 font-normal">°C</span></span>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase font-bold block">SpO₂</span>
            <span className="text-sm font-bold text-gray-800">98 <span className="text-[10px] text-gray-400 font-normal">%</span></span>
          </div>
        </div>
      </div>

      {/* SOAP Editor: Anamnesis */}
      <div className="border border-gray-200 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex justify-between items-center border-b border-gray-100 pb-2">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Anamnesis & Reason for Visit</h3>
          <span className="text-[10px] text-gray-400 font-mono uppercase">Subjective</span>
        </div>
        
        {/* Formatting Toolbar */}
        <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-lg border border-gray-200">
          <button className="p-1 hover:bg-gray-200 rounded text-gray-600"><Bold className="w-3.5 h-3.5" /></button>
          <button className="p-1 hover:bg-gray-200 rounded text-gray-600"><Italic className="w-3.5 h-3.5" /></button>
          <button className="p-1 hover:bg-gray-200 rounded text-gray-600"><Underline className="w-3.5 h-3.5" /></button>
          <div className="h-4 w-px bg-gray-300 mx-1"></div>
          <button className="flex items-center gap-1 text-[11px] text-blue-600 font-semibold px-2 py-0.5 rounded hover:bg-blue-50">
            <Sparkles className="w-3 h-3" /> AI Auto-draft
          </button>
        </div>

        <textarea 
          rows={3}
          className="w-full text-xs text-gray-700 leading-relaxed focus:outline-none resize-none"
          defaultValue="45 y/o male presents with a 3-week history of epigastric pain and heartburn, worse postprandially. Associated nausea and regurgitation. No hematemesis."
        />
      </div>

      {/* SOAP Editor: Analysis */}
      <div className="border border-gray-200 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex justify-between items-center border-b border-gray-100 pb-2">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Analysis & Clinical Evolution</h3>
          <span className="text-[10px] text-gray-400 font-mono uppercase">Assessment</span>
        </div>

        <textarea 
          rows={3}
          className="w-full text-xs text-gray-700 leading-relaxed focus:outline-none resize-none"
          defaultValue="Clinical picture consistent with GERD (K21.9), top-ranked differential at 85% match. Given no alarm features, plan empiric 8-week PPI trial with lifestyle modification."
        />
      </div>

      {/* Historical Lab Results DataGrid */}
      <div className="border border-gray-200 rounded-2xl p-4 shadow-sm space-y-3 mt-auto">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Historical Lab Results</h3>
          <span className="text-[10px] bg-gray-100 text-gray-500 font-mono px-2 py-0.5 rounded">HL7 / FHIR</span>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase">
              <th className="py-2">Test Name</th>
              <th className="py-2">Result</th>
              <th className="py-2">Reference Range</th>
              <th className="py-2 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-xs">
            <tr>
              <td className="py-2.5 font-medium text-gray-800">Hemoglobin</td>
              <td className="py-2.5 font-bold text-gray-900">14.2 g/dL</td>
              <td className="py-2.5 text-gray-400">13.8 – 17.2</td>
              <td className="py-2.5 text-right"><LabBadge status="Normal" /></td>
            </tr>
            <tr>
              <td className="py-2.5 font-medium text-gray-800">Creatinine</td>
              <td className="py-2.5 font-bold text-rose-600">1.8 mg/dL</td>
              <td className="py-2.5 text-gray-400">0.7 – 1.3</td>
              <td className="py-2.5 text-right"><LabBadge status="Abnormal" /></td>
            </tr>
            <tr>
              <td className="py-2.5 font-medium text-gray-800">Potassium</td>
              <td className="py-2.5 font-bold text-gray-900">4.1 mmol/L</td>
              <td className="py-2.5 text-gray-400">3.5 – 5.1</td>
              <td className="py-2.5 text-right"><LabBadge status="Normal" /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  );
};