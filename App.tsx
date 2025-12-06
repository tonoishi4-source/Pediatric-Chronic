import React, { useState, useEffect, useMemo } from 'react';
import { AppView, Patient, Topic, AssessmentLog, Evaluator } from './types';
import { TOPICS } from './constants';
import { storageService } from './services/storageService';
import { 
  Users, 
  UserPlus, 
  ClipboardList, 
  BarChart3, 
  Search, 
  ChevronRight, 
  Save, 
  Home, 
  Trash2, 
  Edit,
  Activity,
  CheckCircle2,
  XCircle,
  Menu,
  X
} from 'lucide-react';

// --- Sub-components defined here for simplicity in the single file request context, usually would be split ---

// 1. Navbar
const Navbar = ({ 
  currentView, 
  setView, 
  openMenu, 
  setOpenMenu 
}: { 
  currentView: AppView; 
  setView: (v: AppView) => void; 
  openMenu: boolean;
  setOpenMenu: (b: boolean) => void;
}) => {
  return (
    <nav className="bg-gradient-to-r from-teal-500 to-emerald-600 text-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView(AppView.HOME)}>
          <Activity className="h-8 w-8 text-yellow-300" />
          <div>
            <h1 className="text-xl font-bold leading-none">PediCare Skills</h1>
            <p className="text-xs text-teal-100 opacity-90">กุมารเวชกรรม 2</p>
          </div>
        </div>
        
        {/* Desktop Menu */}
        <div className="hidden md:flex gap-4">
          <button 
            onClick={() => setView(AppView.HOME)}
            className={`flex items-center gap-1 px-3 py-2 rounded-full transition ${currentView === AppView.HOME ? 'bg-white/20 font-bold' : 'hover:bg-white/10'}`}
          >
            <Home size={18} /> หน้าแรก
          </button>
          <button 
             onClick={() => setView(AppView.DASHBOARD)}
             className={`flex items-center gap-1 px-3 py-2 rounded-full transition ${currentView === AppView.DASHBOARD ? 'bg-white/20 font-bold' : 'hover:bg-white/10'}`}
          >
            <BarChart3 size={18} /> แดชบอร์ด
          </button>
           <button 
             onClick={() => setView(AppView.EVALUATOR_MANAGE)}
             className={`flex items-center gap-1 px-3 py-2 rounded-full transition ${currentView === AppView.EVALUATOR_MANAGE ? 'bg-white/20 font-bold' : 'hover:bg-white/10'}`}
          >
            <Users size={18} /> ผู้ประเมิน
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button className="md:hidden" onClick={() => setOpenMenu(!openMenu)}>
          {openMenu ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {openMenu && (
        <div className="md:hidden bg-teal-700 p-4 space-y-2">
           <button onClick={() => { setView(AppView.HOME); setOpenMenu(false); }} className="block w-full text-left py-2 px-4 rounded hover:bg-white/10">หน้าแรก</button>
           <button onClick={() => { setView(AppView.DASHBOARD); setOpenMenu(false); }} className="block w-full text-left py-2 px-4 rounded hover:bg-white/10">แดชบอร์ด</button>
           <button onClick={() => { setView(AppView.EVALUATOR_MANAGE); setOpenMenu(false); }} className="block w-full text-left py-2 px-4 rounded hover:bg-white/10">ผู้ประเมิน</button>
        </div>
      )}
    </nav>
  );
};

// 2. Patient List & Search
const PatientManager = ({ 
  onSelectPatient,
  patients,
  refresh
}: { 
  onSelectPatient: (p: Patient) => void;
  patients: Patient[];
  refresh: () => void;
}) => {
  const [search, setSearch] = useState('');
  const [newPatient, setNewPatient] = useState({ fullName: '', hn: '' });
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const filtered = patients.filter(p => 
    p.fullName.includes(search) || p.hn.includes(search)
  );

  const handleAdd = () => {
    if(!newPatient.fullName || !newPatient.hn) return alert("กรุณากรอกข้อมูลให้ครบ");
    if (editingId) {
      storageService.updatePatient({
        id: editingId,
        fullName: newPatient.fullName,
        hn: newPatient.hn,
        registeredDate: new Date().toISOString() // Or keep original
      });
      setEditingId(null);
    } else {
      storageService.addPatient({
        id: Date.now().toString(),
        ...newPatient,
        registeredDate: new Date().toISOString()
      });
    }
    setNewPatient({ fullName: '', hn: '' });
    setIsAdding(false);
    refresh();
  };

  const handleEdit = (p: Patient) => {
    setNewPatient({ fullName: p.fullName, hn: p.hn });
    setEditingId(p.id);
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if(window.confirm('ยืนยันการลบ? ข้อมูลการประเมินจะคงอยู่แต่ไม่เชื่อมโยง')) {
      storageService.deletePatient(id);
      refresh();
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        <div className="p-6 bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <UserPlus className="h-6 w-6" /> ระบบจัดการผู้ป่วย
          </h2>
          <p className="opacity-80">ค้นหาหรือลงทะเบียนผู้ป่วยใหม่เพื่อเริ่มการประเมิน</p>
        </div>
        
        <div className="p-6 space-y-4">
           {/* Add Form */}
           {isAdding ? (
             <div className="bg-slate-50 p-4 rounded-xl border border-indigo-100 space-y-4">
               <h3 className="font-bold text-indigo-700">{editingId ? 'แก้ไขข้อมูล' : 'ลงทะเบียนผู้ป่วยใหม่'}</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <input 
                   placeholder="ชื่อ-นามสกุล" 
                   className="p-3 border rounded-lg focus:ring-2 focus:ring-indigo-300 outline-none w-full"
                   value={newPatient.fullName}
                   onChange={e => setNewPatient({...newPatient, fullName: e.target.value})}
                 />
                 <input 
                   placeholder="HN (Hospital Number)" 
                   className="p-3 border rounded-lg focus:ring-2 focus:ring-indigo-300 outline-none w-full"
                   value={newPatient.hn}
                   onChange={e => setNewPatient({...newPatient, hn: e.target.value})}
                 />
               </div>
               <div className="flex gap-2">
                 <button onClick={handleAdd} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold shadow hover:bg-indigo-700 transition">
                   บันทึก
                 </button>
                 <button onClick={() => { setIsAdding(false); setEditingId(null); setNewPatient({fullName:'', hn:''}); }} className="bg-slate-300 text-slate-700 px-6 py-2 rounded-lg font-bold hover:bg-slate-400 transition">
                   ยกเลิก
                 </button>
               </div>
             </div>
           ) : (
             <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 text-indigo-600 font-bold hover:bg-indigo-50 p-2 rounded transition">
               <UserPlus size={20} /> เพิ่มผู้ป่วยใหม่
             </button>
           )}

           <div className="relative">
             <Search className="absolute left-3 top-3.5 text-slate-400" size={20} />
             <input 
               className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300 outline-none transition"
               placeholder="ค้นหาผู้ป่วยด้วย ชื่อ หรือ HN..."
               value={search}
               onChange={e => setSearch(e.target.value)}
             />
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filtered.map(patient => (
          <div key={patient.id} className="bg-white p-4 rounded-xl shadow-md border-l-8 border-l-teal-400 hover:shadow-lg transition flex justify-between items-center group">
            <div className="cursor-pointer flex-1" onClick={() => onSelectPatient(patient)}>
              <div className="flex items-center gap-2">
                 <span className="bg-teal-100 text-teal-800 text-xs font-bold px-2 py-1 rounded">HN: {patient.hn}</span>
              </div>
              <h3 className="text-xl font-bold text-slate-800 mt-1">{patient.fullName}</h3>
              <p className="text-sm text-slate-500">ลงทะเบียน: {new Date(patient.registeredDate).toLocaleDateString('th-TH')}</p>
            </div>
            <div className="flex items-center gap-2">
               <button 
                 onClick={() => onSelectPatient(patient)}
                 className="bg-emerald-500 text-white px-4 py-2 rounded-lg shadow hover:bg-emerald-600 font-bold flex items-center gap-1"
               >
                 ประเมิน <ChevronRight size={18} />
               </button>
               <button onClick={(e) => {e.stopPropagation(); handleEdit(patient);}} className="p-2 text-slate-400 hover:text-indigo-600">
                 <Edit size={18} />
               </button>
               <button onClick={(e) => {e.stopPropagation(); handleDelete(patient.id);}} className="p-2 text-slate-400 hover:text-red-500">
                 <Trash2 size={18} />
               </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-10 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-300">
            ไม่พบข้อมูลผู้ป่วย
          </div>
        )}
      </div>
    </div>
  );
};

// 3. Topic Selection
const TopicSelector = ({ 
  patient, 
  onSelectTopic, 
  onBack 
}: { 
  patient: Patient; 
  onSelectTopic: (t: Topic) => void;
  onBack: () => void;
}) => {
  return (
    <div className="max-w-5xl mx-auto p-4 animate-fade-in pb-20">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="bg-white p-2 rounded-full shadow hover:bg-slate-100 text-slate-600">
          <ChevronRight className="rotate-180" />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">เลือกหัวข้อการประเมิน</h2>
          <p className="text-slate-500">ผู้ป่วย: <span className="font-bold text-teal-600">{patient.fullName} (HN: {patient.hn})</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOPICS.map((topic, index) => (
          <button 
            key={topic.id}
            onClick={() => onSelectTopic(topic)}
            className={`
              p-6 rounded-2xl shadow-md border-2 border-transparent hover:border-indigo-400 hover:shadow-xl transition-all duration-300 text-left group
              bg-white
            `}
          >
            <div className="flex items-start justify-between mb-2">
              <span className="bg-indigo-100 text-indigo-700 text-sm font-bold w-8 h-8 flex items-center justify-center rounded-full">
                {index + 1}
              </span>
              <ClipboardList className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
            </div>
            <h3 className="font-bold text-lg text-slate-800 group-hover:text-indigo-700">{topic.title}</h3>
            <p className="text-sm text-slate-400 mt-2">{topic.steps.length} ขั้นตอน</p>
          </button>
        ))}
      </div>
    </div>
  );
};

// 4. Assessment Form
const AssessmentForm = ({
  patient,
  topic,
  evaluators,
  onBack,
  onSave
}: {
  patient: Patient;
  topic: Topic;
  evaluators: Evaluator[];
  onBack: () => void;
  onSave: () => void;
}) => {
  const [iteration, setIteration] = useState<1 | 2 | 3>(1);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [evaluatorId, setEvaluatorId] = useState('');
  const [existingLog, setExistingLog] = useState<AssessmentLog | null>(null);

  // Load existing data if available
  useEffect(() => {
    const logs = storageService.getAssessments();
    const found = logs.find(l => l.patientId === patient.id && l.topicId === topic.id && l.iteration === iteration);
    
    if (found) {
      setExistingLog(found);
      setChecklist(found.checklist);
      // Try to match name to ID if possible, otherwise UI shows name string
      const ev = evaluators.find(e => e.name === found.evaluatorName);
      setEvaluatorId(ev ? ev.id : '');
    } else {
      setExistingLog(null);
      setChecklist({});
      setEvaluatorId('');
    }
  }, [patient.id, topic.id, iteration, evaluators]);

  const toggleStep = (stepId: string) => {
    setChecklist(prev => ({
      ...prev,
      [stepId]: !prev[stepId]
    }));
  };

  const handleSave = () => {
    if (!evaluatorId) return alert('กรุณาเลือกผู้ประเมิน');
    const evaluator = evaluators.find(e => e.id === evaluatorId);
    
    const score = Object.values(checklist).filter(Boolean).length;
    const totalScore = topic.steps.length;
    const passed = score === totalScore; // or > 80%

    const log: AssessmentLog = {
      id: existingLog ? existingLog.id : Date.now().toString(),
      patientId: patient.id,
      topicId: topic.id,
      iteration,
      score,
      totalScore,
      passed,
      checklist,
      evaluatorName: evaluator?.name || 'Unknown',
      timestamp: new Date().toISOString()
    };

    storageService.saveAssessment(log);
    alert('บันทึกผลการประเมินเรียบร้อย');
    onSave(); // Usually goes back
  };

  const calculateScore = () => {
    return Object.values(checklist).filter(Boolean).length;
  };

  const percent = Math.round((calculateScore() / topic.steps.length) * 100) || 0;

  return (
    <div className="max-w-4xl mx-auto p-4 pb-24 animate-slide-up">
       <div className="flex items-center gap-4 mb-6 sticky top-[70px] bg-slate-50/95 p-2 backdrop-blur z-40 rounded-xl shadow-sm border border-slate-200">
        <button onClick={onBack} className="bg-white p-2 rounded-full shadow hover:bg-slate-100 text-slate-600">
          <ChevronRight className="rotate-180" />
        </button>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-indigo-700 truncate">{topic.title}</h2>
          <p className="text-xs text-slate-500">ผู้ป่วย: {patient.fullName}</p>
        </div>
        <div className="bg-white px-3 py-1 rounded-lg border border-slate-200 text-sm font-bold text-slate-600">
           ครั้งที่ {iteration}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden mb-6">
        <div className="flex border-b border-slate-100">
          {[1, 2, 3].map((num) => (
            <button
              key={num}
              onClick={() => setIteration(num as 1|2|3)}
              className={`flex-1 py-4 font-bold text-sm md:text-base transition-colors ${iteration === num ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:bg-slate-50'}`}
            >
              ประเมินครั้งที่ {num}
            </button>
          ))}
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {topic.steps.map((step) => (
              <label key={step.id} className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition group">
                <div className={`mt-1 w-6 h-6 rounded-md border-2 flex items-center justify-center transition ${checklist[step.id] ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300 group-hover:border-emerald-300'}`}>
                   {checklist[step.id] && <CheckCircle2 className="text-white w-4 h-4" />}
                </div>
                <input 
                  type="checkbox" 
                  className="hidden"
                  checked={!!checklist[step.id]}
                  onChange={() => toggleStep(step.id)}
                />
                <span className={`flex-1 text-slate-700 ${checklist[step.id] ? 'font-medium' : ''}`}>{step.text}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100">
          <div className="flex flex-col md:flex-row gap-6 items-end md:items-center justify-between">
            <div className="w-full md:w-auto">
              <label className="block text-sm font-bold text-slate-700 mb-2">ผู้ประเมิน</label>
              <select 
                className="w-full md:w-64 p-3 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-300"
                value={evaluatorId}
                onChange={e => setEvaluatorId(e.target.value)}
              >
                <option value="">-- เลือกผู้ประเมิน --</option>
                {evaluators.map(e => (
                  <option key={e.id} value={e.id}>{e.name} {e.position ? `(${e.position})` : ''}</option>
                ))}
              </select>
            </div>
            
            <div className="text-right">
               <p className="text-sm text-slate-500">คะแนนรวม</p>
               <div className="text-3xl font-bold text-indigo-600">
                 {calculateScore()} <span className="text-lg text-slate-400">/ {topic.steps.length}</span>
               </div>
               <div className={`text-sm font-bold ${percent >= 80 ? 'text-emerald-500' : 'text-orange-500'}`}>
                 {percent}% ({percent >= 80 ? 'ผ่าน' : 'ควรปรับปรุง'})
               </div>
            </div>
          </div>
        </div>
      </div>

      <button 
        onClick={handleSave}
        className="fixed bottom-6 right-6 md:right-10 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-full font-bold shadow-2xl flex items-center gap-2 transition-transform hover:scale-105"
      >
        <Save size={24} /> บันทึกผล
      </button>

    </div>
  );
};

// 5. Dashboard
const Dashboard = () => {
  const [stats, setStats] = useState({ patients: 0, assessments: 0, passed: 0 });
  const [recent, setRecent] = useState<AssessmentLog[]>([]);
  const [allPatients, setAllPatients] = useState<Patient[]>([]);

  useEffect(() => {
    const patients = storageService.getPatients();
    const assessments = storageService.getAssessments();
    const passed = assessments.filter(a => a.passed).length;

    setStats({
      patients: patients.length,
      assessments: assessments.length,
      passed
    });
    setRecent(assessments.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 10));
    setAllPatients(patients);
  }, []);

  const getPatientName = (id: string) => allPatients.find(p => p.id === id)?.fullName || 'Unknown';
  const getTopicName = (id: string) => TOPICS.find(t => t.id === id)?.title || 'Unknown';

  return (
    <div className="max-w-6xl mx-auto p-4 animate-fade-in pb-20">
      <h2 className="text-3xl font-bold text-slate-800 mb-6">ภาพรวมการประเมิน</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="opacity-80 font-medium">ผู้ป่วยทั้งหมด</p>
              <h3 className="text-4xl font-bold mt-2">{stats.patients}</h3>
            </div>
            <Users className="opacity-50 h-10 w-10" />
          </div>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="opacity-80 font-medium">ประเมินแล้ว (ครั้ง)</p>
              <h3 className="text-4xl font-bold mt-2">{stats.assessments}</h3>
            </div>
            <ClipboardList className="opacity-50 h-10 w-10" />
          </div>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="opacity-80 font-medium">ผ่านเกณฑ์</p>
              <h3 className="text-4xl font-bold mt-2">{stats.passed}</h3>
            </div>
            <CheckCircle2 className="opacity-50 h-10 w-10" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50">
          <h3 className="font-bold text-lg text-slate-700">ประวัติการประเมินล่าสุด</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-sm">
              <tr>
                <th className="p-4 font-semibold">เวลา</th>
                <th className="p-4 font-semibold">ผู้ป่วย</th>
                <th className="p-4 font-semibold">หัวข้อ</th>
                <th className="p-4 font-semibold text-center">ครั้งที่</th>
                <th className="p-4 font-semibold text-center">ผล</th>
                <th className="p-4 font-semibold">ผู้ประเมิน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recent.map(log => (
                <tr key={log.id} className="hover:bg-slate-50 transition">
                  <td className="p-4 text-sm text-slate-500">{new Date(log.timestamp).toLocaleDateString('th-TH')} {new Date(log.timestamp).toLocaleTimeString('th-TH', {hour: '2-digit', minute:'2-digit'})}</td>
                  <td className="p-4 font-medium text-slate-800">{getPatientName(log.patientId)}</td>
                  <td className="p-4 text-slate-600">{getTopicName(log.topicId)}</td>
                  <td className="p-4 text-center"><span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs font-bold">{log.iteration}</span></td>
                  <td className="p-4 text-center">
                    {log.passed ? 
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-sm"><CheckCircle2 size={16}/> ผ่าน</span> : 
                      <span className="inline-flex items-center gap-1 text-orange-500 font-bold text-sm"><XCircle size={16}/> ไม่ผ่าน</span>
                    }
                  </td>
                  <td className="p-4 text-slate-600 text-sm">{log.evaluatorName}</td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-slate-400">ยังไม่มีประวัติการประเมิน</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// 6. Evaluator Manager
const EvaluatorManager = () => {
  const [evaluators, setEvaluators] = useState<Evaluator[]>([]);
  const [newName, setNewName] = useState('');
  const [newPosition, setNewPosition] = useState('');

  const load = () => setEvaluators(storageService.getEvaluators());

  useEffect(() => {
    load();
  }, []);

  const handleAdd = () => {
    if(!newName) return;
    storageService.addEvaluator({
      id: Date.now().toString(),
      name: newName,
      position: newPosition
    });
    setNewName('');
    setNewPosition('');
    load();
  };

  const handleDelete = (id: string) => {
    if(window.confirm('ยืนยันการลบรายชื่อ?')) {
      storageService.deleteEvaluator(id);
      load();
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 animate-fade-in pb-20">
      <h2 className="text-3xl font-bold text-slate-800 mb-6">จัดการรายชื่อผู้ประเมิน</h2>
      
      <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 mb-6">
        <h3 className="font-bold text-indigo-700 mb-4">เพิ่มผู้ประเมิน</h3>
        <div className="flex flex-col md:flex-row gap-4">
          <input 
            placeholder="ชื่อ-นามสกุล" 
            className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-300 outline-none"
            value={newName}
            onChange={e => setNewName(e.target.value)}
          />
           <input 
            placeholder="ตำแหน่ง (เช่น พยาบาลวิชาชีพ)" 
            className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-300 outline-none"
            value={newPosition}
            onChange={e => setNewPosition(e.target.value)}
          />
          <button onClick={handleAdd} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 transition">
            เพิ่ม
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-4 text-slate-600">ชื่อ-นามสกุล</th>
              <th className="p-4 text-slate-600">ตำแหน่ง</th>
              <th className="p-4 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {evaluators.map(e => (
              <tr key={e.id}>
                <td className="p-4">{e.name}</td>
                <td className="p-4 text-slate-500">{e.position || '-'}</td>
                <td className="p-4 text-right">
                   <button onClick={() => handleDelete(e.id)} className="text-red-400 hover:text-red-600 p-2"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
             {evaluators.length === 0 && (
                <tr><td colSpan={3} className="p-8 text-center text-slate-400">ยังไม่มีรายชื่อผู้ประเมิน</td></tr>
              )}
          </tbody>
        </table>
      </div>
    </div>
  );
};


// Main Component
export default function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [evaluators, setEvaluators] = useState<Evaluator[]>([]);
  const [openMenu, setOpenMenu] = useState(false);

  const refreshData = () => {
    setPatients(storageService.getPatients());
    setEvaluators(storageService.getEvaluators());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handlePatientSelect = (p: Patient) => {
    setSelectedPatient(p);
    setCurrentView(AppView.ASSESSMENT_SELECT);
  };

  const handleTopicSelect = (t: Topic) => {
    setSelectedTopic(t);
    setCurrentView(AppView.ASSESSMENT_FORM);
  };

  const goBackToPatientList = () => {
    setSelectedPatient(null);
    setCurrentView(AppView.HOME);
  };

  const goBackToTopicSelect = () => {
    setSelectedTopic(null);
    setCurrentView(AppView.ASSESSMENT_SELECT);
  };

  // Render Content
  const renderContent = () => {
    switch (currentView) {
      case AppView.HOME:
        return <PatientManager onSelectPatient={handlePatientSelect} patients={patients} refresh={refreshData} />;
      case AppView.ASSESSMENT_SELECT:
        if (!selectedPatient) return <div onClick={goBackToPatientList}>Error: No Patient Selected. Click to back.</div>;
        return <TopicSelector patient={selectedPatient} onSelectTopic={handleTopicSelect} onBack={goBackToPatientList} />;
      case AppView.ASSESSMENT_FORM:
        if (!selectedPatient || !selectedTopic) return <div>Error</div>;
        return (
          <AssessmentForm 
            patient={selectedPatient} 
            topic={selectedTopic} 
            evaluators={evaluators}
            onBack={goBackToTopicSelect}
            onSave={() => setCurrentView(AppView.ASSESSMENT_SELECT)}
          />
        );
      case AppView.DASHBOARD:
        return <Dashboard />;
      case AppView.EVALUATOR_MANAGE:
        return <EvaluatorManager />;
      default:
        return <PatientManager onSelectPatient={handlePatientSelect} patients={patients} refresh={refreshData} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Navbar currentView={currentView} setView={setCurrentView} openMenu={openMenu} setOpenMenu={setOpenMenu} />
      <main className="container mx-auto py-6 px-2 md:px-4">
        {renderContent()}
      </main>
      
      {/* Global Style for Animations */}
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.4s ease-out; }
        .animate-slide-up { animation: slideUp 0.4s ease-out; }
      `}</style>
    </div>
  );
}