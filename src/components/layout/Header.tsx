import React from 'react';
import { Collaborator, WindowsWatcherConfig, CompanyProfile, FleetDriver } from '../../types';
import { 
  Laptop, 
  FileDown, 
  Building2, 
  Calculator, 
  Users, 
  Bot, 
  Globe, 
  ShieldCheck, 
  Cpu,
  HardDrive,
  Sparkles,
  UserCheck,
  UserPlus
} from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  collaborators: Collaborator[];
  windowsConfig: WindowsWatcherConfig;
  companyProfile?: CompanyProfile;
  claimedDriver?: FleetDriver | null;
  onOpenClaimModal?: () => void;
  onOpenWindowsModal: () => void;
  onOpenCompanyModal?: () => void;
  onQuickGeneratePDF: () => void;
  activeAgentsCount: number;
  autoPilotEnabled?: boolean;
  onToggleMobileSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  collaborators,
  windowsConfig,
  companyProfile,
  claimedDriver,
  onOpenClaimModal,
  onOpenWindowsModal,
  onOpenCompanyModal,
  onQuickGeneratePDF,
  activeAgentsCount,
  autoPilotEnabled = true,
  onToggleMobileSidebar,
}) => {
  const activeCollaborators = collaborators.filter(c => c.status === 'active' || c.status === 'in_review');

  return (
    <header className="hidden lg:flex items-center justify-between px-4 sm:px-6 py-2.5 bg-white border-b border-gray-200 sticky top-0 z-40 shrink-0 select-none shadow-xs">
      {/* Zone 1: Desktop Active View Indicator */}
      <div className="flex items-center gap-2">

        {/* Desktop Active View Title Indicator */}
        <div className="hidden lg:flex items-center gap-2">
          <div className="px-3 py-1 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center gap-2 text-xs font-bold text-gray-900 dark:text-gray-100">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              {currentTab === 'gemini-admin' && 'Gemini AI Workspace'}
              {currentTab === 'dashboard' && 'Analytics Dashboard'}
              {currentTab === 'estimates' && 'Freight Estimates & Quotes'}
              {currentTab === 'projects' && 'Dispatch Matrix'}
              {currentTab === 'fleet-drivers' && 'Fleet & Driver Roster'}
              {currentTab === 'billing-pipeline' && 'Billing Pipeline (5-in-1)'}
              {currentTab === 'explorer' && 'Docs & Database Explorer'}
              {currentTab === 'workspace' && 'Google Workspace Suite'}
              {currentTab === 'compliance' && 'Carrier Compliance'}
              {currentTab === 'foundry' && 'Foundry AI Studio'}
              {currentTab === 'api-mcp' && 'API Pro & MCP Gateway'}
            </span>
          </div>
        </div>
      </div>

      {/* Zone 3: Actions */}
      <div className="flex items-center gap-2.5">
        {onOpenClaimModal && (
          <button
            onClick={onOpenClaimModal}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer shadow-xs ${
              claimedDriver
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100'
                : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-800 hover:bg-amber-100 animate-pulse'
            }`}
            title={claimedDriver ? `Claimed as ${claimedDriver.name} (${claimedDriver.truckNumber}) - Click to switch profile` : 'Click to claim your fleet profile'}
          >
            {claimedDriver ? (
              <>
                <div className={`w-5 h-5 rounded-full ${claimedDriver.avatarBg || 'bg-emerald-600'} text-white text-[9px] font-black flex items-center justify-center shrink-0`}>
                  {claimedDriver.name.split(' ').map(n => n[0]).join('')}
                </div>
                <span className="truncate max-w-[110px] sm:max-w-none">
                  {claimedDriver.name.split(' ')[0]} <span className="text-[10px] opacity-75 font-mono">(#{claimedDriver.assignedTruckNumber})</span>
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping hidden sm:inline" />
              </>
            ) : (
              <>
                <UserPlus className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Claim Account</span>
              </>
            )}
          </button>
        )}

        {onOpenCompanyModal && (
          <button
            onClick={onOpenCompanyModal}
            className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer hidden md:flex"
            title="Edit Carrier Authority & Company Profile"
          >
            <Building2 className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
            <span className="hidden lg:inline">Company Profile</span>
          </button>
        )}

        <button
          onClick={onOpenWindowsModal}
          className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-700 text-xs text-gray-800 dark:text-gray-200 transition-colors"
          title="Configure Local Folder Watcher"
        >
          <Laptop className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
          <span>Folder Watcher</span>
        </button>

        <button
          onClick={() => onTabChange('api-mcp')}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200 border border-purple-200 dark:border-purple-800 text-xs font-bold transition-all cursor-pointer shadow-2xs"
          title="Open API Pro & MCP Developer Gateway"
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
          <span>API / MCP</span>
        </button>

        <button
          onClick={onQuickGeneratePDF}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-medium transition-all cursor-pointer shadow-xs"
          title="Export Project Summary Packet (PDF)"
        >
          <FileDown className="w-3.5 h-3.5 text-gray-300" />
          <span className="hidden sm:inline">PDF Packet</span>
        </button>

        <div className="hidden sm:flex items-center -space-x-2 pl-2 border-l border-gray-200 dark:border-gray-700">
          {activeCollaborators.slice(0, 3).map((collab) => (
            <div
              key={collab.id}
              className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-gray-700 bg-gray-200 dark:bg-gray-700 dark:text-gray-200 border border-white dark:border-gray-900"
              title={`${collab.name} (${collab.role}) - ${collab.status}`}
            >
              {collab.initials}
            </div>
          ))}
        </div>
      </div>
    </header>
  );
};
