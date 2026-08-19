import { listenToTools } from './ingest';
import { extractCA, checkRug } from './filter';
import { executeSwap } from './trade';

const { notifyEntry } = require('./bot');

const BUY_AMOUNT_SOL = 0.1;

async function main() {
    console.log("[START] Autonomous Alpha Sniper CT Active");
    
    listenToTools(async (rawText, mc) => {
        const ca = extractCA(rawText);
        if (!ca) return;

        const isSafe = await checkRug(ca, rawText, mc);
        if (!isSafe) {
            console.log(`[SKIP] Agent rejected or unsafe: ${ca}`);
            return;
        }

        console.log(`[BUY] Agent Approved! Sniping ${ca}`);
        const txid = await executeSwap(ca, BUY_AMOUNT_SOL, 'buy');
        console.log(`[SUCCESS] TX: ${txid}`);
        
        // Notify Telegram
        notifyEntry(ca, mc, txid);
    });
}

main();