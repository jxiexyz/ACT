import { execSync } from 'child_process';

export function extractCA(text: string): string | null {
    const match = text.match(/[1-9A-HJ-NP-Za-km-z]{32,44}/);
    return match ? match[0] : null;
}

import { askAgentDecision } from './agent';

export async function checkRug(ca: string, rawText: string, mc: number): Promise<boolean> {
    console.log(`[FILTER] Validating ${ca} via GMGN CLI...`);
    try {
        const outInfo = execSync(`gmgn-cli token info --chain sol --address ${ca} --raw`, { encoding: 'utf-8' });
        const info = JSON.parse(outInfo);
        
        const outSec = execSync(`gmgn-cli token security --chain sol --address ${ca} --raw`, { encoding: 'utf-8' });
        const sec = JSON.parse(outSec);

        if (!sec.renounced_mint || !sec.renounced_freeze_account) {
            console.log(`[WARN] Not renounced`);
            return false;
        }

        const top10Rate = parseFloat(sec.top_10_holder_rate || '0');
        const smartWallets = info.wallet_tags_stat?.smart_wallets || 0;

        // Escalate to Autonomous AI Agent for final decision
        const isApprovedByAgent = await askAgentDecision(ca, rawText, mc, top10Rate, smartWallets);
        
        return isApprovedByAgent;
    } catch (err: any) {
        console.error(`[FILTER ERR] ${err.message}`);
        return false;
    }
}
