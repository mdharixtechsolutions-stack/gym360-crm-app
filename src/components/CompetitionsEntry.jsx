import React, { useState } from 'react';

const initialCompetitions = [
  {
    id: 'COMP-101',
    title: 'State Classic Powerlifting 2026',
    date: '2026-10-15',
    venue: 'Grand Athletics Arena, Bangalore',
    category: 'Powerlifting (Squat / Bench / Deadlift)',
    entryFee: 1500,
    prizePool: '₹2,50,000',
    status: 'Open'
  },
  {
    id: 'COMP-102',
    title: "Mr. Iron Physique Championship",
    date: '2026-11-05',
    venue: 'Convention Hall Hub, Mumbai',
    category: "Men's Physique Open",
    entryFee: 2000,
    prizePool: '₹5,00,000',
    status: 'Open'
  }
];

const initialEntries = [
  {
    id: 'REG-5001',
    competitionId: 'COMP-101',
    competitionTitle: 'State Classic Powerlifting 2026',
    memberId: 'MEM-101',
    memberName: 'Rahul Sharma',
    weightClass: 'Under 83kg (Squat/Bench/Deadlift)',
    assignedTrainer: 'Vikram Singh',
    feePaid: 1500,
    paymentStatus: 'Confirmed',
    medicalClearance: 'Approved',
    registrationDate: '2026-09-20'
  },
  {
    id: 'REG-5002',
    competitionId: 'COMP-102',
    competitionTitle: "Mr. Iron Physique Championship",
    memberId: 'MEM-105',
    memberName: 'Mohammed Fayaz',
    weightClass: "Men's Physique Open",
    assignedTrainer: 'Vikram Singh',
    feePaid: 2000,
    paymentStatus: 'Pending',
    medicalClearance: 'Pending Review',
    registrationDate: '2026-09-22'
  }
];

const CompetitionsEntry = ({ members = [], trainers = [], onAddInvoice }) => {
  const [competitions, setCompetitions] = useState(initialCompetitions);
  const [entries, setEntries] = useState(initialEntries);
  const [showRegModal, setShowRegModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [regForm, setRegForm] = useState({
    competitionId: initialCompetitions[0].id,
    memberId: members[0]?.id || '',
    weightClass: 'Under 74 kg',
    assignedTrainer: trainers[0]?.name || 'Alex Rivera',
    medicalClearance: 'Approved',
    paymentStatus: 'Paid'
  });

  const [eventForm, setEventForm] = useState({
    title: '',
    date: '',
    venue: '',
    category: 'Powerlifting (S/B/D)',
    entryFee: 1500,
    prizePool: '₹1,00,000'
  });

  const handleRegister = (e) => {
    e.preventDefault();
    const comp = competitions.find(c => c.id === regForm.competitionId);
    const member = members.find(m => m.id === regForm.memberId);

    const newReg = {
      id: `REG-${Math.floor(5000 + Math.random() * 4000)}`,
      competitionId: regForm.competitionId,
      competitionTitle: comp?.title || 'Gym360 Championship',
      memberId: regForm.memberId,
      memberName: member?.fullName || 'Athlete',
      weightClass: regForm.weightClass,
      assignedTrainer: regForm.assignedTrainer,
      feePaid: comp?.entryFee || 1500,
      paymentStatus: regForm.paymentStatus,
      medicalClearance: regForm.medicalClearance,
      registrationDate: new Date().toISOString().split('T')[0]
    };

    setEntries([newReg, ...entries]);

    // Automatically sync with billing invoices if Paid
    if (regForm.paymentStatus === 'Paid' && onAddInvoice) {
      onAddInvoice({
        id: `INV-COMP-${Date.now().toString().slice(-4)}`,
        memberId: regForm.memberId,
        memberName: member?.fullName || 'Athlete',
        amount: comp?.entryFee || 1500,
        date: new Date().toISOString().split('T')[0],
        status: 'Paid',
        items: [`Competition Registration: ${comp?.title}`]
      });
    }

    setShowRegModal(false);
  };

  const handleCreateEvent = (e) => {
    e.preventDefault();
    const newEvent = {
      id: `COMP-${Math.floor(200 + Math.random() * 800)}`,
      ...eventForm,
      status: 'Open'
    };
    setCompetitions([newEvent, ...competitions]);
    setShowEventModal(false);
  };

  const filteredEntries = entries.filter(e =>
    e.memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.competitionTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.weightClass.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <header className="flex flex-col lg:flex-row lg:justify-between lg:items-center space-y-4 lg:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-lime-600 font-black text-xl">🏆</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Competitions & Athlete Entries</h2>
          </div>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Register members for fitness tournaments, powerlifting championships, and bodybuilding expos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowEventModal(true)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all border border-slate-200"
          >
            + Create Event
          </button>
          <button
            onClick={() => setShowRegModal(true)}
            className="bg-lime-500 text-slate-950 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 active:scale-98"
          >
            + Register Athlete
          </button>
        </div>
      </header>

      {/* Featured Upcoming Events */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {competitions.map((comp) => {
          const count = entries.filter(e => e.competitionId === comp.id).length;
          return (
            <div key={comp.id} className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-black uppercase px-2.5 py-1 bg-lime-100 text-lime-900 rounded-lg">
                    {comp.category}
                  </span>
                  <span className="text-xs font-bold text-slate-400 font-mono">{comp.id}</span>
                </div>
                <h3 className="text-base font-black text-slate-900 mt-3 leading-snug">{comp.title}</h3>
                <p className="text-xs text-slate-500 font-medium mt-1">📅 {comp.date} • 📍 {comp.venue}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Prize Pool</span>
                  <span className="font-black text-slate-900 text-sm">{comp.prizePool}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Fee / Entries</span>
                  <span className="font-bold text-slate-700">₹{comp.entryFee} ({count} Registered)</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Athlete Entry Ledger */}
      <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-xs">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight">Athlete Registration Roster</h3>
            <p className="text-xs text-slate-500 font-medium">{entries.length} Athletes enrolled in upcoming events</p>
          </div>
          <input
            type="text"
            placeholder="Search athlete, event, weight class..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2 text-xs text-slate-900 outline-none focus:bg-white w-full sm:w-72"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4">Reg No</th>
                <th className="px-6 py-4">Athlete / Member</th>
                <th className="px-6 py-4">Competition</th>
                <th className="px-6 py-4">Weight Category</th>
                <th className="px-6 py-4">Assigned Coach</th>
                <th className="px-6 py-4">Medical</th>
                <th className="px-6 py-4">Entry Fee</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-slate-700">{entry.id}</td>
                  <td className="px-6 py-4 font-black text-slate-900">{entry.memberName}</td>
                  <td className="px-6 py-4 font-medium text-slate-700">{entry.competitionTitle}</td>
                  <td className="px-6 py-4 font-semibold text-slate-800">{entry.weightClass}</td>
                  <td className="px-6 py-4 text-slate-600">{entry.assignedTrainer}</td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ✓ {entry.medicalClearance}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-black text-slate-900">₹{entry.feePaid}</td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-lime-100 text-lime-900">
                      {entry.paymentStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Register Athlete */}
      {showRegModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">Register Athlete for Competition</h3>
              <button onClick={() => setShowRegModal(false)} className="text-slate-400 hover:text-slate-700 text-sm font-bold">✕</button>
            </div>

            <form onSubmit={handleRegister} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Select Event</label>
                <select
                  value={regForm.competitionId}
                  onChange={(e) => setRegForm({ ...regForm, competitionId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                >
                  {competitions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} (Fee: ₹{c.entryFee})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Select Member</label>
                <select
                  value={regForm.memberId}
                  onChange={(e) => setRegForm({ ...regForm, memberId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Weight Division</label>
                  <select
                    value={regForm.weightClass}
                    onChange={(e) => setRegForm({ ...regForm, weightClass: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                  >
                    <option value="Under 66 kg">Under 66 kg</option>
                    <option value="Under 74 kg">Under 74 kg</option>
                    <option value="Under 83 kg">Under 83 kg</option>
                    <option value="Under 93 kg">Under 93 kg</option>
                    <option value="Under 105 kg">Under 105 kg</option>
                    <option value="105 kg+ (Heavyweight)">105 kg+ (Heavyweight)</option>
                    <option value="Open Category">Open Category</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Assigned Coach</label>
                  <select
                    value={regForm.assignedTrainer}
                    onChange={(e) => setRegForm({ ...regForm, assignedTrainer: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                  >
                    {trainers.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowRegModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-lime-500 text-slate-950 font-black rounded-xl text-xs uppercase hover:bg-lime-400"
                >
                  Confirm & Generate Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Create Event */}
      {showEventModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">Create Competition Event</h3>
              <button onClick={() => setShowEventModal(false)} className="text-slate-400 hover:text-slate-700 text-sm font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Event Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. National Deadlift Clash 2026"
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Event Date</label>
                  <input
                    type="date"
                    required
                    value={eventForm.date}
                    onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase">Entry Fee (₹)</label>
                  <input
                    type="number"
                    required
                    value={eventForm.entryFee}
                    onChange={(e) => setEventForm({ ...eventForm, entryFee: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Venue</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Gym360 Main Arena"
                  value={eventForm.venue}
                  onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-lime-500 text-slate-950 font-black rounded-xl text-xs uppercase hover:bg-lime-400"
                >
                  Publish Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompetitionsEntry;
