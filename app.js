// Simple frontend for Telegram Mini App slot
const tg = window.Telegram.WebApp;
tg.expand && tg.expand();

const SYMBOLS = ['🍒','🍋','🍊','7️⃣','⭐'];

const reelsEl = document.getElementById('reels');
const betInput = document.getElementById('bet');
const spinBtn = document.getElementById('spin');
const allBtn = document.getElementById('all');
const msgEl = document.getElementById('message');
const balanceEl = document.getElementById('balance');

function setBalance(n){
  balanceEl.textContent = `Wallet: ${n} STC`;
}

// If bot passed initial balance via initDataUnsafe (optional), show it
try{
  const info = tg.initDataUnsafe || {};
  if(info.user) setBalance('—');
}catch(e){}

function spinAnimation(reels){
  const nodes = reelsEl.querySelectorAll('.reel');
  let i=0; const interval = setInterval(()=>{
    nodes.forEach(n=>n.textContent = SYMBOLS[Math.floor(Math.random()*SYMBOLS.length)]);
    i++; if(i>15){ clearInterval(interval); nodes.forEach((n,idx)=> n.textContent = reels[idx]); }
  },90);
}

function sendPlay(bet){
  msgEl.textContent = 'Sending play to bot...';
  try{
    // Send plain string data; bot will handle web_app_data
    tg.sendData(String(bet));
    msgEl.textContent = 'Play requested. Waiting for result...';
    // Try real-time status via bot API if available (must be provided as ?bot_api=https://your-bot.example.com)
    const params = new URLSearchParams(window.location.search);
    const botApi = params.get('bot_api') || params.get('botApi');
    const userId = (tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.id) || null;
    if (botApi && userId) {
      pollResult(botApi, userId);
    } else {
      msgEl.textContent += ' (open chat with the bot to see the result)';
    }
  }catch(e){
    msgEl.textContent = 'Failed to send data to bot: '+e.message;
  }
}

// Poll the bot API for status (credit + last spin)
async function pollResult(botApi, userId) {
  const url = new URL('/api/slot/status', botApi).toString();
  const start = Date.now();
  const timeout = 15000; // 15s
  let lastTs = 0;
  while (Date.now() - start < timeout) {
    try {
      const res = await fetch(url + `?userId=${encodeURIComponent(userId)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.last && data.last.ts && data.last.ts > lastTs) {
          // show result
          lastTs = data.last.ts;
          const { reels, bet, winnings, final } = data.last;
          const reelsText = `🎰 | ${reels.join(' | ')} |`;
          if (winnings > 0) msgEl.textContent = `${reelsText} \nYou won ${winnings} STC! Wallet: ${final} STC`;
          else msgEl.textContent = `${reelsText} \nYou lost ${bet} STC. Wallet: ${final} STC`;
          setBalance(final);
          return;
        } else {
          // update balance only
          if (typeof data.credit !== 'undefined') setBalance(data.credit);
        }
      }
    } catch (e) {
      console.error('poll error', e);
    }
    await new Promise(r => setTimeout(r, 1000));
  }
  // timeout
  msgEl.textContent = msgEl.textContent + ' (no real-time response; check chat)';
}

spinBtn.addEventListener('click', ()=>{
  const val = betInput.value.trim();
  if(!val) return msgEl.textContent='Enter bet or press Bet All.';
  const bet = Number(val);
  if(!Number.isFinite(bet) || bet<=0) return msgEl.textContent='Bet must be a positive number.';
  const reels = [SYMBOLS[Math.floor(Math.random()*SYMBOLS.length)],SYMBOLS[Math.floor(Math.random()*SYMBOLS.length)],SYMBOLS[Math.floor(Math.random()*SYMBOLS.length)]];
  spinAnimation(reels);
  sendPlay(bet);
});

allBtn.addEventListener('click', ()=>{
  // signal 'all' to server
  const reels = [SYMBOLS[Math.floor(Math.random()*SYMBOLS.length)],SYMBOLS[Math.floor(Math.random()*SYMBOLS.length)],SYMBOLS[Math.floor(Math.random()*SYMBOLS.length)]];
  spinAnimation(reels);
  sendPlay('all');
});
