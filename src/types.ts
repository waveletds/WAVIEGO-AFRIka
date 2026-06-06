/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Wallet {
  currency: 'NGN' | 'USD';
  balance: number;
  accountNumber: string;
  bankName: string;
  verificationStatus: 'Unverified' | 'KYC_Submitted' | 'Verified';
}

export interface KYCDetails {
  bvn: string;
  nin: string;
  fullName: string;
  idDocumentName: string;
  status: 'Not Started' | 'Pending Verification' | 'Verified';
}

export interface VirtualCard {
  id: string;
  cardType: 'Visa' | 'Mastercard';
  cardNumber: string;
  cvv: string;
  expiry: string;
  status: 'Active' | 'Frozen';
  balance: number;
  cardholderName: string;
  limit: number;
}

export interface Transaction {
  id: string;
  date: string; // ISO String
  description: string;
  type: 'credit' | 'debit';
  amount: number;
  currency: 'NGN' | 'USD';
  category: 'Transfer' | 'VTU' | 'Crypto' | 'Social' | 'Card' | 'KYC' | 'System';
}

export interface CryptoHolding {
  coin: 'USDT' | 'BTC' | 'ETH';
  balance: number;
  currentRateNGN: number; // rate in Naira per unit coin
}

export interface SocialBoostOrder {
  id: string;
  platform: 'instagram' | 'tiktok' | 'facebook' | 'x';
  targetUrl: string;
  boostType: 'followers' | 'likes' | 'views' | 'reposts';
  count: number;
  budgetNGN: number;
  status: 'Active' | 'Completed' | 'Pending';
  date: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: string; // HH:MM
  isAudio?: boolean;
  audioDuration?: string;
}

export interface BankingState {
  wallets: {
    NGN: Wallet;
    USD: Wallet;
  };
  kyc: KYCDetails;
  virtualCards: VirtualCard[];
  transactions: Transaction[];
  cryptoHoldings: {
    USDT: CryptoHolding;
    BTC: CryptoHolding;
    ETH: CryptoHolding;
  };
  socialBoostOrders: SocialBoostOrder[];
}

export interface AIAction {
  type: 
    | 'UPDATE_KYC' 
    | 'CREATE_USD_ACCOUNT' 
    | 'TRANSFER' 
    | 'VTU_PURCHASE' 
    | 'VIRTUAL_CARD_CREATE' 
    | 'VIRTUAL_CARD_STATUS' 
    | 'VIRTUAL_CARD_LIMIT' 
    | 'CRYPTO_TRADE' 
    | 'SOCIAL_BOOST' 
    | 'REQUEST_PAYMENT';
  payload: any;
}

export interface AIChatResponse {
  reply: string;
  actions?: AIAction[];
}
