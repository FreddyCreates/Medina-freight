import React, { useState } from 'react';
import { FleetDriver } from '../../types';
import { 
  ShieldCheck, 
  User, 
  KeyRound, 
  CheckCircle2, 
  X, 
  Truck, 
  Sparkles, 
  ArrowRight, 
  Lock,
  BadgeCheck,
  Building2,
  Phone,
  Mail
} from 'lucide-react';

interface ClaimAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  drivers: FleetDriver[];
  claimedDriverId: string | null;
  onClaimDriver: (driverId: string) => void;
}

export const ClaimAccountModal: React.FC<ClaimAccountModalProps> = ({
  isOpen,
  onClose,
  drivers,
  claimedDriverId,
  onClaimDriver,
}) => {
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(claimedDriverId || (drivers[0]?.id || null));
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [claimedAnimation, setClaimedAnimation] = useState(false);

  if (!isOpen) return null;

  const selectedDriver = drivers.find(d => d.id === selectedDriverId) || drivers[0];
  const isCurrentlyClaimed = claimedDriverId === selectedDriver?.id;

  const handleSelectDriver = (driverId: string) => {
    setSelectedDriverId(driverId);
    setEnteredPin('');
    setPinError('');
  };

  const handleConfirmClaim = (bypassPin = false) => {
    if (!selectedDriver) return;

    if (!bypassPin && selectedDriver.pinCode && enteredPin !== selectedDriver.pinCode) {
      setPinError(`Incorrect PIN code. Expected PIN: ${selectedDriver.pinCode}`);
      return;
    }

    setPinError('');
    onClaimDriver(selectedDriver.id);
    setClaimedAnimation(true);
    setTimeout(() => {
      setClaimedAnimation(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-100 dark:border-gray-800 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white flex items-center justify-between shrink-0 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 skew-x-12 pointer-events-none" />
          <div className="flex items-center gap-3 z-10">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-emerald-200 border border-white/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight text-white">Claim Fleet Member Profile</h2>
                <span className="text-[10px] font-semibold bg-emerald-500/30 text-emerald-100 px-2 py-0.5 rounded-full border border-emerald-400/30">
                  Green Express LLC
                </span>
              </div>
              <p className="text-xs text-emerald-100/90 mt-0.5">
                Identify your driver or operator account to activate dispatches & document signatures
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 transition-colors z-10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Claimed Success Banner */}
          {claimedAnimation && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center gap-3 animate-in fade-in zoom-in-95 duration-200">
              <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                  Profile Activated: {selectedDriver?.name}
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Connected as active Green Express LLC operator. Your dispatches, notes & signatures are linked.
                </p>
              </div>
            </div>
          )}

          {/* Driver Selection Grid */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Select Fleet Member (Medina Family Roster)
              </label>
              <span className="text-xs text-gray-500 font-mono">
                5 Drivers Registered
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {drivers.map((driver) => {
                const isSelected = selectedDriverId === driver.id;
                const isClaimed = claimedDriverId === driver.id;

                return (
                  <button
                    key={driver.id}
                    onClick={() => handleSelectDriver(driver.id)}
                    className={`p-3.5 rounded-xl text-left border transition-all cursor-pointer relative flex flex-col justify-between ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20 shadow-xs'
                        : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 bg-white dark:bg-gray-800/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-9 h-9 rounded-lg ${driver.avatarBg || 'bg-emerald-600'} text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs`}>
                          {driver.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
                            <span>{driver.name}</span>
                            {isClaimed && (
                              <span title="Active Claimed Account">
                                <BadgeCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-gray-500 font-medium">
                            {driver.role}
                          </div>
                        </div>
                      </div>

                      {isClaimed && (
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded-md shrink-0">
                          ACTIVE
                        </span>
                      )}
                    </div>

                    <div className="pt-2 border-t border-gray-100 dark:border-gray-700/60 flex items-center justify-between text-[11px] text-gray-600 dark:text-gray-400 font-mono">
                      <span className="flex items-center gap-1">
                        <Truck className="w-3 h-3 text-gray-400" />
                        <span>Unit #{driver.assignedTruckNumber}</span>
                      </span>
                      <span>{driver.equipmentType || '53ft Dry Van'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Profile Details & PIN Entry */}
          {selectedDriver && (
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-800 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${selectedDriver.avatarBg || 'bg-emerald-600'} text-white flex items-center justify-center font-extrabold text-sm shadow-xs`}>
                    {selectedDriver.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                      {selectedDriver.name} · {selectedDriver.truckNumber}
                    </h3>
                    <p className="text-xs text-gray-500 font-mono">
                      CDL #{selectedDriver.cdlNumber} ({selectedDriver.cdlState}) · HOS: {selectedDriver.hOSRemainingHours}h remaining
                    </p>
                  </div>
                </div>

                <span className={`text-xs px-2.5 py-1 rounded-lg font-medium border ${
                  isCurrentlyClaimed 
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-200' 
                    : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300'
                }`}>
                  {isCurrentlyClaimed ? '✓ Claimed by You' : 'Unclaimed on this device'}
                </span>
              </div>

              {/* PIN Code Verification Field */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Driver PIN Verification Code (Default: {selectedDriver.pinCode || '1060'})</span>
                </label>
                
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type="password"
                      maxLength={6}
                      placeholder={`Enter 4-digit PIN (e.g. ${selectedDriver.pinCode || '1060'})`}
                      value={enteredPin}
                      onChange={(e) => {
                        setEnteredPin(e.target.value);
                        setPinError('');
                      }}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl text-sm font-mono tracking-widest text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <Lock className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
                  </div>

                  <button
                    onClick={() => setEnteredPin(selectedDriver.pinCode || '1060')}
                    className="px-3 py-2.5 rounded-xl bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 text-xs font-medium cursor-pointer transition-colors shrink-0"
                    title="Auto-fill PIN for fast switching"
                  >
                    Auto-Fill PIN
                  </button>
                </div>

                {pinError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400 font-medium mt-1.5">
                    {pinError}
                  </p>
                )}
              </div>

              {/* Quick Contact Specs */}
              <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-400 font-mono pt-1">
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span className="truncate">{selectedDriver.phone}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span className="truncate">{selectedDriver.email}</span>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between shrink-0">
          <button
            onClick={() => handleConfirmClaim(true)}
            className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>1-Tap Instant Claim (Bypass PIN)</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              onClick={() => handleConfirmClaim(false)}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isCurrentlyClaimed ? 'Re-Confirm Claimed Profile' : `Claim Account (${selectedDriver?.name.split(' ')[0]})`}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
