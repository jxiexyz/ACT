export function listenToTools(callback: (rawText: string) => void) {
    // Mock ingest. Replace with actual API/Webhook logic.
    console.log("[INGEST] Listening to tools...");
    
    // Simulating a call from a tool after 3 seconds
    setTimeout(() => {
        const mockAlpha = "Bagus nih project, CA: 7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs moon soon!";
        console.log(`[TOOL EVENT] Received: "${mockAlpha}"`);
        callback(mockAlpha);
    }, 3000);
}