/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  CreditCard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  FileText, 
  Lock, 
  Unlock, 
  Zap, 
  Coins, 
  Share2,
  Tv, 
  PhoneCall, 
  Lightbulb,
  Sparkles,
  Plus,
  Eye,
  EyeOff,
  UserCheck,
  Smartphone,
  Layers,
  Globe,
  DollarSign,
  Mic,
  MessageSquareCode,
  Volume2
} from 'lucide-react';
import { BankingState, Transaction, VirtualCard } from '../types';

interface DashboardLedgerProps {
  state: BankingState;
  onUpdateCardStatus: (cardId: string, status: 'Active' | 'Frozen') => void;
  onUpdateCardLimit: (cardId: string, limit: number) => void;
  onCreateUSDAccount: () => void;
  onTriggerMockAction: (caption: string) => void;
}

const PRESET_VOICE_COMMANDS = [
  {
    label: "📱 Buy ₦1.5k MTN Data",
    transcript: "Oya buy data bundle for MTN sharp-sharp with 1500 naira",
    pidginCaption: "Pidgin: 'Oya buy mtn data bundle...'"
  },
  {
    label: "💸 Send ₦5k to John",
    transcript: "Transfer 5000 naira to John GTBank boss",
    pidginCaption: "Pidgin: 'Transfer 5k to John GTB...'"
  },
  {
    label: "💳 Lock Dollar Card",
    transcript: "Lock my virtual dollar card sharp-sharp make nobody touch my kpa",
    pidginCaption: "Pidgin: 'Lock my dollar card...'"
  },
  {
    label: "📈 Boost Instagram Views",
    transcript: "Boost my instagram campaign with 5000 views under budget",
    pidginCaption: "Pidgin: 'Boost views...'"
  }
];

const QUICK_ACTIONS = [
  { label: "💰 Show Balance", query: "Show my wallet balance" },
  { label: "🔐 Onboard KYC", query: "Verify my KYC with BVN 22244455561 and NIN 10294857218" },
  { label: "🇺🇸 Create USD Wallet", query: "Create dollar account" },
  { label: "💳 Visa Dollar Card", query: "Create a virtual Visa card with $150 initially funded" },
  { label: "📱 Buy Airtime", query: "Buy ₦1000 MTN airtime" },
  { label: "🪙 Buy 100 USDT", query: "Buy 100 USDT" },
  { label: "📈 Boost TikTok", query: "Boost my tiktok with 2000 followers on tiktok.com/user1" }
];

export default function DashboardLedger({
  state,
  onUpdateCardStatus,
  onUpdateCardLimit,
  onCreateUSDAccount,
  onTriggerMockAction
}: DashboardLedgerProps) {
  const [selectedCardId, setSelectedCardId] = useState<string | null>(
    state.virtualCards.length > 0 ? state.virtualCards[0].id : null
  );
  const [showCVVMap, setShowCVVMap] = useState<Record<string, boolean>>({});
  const [cryptoTradeCoin, setCryptoTradeCoin] = useState<'USDT' | 'BTC' | 'ETH'>('USDT');
  const [cryptoTradeType, setCryptoTradeType] = useState<'buy' | 'sell'>('buy');
  const [cryptoTradeAmount, setCryptoTradeAmount] = useState<string>('50');

  const { wallets, kyc, virtualCards, transactions, cryptoHoldings, socialBoostOrders } = state;
  const activeCard = virtualCards.find(c => c.id === selectedCardId) || virtualCards[0];

  const toggleCVV = (cardId: string) => {
    setShowCVVMap(prev => ({
      ...prev,
      [cardId]: !prev[cardId]
    }));
  };

  const handleCryptoTradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(cryptoTradeAmount);
    if (isNaN(amt) || amt <= 0) return;
    onTriggerMockAction(`${cryptoTradeType} ${amt} ${cryptoTradeCoin}`);
  };

  return (
    <div id="banking-dashboard-container" className="flex-1 bg-slate-900 border border-slate-800/85 text-slate-100 p-6 md:p-8 rounded-3xl shadow-2xl overflow-y-auto max-h-[780px] h-full flex flex-col gap-6 md:gap-8 no-scrollbar">
      
      {/* Dashboard Top Header – Clean, modern, informative spacing */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest bg-emerald-500/10 text-emerald-400 py-1 px-3 rounded-full border border-emerald-500/20">
              Live Digital Ledger
            </span>
            <div className={`w-2 h-2 rounded-full ${kyc.status === 'Verified' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></div>
          </div>
          <h1 className="text-2xl font-extrabold font-sans tracking-tight text-white mt-2 flex items-center gap-2">
            Welcome, <span className="bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">{kyc.fullName}</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1 font-medium">Real-time mock environment linked to approved Nigerian PSP gateways</p>
        </div>

        {/* Level Banner */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${kyc.status === 'Verified' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">Account Status</div>
            <div className="text-xs font-bold flex items-center gap-1.5 text-white">
              {kyc.status === 'Verified' ? 'Tier 3 (Verified Unlimited)' : 'Tier 1 (Pending KYC verification)'}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              {kyc.status === 'Verified' ? `BVN Active (***${kyc.bvn.slice(-4)})` : 'Submit BVN/NIN in chat to unlock'}
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Wallets - Rendered like beautiful premium metallic surfaces */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Naira Wallet */}
        <div className="group bg-gradient-to-br from-[#0c0f17] to-[#040d0c] border border-emerald-950/80 p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between h-44 shadow-lg hover:border-emerald-800/50 transition-all duration-300">
          <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/[0.03] rounded-full filter blur-xl translate-x-8 -translate-y-8 group-hover:bg-emerald-500/[0.05] transition-all duration-700"></div>
          
          <div className="flex justify-between items-start z-10">
            <div>
              <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider text-slate-400">NGN Ledger Wallet</span>
              <div className="text-3xl font-bold font-mono tracking-tight text-emerald-400 mt-2">
                ₦{wallets.NGN.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="bg-emerald-950/60 text-emerald-400 text-[10px] font-extrabold tracking-widest uppercase px-3 py-1 rounded-lg border border-emerald-800/40 font-mono">
              {wallets.NGN.bankName}
            </div>
          </div>

          <div className="flex justify-between items-end border-t border-slate-800/60 pt-4 z-10">
            <div>
              <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Account Number</div>
              <div className="text-xs font-mono font-bold text-slate-200 mt-0.5">{wallets.NGN.accountNumber}</div>
            </div>
            <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/20 font-bold uppercase tracking-widest font-mono">
              {wallets.NGN.verificationStatus}
            </span>
          </div>
        </div>

        {/* Global Dollar Account */}
        <div className="group bg-gradient-to-br from-[#0c121e] to-[#040811] border border-sky-950/80 p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between h-44 shadow-lg hover:border-sky-800/50 transition-all duration-300">
          <div className="absolute top-0 right-0 w-36 h-36 bg-sky-500/[0.03] rounded-full filter blur-xl translate-x-8 -translate-y-8 group-hover:bg-sky-500/[0.05] transition-all duration-700"></div>
          
          <div className="flex justify-between items-start z-10">
            <div>
              <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider text-slate-400">USD Ledger Wallet</span>
              {wallets.USD.accountNumber === 'Not Created' ? (
                <div className="mt-3">
                  <p className="text-slate-450 text-xs leading-normal text-slate-300">Setup partner USD account and unlock remote bills.</p>
                  <button 
                    onClick={onCreateUSDAccount}
                    className="text-sky-400 font-bold hover:text-sky-300 text-xs mt-2 flex items-center gap-1.5 cursor-pointer bg-sky-500/10 p-1.5 px-3 rounded-lg border border-sky-500/20 hover:bg-sky-500/20 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" /> Launch Dollar Account
                  </button>
                </div>
              ) : (
                <div className="text-3xl font-bold font-mono tracking-tight text-sky-400 mt-2">
                  ${wallets.USD.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              )}
            </div>
            <div className="bg-sky-950/60 text-sky-400 text-[10px] font-extrabold tracking-widest uppercase px-3 py-1 rounded-lg border border-sky-850/60 font-mono">
              WAVIE INT'L
            </div>
          </div>

          <div className="flex justify-between items-end border-t border-slate-800/60 pt-4 z-10">
            <div>
              <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">USD Banking Code</div>
              <div className="text-xs font-mono font-bold text-slate-200 mt-0.5">{wallets.USD.accountNumber}</div>
            </div>
            {wallets.USD.accountNumber !== 'Not Created' && (
              <span className="text-[9px] bg-sky-500/10 text-sky-400 px-3 py-1 rounded-full border border-sky-500/20 font-bold uppercase tracking-widest font-mono">
                {wallets.USD.verificationStatus}
              </span>
            )}
          </div>
        </div>

      </div>

      {/* NEW: Playbook Sandbox Control panel – Elegant, visual way to simulate actions quickly */}
      <div id="simulation-triggers-deck" className="bg-[#0b1329] border border-[#1e294b] p-5 rounded-2xl flex flex-col gap-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400 animate-spin [animation-duration:10s]" />
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-100">
              Interactive Dev Playbook & Simulation Aids
            </h3>
          </div>
          <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 py-0.5 px-2 rounded-md font-bold uppercase">
            Click to auto-simulate
          </span>
        </div>

        {/* Quick action triggers */}
        <div className="flex flex-col gap-2">
          <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest flex items-center gap-1">
            <MessageSquareCode className="w-3.5 h-3.5 text-slate-400" />
            Quick Option Triggers
          </span>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_ACTIONS.map((act, i) => (
              <button 
                key={i}
                onClick={() => onTriggerMockAction(act.query)}
                className="bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-300 text-[11px] py-1.5 px-3 rounded-lg font-medium transition cursor-pointer flex items-center gap-1 hover:text-white"
              >
                <span>{act.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Voice Note Simulation buttons */}
        <div className="flex flex-col gap-2 border-t border-slate-850 pt-3">
          <span className="text-[9px] text-slate-450 text-slate-400 font-extrabold uppercase tracking-widest flex items-center gap-1">
            <Volume2 className="w-3.5 h-3.5 text-slate-400" />
            Simulate Pidgin Voice Note Inputs
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {PRESET_VOICE_COMMANDS.map((col, idx) => (
              <button 
                key={idx}
                onClick={() => onTriggerMockAction(`[Voice Note: "${col.transcript}"]`)}
                className="bg-slate-900 border border-slate-800 hover:border-slate-705 p-2 px-3 rounded-xl hover:bg-slate-800 transition flex flex-col text-left justify-center cursor-pointer"
              >
                <div className="flex items-center gap-1.5 font-bold text-xs text-white">
                  <Mic className="w-3.5 h-3.5 text-emerald-450 text-emerald-400 fill-emerald-500/10" />
                  <span>{col.label}</span>
                </div>
                <p className="text-[9px] text-slate-400 truncate mt-0.5 italic">"{col.transcript}"</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid: Virtual Cards & Social Media Boosting */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* USD Card Area (3/5 columns) */}
        <div className="lg:col-span-3 bg-slate-950/60 border border-slate-800/80 p-5 md:p-6 rounded-2xl flex flex-col gap-5 shadow-inner">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#f8fafc] flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-405 text-emerald-400" />
              USD Virtual Card Suite
            </h3>
            {virtualCards.length > 0 && (
              <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 py-1 px-2.5 rounded border border-emerald-500/20 font-bold">
                1 ACTIVE CARD
              </span>
            )}
          </div>

          {virtualCards.length === 0 ? (
            <div className="border border-dashed border-slate-850 p-6 py-10 rounded-xl flex flex-col items-center justify-center text-center gap-4 bg-slate-900/40">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-full text-slate-500">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">No virtual card generated</div>
                <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                  Ask WavieBank on WhatsApp to <span className="text-emerald-400 font-semibold bg-emerald-400/5 px-1 py-0.5 rounded">"Create virtual card with $100"</span>.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              
              {/* Card visual design & Specifications side-by-side */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                
                {/* Physical-like high-fidelity vector card */}
                <div className="md:col-span-12 xl:col-span-5 relative w-full h-[155px] bg-gradient-to-tr from-[#050505] via-[#101918] to-[#122221] rounded-2xl p-5 border border-emerald-950/80 flex flex-col justify-between shadow-2xl text-white font-mono overflow-hidden">
                  
                  {/* Glowing background particles */}
                  <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-28 h-28 bg-emerald-500/10 rounded-full filter blur-xl animate-pulse"></div>
                  
                  <div className="flex justify-between items-start z-15">
                    <span className="text-[8px] font-extrabold uppercase tracking-widest bg-emerald-400/10 text-emerald-400 border border-emerald-500/20 p-1 px-2 rounded font-bold">
                      {activeCard.cardType.toUpperCase()}
                    </span>
                    <span className="text-[8px] tracking-widest font-sans font-extrabold uppercase text-slate-400">
                      Wavie Card
                    </span>
                  </div>

                  {/* Micro Chip & Contactless indicator visuals */}
                  <div className="flex items-center gap-2 z-15">
                    {/* Golden chip mockup */}
                    <div className="w-7 h-5 bg-gradient-to-r from-amber-200 to-amber-450 rounded-md border border-amber-300 flex flex-col justify-around p-1 opacity-90">
                      <div className="h-0.5 bg-black/20"></div>
                      <div className="h-0.5 bg-black/20"></div>
                    </div>
                    {/* Standard Contactless payment symbol */}
                    <svg className="w-4 h-4 text-slate-400 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>

                  {/* Clean readable card numbers */}
                  <div className="text-xs font-bold font-mono tracking-widest text-[#f8fafc] z-15 select-all">
                    {activeCard.cardNumber}
                  </div>

                  <div className="flex justify-between items-end border-t border-slate-850/80 pt-2 z-15">
                    <div>
                      <div className="text-[7px] text-slate-500 uppercase font-sans font-bold">Expiry</div>
                      <div className="text-[9px] font-bold text-slate-200 mt-0.5">{activeCard.expiry}</div>
                    </div>
                    <div>
                      <div className="text-[7px] text-slate-500 uppercase font-sans font-bold">CVV</div>
                      <button 
                        onClick={() => toggleCVV(activeCard.id)}
                        className="text-[9px] font-bold text-sky-400 hover:text-sky-305 mt-0.5 flex items-center gap-1 focus:outline-none"
                      >
                        {showCVVMap[activeCard.id] ? activeCard.cvv : '•••'}
                        {showCVVMap[activeCard.id] ? <EyeOff className="w-3 h-3 text-slate-400" /> : <Eye className="w-3 h-3 text-sky-400" />}
                      </button>
                    </div>
                    <div>
                      <div className="text-[7px] text-slate-500 uppercase font-sans font-bold">Card Holder</div>
                      <div className="text-[9px] font-bold text-slate-300 uppercase truncate max-w-[90px] mt-0.5">{activeCard.cardholderName}</div>
                    </div>
                  </div>

                </div>

                {/* Card Settings Controls */}
                <div className="md:col-span-12 xl:col-span-7 flex flex-col gap-3.5 bg-slate-900/60 p-4 border border-slate-800 rounded-xl">
                  <div className="flex justify-between items-center bg-slate-950 p-2 px-3 rounded-lg border border-slate-850">
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Available Funds</span>
                      <div className="text-lg font-bold text-emerald-400 font-mono mt-0.5">${activeCard.balance}.00</div>
                    </div>

                    <button 
                      onClick={() => onUpdateCardStatus(activeCard.id, activeCard.status === 'Active' ? 'Frozen' : 'Active')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-xs border cursor-pointer select-none transition-all ${
                        activeCard.status === 'Active' 
                          ? 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20' 
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                      }`}
                    >
                      {activeCard.status === 'Active' ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          Freeze Card
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3.5 h-3.5" />
                          Unfreeze/Unlock
                        </>
                      )}
                    </button>
                  </div>

                  {/* Limit adjustable bar */}
                  <div className="flex flex-col gap-1.5 text-xs">
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-400">
                      <span>Monthly Spend Limit</span>
                      <span className="text-white font-mono bg-slate-950 p-1 px-2.5 rounded border border-slate-800">${activeCard.limit.toLocaleString()} / mo</span>
                    </div>
                    <input 
                      type="range" 
                      min="100" 
                      max="5000" 
                      step="100"
                      value={activeCard.limit}
                      onChange={(e) => onUpdateCardLimit(activeCard.id, parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-emerald-450 mt-1 accent-emerald-400"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500">
                      <span>$100 min</span>
                      <span>Adjust limits in real-time</span>
                      <span>$5,000 limit</span>
                    </div>
                  </div>

                </div>

              </div>

            </div>
          )}
        </div>

        {/* Campaign Stats Box (2/5 columns) */}
        <div className="lg:col-span-2 bg-slate-950/60 border border-slate-800/80 p-5 md:p-6 rounded-2xl flex flex-col gap-4 shadow-inner">
          <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#f8fafc] flex items-center gap-2">
            <Share2 className="w-4 h-4 text-emerald-400" />
            Social Media Campaigns
          </h3>

          {socialBoostOrders.length === 0 ? (
            <div className="border border-dashed border-slate-850 p-4 rounded-xl flex flex-col items-center justify-center text-center gap-2 flex-grow bg-slate-900/40 select-none">
              <span className="text-2xl mt-1">📈</span>
              <div className="text-xs font-bold text-white">No active ad orders</div>
              <p className="text-[10px] text-slate-500 leading-normal max-w-[190px]">
                Type: "Boost my Twitter views 2,000" to initialize targeting.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3 flex-grow overflow-y-auto no-scrollbar max-h-[165px]">
              {socialBoostOrders.map(order => (
                <div key={order.id} className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs flex flex-col gap-1.5 hover:border-slate-700 transition-all">
                  <div className="flex justify-between items-center bg-transparent">
                    <span className="font-bold text-slate-100 uppercase flex items-center gap-1.5">
                      <span className="text-sm">
                        {order.platform === 'instagram' ? '📸' : order.platform === 'tiktok' ? '🎵' : order.platform === 'facebook' ? '👥' : '🐦'}
                      </span>
                      {order.platform}
                    </span>
                    <span className={`text-[8px] font-extrabold uppercase py-0.5 px-2 rounded-full border ${
                      order.status === 'Completed' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center font-mono text-[10px] text-slate-400 border-t border-slate-800/60 pt-1.5 mt-0.5">
                    <span>{order.boostType} campaign</span>
                    <span className="font-bold text-white">{order.count.toLocaleString()} unit ordered</span>
                  </div>

                  <div className="w-full bg-slate-950 rounded-full h-1 mt-1 overflow-hidden">
                    <div 
                      className="bg-emerald-450 h-1 rounded-full transition-all duration-1000 bg-emerald-400" 
                      style={{ width: order.status === 'Completed' ? '100%' : '65%' }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Grid: VASPs Crypto & Airtime */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* VASP Crypto */}
        <div className="bg-slate-950/60 border border-slate-800/80 p-5 md:p-6 rounded-2xl flex flex-col gap-4 shadow-inner">
          <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#f8fafc] flex items-center gap-2">
              <Coins className="w-4 h-4 text-[#eab308]" />
              VASP Cryptocurrencies
            </h3>
            <span className="text-[9px] text-slate-400 font-bold bg-slate-900 border border-slate-800 px-2 py-0.5 uppercase tracking-wider rounded font-mono">
              ISA 2025 compliant
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            {/* Rates representation */}
            <div className="md:col-span-12 xl:col-span-7 flex flex-col gap-2">
              {(Object.keys(cryptoHoldings) as Array<'USDT' | 'BTC' | 'ETH'>).map(coin => {
                const asset = cryptoHoldings[coin];
                return (
                  <div key={coin} className="bg-slate-900 border border-slate-850 p-2.5 rounded-xl flex justify-between items-center text-xs hover:border-slate-750 transition-all">
                    <div className="flex items-center gap-2.5">
                      <span className="text-base">
                        {coin === 'USDT' ? '🟢' : coin === 'BTC' ? '🪙' : '💎'}
                      </span>
                      <div>
                        <div className="font-bold text-white">{coin} Asset</div>
                        <div className="text-[10px] text-[#eab308] font-mono mt-0.5">₦{asset.currentRateNGN.toLocaleString()} / unit</div>
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="font-bold text-white">{asset.balance}</div>
                      <div className="text-[9px] text-slate-400 mt-0.5">₦{(asset.balance * asset.currentRateNGN).toLocaleString([], {maximumFractionDigits: 0})}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick manual swap widget */}
            <form onSubmit={handleCryptoTradeSubmit} className="md:col-span-12 xl:col-span-5 bg-slate-900 border border-slate-805 p-3 rounded-xl flex flex-col justify-between gap-2 border-slate-800">
              <div className="text-[10px] text-slate-450 text-slate-450 text-slate-450 text-slate-450 uppercase font-extrabold tracking-widest pb-1 mt-0.5 border-b border-slate-850 flex items-center justify-between">
                <span>Quick Swap</span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-550 bg-amber-500"></span>
              </div>

              <div className="grid grid-cols-2 gap-1 bg-slate-950 rounded-lg p-0.5 border border-slate-850">
                <button 
                  type="button"
                  onClick={() => setCryptoTradeType('buy')}
                  className={`py-1 text-center rounded-md text-[9px] font-bold uppercase transition-all ${cryptoTradeType === 'buy' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                >
                  Buy
                </button>
                <button 
                  type="button"
                  onClick={() => setCryptoTradeType('sell')}
                  className={`py-1 text-center rounded-md text-[9px] font-bold uppercase transition-all ${cryptoTradeType === 'sell' ? 'bg-rose-500 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  Sell
                </button>
              </div>

              <div className="flex gap-1.5 mt-0.5">
                <select 
                  className="bg-slate-950 text-white p-1 rounded-md border border-slate-800 focus:outline-none w-1/3 text-[9px] font-mono font-bold"
                  value={cryptoTradeCoin}
                  onChange={(e) => setCryptoTradeCoin(e.target.value as any)}
                >
                  <option value="USDT">USDT</option>
                  <option value="BTC">BTC</option>
                  <option value="ETH">ETH</option>
                </select>
                <input 
                  type="text" 
                  className="bg-slate-950 border border-slate-800 text-right p-1 rounded-md focus:outline-none text-white text-[10px] w-2/3 font-mono"
                  value={cryptoTradeAmount}
                  onChange={(e) => setCryptoTradeAmount(e.target.value)}
                  placeholder="Amount"
                />
              </div>

              <button 
                type="submit" 
                className={`w-full py-1.5 rounded-md text-slate-950 font-extrabold tracking-wider uppercase text-[10px] transition-all cursor-pointer ${
                  cryptoTradeType === 'buy' ? 'bg-emerald-400 hover:bg-emerald-305' : 'bg-rose-500 hover:bg-rose-405 text-white font-extrabold'
                }`}
              >
                Submit Trade
              </button>
            </form>

          </div>
        </div>

        {/* Airtime, Bills, Data Utilities */}
        <div id="vtu-bill-dashboard" className="bg-slate-950/60 border border-slate-800/80 p-5 md:p-6 rounded-2xl flex flex-col gap-4 shadow-inner">
          <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#f8fafc] flex items-center gap-2 border-b border-slate-800/60 pb-3">
            <Zap className="w-4 h-4 text-emerald-400" />
            Airtime, VTU & Utilities
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-grow">
            <div className="bg-slate-900 border border-slate-850 p-3.5 rounded-xl flex flex-col justify-between h-20 hover:border-slate-800 transition-all">
              <div className="flex justify-between items-center text-[9px] font-bold uppercase text-slate-400">
                <span>MTN Data Plan</span>
                <PhoneCall className="w-3.5 h-3.5 text-yellow-500" />
              </div>
              <div className="text-md font-bold mt-1 text-white font-mono">2.5 GB Bundle</div>
              <div className="text-[9px] text-emerald-400 font-bold uppercase mt-0.5">Active Refill</div>
            </div>
            
            <div className="bg-slate-900 border border-slate-850 p-3.5 rounded-xl flex flex-col justify-between h-20 hover:border-slate-800 transition-all">
              <div className="flex justify-between items-center text-[9px] font-bold uppercase text-slate-400">
                <span>DStv Cable</span>
                <Tv className="w-3.5 h-3.5 text-sky-400" />
              </div>
              <div className="text-md font-bold mt-1 text-white font-mono">Premium Code</div>
              <span className="text-[8px] bg-sky-500/15 text-sky-400 py-0.5 px-2 rounded border border-sky-500/30 uppercase font-bold w-max mt-0.5">Connected</span>
            </div>

            <div className="bg-slate-900 border border-slate-850 p-3.5 rounded-xl flex flex-col justify-between h-20 hover:border-slate-800 transition-all">
              <div className="flex justify-between items-center text-[9px] font-bold uppercase text-slate-400">
                <span>EKO Meter</span>
                <Lightbulb className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-md font-bold mt-1 text-white font-mono">392.4 kWh</div>
              <div className="text-[9px] text-slate-500 mt-0.5">39164028401</div>
            </div>
          </div>
          
          <p className="text-[9px] text-slate-500 text-center italic mt-1 leading-normal">
            *Refueled automatically on WhatsApp demand via MTN, Airtel, Glo, GOtv and IKEDC.*
          </p>
        </div>

      </div>

      {/* Audit Log Statement grid */}
      <div id="ledgertransactions-statement" className="bg-slate-950/60 border border-slate-800 p-5 md:p-6 rounded-2xl flex flex-col gap-4 shadow-inner">
        <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
          <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#f8fafc] flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            Consolidated Ledger Audit Trail
          </h3>
          <span className="text-[9px] font-mono bg-slate-900 border border-slate-800 text-slate-400 py-1 px-2.5 rounded font-bold">
            {transactions.length} ACTIONS LOGGED
          </span>
        </div>

        <div className="flex flex-col gap-2.5 max-h-[185px] overflow-y-auto no-scrollbar">
          {transactions.map(tx => (
            <div 
              key={tx.id} 
              className="bg-slate-900 border border-slate-850/80 p-3 rounded-xl flex justify-between items-center text-xs hover:border-slate-700 transition-all duration-150"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg border ${
                  tx.type === 'credit' 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : 'bg-slate-950 text-slate-400 border-slate-850'
                }`}>
                  {tx.type === 'credit' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                </div>
                <div>
                  <div className="font-extrabold text-slate-100">{tx.description}</div>
                  <div className="text-[10px] text-slate-500 flex items-center gap-2 mt-0.5 animate-none">
                    <span className="font-mono">{new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <span>•</span>
                    <span className="font-mono bg-slate-950 border text-[8px] text-slate-400 px-1.5 py-0.2 rounded font-bold uppercase tracking-wider border-slate-800">
                      {tx.category}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right flex flex-col items-end">
                <div className={`font-mono font-bold text-sm ${tx.type === 'credit' ? 'text-emerald-400' : 'text-slate-300'}`}>
                  {tx.type === 'credit' ? '+' : '-'}{tx.currency === 'NGN' ? '₦' : '$'}{tx.amount.toLocaleString()}
                </div>
                <div className="text-[8px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">Sovereignty Checked</div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
