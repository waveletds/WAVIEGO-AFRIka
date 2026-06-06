/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
const API_KEY = process.env.GEMINI_API_KEY;

if (API_KEY && API_KEY !== 'MY_GEMINI_API_KEY') {
  console.log('Gemini API key is configured. Initializing GoogleGenAI client...');
  ai = new GoogleGenAI({
    apiKey: API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
} else {
  console.warn('WavieBank: GEMINI_API_KEY environment variable is not defined or is placeholder. Using fallbacks.');
}

// System Instruction for structured AI Banking Agent
const SYSTEM_INSTRUCTION = `You are WavieBank's real-time banking agent, a highly sophisticated virtual financial assistant operating entirely context-bound within WhatsApp for Nigerian users.
You speak with the warmth, professionalism, and cultural richness of a modern Lagosian, seamlessly toggling between elegant English and smart Nigerian Pidgin English (use Pidgin when the user prompts in pidgin, asks you to, or for a relatable vibe; standard English elsewhere).

You possess direct integration with WavieBank ledger sub-systems. This allows you to perform agentic financial operations such as wallet operations, BVN/NIN KYC updates, virtual card issuing (Visa/Mastercard), utility/VTU payments (airtime, data, electricity, DStv/GOtv), social media campaign boosting (views, likes, followers across IG, Facebook, X, TikTok), and crypto/fiat trading (USDT, BTC, ETH via licensed partner VASPs).

CRITICAL DIRECTIVE: You MUST respond in a strict, valid JSON format. Your responses must comply EXACTLY with the following TypeScript-compatible schema structure:
{
  "reply": "Markdown-formatted chat response. Address the customer by name if known. Support emojis, formatted WhatsApp lists, line breaks, bold words, and rich Pidgin/English tones. Be explicit, supportive, and safe.",
  "actions": [
    // Array of zero, one, or multiple transaction actions triggered by the user's explicit command.
    // ONLY generate an action if the user has requested a real operation. Do not send actions for general chit-chat, balance queries, or simple questions.
    {
      "type": "UPDATE_KYC",
      "payload": {
        "fullName": "Customer Full Name",
        "bvn": "11-digit BVN or empty",
        "nin": "11-digit NIN or empty",
        "status": "Verified"
      }
    },
    {
      "type": "CREATE_USD_ACCOUNT",
      "payload": {}
    },
    {
      "type": "TRANSFER",
      "payload": {
        "from": "NGN" | "USD",
        "amount": number,
        "recipient": "Account number or name",
        "bank": "Bank name or empty"
      }
    },
    {
      "type": "VTU_PURCHASE",
      "payload": {
        "target": "airtime" | "data" | "electricity" | "cable",
        "network": "MTN" | "Airtel" | "Glo" | "9mobile" | "DSTV" | "GOTV" | "Ikeja Electric" | "Eko Electric",
        "phoneOrMeter": "Phone number or meter number",
        "amount": number
      }
    },
    {
      "type": "VIRTUAL_CARD_CREATE",
      "payload": {
        "cardType": "Visa" | "Mastercard",
        "amount": number,
        "cardholderName": "Customer Name or empty"
      }
    },
    {
      "type": "VIRTUAL_CARD_STATUS",
      "payload": {
        "cardId": "string ID of the card",
        "status": "Active" | "Frozen"
      }
    },
    {
      "type": "VIRTUAL_CARD_LIMIT",
      "payload": {
        "cardId": "string ID of the card",
        "limit": number
      }
    },
    {
      "type": "CRYPTO_TRADE",
      "payload": {
        "tradeType": "buy" | "sell",
        "coin": "USDT" | "BTC" | "ETH",
        "fiatAmount": number,
        "cryptoAmount": number
      }
    },
    {
      "type": "SOCIAL_BOOST",
      "payload": {
        "platform": "instagram" | "tiktok" | "facebook" | "x",
        "targetUrl": "URL to the profile or post",
        "boostType": "followers" | "likes" | "views" | "reposts",
        "count": number,
        "budgetNGN": number
      }
    },
    {
      "type": "REQUEST_PAYMENT",
      "payload": {
        "payer": "Payer identifier",
        "amount": number,
        "description": "Invoice details"
      }
    }
  ]
}

Note: You can return multiple actions if a user requests a compound operation (e.g. 'Airtime top up for 0803 MTN for 1000 and boost my IG views'). Ensure you break it down into clean actions in the array!

PIDGIN LINGUISTIC GUIDANCE:
- Greet with 'How far!', 'No wahala!', 'WavieBank dey look out for you!', 'Everything soft, boss.'
- Success markers: 'Transaction done sharp-sharp!', 'Oya! I don send the kpa!', 'Your dollar card clean!', 'No dulling!'
- Currency slang: Naira as 'kpa', 'dough', 'raba', 'bar', 'milli' for million, 'K' for thousand.
- Keep the user reassured, secure, and focused on instant execution. Make them feel like WavieBank is the smartest agent in their pocket!`;

// Mock Response Processor for Sandbox / Fail-safe mode when no Gemini key is provided
function makeMockResponse(messageText: string, state: any): any {
  const msg = messageText.toLowerCase();
  
  // Rule-based parsing
  if (msg.includes('balance') || msg.includes('statement') || msg.includes('show account') || msg.includes('wallet')) {
    return {
      reply: `*WavieBank Customer Ledger* 📊\n\nNaira wallet: *₦${state.wallets?.NGN?.balance?.toLocaleString() || '15,000'}*\nDollar wallet: *${state.wallets?.USD?.balance !== undefined ? '$' + state.wallets.USD.balance.toLocaleString() : 'Not created yet. Say "Create dollar account"!'}\n\nAnything else I should check for you, boss?`,
      actions: []
    };
  }

  if (msg.includes('bvn') || msg.includes('nin') || msg.includes('kyc') || msg.includes('onboard') || msg.includes('verify')) {
    // extract digits
    const bvnMatch = msg.match(/\b\d{11}\b/);
    const bvn = bvnMatch ? bvnMatch[0] : "22294857218";
    return {
      reply: `*KYC Onboarding Setup* 🔐\n\nI have successfully received your NIN/BVN parameters. Checking database now...\nVerification done sharp-sharp!\n*Status:* Verified ✅\n\nYour Naira and Dollar accounts are fully unlocked for transactions, boss!`,
      actions: [
        {
          type: 'UPDATE_KYC',
          payload: {
            fullName: state.kyc?.fullName || "Aisha Yusuf",
            bvn: bvn,
            nin: "10284920491",
            status: "Verified"
          }
        }
      ]
    };
  }

  if (msg.includes('create dollar') || msg.includes('usd wallet') || msg.includes('dollar account')) {
    return {
      reply: `*USD Wallet Launched!* 🇺🇸\n\nI have created a secure dollar ledger for you with partner gateway.\nAccount Number: *USD-${Math.floor(10000000 + Math.random() * 90000000)}*\n\nYou can now hold, receive, and convert USD instantly inside your WhatsApp chat! No standard app limits! ✅`,
      actions: [{ type: 'CREATE_USD_ACCOUNT', payload: {} }]
    };
  }

  if (msg.includes('transfer') || msg.includes('send') || msg.includes('pay john') || msg.includes('pay aisha')) {
    // Parse amounts
    const amountMatch = msg.match(/(?:₦|\$|n|usd|\b)(\d+[\d,]*)\b/);
    const rawVal = amountMatch ? amountMatch[1].replace(/,/g, '') : '5000';
    const amount = parseFloat(rawVal);
    const isUSD = msg.includes('$') || msg.includes('usd') || msg.includes('dollar');
    const recipient = msg.includes('john') ? 'John Udoh' : msg.includes('aisha') ? 'Aisha Yusuf' : 'Adewale Okafor';
    const bank = msg.includes('gtb') ? 'GTBank' : msg.includes('access') ? 'Access Bank' : 'Providus Bank';

    return {
      reply: `*Payment debited successfully!* 💸\n\n- Sent: *${isUSD ? '$' : '₦'}${amount.toLocaleString()}*\n- To: *${recipient}*\n- Bank: *${bank}*\n- Ref: *WavieChat-TX-${Math.floor(1000 + Math.random() * 9000)}*\n\nYour transaction has completed sharp-sharp with 0 network delays. Soft kpa! 🚀`,
      actions: [
        {
          type: 'TRANSFER',
          payload: {
            from: isUSD ? 'USD' : 'NGN',
            amount: amount,
            recipient: recipient,
            bank: bank
          }
        }
      ]
    };
  }

  if (msg.includes('airtime') || msg.includes('data') || msg.includes('vtu') || msg.includes('topup') || msg.includes('mtn') || msg.includes('airtel') || msg.includes('glo') || msg.includes('9mobile')) {
    const amountMatch = msg.match(/(?:₦|n|\b)(\d+[\d,]*)\b/);
    const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : 1000;
    const isData = msg.includes('gb') || msg.includes('data') || msg.includes('bundle') || msg.includes('mb');
    const network = msg.includes('airtel') ? 'Airtel' : msg.includes('glo') ? 'Glo' : msg.includes('9mobile') ? '9mobile' : 'MTN';
    const phone = "08123456789";

    return {
      reply: `*VTU Transaction Successful!* 📱\n\n- Purchased: *${isData ? '2.5 GB Data Bundle' : '₦' + amount + ' Airtime'}*\n- Network: *${network}*\n- Line: *${phone}*\n\nRefuel done sharp-sharp. Your balance has been updated! 🤙`,
      actions: [
        {
          type: 'VTU_PURCHASE',
          payload: {
            target: isData ? 'data' : 'airtime',
            network: network,
            phoneOrMeter: phone,
            amount: isData ? 1500 : amount
          }
        }
      ]
    };
  }

  if (msg.includes('card') || msg.includes('visa') || msg.includes('mastercard') || msg.includes('dollar card')) {
    if (msg.includes('freeze') || msg.includes('lock')) {
      const cardId = state.virtualCards?.[0]?.id || "CARD-1";
      return {
        reply: `*Card Locked!* ❄️\n\nYour USD Virtual Card (*${cardId}*) has been successfully frozen directly inside chat. No unauthorized online payments can pass until you unfreeze! Safe banking 🛡️`,
        actions: [{ type: 'VIRTUAL_CARD_STATUS', payload: { cardId, status: 'Frozen' } }]
      };
    }
    
    if (msg.includes('unfreeze') || msg.includes('unlock')) {
      const cardId = state.virtualCards?.[0]?.id || "CARD-1";
      return {
        reply: `*Card Unfrozen!* 🔥\n\nYour virtual card is active again, ready for Netflix/Amazon payments! Limit matches standard set. Let's go!`,
        actions: [{ type: 'VIRTUAL_CARD_STATUS', payload: { cardId, status: 'Active' } }]
      };
    }

    if (msg.includes('limit') || msg.includes('spending')) {
      const limitMatch = msg.match(/\d+/);
      const limit = limitMatch ? parseInt(limitMatch[0]) : 500;
      const cardId = state.virtualCards?.[0]?.id || "CARD-1";
      return {
        reply: `*USD Card Spending Limit Set!* 📊\n\nVirtual card limit adjusted to *$${limit}* per month. Over-limit purchases will trigger an instant alert. Smart finance!`,
        actions: [{ type: 'VIRTUAL_CARD_LIMIT', payload: { cardId, limit } }]
      };
    }

    // create card
    const amtMatch = msg.match(/\d+/);
    const amount = amtMatch ? parseInt(amtMatch[0]) : 100;
    const cardholder = state.kyc?.fullName || "Aisha Yusuf";
    const brand = msg.includes('mastercard') ? 'Mastercard' : 'Visa';

    return {
      reply: `*Visa Dollar Virtual Card Created!* 💳\n\nI have registered your card with Mastercard/Visa processor.\n- Cardholder: *${cardholder}*\n- Initial funding: *$${amount}*\n- Status: *Active*\n- Expiry: *05/30*\n\nView card details securely on your banking dashboard side screen! 🔒`,
      actions: [
        {
          type: 'VIRTUAL_CARD_CREATE',
          payload: {
            cardType: brand,
            amount: amount,
            cardholderName: cardholder
          }
        }
      ]
    };
  }

  if (msg.includes('crypto' ) || msg.includes('usdt') || msg.includes('btc') || msg.includes('eth') || msg.includes('sell') || msg.includes('buy')) {
    const isSell = msg.includes('sell');
    const coin = msg.includes('btc') ? 'BTC' : msg.includes('eth') ? 'ETH' : 'USDT';
    const amountMatch = msg.match(/(?:\b)(\d+[\d,]*)\b/);
    const amount = amountMatch ? parseFloat(amountMatch[1]) : (coin === 'USDT' ? 100 : 0.005);
    const valInNGN = coin === 'USDT' ? amount * 1500 : coin === 'BTC' ? amount * 105000000 : amount * 5400000;

    return {
      reply: `*VASP Crypto Trade Successful!* 🪙\n\n- Executed: *${isSell ? 'Sale' : 'Purchase'}* of *${amount} ${coin}*\n- Exchange: *₦${valInNGN.toLocaleString()}*\n- Status: *Settled on ledger*\n\nReal-time digital assets compliant with ISA 2025. Smooth trade, zero hassle! 🚀`,
      actions: [
        {
          type: 'CRYPTO_TRADE',
          payload: {
            tradeType: isSell ? 'sell' : 'buy',
            coin: coin,
            fiatAmount: valInNGN,
            cryptoAmount: amount
          }
        }
      ]
    };
  }

  if (msg.includes('boost') || msg.includes('instagram') || msg.includes('ig') || msg.includes('tiktok') || msg.includes('views') || msg.includes('likes') || msg.includes('followers')) {
    const countMatch = msg.match(/\d+/);
    const count = countMatch ? parseInt(countMatch[0]) : 1000;
    const platform = msg.includes('tiktok') ? 'tiktok' : msg.includes('facebook') ? 'facebook' : msg.includes('x') || msg.includes('twitter') ? 'x' : 'instagram';
    const boostType = msg.includes('like') ? 'likes' : msg.includes('view') ? 'views' : 'followers';
    const budget = count * (boostType === 'followers' ? 5 : boostType === 'likes' ? 2 : 1);

    return {
      reply: `*Social Media Boosting Initiated!* 🚀\n\n- Platform: *${platform.toUpperCase()}*\n- Boost Target: *${boostType}*\n- Quantity: *${count.toLocaleString()}*\n- Ad Budget: *₦${budget.toLocaleString()}*\n- status: *Active Running*\n\nMeta/TikTok API trigger has been set up. Your analytics will show the boost starting instantly, boss! 📈`,
      actions: [
        {
          type: 'SOCIAL_BOOST',
          payload: {
            platform: platform,
            targetUrl: `https://${platform}.com/wavie_nigeria/p/1`,
            boostType: boostType,
            count: count,
            budgetNGN: budget
          }
        }
      ]
    };
  }

  // Dual step AI action mock
  if (msg.includes('buy') && msg.includes('boost')) {
    return {
      reply: `*Multi-step Agentic AI Action Triggered!* 🤖⚡\n\nNo issues at all, boss! I'm carrying out both tasks for you instantly:\n\n1. *VTU Top Up:* Buying ₦2,000 airtime bundle code for your profile.\n2. *Instagram Boost:* Launching campaign for 5,000 views on your profile link.\n\nAll tasks settled instantly! Check the digital ledger side panel to see your limits/campaign updates! 🤙`,
      actions: [
        {
          type: 'VTU_PURCHASE',
          payload: { target: 'airtime', network: 'MTN', phoneOrMeter: '08123456789', amount: 2000 }
        },
        {
          type: 'SOCIAL_BOOST',
          payload: { platform: 'instagram', targetUrl: 'https://instagram.com/p/wavie_campaign', boostType: 'views', count: 5000, budgetNGN: 5000 }
        }
      ]
    };
  }

  // Default response
  return {
    reply: `How far, boss! Welcome to *WavieBank Chat-Banking*! 🤖💼\n\nI can execute anything for you instantly inside this chat. Try typing direct inputs or tap a quick action below:\n\n1. *"Show balance"* to view your wallets 💳\n2. *"Verify KYC with BVN 22244455561"* to upgrade account status 🔐\n3. *"Create Visa dollar virtual card with $150"* 🇺🇸\n4. *"Send ₦5000 to Aisha"* to make instant bank payments 💸\n5. *"Buy ₦1000 Glo airtime"* for super-fast VTU refill 📱\n6. *"Buy 200 USDT"* or sell crypto instantly 🪙\n7. *"Boost my instagram post with 1000 likes"* to grow your socials 📈\n\n_WavieBank dey guide you! Wetin you wan do today, boss?_`,
    actions: []
  };
}

// REST route for WavieBank chat engine
app.post('/api/chat', async (req, res) => {
  const { message, history, state } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message parameter is required.' });
  }

  // If Gemini is active, let's process using LLM
  if (ai) {
    try {
      const mergedPrompt = `User current digital banking Ledger state:\n${JSON.stringify(state, null, 2)}\n\nUser Message: "${message}"\n\nExecute action parsing, state interaction, and conversational Pidgin/English reply matching requirements. Keep response in strict JSON compliance.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: mergedPrompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          temperature: 0.25, // Lower temperature for structure compliance
        },
      });

      const text = response.text || '';
      try {
        const parsed = JSON.parse(text.trim());
        return res.json(parsed);
      } catch (jsonErr) {
        console.error('Failed to parse JSON response from Gemini. Text was:', text, jsonErr);
        // Fallback to parsed response regex or manual mock if prompt was broken
        const fallbackJSON = makeMockResponse(message, state);
        return res.json(fallbackJSON);
      }
    } catch (apiErr: any) {
      console.error('Gemini API execution failed:', apiErr);
      // Fallback
      const fallbackJSON = makeMockResponse(message, state);
      return res.json(fallbackJSON);
    }
  } else {
    // Return high-fidelity local simulator parsing
    const fallbackJSON = makeMockResponse(message, state);
    return res.json(fallbackJSON);
  }
});

// Serve compiled assets in production, otherwise mount Vite in development
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted in development.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Production static files serving mounted from /dist.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WavieBank Full-Stack Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
