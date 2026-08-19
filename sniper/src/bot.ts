const TelegramBot = require('node-telegram-bot-api');
import { execSync } from 'child_process';

const token = '8617262446:AAEUWtIwzyCRjbsoZeSt55w9xQHGp823qFc';
export const bot = new TelegramBot(token, { polling: true });

// NOTE: Hardcoding the same wallet pubkey
const WALLET_PUBKEY = 'HehMBSJUSrvbWdpp92Lew6gEfXn9F8Lj1ToFWdHhewpG'; 

bot.onText(/\/balance/, (msg: any) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, "⏳ Checking balance via GMGN CLI...");
    
    try {
        const out = execSync(`gmgn-cli portfolio info --raw`, { encoding: 'utf-8' });
        const res = JSON.parse(out);
        
        let reply = "💰 **Wallet Balances**\n\n";
        for (const w of res) {
            reply += `- ${w.chain.toUpperCase()}: ${w.wallet_address}\n  Balance: ${w.balance}\n\n`;
        }
        
        bot.sendMessage(chatId, reply, { parse_mode: 'Markdown' });
    } catch (err: any) {
        bot.sendMessage(chatId, `❌ Error: ${err.message}`);
    }
});

bot.onText(/\/pnl/, (msg: any) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, "⏳ Checking holdings & PnL...");
    
    try {
        const out = execSync(`gmgn-cli portfolio holdings --chain sol --address ${WALLET_PUBKEY} --raw`, { encoding: 'utf-8' });
        const res = JSON.parse(out);
        
        if (res.length === 0) {
            bot.sendMessage(chatId, "No active positions.");
            return;
        }

        let reply = "📈 **Active Positions (SOL)**\n\n";
        for (const pos of res.slice(0, 10)) { // show top 10
            const profitStr = pos.unrealized_profit ? `$${pos.unrealized_profit}` : "N/A";
            const valStr = pos.usd_value ? `$${pos.usd_value}` : "N/A";
            
            reply += `**${pos.token.symbol}** (${pos.token.address})\n`;
            reply += `- Value: ${valStr}\n`;
            reply += `- PnL: ${profitStr}\n\n`;
        }
        
        bot.sendMessage(chatId, reply, { parse_mode: 'Markdown' });
    } catch (err: any) {
        bot.sendMessage(chatId, `❌ Error: ${err.message}`);
    }
});

export function notifyEntry(ca: string, mc: number, txid: string) {
    // Replace with your actual Telegram Chat ID to broadcast entries automatically
    // The admin's telegram chat ID (You need to message the bot first so it can get your ID)
    const ADMIN_CHAT_ID = '645790395'; // Found from earlier TG session context
    bot.sendMessage(ADMIN_CHAT_ID, `🚀 **NEW SNIPE EXECUTED**\n\n📌 **CA:** \`${ca}\`\n💰 **MC:** $${mc}\n🔗 **TX:** [Solscan](https://solscan.io/tx/${txid})`, { parse_mode: 'Markdown' });
}
