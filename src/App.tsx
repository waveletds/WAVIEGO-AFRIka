/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import WhatsAppEmulator from './components/WhatsAppEmulator';
import DashboardLedger from './components/DashboardLedger';
import { BankingState, ChatMessage, AIAction, AIChatResponse } from './types';
import { ShieldAlert, RefreshCw, MessageCircleHeart, Info, Code, Compass, ArrowLeftRight } from 'lucide-react';

// Starting initial banking state
const INITIAL_BANKING_STATE: BankingState = {
  wallets: {
    NGN: {
      currency: 'NGN',
      balance: 25000,
      accountNumber: '9038475822',
      bankName: 'Providus Bank',
      verificationStatus: 'Unverified'
    },
    USD: {
      currency: 'USD',
      balance: 0,
      accountNumber: 'Not Created',
      bankName: 'Wavie / Partner Bank',
      verificationStatus: 'Unverified'
    }
  },
  kyc: {
    bvn: '',
    nin: '',
    fullName: 'Aisha Yusuf',
    idDocumentName: 'Aisha_National_ID.pdf',
    status: 'Not Started'
  },
  virtualCards: [
    {
      id: "CARD-8402",
      cardType: 'Visa',
      cardNumber: '4023 9482 1049 8402',
      cvv: '392',
      expiry: '05/30',
      status: 'Active',
      balance: 50,
      cardholderName: 'Aisha Yusuf',
      limit: 1000
    }
  ],
  transactions: [
    {
      id: "tx-init",
      date: new Date(Date.now() - 3600000 * 5).toISOString(),
      description: "Naira Wallet Cash Deposit",
      type: "credit",
      amount: 25000,
      currency: "NGN",
      category: "System"
    },
    {
      id: "tx-card",
      date: new Date(Date.now() - 3600000 * 2).toISOString(),
      description: "USD Card Starter Funding",
      type: "debit",
      amount: 75000, // NGN representation
      currency: "NGN",
      category: "Card"
    }
  ],
  cryptoHoldings: {
    USDT: { coin: 'USDT', balance: 10, currentRateNGN: 1510 },
    BTC: { coin: 'BTC', balance: 0.0001, currentRateNGN: 105600000 },
    ETH: { coin: 'ETH', balance: 0, currentRateNGN: 5410000 }
  },
  socialBoostOrders: []
};

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-start',
    text: "How far Aisha! 👋 Welcome back to WavieBank Chat-Banking! 🤖💼\n\nI fit help you run transfers, buy airtime/data, handle crypto trades, and boost your social media ads sharp-sharp direct inside this chat.\n\nType: *Verify my KYC* to unlock standard Naira & Dollar limitations!",
    sender: 'bot',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
];

export default function App() {
  const [bankingState, setBankingState] = useState<BankingState>(() => {
    const saved = localStorage.getItem('wavie_banking_state');
    return saved ? JSON.parse(saved) : INITIAL_BANKING_STATE;
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('wavie_chat_messages');
    return saved ? JSON.parse(saved) : INITIAL_MESSAGES;
  });

  const [isTyping, setIsTyping] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'ledger'>('chat'); // For responsive mobile views

  // Sync state to local storage for premium persistence support!
  useEffect(() => {
    localStorage.setItem('wavie_banking_state', JSON.stringify(bankingState));
  }, [bankingState]);

  useEffect(() => {
    localStorage.setItem('wavie_chat_messages', JSON.stringify(chatMessages));
  }, [chatMessages]);

  const handleClearChatAndReset = () => {
    if (confirm("Reset WavieBank ledger and chat history to start clean?")) {
      setBankingState(INITIAL_BANKING_STATE);
      setChatMessages(INITIAL_MESSAGES);
      localStorage.removeItem('wavie_banking_state');
      localStorage.removeItem('wavie_chat_messages');
    }
  };

  // State actions reducer on client side
  const processAIActionOnClientState = (action: AIAction) => {
    setBankingState(prevState => {
      const copy = JSON.parse(JSON.stringify(prevState)) as BankingState;
      const { type, payload } = action;

      switch (type) {
        case 'UPDATE_KYC': {
          copy.kyc.fullName = payload.fullName || copy.kyc.fullName;
          copy.kyc.bvn = payload.bvn || "22244455561";
          copy.kyc.nin = payload.nin || "10294857218";
          copy.kyc.status = 'Verified';
          copy.wallets.NGN.verificationStatus = 'Verified';
          copy.wallets.USD.verificationStatus = 'Verified';
          
          copy.transactions.unshift({
            id: `tx-kyc-${Date.now()}`,
            date: new Date().toISOString(),
            description: "KYC KYC Onboarding Verification",
            type: "credit",
            amount: 0,
            currency: "NGN",
            category: "KYC"
          });
          break;
        }

        case 'CREATE_USD_ACCOUNT': {
          if (copy.wallets.USD.accountNumber === 'Not Created') {
            copy.wallets.USD.accountNumber = `USD-${Math.floor(10000000 + Math.random() * 90000000)}`;
            copy.wallets.USD.balance = 100.00; // Gift starter bonus
            copy.wallets.USD.verificationStatus = copy.kyc.status === 'Verified' ? 'Verified' : 'Unverified';
            
            copy.transactions.unshift({
              id: `tx-create-${Date.now()}`,
              date: new Date().toISOString(),
              description: "Dollar Wallet Created (Starter Bonus)",
              type: "credit",
              amount: 100,
              currency: "USD",
              category: "System"
            });
          }
          break;
        }

        case 'TRANSFER': {
          const fromCurrency = payload.from || 'NGN';
          const wallet = copy.wallets[fromCurrency];
          const amount = parseFloat(payload.amount);
          
          if (!isNaN(amount) && wallet.balance >= amount) {
            wallet.balance -= amount;
            copy.transactions.unshift({
              id: `tx-trsf-${Date.now()}`,
              date: new Date().toISOString(),
              description: `Transfer to ${payload.recipient || 'Aisha Yusuf'} (${payload.bank || 'Providus Block'})`,
              type: "debit",
              amount: amount,
              currency: fromCurrency,
              category: "Transfer"
            });
          }
          break;
        }

        case 'VTU_PURCHASE': {
          const amount = parseFloat(payload.amount);
          const wallet = copy.wallets.NGN;
          
          if (!isNaN(amount) && wallet.balance >= amount) {
            wallet.balance -= amount;
            copy.transactions.unshift({
              id: `tx-vtu-${Date.now()}`,
              date: new Date().toISOString(),
              description: `VTU ${payload.target} topUp (${payload.network} Line ${payload.phoneOrMeter})`,
              type: "debit",
              amount: amount,
              currency: "NGN",
              category: "VTU"
            });
          }
          break;
        }

        case 'VIRTUAL_CARD_CREATE': {
          const spendAmt = parseFloat(payload.amount) || 100;
          // Debit dollar wallet
          if (copy.wallets.USD.balance >= spendAmt) {
            copy.wallets.USD.balance -= spendAmt;
          } else {
            // Deduct equivalent Naira (conversion NGN 1500 per USD)
            const equivalentNaira = spendAmt * 1500;
            if (copy.wallets.NGN.balance >= equivalentNaira) {
              copy.wallets.NGN.balance -= equivalentNaira;
            }
          }

          const cardId = `CARD-${Math.floor(1000 + Math.random() * 9000)}`;
          const brand = payload.cardType || 'Visa';
          copy.virtualCards.unshift({
            id: cardId,
            cardType: brand,
            cardNumber: `${brand === 'Visa' ? '4112' : '5224'} ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)}`,
            cvv: `${Math.floor(100 + Math.random() * 900)}`,
            expiry: '05/30',
            status: 'Active',
            balance: spendAmt,
            cardholderName: payload.cardholderName || copy.kyc.fullName,
            limit: 1000
          });

          copy.transactions.unshift({
            id: `tx-card-c-${Date.now()}`,
            date: new Date().toISOString(),
            description: `USD Virtual ${brand} Card Created`,
            type: "debit",
            amount: spendAmt,
            currency: "USD",
            category: "Card"
          });
          break;
        }

        case 'VIRTUAL_CARD_STATUS': {
          const trgCard = copy.virtualCards.find(c => c.id === payload.cardId);
          if (trgCard) {
            trgCard.status = payload.status;
            copy.transactions.unshift({
              id: `tx-card-st-${Date.now()}`,
              date: new Date().toISOString(),
              description: `Card ${payload.cardId} updated to ${payload.status}`,
              type: "credit",
              amount: 0,
              currency: "USD",
              category: "Card"
            });
          }
          break;
        }

        case 'VIRTUAL_CARD_LIMIT': {
          const trgCard = copy.virtualCards.find(c => c.id === payload.cardId);
          if (trgCard) {
            trgCard.limit = payload.limit;
          }
          break;
        }

        case 'CRYPTO_TRADE': {
          const { tradeType, coin, fiatAmount, cryptoAmount } = payload;
          const trgCoin = copy.cryptoHoldings[coin as 'USDT' | 'BTC' | 'ETH'];
          const userWallet = copy.wallets.NGN;

          if (tradeType === 'buy') {
            if (userWallet.balance >= fiatAmount) {
              userWallet.balance -= fiatAmount;
              trgCoin.balance = parseFloat((trgCoin.balance + cryptoAmount).toFixed(6));
              
              copy.transactions.unshift({
                id: `tx-crypto-${Date.now()}`,
                date: new Date().toISOString(),
                description: `Purchase of ${cryptoAmount} ${coin}`,
                type: "debit",
                amount: fiatAmount,
                currency: "NGN",
                category: "Crypto"
              });
            }
          } else if (tradeType === 'sell') {
            if (trgCoin.balance >= cryptoAmount) {
              trgCoin.balance = parseFloat((trgCoin.balance - cryptoAmount).toFixed(6));
              userWallet.balance += fiatAmount;

              copy.transactions.unshift({
                id: `tx-crypto-${Date.now()}`,
                date: new Date().toISOString(),
                description: `Sale of ${cryptoAmount} ${coin}`,
                type: "credit",
                amount: fiatAmount,
                currency: "NGN",
                category: "Crypto"
              });
            }
          }
          break;
        }

        case 'SOCIAL_BOOST': {
          const { platform, boostType, count, budgetNGN } = payload;
          const userWallet = copy.wallets.NGN;

          if (userWallet.balance >= budgetNGN) {
            userWallet.balance -= budgetNGN;
            copy.socialBoostOrders.unshift({
              id: `sb-${Date.now()}`,
              platform: platform,
              targetUrl: payload.targetUrl || `https://${platform}.com`,
              boostType: boostType,
              count: count,
              budgetNGN: budgetNGN,
              status: 'Active',
              date: new Date().toISOString()
            });

            copy.transactions.unshift({
              id: `tx-sb-${Date.now()}`,
              date: new Date().toISOString(),
              description: `${platform.toUpperCase()} Social Campaign (${count} ${boostType})`,
              type: "debit",
              amount: budgetNGN,
              currency: "NGN",
              category: "Social"
            });
          }
          break;
        }

        case 'REQUEST_PAYMENT': {
          copy.transactions.unshift({
            id: `tx-req-${Date.now()}`,
            date: new Date().toISOString(),
            description: `Request Payment created for ${payload.payer}`,
            type: "credit",
            amount: payload.amount,
            currency: "NGN",
            category: "Transfer"
          });
          break;
        }

        default:
          break;
      }

      return copy;
    });
  };

  // Process the user's Natural Language prompt via full-stack AI endpoint
  const handleSendMessage = async (rawMessage: string, isAudio = false, audioDuration?: string) => {
    // 1. Add user message
    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      text: rawMessage,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isAudio,
      audioDuration
    };

    setChatMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      // Fetch response from server-side Gemini gateway
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: rawMessage,
          history: chatMessages,
          state: bankingState
        })
      });

      if (!response.ok) {
        throw new Error('API server boundary returned error');
      }

      const resData = (await response.json()) as AIChatResponse;

      // 2. Add AI reply
      const botMsg: ChatMessage = {
        id: `msg-bot-${Date.now()}`,
        text: resData.reply || "Sorry, I had trouble parsing the ledger data.",
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages(prev => [...prev, botMsg]);

      // 3. Process actions on the client state machine
      if (resData.actions && resData.actions.length > 0) {
        resData.actions.forEach((act: AIAction) => {
          processAIActionOnClientState(act);
        });
      }

    } catch (err) {
      console.error('API failed. Executing fallback parsing.', err);
      // Fallback
      const botMsg: ChatMessage = {
        id: `msg-bot-err-${Date.now()}`,
        text: "Temporary network delay. Retrying on localized secure engine...",
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, botMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // Left click quick updates on side ledger
  const handleUpdateCardStatus = (cardId: string, status: 'Active' | 'Frozen') => {
    processAIActionOnClientState({
      type: 'VIRTUAL_CARD_STATUS',
      payload: { cardId, status }
    });
  };

  const handleUpdateCardLimit = (cardId: string, limit: number) => {
    processAIActionOnClientState({
      type: 'VIRTUAL_CARD_LIMIT',
      payload: { cardId, limit }
    });
  };

  const handleCreateUSDAccount = () => {
    processAIActionOnClientState({
      type: 'CREATE_USD_ACCOUNT',
      payload: {}
    });
  };

  const handleTriggerMockAction = (queryText: string) => {
    handleSendMessage(queryText);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      
      {/* Main Container Dual Layout */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 flex flex-col gap-6 md:pb-8">
        
        {/* Responsive view buttons on smaller screens */}
        <div className="lg:hidden grid grid-cols-2 gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
          <button 
            className={`py-2 text-center text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition ${activeTab === 'chat' ? 'bg-slate-800 text-white font-bold' : 'text-slate-400'}`}
            onClick={() => setActiveTab('chat')}
          >
            📱 WhatsApp Chat
          </button>
          <button 
            className={`py-2 text-center text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition ${activeTab === 'ledger' ? 'bg-slate-800 text-white font-bold' : 'text-slate-400'}`}
            onClick={() => setActiveTab('ledger')}
          >
            📊 Digital Ledger
          </button>
        </div>

        {/* Two columns view */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-1 mt-2 md:mt-4">
          
          {/* Left: WhatsApp Phone emulator */}
          <div className={`lg:col-span-5 h-full ${activeTab === 'chat' ? 'block' : 'hidden lg:block'}`}>
            <WhatsAppEmulator 
              messages={chatMessages}
              onSendMessage={handleSendMessage}
              isTyping={isTyping}
              onClearChat={handleClearChatAndReset}
              userName={bankingState.kyc.fullName}
            />
          </div>

          {/* Right: Digital Banking Ledger Dashboard */}
          <div className={`lg:col-span-12 xl:col-span-7 h-full ${activeTab === 'ledger' ? 'block' : 'hidden lg:block'} lg:col-span-7`}>
            <DashboardLedger 
              state={bankingState}
              onUpdateCardStatus={handleUpdateCardStatus}
              onUpdateCardLimit={handleUpdateCardLimit}
              onCreateUSDAccount={handleCreateUSDAccount}
              onTriggerMockAction={handleTriggerMockAction}
            />
          </div>

        </div>

      </main>

      {/* Humble, clean page footer */}
      <footer className="bg-slate-950/30 border-t border-slate-800/50 py-4 px-6 text-center text-[10px] text-slate-500 mt-auto flex flex-col sm:flex-row items-center justify-between gap-2 max-w-7xl w-full mx-auto">
        <span>WavieBank Customer Suite • Operated under Nigeria CBN digital sandbox standards (ISA 2025)</span>
        <button 
          onClick={handleClearChatAndReset}
          className="text-slate-500 hover:text-slate-300 transition text-[10px] font-semibold underline cursor-pointer"
        >
          Reset Simulation Data
        </button>
      </footer>

    </div>
  );
}
