import { execSync } from 'child_process';

const BUY_AMOUNT_LAMPORTS = 100_000_000; // 0.1 SOL in lamports
const SOL_ADDRESS = 'So11111111111111111111111111111111111111112';

// NOTE: Hardcoding the wallet address that corresponds to the private key for the API
const WALLET_PUBKEY = 'DTd87DaKnD41Bxi1Wt8ahkwJQajZ7R4EGfP3dyFBWMWS'; 

export async function executeSwap(ca: string, amount: number, side: 'buy'|'sell'): Promise<string> {
    console.log(`[TRADE] Executing ${side} for ${amount} SOL on ${ca} via GMGN CLI...`);
    
    // To execute trades automatically without prompt, we need the env var
    const env = { ...process.env, GMGN_ALLOW_AUTOMATED_TRADES: '1' };

    try {
        let cmd = '';
        if (side === 'buy') {
            cmd = `gmgn-cli swap --chain sol --from ${WALLET_PUBKEY} --input-token ${SOL_ADDRESS} --output-token ${ca} --amount ${BUY_AMOUNT_LAMPORTS} --slippage 30 --anti-mev --yes --raw`;
        } else {
            // Sell logic would go here. Usually sending --percent 100
            cmd = `gmgn-cli swap --chain sol --from ${WALLET_PUBKEY} --input-token ${ca} --output-token ${SOL_ADDRESS} --percent 100 --slippage 30 --anti-mev --yes --raw`;
        }

        const out = execSync(cmd, { env, encoding: 'utf-8' });
        const res = JSON.parse(out);

        if (res.code === 0 && res.data && res.data.hash) {
            return res.data.hash;
        } else {
            throw new Error(`Swap failed: ${res.msg || JSON.stringify(res)}`);
        }
    } catch (err: any) {
        console.error(`[TRADE ERR] ${err.message}`);
        return "failed";
    }
}
