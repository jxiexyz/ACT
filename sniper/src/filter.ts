import { execSync } from 'child_process';

export function extractCA(text: string): string | null {
    const match = text.match(/[1-9A-HJ-NP-Za-km-z]{32,44}/);
    return match ? match[0] : null;
}

export async function checkRug(ca: string): Promise<boolean> {
    console.log(`[FILTER] Validating ${ca} via GMGN CLI...`);
    try {
        const outInfo = execSync(`gmgn-cli token info --chain sol --address ${ca} --raw`, { encoding: 'utf-8' });
        const info = JSON.parse(outInfo);
        
        const outSec = execSync(`gmgn-cli token security --chain sol --address ${ca} --raw`, { encoding: 'utf-8' });
        const sec = JSON.parse(outSec);

        // Security check
        if (!sec.renounced_mint || !sec.renounced_freeze_account) {
            console.log(`[WARN] Not renounced`);
            return false;
        }

        // Holding risk check
        const top10Rate = parseFloat(sec.top_10_holder_rate || '0');
        if (top10Rate > 0.5) {
            console.log(`[WARN] Top 10 hold > 50% (${(top10Rate*100).toFixed(2)}%)`);
            return false;
        }

        // Smart money check
        const smartWallets = info.wallet_tags_stat?.smart_wallets || 0;
        if (smartWallets < 1) {
             console.log(`[WARN] 0 Smart Money wallets`);
             // return false; // Uncomment if strictly requiring SM
        }

        console.log(`[SAFE] Passed checks. Top10: ${(top10Rate*100).toFixed(2)}%, SmartWallets: ${smartWallets}`);
        return true;
    } catch (err: any) {
        console.error(`[FILTER ERR] ${err.message}`);
        return false;
    }
}
