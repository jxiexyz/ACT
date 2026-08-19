import axios from 'axios';

// Polling interval in ms (e.g. 5000 = 5 seconds)
const POLL_INTERVAL = 5000;

// Keep track of processed IDs to avoid duplicate buys
const processedEvents = new Set<string>();

export function listenToTools(callback: (rawText: string) => void) {
    console.log(`[INGEST] Polling 985monitor pump callouts every ${POLL_INTERVAL}ms...`);
    
    setInterval(async () => {
        try {
            const res = await axios.get('https://985monitor.xyz/api/pump-callout-events?limit=5');
            const events = res.data?.events || [];
            
            for (const ev of events) {
                const id = ev.key;
                if (!processedEvents.has(id)) {
                    processedEvents.add(id);
                    
                    const ca = ev.tokenAddress;
                    const thesis = ev.content?.pumpMeta?.thesis || '';
                    const mc = ev.marketCap || 0;
                    
                    // We construct a mock string for the existing pipeline, 
                    // or we could just pass the CA directly if we refactored slightly.
                    // For now, we simulate the "rawText" alert format.
                    const rawText = `[985monitor] CA: ${ca} | MC: ${mc} | Thesis: ${thesis}`;
                    
                    // Only trigger if MC is within a sweet spot? (optional)
                    if (mc > 5000 && mc < 200000) {
                        callback(rawText);
                    }
                }
            }
        } catch (error: any) {
            console.error(`[INGEST] API Error: ${error.message}`);
        }
    }, POLL_INTERVAL);
}