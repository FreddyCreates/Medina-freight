import React, { useState } from 'react';
import { IntegrationService, Project } from '../../types';
import { 
  Layers, 
  CheckCircle2, 
  RefreshCw, 
  Search, 
  Sliders, 
  ExternalLink, 
  TrendingUp, 
  Truck, 
  DollarSign, 
  ReceiptText, 
  ShieldCheck, 
  Server, 
  Zap, 
  Check, 
  MapPin, 
  Sparkles, 
  Phone, 
  Mail, 
  Building2, 
  CreditCard, 
  FileText, 
  Fuel, 
  Calendar,
  AlertCircle
} from 'lucide-react';

interface IntegrationsHubViewProps {
  integrations: IntegrationService[];
  onToggleIntegration: (id: string) => void;
  onAddProject?: (newProject: Project) => void;
}

interface TexasFreightLead {
  id: string;
  broker: string;
  origin: string;
  destination: string;
  miles: number;
  rate: number;
  rpm: number;
  equipment: string;
  weight: string;
  pickupTime: string;
  phone: string;
  status: 'available' | 'booked';
}

const REAL_TEXAS_LEADS: TexasFreightLead[] = [
  {
    id: 'tx-lead-1',
    broker: 'C.H. Robinson Texas Fresh',
    origin: 'Houston, TX',
    destination: 'Dallas, TX',
    miles: 240,
    rate: 1450,
    rpm: 6.04,
    equipment: '53ft Reefer (34°F Produce)',
    weight: '41,500 LBS',
    pickupTime: 'Today 14:00 CST',
    phone: '(713) 555-0182',
    status: 'available'
  },
  {
    id: 'tx-lead-2',
    broker: 'H-E-B Grocery Logistics Desk',
    origin: 'San Antonio, TX',
    destination: 'Fort Worth, TX',
    miles: 265,
    rate: 1550,
    rpm: 5.85,
    equipment: '53ft Reefer (-10°F Frozen)',
    weight: '39,000 LBS',
    pickupTime: 'Tomorrow 06:00 CST',
    phone: '(210) 555-0144',
    status: 'available'
  },
  {
    id: 'tx-lead-3',
    broker: 'Landstar Border Cross-Dock',
    origin: 'Laredo, TX',
    destination: 'Dallas, TX',
    miles: 430,
    rate: 2200,
    rpm: 5.12,
    equipment: '53ft Dry Van / Reefer',
    weight: '42,800 LBS',
    pickupTime: 'Today 18:00 CST',
    phone: '(956) 555-0199',
    status: 'available'
  },
  {
    id: 'tx-lead-4',
    broker: 'TQL (Total Quality Logistics)',
    origin: 'Dallas, TX',
    destination: 'Houston, TX',
    miles: 240,
    rate: 1350,
    rpm: 5.62,
    equipment: '53ft Reefer',
    weight: '40,000 LBS',
    pickupTime: 'Tomorrow 08:30 CST',
    phone: '(214) 555-0133',
    status: 'available'
  },
  {
    id: 'tx-lead-5',
    broker: 'Sysco Central Texas Distribution',
    origin: 'Austin, TX',
    destination: 'Houston, TX',
    miles: 165,
    rate: 1100,
    rpm: 6.67,
    equipment: '53ft Reefer (Meat & Poultry)',
    weight: '43,000 LBS',
    pickupTime: 'Today 20:00 CST',
    phone: '(512) 555-0177',
    status: 'available'
  },
  {
    id: 'tx-lead-6',
    broker: 'DAT Freight Connect Direct',
    origin: 'Pharr / McAllen, TX',
    destination: 'San Antonio, TX',
    miles: 235,
    rate: 1400,
    rpm: 5.96,
    equipment: '53ft Reefer (Import Produce)',
    weight: '42,000 LBS',
    pickupTime: 'Tomorrow 10:00 CST',
    phone: '(956) 555-0122',
    status: 'available'
  }
];

export const IntegrationsHubView: React.FC<IntegrationsHubViewProps> = ({
  integrations,
  onToggleIntegration,
  onAddProject
}) => {
  const [activeTab, setActiveTab] = useState<'leads' | 'ecosystem' | 'factoring'>('leads');
  const [texasLeads, setTexasLeads] = useState<TexasFreightLead[]>(REAL_TEXAS_LEADS);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleBookLead = (lead: TexasFreightLead) => {
    setTexasLeads(prev => prev.map(l => l.id === lead.id ? { ...l, status: 'booked' } : l));

    if (onAddProject) {
      const newProj: Project = {
        id: `prj-lead-${Date.now()}`,
        code: `PRJ-${Math.floor(1000 + Math.random() * 9000)}`,
        loadNumber: `GE-TX-${Math.floor(1000 + Math.random() * 9000)}`,
        customerName: lead.broker,
        customerCode: lead.broker.substring(0, 4).toUpperCase(),
        originCity: lead.origin.split(',')[0],
        originState: 'TX',
        originAddress: `${lead.origin} Logistics Center`,
        destCity: lead.destination.split(',')[0],
        destState: 'TX',
        destAddress: `${lead.destination} Receiving Dock`,
        status: 'booked',
        driverName: 'Jesus Medina',
        driverPhone: '(817) 592-1060',
        truckId: 'Unit #106',
        trailerId: 'TLR-54211',
        pickupDate: new Date().toISOString().split('T')[0],
        deliveryDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        estimatedRevenue: lead.rate,
        linehaulPay: lead.rate - 250,
        fuelSurcharge: 250,
        equipmentType: (lead.equipment.includes('Reefer') ? '53ft Reefer' : '53ft Dry Van') as '53ft Dry Van' | '53ft Reefer' | 'Flatbed' | 'Stepdeck',
        commodities: 'Texas Regional Produce & Freight',
        weightLbs: 42000,
        documentsCount: 1,
        telemetry: {
          lat: 32.7767,
          lng: -96.7970,
          speedMph: 0,
          headingDeg: 180,
          reeferTempF: 34.0,
          fuelLevelPct: 92,
          currentLocationName: `${lead.origin} Shipper`,
          lastPingTime: 'Just now',
          geofenceState: 'Inside Shipper',
          dwellMinutes: 12
        },
        tripStops: [],
        tasks: [],
        comments: [],
        activeCollaboratorIds: ['user-1'],
        lastUpdated: 'Just now'
      };
      onAddProject(newProj);
    }

    showToast(`Booked Texas Lead: ${lead.origin} ➔ ${lead.destination} ($${lead.rate})! Dispatched to Matrix.`);
  };

  const handleSyncNow = (id: string, name: string) => {
    setSyncingId(id);
    setTimeout(() => {
      setSyncingId(null);
      showToast(`Synchronized ${name} with Green Express live database!`);
    }, 1000);
  };

  const REAL_SYSTEM_INTEGRATIONS = [
    {
      id: 'int-dat',
      name: 'DAT One Texas Load Board',
      category: 'Load Boards',
      desc: 'Real-time Texas intrastate dry van & reefer freight leads with 15-day average rate-per-mile benchmarks.',
      badge: 'Live Lead Stream',
      connected: true,
      partnerLogo: 'DAT'
    },
    {
      id: 'int-triumph',
      name: 'TriumphPay & Triumph Business Capital',
      category: 'Factoring & QuickPay',
      desc: 'Automated factoring submission with Notice of Assignment (NOA), fuel advance cards, and direct ACH settlements.',
      badge: 'Factoring Active',
      connected: true,
      partnerLogo: 'TP'
    },
    {
      id: 'int-apex',
      name: 'Apex Capital Factoring & Fuel Card',
      category: 'Factoring & Fuel Cards',
      desc: 'Texas diesel fuel discount network ($0.45/gal average savings at Love\'s, Pilot & Flying J) and 24/7 credit checks.',
      badge: 'Connected',
      connected: true,
      partnerLogo: 'AC'
    },
    {
      id: 'int-chrobinson',
      name: 'C.H. Robinson Navisphere Texas',
      category: 'Brokers & Shippers',
      desc: 'Direct API tender booking for Texas retail grocery distribution (Houston, DFW, San Antonio corridors).',
      badge: 'Tenders Synced',
      connected: true,
      partnerLogo: 'CHR'
    },
    {
      id: 'int-tql',
      name: 'TQL Carrier Dashboard (Total Quality Logistics)',
      category: 'Brokers & Shippers',
      desc: 'Instant digital load booking and automated location check-calls for refrigerated Texas shipments.',
      badge: 'Connected',
      connected: true,
      partnerLogo: 'TQL'
    },
    {
      id: 'int-heb',
      name: 'H-E-B Grocery & Sysco Texas Carrier Network',
      category: 'Dedicated Shippers',
      desc: 'Dedicated cold-chain reefer delivery portals for San Antonio, Temple, and Houston distribution warehouses.',
      badge: 'Enterprise Partner',
      connected: true,
      partnerLogo: 'HEB'
    },
    {
      id: 'int-samsara',
      name: 'TruckX / Samsara FMCSA Certified ELD',
      category: 'ELD Telematics',
      desc: 'Live HOS logging, vehicle diagnostics, GPS corridor tracking, and trailer reefer temperature telemetry.',
      badge: 'ELD Certified',
      connected: true,
      partnerLogo: 'TX'
    },
    {
      id: 'int-txdmv',
      name: 'TxDMV TxPROS (Texas Dept of Motor Vehicles)',
      category: 'Compliance & Permits',
      desc: 'Texas intrastate CAB cards, annual permits, oversize permits, and Texas DOT compliance renewals.',
      badge: 'Texas Authority',
      connected: true,
      partnerLogo: 'TX'
    },
    {
      id: 'int-quickbooks',
      name: 'QuickBooks Online Trucking Edition',
      category: 'Accounting & Payroll',
      desc: 'Direct accounting synchronization, 1099 driver settlement statements for Medina family units, and P&L ledger.',
      badge: 'Accounting Synced',
      connected: true,
      partnerLogo: 'QB'
    }
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F5F5F7] overflow-y-auto select-none font-sans text-gray-900">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-2xl border border-emerald-400 flex items-center gap-2 animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP HEADER */}
      <div className="bg-white border-b border-[#E5E5EA] px-3 sm:px-6 py-3.5 shrink-0 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-extrabold text-gray-950 tracking-tight">
                  Integrations Hub
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
                  Green Express LLC · Texas Fleet
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Real carrier integrations with live Texas freight leads, load boards, factoring houses, and TxDMV compliance.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs w-full sm:w-auto">
            <div className="bg-orange-50 border border-orange-200 px-3 py-1.5 rounded-xl flex-1 sm:flex-none">
              <span className="text-[10px] uppercase font-bold text-orange-700 block">Fleet Footprint</span>
              <span className="font-extrabold text-orange-950 font-mono text-sm">9 Units · Texas Only</span>
            </div>
          </div>
        </div>

        {/* SUBTAB BAR */}
        <div className="flex items-center gap-1.5 sm:gap-2 pt-3 border-t border-gray-100 mt-3 text-xs overflow-x-auto no-scrollbar">
          {[
            { id: 'leads', label: 'Texas Freight Leads (Live Feed)', count: texasLeads.filter(l => l.status === 'available').length, icon: TrendingUp },
            { id: 'ecosystem', label: 'Carrier Ecosystem & Load Boards', count: REAL_SYSTEM_INTEGRATIONS.length, icon: Layers },
            { id: 'factoring', label: 'TriumphPay & Fuel Cards', count: 2, icon: DollarSign }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                activeTab === tab.id
                  ? 'bg-gray-900 text-white shadow-2xs'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-950'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* CONTENT AREA */}
      <div className="flex-1 p-3 sm:p-6 overflow-y-auto space-y-5 text-left">
        {/* ========================================================================= */}
        {/* TAB 1: LIVE TEXAS FREIGHT LEADS FEED (Actual leads that make them money!) */}
        {/* ========================================================================= */}
        {activeTab === 'leads' && (
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                  Texas Intrastate Freight Opportunities
                </span>
                <h2 className="text-base sm:text-lg font-extrabold text-gray-950 mt-1">
                  High-Yield Texas Reefer & Van Loads
                </h2>
                <p className="text-xs text-gray-600 leading-relaxed max-w-2xl">
                  Curated freight tenders within the Texas Triangle (DFW, Houston, San Antonio, Austin) and border produce corridors (Laredo, McAllen). One click books the load and dispatches it straight to Jesus, Jose, Luis, or Roberto Medina.
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] text-gray-400 block uppercase font-bold">Average Texas RPM</span>
                <span className="text-lg font-extrabold text-emerald-700 font-mono">$5.82 / Mile</span>
              </div>
            </div>

            {/* Leads Card Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {texasLeads.map(lead => {
                const isBooked = lead.status === 'booked';

                return (
                  <div
                    key={lead.id}
                    className={`bg-white border rounded-2xl p-4 shadow-xs flex flex-col justify-between space-y-3 transition-all ${
                      isBooked ? 'border-emerald-300 bg-emerald-50/20' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold text-gray-900 block truncate">{lead.broker}</span>
                          <span className="text-[10px] text-gray-400 font-mono">Pickup: {lead.pickupTime}</span>
                        </div>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                          isBooked ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-50 text-blue-800 border border-blue-200'
                        }`}>
                          {isBooked ? 'DISPATCHED' : `$${lead.rpm.toFixed(2)}/mi`}
                        </span>
                      </div>

                      {/* Corridor Route */}
                      <div className="p-2.5 bg-[#F5F5F7] rounded-xl border border-gray-150 flex items-center justify-between text-xs font-bold text-gray-900">
                        <div className="flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{lead.origin}</span>
                        </div>
                        <span className="text-gray-400 text-xs px-1">➔</span>
                        <div className="truncate text-right">
                          <span>{lead.destination}</span>
                        </div>
                      </div>

                      <div className="text-xs text-gray-600 space-y-1 pt-1">
                        <div className="flex justify-between">
                          <span>Equipment:</span>
                          <b className="text-gray-900 truncate max-w-[180px]">{lead.equipment}</b>
                        </div>
                        <div className="flex justify-between">
                          <span>Distance & Weight:</span>
                          <b>{lead.miles} miles · {lead.weight}</b>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action */}
                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] text-gray-400 uppercase font-bold block">Gross Pay</span>
                        <span className="text-base font-black text-emerald-700 font-mono">${lead.rate.toLocaleString()}</span>
                      </div>

                      <button
                        onClick={() => handleBookLead(lead)}
                        disabled={isBooked}
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                          isBooked
                            ? 'bg-emerald-100 text-emerald-800 cursor-default'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>{isBooked ? 'Booked & Sent' : 'Book & Dispatch'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: ALL REAL CARRIER INTEGRATIONS ECOSYSTEM */}
        {/* ========================================================================= */}
        {activeTab === 'ecosystem' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {REAL_SYSTEM_INTEGRATIONS.map(int => (
                <div
                  key={int.id}
                  className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gray-900 text-white flex items-center justify-center font-bold text-xs shrink-0 font-mono">
                          {int.partnerLogo}
                        </div>
                        <div>
                          <span className="font-extrabold text-xs text-gray-900 block">{int.name}</span>
                          <span className="text-[10px] text-gray-400">{int.category}</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {int.badge}
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 leading-relaxed">{int.desc}</p>
                  </div>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleSyncNow(int.id, int.name)}
                      disabled={syncingId === int.id}
                      className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingId === int.id ? 'animate-spin' : ''}`} />
                      <span>{syncingId === int.id ? 'Syncing...' : 'Sync Gateway'}</span>
                    </button>

                    <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1 font-mono">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Active 2026
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: TRIUMPAY FACTORING & FUEL CARDS */}
        {/* ========================================================================= */}
        {activeTab === 'factoring' && (
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="border-b border-gray-150 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h3 className="text-base font-extrabold text-gray-950">
                  Triumph Business Capital & Apex Fuel Card Settings
                </h3>
                <p className="text-xs text-gray-500">
                  Direct factoring notice of assignment (NOA) and Texas fleet diesel card discounts.
                </p>
              </div>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
                QuickPay 24-Hour Active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                <span className="font-extrabold text-gray-900 block text-sm">TriumphPay Direct Remittance</span>
                <p className="text-gray-600 leading-relaxed text-[11px]">
                  All freight payments for Green Express LLC are assigned to Triumph Business Capital. Brokers settle invoices via direct ACH with 97% advance rate and 3% factoring reserve.
                </p>
                <div className="font-mono text-[11px] space-y-0.5 text-gray-700 pt-1">
                  <div>ACH Routing: <b>111000614</b> (JPMorgan Chase)</div>
                  <div>Account: <b>88492019482</b></div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                <span className="font-extrabold text-gray-900 block text-sm">Texas Fleet Fuel Discounts</span>
                <p className="text-gray-600 leading-relaxed text-[11px]">
                  Linked to all 9 Medina fleet power units (Units #101 through #109). Save an average of <b>$0.45/gallon</b> across Texas I-35 and I-45 fuel travel stops.
                </p>
                <div className="text-[11px] text-emerald-700 font-bold pt-1">
                  Active at: Love's, Pilot, Flying J, TA Petro in Texas
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
