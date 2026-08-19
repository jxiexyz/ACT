import { listenToTools } from './ingest';
import { extractCA, checkRug } from './filter';
import { executeSwap } from './trade';

const BUY_AMOUNT_SOL = 0.1;

async function main() {
    console.log("[START] Alpha Sniper CT Active");
    
    listenToTools(async (rawText) => {
        const ca = extractCA(rawText);
        if (!ca) return;

        const isSafe = await checkRug(ca);
        if (!isSafe) {
            console.log(`[SKIP] Rug detected or unsafe: ${ca}`);
            return;
        }

        console.log(`[BUY] Sniping ${ca}`);
        const txid = await executeSwap(ca, BUY_AMOUNT_SOL, 'buy');
        console.log(`[SUCCESS] TX: ${txid}`);
    });
}

main();