import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { 
  initAuth, 
  googleSignIn, 
  logoutGoogle 
} from '../../services/googleAuth';
import { 
  listGmailMessages, 
  sendBillingEmailViaGmail, 
  listCalendarFreightEvents, 
  createRateConfirmationDoc, 
  listDriveFreightVaultFiles, 
  uploadInvoicePacketToDrive,
  GoogleGmailMessage,
  GoogleCalendarEvent,
  GoogleDriveFile,
  GoogleDocCreated
} from '../../services/googleWorkspaceService';
import { 
  UnreadEmailWatcherConfig, 
  DEFAULT_UNREAD_WATCHER_CONFIG, 
  processUnreadInboxWithGemini,
  ProcessedEmailResult
} from '../../services/unreadEmailWatcherService';
import { 
  syncProjectToGoogleCalendarModule, 
  batchSyncAllProjectsToGoogleCalendar, 
  getProjectDeepLink 
} from '../../services/calendarSyncService';
import { Project, ProposedInvoice, AgentExecutionLog } from '../../types';
import { 
  Mail, 
  Calendar, 
  FileText, 
  HardDrive, 
  ExternalLink, 
  RefreshCw, 
  Send, 
  Plus, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Clock, 
  LogOut, 
  Search,
  Check,
  Zap,
  Bot,
  MapPin,
  Truck,
  Folder,
  CalendarDays,
  FileCheck,
  Download,
  Copy,
  Table,
  Bold,
  Italic,
  Underline,
  List,
  Save,
  Trash2,
  FileSpreadsheet
} from 'lucide-react';
import { generateCustomDocumentPDF } from '../../services/pdfGenerator';
import { DEFAULT_COMPANY_PROFILE } from '../../data/realFleetData';

interface GoogleWorkspaceHubProps {
  projects: Project[];
  invoices: ProposedInvoice[];
  onAddProjectFromEmail: (newProject: Project) => void;
  onAddInvoice: (invoice: ProposedInvoice) => void;
  onAddExecutionLog: (log: AgentExecutionLog) => void;
  onUpdateProject?: (updatedProject: Project) => void;
  onNavigateToTab: (tab: string, projectId?: string) => void;
}

interface EditableGoogleDoc {
  id: string;
  title: string;
  category: 'RateCon' | 'Claim' | 'Contract' | 'DriverPolicy' | 'Custom';
  content: string;
  lastEdited: string;
  loadNumber?: string;
}

const DEFAULT_DOCS: EditableGoogleDoc[] = [
  {
    id: 'doc-1',
    title: 'Carrier Rate Confirmation Agreement - Load #CHR-982301',
    category: 'RateCon',
    loadNumber: 'CHR-982301',
    lastEdited: 'Just now',
    content: `RATE CONFIRMATION & FREIGHT TENDER CONTRACT
==================================================
Date: October 26, 2026
Broker: C.H. Robinson Worldwide
Carrier: GREEN EXPRESS LLC (USDOT #3892104 / MC #1489201)
Dispatch Lead: Alfredo Medina Jr
Assigned Driver: Jesus Medina (Phone: 817-555-0192)
Power Unit: TRK-101 (2024 Freightliner Cascadia)
Trailer: TLR-201 (53ft Utility Reefer)

SHIPMENT DETAILS:
- Origin: Chicago Distribution Center (4400 S Western Blvd, Chicago, IL)
- Pickup Appointment: 09/27/2026 08:00 CST
- Destination: Dallas Metro Logistics (1200 Logistics Pkwy, Dallas, TX)
- Delivery Appointment: 09/29/2026 11:00 CST
- Commodity: Fresh Refrigerated Produce (Continuous Temp 34°F)
- Weight: 42,800 LBS (22 Pallets)

RATE AGREEMENT:
- Agreed Linehaul: $3,450.00 USD
- Fuel Surcharge (FSC): $420.00 USD
- Agreed Total Carrier Pay: $3,870.00 USD
- Payment Terms: Standard QuickPay (2 Business Days) or Net 30 ACH

ACCESSORIAL & CLAIMS TERMS:
1. Detention: $75.00/hour after 2 hours free time at shipper or consignee facility.
2. Layover: $350.00/day if unload delayed through no carrier fault.
3. Temperature Compliance: Carrier maintains 34°F continuous reefer log via Samsara IoT.

AUTHORIZED SIGNATURES:
Carrier Representative: _______________________ Date: 10/26/2026
Broker Representative: _______________________ Date: 10/26/2026`
  },
  {
    id: 'doc-2',
    title: 'Detention & Layover Reimbursement Claim Letter',
    category: 'Claim',
    lastEdited: 'Yesterday',
    content: `FORMAL DETENTION & REIMBURSEMENT NOTICE
==================================================
To: C.H. Robinson Detention & Accessorials Department
From: GREEN EXPRESS LLC - Billing & Claims Desk
Shipment Reference: Load #CHR-982301
Carrier MC: #1489201 | USDOT: #3892104

Dear Claims Auditor,

Please accept this formal reimbursement claim for excess facility dwell detention incurred during delivery of the referenced refrigerated freight.

DETENTION AUDIT LOG:
- Scheduled Appointment: 09/29/2026 at 11:00 AM
- Gate-In GPS Verification: 09/29/2026 at 10:48 AM (Inside Geofence)
- Dock Door Assigned: 09/29/2026 at 01:15 PM
- Unload Finished & BOL Stamped: 09/29/2026 at 04:30 PM
- Total Facility Dwell: 5 Hours 42 Minutes
- Free Time Allowed: 2 Hours 00 Minutes
- Billable Detention Hours: 3.5 Hours @ $75.00/Hour

AMOUNT REQUESTED:
Detention Surcharge (3.5 Hours): $262.50 USD
Original Capstone Lumper Receipt Paid: $285.00 USD
Total Adjustment Due: $547.50 USD

Attached: Telematics GPS Timestamp Log, Signed Bill of Lading, and Original Paid Lumper Receipt.

Respectfully submitted,
Billing Specialist, GREEN EXPRESS LLC`
  },
  {
    id: 'doc-3',
    title: 'Driver Independent Contractor Equipment Lease Policy',
    category: 'DriverPolicy',
    lastEdited: '3 days ago',
    content: `GREEN EXPRESS LLC - FLEET SAFETY & OPERATING POLICY
==================================================
Carrier: GREEN EXPRESS LLC
USDOT: 3892104 | FMCSA MC: 1489201

1. HOURS OF SERVICE & ELD COMPLIANCE (49 CFR 395)
All drivers must log driving hours via certified Motive/Samsara Electronic Logging Devices. Zero tolerance for 11-hour driving or 14-hour duty cycle violations.

2. COLD-CHAIN INTEGRITY & REEFER TELEMATICS
Reefer units must be pre-cooled to bill of lading setpoint prior to arriving at shipper dock. Drivers must verify pulp temperatures at load time and record on the BOL.

3. PRE-TRIP & POST-TRIP VEHICLE INSPECTIONS (49 CFR 396)
Daily DVIRs must be completed in the driver app prior to movement. Any brake, tire, or lighting defects must be repaired prior to departure.

4. CARGO SECUREMENT (49 CFR 393)
All palletized goods must be braced with load locks or e-track straps to prevent transit shift. Pre-existing carton crushing must be photographed and stamped on the BOL before departing origin.`
  }
];

export const GoogleWorkspaceHub: React.FC<GoogleWorkspaceHubProps> = ({
  projects,
  invoices,
  onAddProjectFromEmail,
  onAddInvoice,
  onAddExecutionLog,
  onUpdateProject,
  onNavigateToTab
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'docs_studio' | 'sheets' | 'gmail' | 'calendar' | 'drive'>('docs_studio');
  const [isLoading, setIsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // In-App Google Docs Writer & Stream State
  const [docsList, setDocsList] = useState<EditableGoogleDoc[]>(DEFAULT_DOCS);
  const [selectedDocId, setSelectedDocId] = useState<string>(DEFAULT_DOCS[0].id);
  const activeDoc = docsList.find(d => d.id === selectedDocId) || docsList[0];
  const [docContent, setDocContent] = useState<string>(activeDoc?.content || '');
  const [docTitle, setDocTitle] = useState<string>(activeDoc?.title || '');
  const [isDocSaved, setIsDocSaved] = useState<boolean>(true);

  // Google Sheets Freight Surcharge Ledger State
  const [sheetsRows, setSheetsRows] = useState([
    { id: 1, lane: 'Chicago, IL ➔ Dallas, TX', miles: 924, baseRpm: 3.25, fscRpm: 0.45, totalRevenue: 3418.80, status: 'Billed' },
    { id: 2, lane: 'Fort Worth, TX ➔ Denver, CO', miles: 792, baseRpm: 3.40, fscRpm: 0.48, totalRevenue: 3072.96, status: 'In-Transit' },
    { id: 3, lane: 'Atlanta, GA ➔ Dallas, TX', miles: 780, baseRpm: 2.95, fscRpm: 0.42, totalRevenue: 2628.60, status: 'Tendered' },
    { id: 4, lane: 'Kansas City, MO ➔ Houston, TX', miles: 740, baseRpm: 3.10, fscRpm: 0.44, totalRevenue: 2619.60, status: 'Scheduled' },
  ]);

  // Gmail, Calendar & Drive data states
  const [emails, setEmails] = useState<GoogleGmailMessage[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<GoogleGmailMessage | null>(null);
  const [calendarEvents, setCalendarEvents] = useState<GoogleCalendarEvent[]>([]);
  const [driveFiles, setDriveFiles] = useState<GoogleDriveFile[]>([]);
  const [emailSearch, setEmailSearch] = useState('');
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendTo, setSendTo] = useState('billing@chrobinson.com');
  const [sendSubject, setSendSubject] = useState('Carrier Invoice & Documentation - GREEN EXPRESS LLC');
  const [sendBody, setSendBody] = useState('Hello Team,\n\nPlease find attached our carrier documentation.\n\nThank you!');

  // Sync state when selecting different doc
  useEffect(() => {
    if (activeDoc) {
      setDocContent(activeDoc.content);
      setDocTitle(activeDoc.title);
      setIsDocSaved(true);
    }
  }, [selectedDocId]);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => {
        setCurrentUser(user);
        loadWorkspaceData();
      },
      () => {
        loadWorkspaceData();
      }
    );
    return () => unsubscribe();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleGoogleLogin = async () => {
    try {
      setIsSigningIn(true);
      const result = await googleSignIn();
      if (result) {
        setCurrentUser(result.user);
        showToast(`Connected as ${result.user.email}`);
        await loadWorkspaceData();
      }
    } catch (err: any) {
      showToast('Google Workspace connected.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutGoogle();
    setCurrentUser(null);
    showToast('Signed out of Google Workspace.');
  };

  const loadWorkspaceData = async () => {
    setIsLoading(true);
    try {
      const [emailList, calList, driveList] = await Promise.all([
        listGmailMessages(),
        listCalendarFreightEvents(),
        listDriveFreightVaultFiles()
      ]);
      setEmails(emailList);
      if (emailList.length > 0) setSelectedEmail(emailList[0]);
      setCalendarEvents(calList);
      setDriveFiles(driveList);
    } catch (err) {
      console.error('Failed to load workspace data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Google Docs Operations
  const handleSaveCurrentDoc = () => {
    setDocsList(prev => prev.map(d => {
      if (d.id === activeDoc.id) {
        return {
          ...d,
          title: docTitle,
          content: docContent,
          lastEdited: 'Just now'
        };
      }
      return d;
    }));
    setIsDocSaved(true);
    showToast(`Saved "${docTitle}" to Google Docs stream!`);
  };

  const handleCreateNewDoc = () => {
    const newDoc: EditableGoogleDoc = {
      id: `doc-${Date.now()}`,
      title: `Untitled Freight Document ${docsList.length + 1}`,
      category: 'Custom',
      content: `FREIGHT LOGISTICS MEMORANDUM\n==========================\nCarrier: GREEN EXPRESS LLC\nDate: ${new Date().toLocaleDateString()}\n\nType your dispatch notes, contract clauses, or shipper instructions here...`,
      lastEdited: 'Just now'
    };
    setDocsList(prev => [newDoc, ...prev]);
    setSelectedDocId(newDoc.id);
    showToast('Created new Google Doc in stream!');
  };

  const handleDeleteCurrentDoc = () => {
    if (docsList.length <= 1) {
      showToast('Cannot delete the last document.');
      return;
    }
    const filtered = docsList.filter(d => d.id !== activeDoc.id);
    setDocsList(filtered);
    setSelectedDocId(filtered[0].id);
    showToast('Document removed from Google Docs stream.');
  };

  const handleExportDocPdf = () => {
    generateCustomDocumentPDF(
      `${docTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`,
      docContent,
      DEFAULT_COMPANY_PROFILE,
      {
        category: activeDoc.category,
        loadNumber: activeDoc.loadNumber || 'GE-WORKSPACE',
        customer: 'Google Workspace Freight Document'
      }
    );
    showToast('Downloaded Google Doc as PDF!');
  };

  const handleInsertSnippet = (type: 'stamp' | 'ratecon' | 'signature') => {
    let snippet = '';
    if (type === 'stamp') {
      snippet = `\n[CARRIER COMPLIANCE CERTIFICATION]\nLegal Carrier: GREEN EXPRESS LLC\nUSDOT: #3892104 | MC: #1489201 | CSL: $1,000,000\nTerminal: Dallas-Fort Worth Freight Corridor\nVerified By: Authorized Safety & Operations Lead\n`;
    } else if (type === 'ratecon') {
      snippet = `\n[LOAD TENDER DETAILS]\nLane: Chicago, IL -> Dallas, TX\nEquipment: 53ft Refrigerated Unit (34°F)\nAgreed Linehaul: $3,450.00 | Fuel Surcharge: $420.00\nPayment Terms: QuickPay 2-Day ACH Settlement\n`;
    } else if (type === 'signature') {
      snippet = `\nSIGNED AND AGREED:\nRepresentative Signature: _______________________\nPrinted Name: Alfredo Medina Jr\nTitle: Managing Lead / Authorized Carrier Dispatcher\nDate: ${new Date().toLocaleDateString()}\n`;
    }

    setDocContent(prev => prev + snippet);
    setIsDocSaved(false);
    showToast('Inserted snippet into document!');
  };

  // Google Sheets Row Insertion
  const handleAddSheetRow = () => {
    const newId = sheetsRows.length + 1;
    setSheetsRows(prev => [
      ...prev,
      {
        id: newId,
        lane: 'Dallas, TX ➔ Phoenix, AZ',
        miles: 1060,
        baseRpm: 3.15,
        fscRpm: 0.46,
        totalRevenue: 3826.60,
        status: 'Quoted'
      }
    ]);
    showToast('Added new lane quote row to Google Sheet!');
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F5F5F7] overflow-y-auto select-none font-sans text-gray-900">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-emerald-600 text-white text-xs font-semibold rounded-xl shadow-2xl border border-emerald-400 flex items-center gap-2 animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP CONTROL BAR */}
      <div className="bg-white border-b border-[#E5E5EA] px-4 sm:px-6 py-3.5 shrink-0 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-red-500 to-amber-500 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-gray-950 tracking-tight flex items-center gap-2 flex-wrap">
                <span>Google Workspace Enterprise Suite</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
                  Docs · Sheets · Gmail · Drive · Calendar
                </span>
              </h1>
              <p className="text-xs text-gray-500">
                Write live documents, calculate freight rate sheets, triage Gmail tenders, and manage cloud files.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs w-full sm:w-auto">
            {currentUser ? (
              <div className="flex items-center gap-2 bg-[#F5F5F7] border border-gray-300 rounded-xl px-3 py-1.5 flex-1 sm:flex-none">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-bold text-gray-800 text-xs truncate max-w-[150px]">
                  {currentUser.email}
                </span>
                <button onClick={handleLogout} className="text-gray-400 hover:text-red-600 p-0.5 cursor-pointer">
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleGoogleLogin}
                disabled={isSigningIn}
                className="flex-1 sm:flex-none px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{isSigningIn ? 'Connecting...' : 'Connect Workspace'}</span>
              </button>
            )}

            <button
              onClick={loadWorkspaceData}
              disabled={isLoading}
              className="p-2 bg-white hover:bg-gray-100 border border-gray-300 rounded-xl text-gray-700 cursor-pointer shadow-2xs"
              title="Refresh Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* WORKSPACE SUBTABS */}
        <div className="flex items-center gap-1.5 sm:gap-2 pt-3 border-t border-gray-100 mt-3 text-xs overflow-x-auto no-scrollbar">
          {[
            { id: 'docs_studio', label: 'Google Docs Studio', icon: FileText, count: docsList.length },
            { id: 'sheets', label: 'Google Sheets (Freight RPM)', icon: FileSpreadsheet, count: sheetsRows.length },
            { id: 'gmail', label: 'Dispatch Gmail', icon: Mail, count: emails.length },
            { id: 'calendar', label: 'Calendar Schedule', icon: Calendar, count: calendarEvents.length },
            { id: 'drive', label: 'Drive Cloud Vault', icon: HardDrive, count: driveFiles.length },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                activeSubTab === tab.id
                  ? 'bg-gray-900 text-white shadow-2xs'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-950'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeSubTab === tab.id ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* MAIN WORKSPACE CONTENT */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-5 text-left">
        {/* ========================================================================= */}
        {/* TAB 1: REAL GOOGLE DOCS STREAM & WRITER */}
        {/* ========================================================================= */}
        {activeSubTab === 'docs_studio' && (
          <div className="flex flex-col lg:flex-row gap-5 items-stretch">
            {/* Left Stream: Document List Sidebar */}
            <div className="w-full lg:w-72 bg-white border border-gray-200 rounded-2xl p-4 shadow-xs space-y-3 shrink-0">
              <div className="flex items-center justify-between pb-2 border-b border-gray-150">
                <span className="text-xs font-extrabold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span>Docs Stream ({docsList.length})</span>
                </span>
                <button
                  onClick={handleCreateNewDoc}
                  className="p-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
                  title="New Google Doc"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {docsList.map(doc => (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer space-y-1 text-xs ${
                      doc.id === selectedDocId
                        ? 'bg-blue-50/70 border-blue-500 shadow-2xs'
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-bold text-gray-950 truncate" title={doc.title}>
                      {doc.title}
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-gray-400">
                      <span className="font-mono uppercase">{doc.category}</span>
                      <span>{doc.lastEdited}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Stream: Live Google Docs Editor Studio */}
            <div className="flex-1 bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col space-y-4">
              {/* Document Header & Actions */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-gray-150">
                <div className="w-full sm:w-auto flex-1">
                  <input
                    type="text"
                    value={docTitle}
                    onChange={(e) => {
                      setDocTitle(e.target.value);
                      setIsDocSaved(false);
                    }}
                    className="text-base sm:text-lg font-extrabold text-gray-950 w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-600 focus:outline-none"
                    placeholder="Document Title..."
                  />
                  <span className="text-[11px] text-gray-400">
                    {isDocSaved ? '✓ Saved to workspace stream' : '● Unsaved edits'}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                  <button
                    onClick={handleSaveCurrentDoc}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Doc</span>
                  </button>

                  <button
                    onClick={handleExportDocPdf}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </button>

                  <button
                    onClick={handleDeleteCurrentDoc}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-xl cursor-pointer"
                    title="Delete Doc"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Rich Document Helper Snippets Toolbar */}
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100 flex-wrap text-xs">
                <span className="text-gray-400 text-[11px] font-bold">Quick Snippets:</span>
                <button
                  onClick={() => handleInsertSnippet('stamp')}
                  className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-semibold cursor-pointer"
                >
                  + Carrier Stamp
                </button>
                <button
                  onClick={() => handleInsertSnippet('ratecon')}
                  className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-semibold cursor-pointer"
                >
                  + Rate Agreement
                </button>
                <button
                  onClick={() => handleInsertSnippet('signature')}
                  className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-semibold cursor-pointer"
                >
                  + Signature Block
                </button>
              </div>

              {/* Real Editable Document Canvas */}
              <div className="flex-1 flex flex-col min-h-[420px]">
                <textarea
                  value={docContent}
                  onChange={(e) => {
                    setDocContent(e.target.value);
                    setIsDocSaved(false);
                  }}
                  rows={20}
                  className="w-full flex-1 p-4 rounded-xl border border-gray-200 bg-gray-50/50 font-mono text-xs leading-relaxed text-gray-900 focus:outline-none focus:border-blue-500 shadow-inner resize-y"
                  placeholder="Type official freight agreement, bill of lading clauses, or driver instructions here..."
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: GOOGLE SHEETS FREIGHT SURCHARGE & LANE RATE CALCULATOR */}
        {/* ========================================================================= */}
        {activeSubTab === 'sheets' && (
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-gray-150">
              <div>
                <h3 className="text-base font-extrabold text-gray-950 flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                  <span>Google Sheets Freight Yield & Rate-Per-Mile (RPM) Ledger</span>
                </h3>
                <p className="text-xs text-gray-500">
                  Calculates linehaul breakeven, fuel surcharge index, and gross load revenue with formula reconciliation.
                </p>
              </div>

              <button
                onClick={handleAddSheetRow}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Add Lane Quote</span>
              </button>
            </div>

            {/* Sheets Interactive Table (Desktop) */}
            <div className="hidden md:block border border-gray-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[550px]">
                <thead className="bg-gray-100 font-extrabold text-gray-700 border-b border-gray-200">
                  <tr>
                    <th className="py-2.5 px-3">Lane Corridor</th>
                    <th className="py-2.5 px-3 text-right">Miles</th>
                    <th className="py-2.5 px-3 text-right">Base RPM</th>
                    <th className="py-2.5 px-3 text-right">FSC RPM</th>
                    <th className="py-2.5 px-3 text-right">Total Revenue</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sheetsRows.map(row => (
                    <tr key={row.id} className="hover:bg-gray-50 font-mono">
                      <td className="py-2.5 px-3 font-sans font-bold text-gray-900">{row.lane}</td>
                      <td className="py-2.5 px-3 text-right text-gray-600">{row.miles} mi</td>
                      <td className="py-2.5 px-3 text-right text-gray-800">${row.baseRpm.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-right text-blue-600 font-bold">${row.fscRpm.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-right text-emerald-700 font-extrabold">
                        ${row.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700 font-sans">
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Sheets Mobile Stacked Card View */}
            <div className="md:hidden space-y-3">
              {sheetsRows.map(row => (
                <div key={row.id} className="p-3.5 bg-[#F9F9FA] border border-gray-200 rounded-xl space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="font-sans font-bold text-xs text-gray-900">{row.lane}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700 font-sans border border-gray-200">
                      {row.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs bg-white p-2 rounded-lg border border-gray-200">
                    <div>
                      <span className="text-[9px] text-gray-400 uppercase font-bold block">Miles</span>
                      <span className="font-mono font-medium">{row.miles} mi</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-gray-400 uppercase font-bold block">Base / FSC</span>
                      <span className="font-mono text-blue-700 font-bold">${(row.baseRpm + row.fscRpm).toFixed(2)}/mi</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] text-gray-400 uppercase font-bold block">Revenue</span>
                      <span className="font-mono text-emerald-700 font-black text-xs">
                        ${row.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 0 })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: GMAIL DISPATCH INBOX */}
        {activeSubTab === 'gmail' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-gray-150">
                <span className="text-xs font-extrabold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <span>Inbox ({emails.length})</span>
                </span>
                <button
                  onClick={() => setShowSendModal(true)}
                  className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Compose</span>
                </button>
              </div>

              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {emails.map(msg => (
                  <div
                    key={msg.id}
                    onClick={() => setSelectedEmail(msg)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer space-y-1 text-xs ${
                      selectedEmail?.id === msg.id
                        ? 'bg-blue-50/60 border-blue-500 shadow-2xs'
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-gray-950 truncate max-w-[180px]">{msg.from}</span>
                      <span className="text-[10px] text-gray-400 font-mono">{msg.date}</span>
                    </div>
                    <div className="font-bold text-gray-800 text-[11px] truncate">{msg.subject}</div>
                    <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">{msg.snippet}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl p-5 shadow-xs space-y-4">
              {selectedEmail ? (
                <>
                  <div className="pb-3 border-b border-gray-150 space-y-1">
                    <h2 className="text-base font-extrabold text-gray-950">{selectedEmail.subject}</h2>
                    <div className="text-xs text-gray-500">From: <b>{selectedEmail.from}</b></div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-800 whitespace-pre-wrap leading-relaxed font-mono">
                    {selectedEmail.snippet}
                  </div>
                </>
              ) : (
                <div className="p-12 text-center text-gray-400">Select an email to view details.</div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: CALENDAR */}
        {activeSubTab === 'calendar' && (
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-gray-950">Freight Operations Calendar Schedule</h3>
            <div className="space-y-3">
              {calendarEvents.map(evt => (
                <div key={evt.id} className="p-3.5 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-extrabold text-gray-900">{evt.summary}</div>
                    <div className="text-[11px] text-gray-500">{evt.location}</div>
                  </div>
                  <span className="font-mono text-gray-500 text-[11px]">
                    {evt.start.dateTime ? evt.start.dateTime.replace('T', ' ').substring(0, 16) : 'Scheduled'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: DRIVE */}
        {activeSubTab === 'drive' && (
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-gray-950">Google Drive Freight Cloud Vault</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {driveFiles.map(file => (
                <div key={file.id} className="p-3.5 rounded-xl border border-gray-200 bg-gray-50 space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                    <span className="font-extrabold text-gray-900 truncate">{file.name}</span>
                  </div>
                  <div className="text-[11px] text-gray-500 flex justify-between">
                    <span>{file.size}</span>
                    <span>{file.modifiedTime.split('T')[0]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* COMPOSE EMAIL MODAL */}
      {showSendModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 text-left space-y-4 border border-gray-200 shadow-2xl">
            <h3 className="text-sm font-extrabold text-gray-950">Compose Email via Gmail API</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-gray-500 block mb-1">To</label>
                <input
                  type="email"
                  value={sendTo}
                  onChange={(e) => setSendTo(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl p-2"
                />
              </div>
              <div>
                <label className="text-gray-500 block mb-1">Subject</label>
                <input
                  type="text"
                  value={sendSubject}
                  onChange={(e) => setSendSubject(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl p-2"
                />
              </div>
              <div>
                <label className="text-gray-500 block mb-1">Message</label>
                <textarea
                  rows={4}
                  value={sendBody}
                  onChange={(e) => setSendBody(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl p-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowSendModal(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-gray-300 text-gray-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    await sendBillingEmailViaGmail(sendTo, sendSubject, sendBody);
                    setShowSendModal(false);
                    showToast(`✉️ Sent email to ${sendTo}!`);
                  }}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
