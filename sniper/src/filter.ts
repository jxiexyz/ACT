export function extractCA(text: string): string | null {
    // Solana CA: Base58, 32-44 chars
    const match = text.match(/[1-9A-HJ-NP-Za-km-z]{32,44}/);
    return match ? match[0] : null;
}

export async function checkRug(ca: string): Promise<boolean> {
    // Mock Rugcheck logic. Implement actual Rugcheck API or GMGN API here.
    console.log(`[FILTER] Validating ${ca}...`);
    return true; // assume safe for now
}