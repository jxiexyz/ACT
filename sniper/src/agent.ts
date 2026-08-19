import axios from 'axios';
import { executeSwap } from './trade';
import { checkRug } from './filter';

// 9Router/iamhc configuration
const IAMHC_API_KEY = "sk-ihtUNWvxXELAOYBd2ZnJBBItbiFaB0vyc1Io6V3vbCvNoTPd";
const IAMHC_API_URL = "https://api.iamhc.xyz/v1/chat/completions";

interface ChatMessage {
    role: "system" | "user";
    content: string;
}

export async function askAgentDecision(ca: string, rawText: string, mc: number, top10Rate: number, smartWallets: number): Promise<boolean> {
    const prompt = `You are a strict Solana Memecoin Sniper Agent.
You receive real-time alerts from CT. Decide if we should BUY or SKIP this token.

Context:
- CA: ${ca}
- Source Alert: "${rawText}"
- Market Cap: $${mc}
- Top 10 Holder Rate: ${(top10Rate * 100).toFixed(2)}%
- Smart Money Holders: ${smartWallets}

Rules for BUY:
1. Top 10 must be <= 30%
2. Smart Money must be >= 5
3. MC must be between $10k and $500k
4. The thesis in the alert must sound organic, not like a bot spam.

If ALL rules pass, reply strictly with: BUY
Otherwise, reply strictly with: SKIP - [Reason]`;

    try {
        const res = await axios.post(
            IAMHC_API_URL,
            {
                model: "gpt-4o-mini", // Fallback standard model naming for IAMHC gateway
                messages: [{ role: "user", content: prompt }],
                temperature: 0.1,
                max_tokens: 50
            },
            {
                headers: {
                    'Authorization': `Bearer ${IAMHC_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const reply = res.data.choices[0].message.content.trim();
        console.log(`[AGENT DECISION] ${reply}`);

        return reply.startsWith("BUY");
    } catch (err: any) {
        console.error(`[AGENT ERR] Error contacting LLM: ${err.message}`);
        // Default to safe side if LLM fails
        return false;
    }
}
