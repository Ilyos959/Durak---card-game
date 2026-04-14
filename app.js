const suits = ['♠', '♥', '♦', '♣'];
const ranks36 = ['6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const ranks52 = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

let deck = [], players = [], field = [], discard = [];
let trump;
let attackerIdx = 0;
let defenderIdx = 1;
let phase = 'attack';
let gameEnded = false;
let currentRanks = ranks36;
let isPolling = false;
let defenderInitialHandSize = 0;
let passedPlayers = new Set();
let userSettings = {
    sound: true,
    transfer: true,
    theme: 'default',
    playerCount: 2,
    deckSize: 36,
    language: 'ru'
};

const translations = {
    ru: {
        gameTitle: "Дурак: Премиум Мультиплеер",
        loading: "Загрузка...",
        trump: "Козырь",
        remaining: "Осталось: {n}",
        take: "Взять",
        bite: "Бито",
        result: "Результат",
        playAgain: "Играть снова",
        settings: "Настройки",
        players: "Игроков (2-6)",
        deckSize: "Размер колоды",
        cards36: "36 Карт",
        cards52: "52 Карты",
        soundEffects: "Звуковые эффекты",
        transferDurak: "Переводной дурак",
        theme: "Тема оформления",
        themeDefault: "Кристальный Зеленый",
        themeBlue: "Неоновый Синий",
        themePurple: "Киберпанк (Фиолетовый)",
        themeRed: "Тёмное Казино (Красный)",
        applyRestart: "Применить и Рестарт",
        close: "Просто закрыть",
        language: "Язык",
        yourTurnDefend: "🛡️ Ваша очередь защищаться!",
        beingAttacked: "🛑 Вас атакуют!",
        yourTurnAttack: "🎯 Ваш ход (Атака)",
        botAttacking: "⚔️ Бот {id1} атакует Бота {id2}",
        botName: "Бот {id} ({count})",
        botLeft: "Бот {id} (Вышел)",
        win: "Вы победили!",
        lose: "Вы Дурак!",
        gameEnded: "Игра окончена (Вышли)"
    },
    en: {
        gameTitle: "Durak: Premium Multiplayer",
        loading: "Loading...",
        trump: "Trump",
        remaining: "Remaining: {n}",
        take: "Take",
        bite: "Done",
        result: "Result",
        playAgain: "Play Again",
        settings: "Settings",
        players: "Players (2-6)",
        deckSize: "Deck Size",
        cards36: "36 Cards",
        cards52: "52 Cards",
        soundEffects: "Sound Effects",
        transferDurak: "Transfer Durak",
        theme: "Theme",
        themeDefault: "Crystal Green",
        themeBlue: "Neon Blue",
        themePurple: "Cyberpunk (Purple)",
        themeRed: "Dark Casino (Red)",
        applyRestart: "Apply & Restart",
        close: "Just Close",
        language: "Language",
        yourTurnDefend: "🛡️ Your turn to defend!",
        beingAttacked: "🛑 You are being attacked!",
        yourTurnAttack: "🎯 Your turn (Attack)",
        botAttacking: "⚔️ Bot {id1} is attacking Bot {id2}",
        botName: "Bot {id} ({count})",
        botLeft: "Bot {id} (Left)",
        win: "You Win!",
        lose: "You are the Fool!",
        gameEnded: "Game Over (Left)"
    },
    uz: {
        gameTitle: "Durak: Premium Ko'p foydalanuvchili",
        loading: "Yuklanmoqda...",
        trump: "Kozir",
        remaining: "Qoldi: {n}",
        take: "Olish",
        bite: "Bito",
        result: "Natija",
        playAgain: "Yana o'ynash",
        settings: "Sozlamalar",
        players: "O'yinchilar (2-6)",
        deckSize: "Karta soni",
        cards36: "36 Karta",
        cards52: "52 Karta",
        soundEffects: "Ovoz effektlari",
        transferDurak: "O'tkazma durak",
        theme: "Mavzu",
        themeDefault: "Kristal Yashil",
        themeBlue: "Neon Moviy",
        themePurple: "Kiberpank (Binafsha)",
        themeRed: "Qora Kazino (Qizil)",
        applyRestart: "Tasdiqlash va Restart",
        close: "Shunchaki yopish",
        language: "Til",
        yourTurnDefend: "🛡️ Sizning himoya navbatingiz!",
        beingAttacked: "🛑 Sizga hujum qilinmoqda!",
        yourTurnAttack: "🎯 Sizning yurishingiz (Hujum)",
        botAttacking: "⚔️ Bot {id1} Bot {id2}ga hujum qilmoqda",
        botName: "Bot {id} ({count})",
        botLeft: "Bot {id} (Chiqdi)",
        win: "Siz g'alaba qozondingiz!",
        lose: "Siz Duraksiz!",
        gameEnded: "O'yin tugadi (Chiqdi)"
    }
};

function t(key, params = {}) {
    let lang = userSettings.language || 'ru';
    let text = translations[lang][key] || key;
    for (let p in params) {
        text = text.replace(`{${p}}`, params[p]);
    }
    return text;
}


function toggleSettings() {
    document.getElementById('settings-screen').classList.toggle('visible');
}

function updateSettings() {
    let oldPlayers = userSettings.playerCount;
    let oldDeck = userSettings.deckSize;

    userSettings.sound = document.getElementById('setting-sound').checked;
    userSettings.transfer = document.getElementById('setting-transfer').checked;
    userSettings.theme = document.getElementById('setting-theme').value;
    userSettings.language = document.getElementById('setting-lang').value;
    
    let pCount = parseInt(document.getElementById('setting-players').value) || 2;
    if (pCount > 6) {
        pCount = 6;
        document.getElementById('setting-players').value = 6;
    } else if (pCount < 2) {
        pCount = 2;
        document.getElementById('setting-players').value = 2;
    }
    userSettings.playerCount = pCount;
    userSettings.deckSize = parseInt(document.getElementById('setting-deckCount').value) || 36;
    document.body.dataset.theme = userSettings.theme;
    
    applyTranslations();

    if (oldPlayers !== userSettings.playerCount || oldDeck !== userSettings.deckSize) {
        restartGame();
    } else {
        render();
    }
}

function applyTranslations() {
    document.title = t('gameTitle');
    
    const mapping = {
        'trump-label': 'trump',
        'take-btn': 'take',
        'bite-btn': 'bite',
        'restart-btn-static': 'playAgain',
        'settings-title': 'settings',
        'label-players': 'players',
        'label-deckSize': 'deckSize',
        'opt-36': 'cards36',
        'opt-52': 'cards52',
        'label-sound': 'soundEffects',
        'label-transfer': 'transferDurak',
        'label-theme': 'theme',
        'label-lang': 'language',
        'opt-theme-default': 'themeDefault',
        'opt-theme-blue': 'themeBlue',
        'opt-theme-purple': 'themePurple',
        'opt-theme-red': 'themeRed',
        'apply-btn': 'applyRestart',
        'close-btn': 'close'
    };

    for (let id in mapping) {
        let el = document.getElementById(id);
        if (el) el.innerText = t(mapping[id]);
    }
}


async function restartGame() {
    applyTranslations();
    sounds.deal();
    let screen = document.getElementById('game-over-screen');
    if(screen) screen.classList.remove('visible');
    
    gameEnded = false;
    field = [];
    discard = [];
    players = [];
    
    for (let i = 0; i < userSettings.playerCount; i++) {
        players.push({
            id: i,
            isBot: i !== 0,
            hand: [],
            state: 'active'
        });
    }

    attackerIdx = 0;
    defenderIdx = 1;
    phase = 'attack';
    passedPlayers.clear();
    defenderInitialHandSize = 0;
    isPolling = false;

    createDeck();
    render();
    await deal(true);
    defenderInitialHandSize = players[defenderIdx] ? players[defenderIdx].hand.length : 0;
    render();
    runAILoop();
}




function createDeck() {
    deck = [];
    currentRanks = userSettings.deckSize === 52 ? ranks52 : ranks36;
    for (let s of suits) {
        for (let r of currentRanks) {
            deck.push({ suit: s, rank: r });
        }
    }
    deck.sort(() => Math.random() - 0.5);
    
    trump = deck[0].suit;
    let ts = document.getElementById('trump-suit');
    if(ts) {
        ts.innerText = trump;
        if (trump === '♥' || trump === '♦') ts.classList.add('red');
        else ts.classList.remove('red');
    }
}

function getActivePlayersCount() {
    return players.filter(p => p.state === 'active').length;
}

function nextPlayer(idx) {
    let next = (idx + 1) % players.length;
    let fallback = 0;
    while (players[next].state !== 'active' && fallback < 10) {
        next = (next + 1) % players.length;
        fallback++;
    }
    return next;
}

async function deal(isInitial = false) {
    if (gameEnded) return;
    if (getActivePlayersCount() <= 1) {
        gameEnded = true;
        checkWinConditions();
        return;
    }

    const deckEl = document.getElementById('deck');
    const deckRect = deckEl ? deckEl.getBoundingClientRect() : {left: 40, top: window.innerHeight/2, width: 110, height: 160};

    let order = [attackerIdx];
    let curr = nextPlayer(attackerIdx);
    let loopProtect = 0;
    while (curr !== attackerIdx && loopProtect < 20) {
        if (curr !== defenderIdx && players[curr] && players[curr].state === 'active') order.push(curr);
        curr = nextPlayer(curr);
        loopProtect++;
    }
    if (players[defenderIdx] && players[defenderIdx].state === 'active' && attackerIdx !== defenderIdx) order.push(defenderIdx);

    let animPromises = [];
    for (const idx of order) {
        while (players[idx].hand.length < 6 && deck.length > 0) {
            const card = deck.shift();
            players[idx].hand.push(card);
            
            let targetEl;
            if (idx === 0) targetEl = document.getElementById('player');
            else {
                const bots = players.filter(p => p.isBot);
                const botIdxInList = bots.findIndex(b => b.id === idx);
                targetEl = document.querySelectorAll('.opponent-wrap')[botIdxInList];
            }

            if (targetEl) {
                const targetRect = targetEl.getBoundingClientRect();
                const totalInHand = players[idx].hand.length;
                const style = getCardTargetStyle(idx, totalInHand - 1, totalInHand);
                
                const tRect = {
                    left: targetRect.left,
                    top: targetRect.top,
                    width: targetRect.width,
                    height: targetRect.height,
                    cardW: 110,
                    cardH: 160,
                    transform: style.transform
                };
                
                let p = new Promise(resolve => {
                    flyCard(card, deckRect, tRect, resolve, idx !== 0);
                });

                if (isInitial) {
                    animPromises.push(p);
                } else {
                    sounds.draw();
                    await p;
                    render();
                    await new Promise(r => setTimeout(r, 60)); // Fast cascading for refills
                }
            }
        }
    }

    if (isInitial) {
        sounds.deal();
        await Promise.all(animPromises);
        render();
    }
    await new Promise(r => setTimeout(r, 400));
}




const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function ensureAudio() {
    if (audioCtx.state === 'suspended') audioCtx.resume();
}
document.body.addEventListener('click', ensureAudio);
document.body.addEventListener('touchstart', ensureAudio);

const sounds = {
    cardPlay: () => {
        if (!userSettings.sound) return;
        ensureAudio();
        try {
            const bufferSize = audioCtx.sampleRate * 0.05;
            const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
            const noise = audioCtx.createBufferSource();
            noise.buffer = buffer;
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass'; filter.frequency.value = 1400;
            const gain = audioCtx.createGain();
            let t = audioCtx.currentTime;
            gain.gain.setValueAtTime(0.4, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.04);
            noise.connect(filter).connect(gain).connect(audioCtx.destination);
            noise.start();
        } catch (e) { }
    },
    take: () => {
        if (!userSettings.sound) return;
        ensureAudio();
        try {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'triangle'; let t = audioCtx.currentTime;
            osc.frequency.setValueAtTime(400, t); osc.frequency.exponentialRampToValueAtTime(100, t + 0.15);
            gain.gain.setValueAtTime(0.1, t); gain.gain.linearRampToValueAtTime(0.01, t + 0.15);
            osc.connect(gain).connect(audioCtx.destination);
            osc.start(t); osc.stop(t + 0.15);
        } catch (e) { }
    },
    deal: () => {
        if (!userSettings.sound) return;
        ensureAudio();
        try {
            let now = audioCtx.currentTime;
            for (let i = 0; i < 6; i++) {
                let startTime = now + (i * 0.08);
                const bSize = audioCtx.sampleRate * 0.02;
                const buffer = audioCtx.createBuffer(1, bSize, audioCtx.sampleRate);
                const data = buffer.getChannelData(0);
                for (let j = 0; j < bSize; j++) data[j] = Math.random() * 2 - 1;
                const noise = audioCtx.createBufferSource();
                noise.buffer = buffer;
                const filter = audioCtx.createBiquadFilter();
                filter.type = 'highpass'; filter.frequency.value = 5000;
                const gain = audioCtx.createGain();
                gain.gain.setValueAtTime(0, startTime);
                gain.gain.linearRampToValueAtTime(0.06, startTime + 0.002);
                gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.015);
                noise.connect(filter).connect(gain).connect(audioCtx.destination);
                noise.start(startTime);
            }
        } catch (e) { }
    },
    draw: () => {
        if (!userSettings.sound) return;
        ensureAudio();
        try {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine'; let t = audioCtx.currentTime;
            osc.frequency.setValueAtTime(250, t); osc.frequency.exponentialRampToValueAtTime(550, t + 0.12);
            gain.gain.setValueAtTime(0, t);
            gain.gain.linearRampToValueAtTime(0.1, t + 0.02);
            gain.gain.linearRampToValueAtTime(0, t + 0.12);
            osc.connect(gain).connect(audioCtx.destination);
            osc.start(t); osc.stop(t + 0.12);
        } catch (e) { }
    },
    win: () => { 
        if(!userSettings.sound) return;
        ensureAudio();
        try{ const osc = audioCtx.createOscillator(); const gain = audioCtx.createGain(); osc.type = 'sine'; let t = audioCtx.currentTime; osc.frequency.setValueAtTime(523.25, t); osc.frequency.setValueAtTime(659.25, t + 0.1); osc.frequency.setValueAtTime(783.99, t + 0.2); osc.frequency.setValueAtTime(1046.50, t + 0.3); gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(0.1, t + 0.05); gain.gain.setValueAtTime(0.1, t + 0.3); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8); osc.connect(gain).connect(audioCtx.destination); osc.start(t); osc.stop(t + 0.8); }catch(e){}
    },
    lose: () => {
        if(!userSettings.sound) return;
        ensureAudio();
        try{ const osc = audioCtx.createOscillator(); const gain = audioCtx.createGain(); osc.type = 'sawtooth'; let t = audioCtx.currentTime; osc.frequency.setValueAtTime(300, t); osc.frequency.exponentialRampToValueAtTime(100, t + 0.6); gain.gain.setValueAtTime(0.1, t); gain.gain.exponentialRampToValueAtTime(0.01, t + 0.6); osc.connect(gain).connect(audioCtx.destination); osc.start(t); osc.stop(t + 0.6); }catch(e){}
    }
};


function flyCard(cardObj, fromRect, toRect, callback, isFaceDown = false) {
    const fly = createCard(cardObj, isFaceDown);
    fly.classList.add('flying');
    
    const startW = fromRect.cardW || 110;
    const startH = fromRect.cardH || 160;
    const endW = toRect.cardW || 110;
    const endH = toRect.cardH || 160;
    
    fly.style.width = startW + 'px';
    fly.style.height = startH + 'px';
    fly.style.left = fromRect.left + (fromRect.width / 2 - startW / 2) + 'px';
    fly.style.top = fromRect.top + (fromRect.height / 2 - startH / 2) + 'px';
    
    document.body.appendChild(fly);
    fly.offsetHeight;

    fly.style.width = endW + 'px';
    fly.style.height = endH + 'px';
    fly.style.left = toRect.left + (toRect.width / 2 - endW / 2) + 'px';
    fly.style.top = toRect.top + (toRect.height / 2 - endH / 2) + 'px';
    if (toRect.transform) fly.style.transform = toRect.transform;

    setTimeout(() => {
        if (callback) callback();
        // Use double RAF to ensure the DOM is updated and painted
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                fly.remove();
            });
        });
    }, 610); // Slightly more than the 0.6s CSS transition
}




function createCard(c, isFaceDown = false) {
    let d = document.createElement('div');
    d.className = 'card';
    if (isFaceDown) {
        d.style.background = 'var(--card-enemy-bg)';
        d.style.border = '1px solid #333';
        return d;
    }
    if (c.suit === '♥' || c.suit === '♦') d.classList.add('red');
    
    let tl = document.createElement('div'); tl.className = 'corner top-left'; tl.innerHTML = `${c.rank}<br><span class="corner-suit">${c.suit}</span>`;
    let br = document.createElement('div'); br.className = 'corner bottom-right'; br.innerHTML = `${c.rank}<br><span class="corner-suit">${c.suit}</span>`;
    let cc = document.createElement('div'); cc.className = 'center-suit'; cc.innerHTML = c.suit;
    
    d.appendChild(tl); d.appendChild(br); d.appendChild(cc);
    return d;
}


function updateTurnIndicator() {
    let el = document.getElementById('turn-indicator');
    if (!el) return;
    
    if (defenderIdx === 0) {
        if(phase === 'defend') el.innerHTML = t('yourTurnDefend');
        else el.innerHTML = t('beingAttacked');
        el.className = 'turn-indicator enemy-turn';
    } else {
        if(attackerIdx === 0) el.innerHTML = t('yourTurnAttack');
        else el.innerHTML = t('botAttacking', {id1: attackerIdx, id2: defenderIdx});
        el.className = 'turn-indicator';
    }
}


function getCardTargetStyle(pIdx, cIdx, total) {
    if (pIdx === 0) { // Player
        let rot = (cIdx - (total - 1) / 2) * 3;
        let y = Math.pow(cIdx - (total - 1) / 2, 2) * 1.5;
        let x = (cIdx - (total - 1) / 2) * 36;
        return {
            rot: rot,
            transform: `rotate(${rot}deg) translateY(${y}px) translateX(${x}px)`,
            width: 110,
            height: 160
        };
    } else { // Bot
        let rot = (cIdx - (total - 1) / 2) * 8;
        let x = (cIdx - (total - 1) / 2) * 15;
        return {
            rot: rot,
            transform: `rotate(${rot}deg) translateX(${x}px)`,
            width: 60,
            height: 90
        };
    }
}

function render() {
    updateTurnIndicator();
    let dc = document.getElementById('deck-count');
    if (dc) dc.innerText = t('remaining', {n: deck.length});

    let takeBtn = document.getElementById('take-btn');
    let biteBtn = document.getElementById('bite-btn');
    
    if (takeBtn) takeBtn.style.display = (phase === 'defend' && defenderIdx === 0) ? 'inline-block' : 'none';
    if (biteBtn) {
        let hum = players[0];
        let humanActive = hum && hum.state === 'active';
        let humanAttacking = humanActive && defenderIdx !== 0 && !passedPlayers.has(0);
        // Show Bito button if human is attacking and there are cards on the field, regardless of phase
        biteBtn.style.display = (field.length > 0 && humanAttacking) ? 'inline-block' : 'none';
    }

    let dDiv = document.getElementById('deck');
    let dpDiv = document.getElementById('discard-pile');
    if(dDiv) dDiv.innerHTML = '';
    if(dpDiv) dpDiv.innerHTML = '';

    discard.forEach((c, i) => {
        let div = document.createElement('div'); div.className = 'card';
        div.style.background = 'var(--card-enemy-bg)'; div.style.border = '1px solid #333';
        let rot = Math.sin(i * 12.9898) * 45; let x = Math.sin(i * 78.233) * 15; let y = Math.cos(i * 45.123) * 15;
        div.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`; div.style.zIndex = i;
        dpDiv.appendChild(div);
    });

    if (deck.length > 0) {
        let div = document.createElement('div'); div.className = 'card';
        div.style.background = 'var(--card-enemy-bg)'; div.style.border = '1px solid #333';
        div.style.transform = 'rotate(90deg) translateX(40px)';
        dDiv.appendChild(div);
    }

    let f = document.getElementById('field');
    if(f) {
        f.innerHTML = '';
        field.forEach((pair, pairIndex) => {
            let pairOffsetX = (pairIndex - (field.length - 1) / 2) * 130;
            if (pair.attack) {
                let div = createCard(pair.attack);
                let rot = (Math.random() * 8 - 4);
                div.style.transform = `translate(${pairOffsetX}px, 0px) rotate(${rot}deg)`;
                div.style.zIndex = pairIndex * 2;
                f.appendChild(div);
            }
            if (pair.defend) {
                let div = createCard(pair.defend);
                let rot = (Math.random() * 8 - 4 + 10);
                div.style.transform = `translate(${pairOffsetX + 20}px, 20px) rotate(${rot}deg)`;
                div.style.zIndex = pairIndex * 2 + 1;
                f.appendChild(div);
            }
        });
    }

    let oppsContainer = document.getElementById('opponents');
    if(oppsContainer) {
        oppsContainer.innerHTML = '';
        let bots = players.filter(p => p.id !== 0);
        bots.forEach(opp => {
            let wrap = document.createElement('div'); wrap.className = 'opponent-wrap';
            let name = document.createElement('div'); name.className = 'name';
            name.innerText = t('botName', {id: opp.id, count: opp.hand.length});
            
            if (opp.id === attackerIdx) name.style.color = 'var(--accent)';
            if (opp.id === defenderIdx) name.style.color = 'var(--primary)';
            if (opp.state !== 'active') {
                name.style.textDecoration = 'line-through';
                name.innerText = t('botLeft', {id: opp.id});
            }

            let handDiv = document.createElement('div'); handDiv.className = 'opponent-hand';
            if (opp.state === 'active') {
                opp.hand.forEach((c, idx) => {
                    let div = createCard(c, true);
                    let style = getCardTargetStyle(opp.id, idx, opp.hand.length);
                    div.style.transform = style.transform;
                    handDiv.appendChild(div);
                });
            }
            wrap.appendChild(handDiv);
            wrap.appendChild(name);
            oppsContainer.appendChild(wrap);
        });
    }

    let pContainer = document.getElementById('player');
    if(pContainer && players[0]) {
        pContainer.innerHTML = '';
        let eTotal = players[0].hand.length;
        players[0].hand.forEach((cardObj, i) => {
            let div = createCard(cardObj);
            let playable = false;

            if (players[0].state === 'active') {
                // Allow attack if human is NOT the defender and hasn't passed
                if (defenderIdx !== 0 && !passedPlayers.has(0)) {
                    if (canPlayAttack(cardObj, 0)) playable = true;
                } else if (phase === 'defend' && defenderIdx === 0) {


                    let targetPair = field.find(p => p.defend === null);
                    if (targetPair && canBeat(cardObj, targetPair.attack)) playable = true;
                    if (userSettings.transfer && field.every(p => p.defend === null)) {
                        let reqRank = field.length > 0 ? field[0].attack.rank : null;
                        if (reqRank && cardObj.rank === reqRank && players[nextPlayer(0)].hand.length >= (field.length + 1)) playable = true;
                    }
                }
            }

            let style = getCardTargetStyle(0, i, eTotal);
            div.style.setProperty('--rot', `${style.rot}deg`);
            div.style.transform = style.transform;
            // Also store for drag logic
            div.dataset.origTransform = style.transform;

            if (playable) {
                div.classList.add('playable');
                div.onmousedown = handleDrag;
                div.ontouchstart = handleDrag;
                function handleDrag(e) {
                    if(isPolling || gameEnded) return;

                    let startX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
                    let startY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
                    let isDragging = true; 
                    div.style.transition = 'none'; div.style.zIndex = 1000;
                    
                    function onMove(moveEvent) {
                        if (!isDragging) return;
                        let currentX = moveEvent.type.includes('touch') ? moveEvent.touches[0].clientX : moveEvent.clientX;
                        let currentY = moveEvent.type.includes('touch') ? moveEvent.touches[0].clientY : moveEvent.clientY;
                        let dx = currentX - startX; let dy = currentY - startY;
                        div.style.transform = `rotate(calc(var(--rot) * 0.5)) translateY(-40px) translateX(${dx}px) translateY(${dy}px) scale(1.1)`;
                    }
                    
                    function onEnd(upEvent) {
                        isDragging = false;
                        document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onEnd);
                        document.removeEventListener('touchmove', onMove); document.removeEventListener('touchend', onEnd);
                        div.style.transition = 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
                        
                        if (startY - endY > 100 || (Math.abs(startY - endY) < 10)) { // swipe up or tap
                            // Process attack even in 'defend' phase
                            if (defenderIdx !== 0 && canPlayAttack(cardObj, 0)) {
                                field.push({attack: cardObj, defend: null});
                                players[0].hand.splice(i, 1);
                                sounds.cardPlay();
                                passedPlayers.clear();
                                phase = 'defend';
                                render();
                                runAILoop();
                            } else if (phase === 'defend' && defenderIdx === 0) {
                                let reqRank = field.length > 0 ? field[0].attack.rank : null;
                                if(userSettings.transfer && field.every(p => p.defend === null) && cardObj.rank === reqRank && players[nextPlayer(0)].hand.length >= (field.length + 1)) {
                                    field.push({attack: cardObj, defend: null});
                                    players[0].hand.splice(i, 1);
                                    sounds.cardPlay();
                                    passedPlayers.clear();
                                    defenderIdx = nextPlayer(0);
                                    phase = 'defend';
                                    render();
                                    runAILoop();
                                } else {
                                    let targetPair = field.find(p => p.defend === null);
                                    if(targetPair && canBeat(cardObj, targetPair.attack)) {
                                        targetPair.defend = cardObj;
                                        players[0].hand.splice(i, 1);
                                        sounds.cardPlay();
                                        if(!field.some(p => p.defend === null)) phase = 'attack';
                                        render();
                                        runAILoop();
                                    } else {
                                        div.style.transform = div.dataset.origTransform;
                                    }
                                }
                            } else {
                                div.style.transform = div.dataset.origTransform;
                            }
                        } else {
                            div.style.transform = div.dataset.origTransform;
                        }
                    }
                    document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onEnd);
                    document.addEventListener('touchmove', onMove, {passive: false}); document.addEventListener('touchend', onEnd);
                }
            } else {
                div.classList.add('unplayable');
            }
            pContainer.appendChild(div);
        });
    }
}


function canPlayAttack(cardObj, playerIdx = 0) {
    if (playerIdx === defenderIdx) return false;
    if (field.length === 0) return playerIdx === attackerIdx;
    
    // Check rank match
    let ranksOnBoard = new Set();
    field.forEach(p => {
        if(p.attack) ranksOnBoard.add(p.attack.rank);
        if(p.defend) ranksOnBoard.add(p.defend.rank);
    });
    if (!ranksOnBoard.has(cardObj.rank)) return false;

    // Check limit based on initial hand size
    let maxAttacks = Math.min(6, defenderInitialHandSize);
    if (field.length >= maxAttacks) return false;

    return true;
}

function canBeat(defendCard, attackCard) {
    if (defendCard.suit === attackCard.suit) {
        return currentRanks.indexOf(defendCard.rank) > currentRanks.indexOf(attackCard.rank);
    }
    return defendCard.suit === trump;
}

function checkWinConditions() {
    let active = players.filter(p => p.state === 'active');
    active.forEach(p => {
        if(p.hand.length === 0 && deck.length === 0) p.state = 'winner';
    });
    
    let stillActive = players.filter(p => p.state === 'active');
    if (stillActive.length <= 1) {
        if (stillActive.length === 1) stillActive[0].state = 'loser';
        gameEnded = true;
        
        if (players[0]) {
            let pRes = players[0].state;
            let pText = pRes === 'winner' ? t('win') : (pRes === 'loser' ? t('lose') : t('gameEnded'));
            showGameOver(pText, pRes);
        }
    }
}

function showGameOver(text, state) {
    let screen = document.getElementById('game-over-screen');
    let title = document.getElementById('game-over-title');
    screen.classList.add('visible');
    title.innerText = text;
    if (state === 'winner') {
        sounds.win();
        title.className = 'game-over-title win';
    } else if (state === 'loser') {
        sounds.lose();
        title.className = 'game-over-title lose';
    } else {
        title.className = 'game-over-title draw';
    }
}

function humanBito() {
    if (defenderIdx === 0) return;
    passedPlayers.add(0);
    render();
    runAILoop();
}

function humanTakeOut() {
    if (isPolling || gameEnded) return;
    if(phase !== 'defend' || defenderIdx !== 0) return;
    takeCardsAction(0);
}

async function completeRoundBito() {
    if (isPolling) return;
    isPolling = true;

    let toDiscard = [];
    field.forEach(p => { toDiscard.push(p.attack); if (p.defend) toDiscard.push(p.defend); });
    
    // Animate to discard pile
    const discardEl = document.getElementById('discard-pile');
    if (discardEl) {
        const dRect = discardEl.getBoundingClientRect();
        const fieldEl = document.getElementById('field');
        const fRect = fieldEl.getBoundingClientRect();
        
        await Promise.all(toDiscard.map((c, i) => {
            return new Promise(r => {
                setTimeout(() => {
                    flyCard(c, fRect, dRect, r);
                }, i * 50);
            });
        }));
    }
    
    discard.push(...toDiscard);
    field = [];
    
    attackerIdx = defenderIdx;
    defenderIdx = nextPlayer(attackerIdx);
    
    passedPlayers.clear();
    checkWinConditions();
    await deal();
    defenderInitialHandSize = players[defenderIdx] ? players[defenderIdx].hand.length : 0;
    phase = 'attack';
    isPolling = false;
    render();
    runAILoop();
}




async function takeCardsAction(idx) {
    if (isPolling) return;
    isPolling = true;

    sounds.take();
    let toTake = [];
    field.forEach(p => { toTake.push(p.attack); if (p.defend) toTake.push(p.defend); });
    players[idx].hand.push(...toTake);
    field = [];

    attackerIdx = nextPlayer(idx);
    defenderIdx = nextPlayer(attackerIdx);
    
    passedPlayers.clear();
    checkWinConditions();
    await deal();
    defenderInitialHandSize = players[defenderIdx] ? players[defenderIdx].hand.length : 0;
    phase = 'attack';
    isPolling = false;
    render();
    runAILoop();
}


function botDefend(idx) {
    if (gameEnded) return;
    let defHand = players[idx].hand;
    
    if (userSettings.transfer && field.every(p => p.defend === null)) {
        let reqRank = field[0].attack.rank;
        let matchIdx = defHand.findIndex(c => c.rank === reqRank);
        if(matchIdx !== -1 && players[nextPlayer(idx)].hand.length >= (field.length + 1)) {
            let c = defHand.splice(matchIdx,1)[0];
            field.push({attack: c, defend: null});
            sounds.cardPlay();
            defenderIdx = nextPlayer(idx);
            phase = 'defend';
            render();
            runAILoop();
            return;
        }
    }

    if (field.length === 0) return false;
    let targetPair = field.find(p => p.defend === null);
    
    if (targetPair) {
        let validCards = defHand.filter(c => canBeat(c, targetPair.attack));
        if (validCards.length > 0) {

            validCards.sort((a,b) => {
                if(a.suit !== trump && b.suit === trump) return -1;
                if(a.suit === trump && b.suit !== trump) return 1;
                return currentRanks.indexOf(a.rank) - currentRanks.indexOf(b.rank);
            });
            let chosen = validCards[0];
            
            const bots = players.filter(p => p.isBot);
            const botIdxInList = bots.findIndex(b => b.id === idx);
            const botWrap = document.querySelectorAll('.opponent-wrap')[botIdxInList];
            const fieldEl = document.getElementById('field');
            if (botWrap && fieldEl) {

                let bRect = botWrap.getBoundingClientRect();
                const startRect = {
                    left: bRect.left,
                    top: bRect.top,
                    width: bRect.width,
                    height: bRect.height,
                    cardW: 60,
                    cardH: 90
                };
                const endRect = fieldEl.getBoundingClientRect();
                const pairIndex = field.length; // target pair index
                const pairOffsetX = (pairIndex - (field.length) / 2) * 130;
                const randomRot = (Math.random() * 8 - 4 + 10);
                const targetRect = {
                    left: endRect.left + (pairIndex === 0 ? 0 : 20), // approximate offset
                    top: endRect.top,
                    width: endRect.width,
                    height: endRect.height,
                    transform: `rotate(${randomRot}deg)`
                };

                isPolling = true; // Lock interactions
                flyCard(chosen, startRect, targetRect, () => {



                    players[idx].hand = defHand.filter(c => c !== chosen);
                    targetPair.defend = chosen;
                    sounds.cardPlay();
                    
                    if(!field.some(p => p.defend === null)) phase = 'attack';
                    isPolling = false;
                    render();
                    runAILoop();
                });
            } else {
                players[idx].hand = defHand.filter(c => c !== chosen);
                targetPair.defend = chosen;
                sounds.cardPlay();
                if(!field.some(p => p.defend === null)) phase = 'attack';
                isPolling = false;
                render();
                runAILoop();
            }
        } else {
            takeCardsAction(idx);
        }
    }
}


function botAttack(idx) {
    let p = players[idx];
    if(p.hand.length === 0) return false;

    let defLimit = Math.min(6, defenderInitialHandSize);
    if(field.length >= defLimit) return false;

    let validCards = [];
    if (field.length === 0) {
        if (idx !== attackerIdx) return false;
        validCards = [...p.hand];
    } else {

        let ranksOnBoard = new Set();
        field.forEach(pair => {
            if(pair.attack) ranksOnBoard.add(pair.attack.rank);
            if(pair.defend) ranksOnBoard.add(pair.defend.rank);
        });
        validCards = p.hand.filter(c => ranksOnBoard.has(c.rank));
    }

    if (validCards.length > 0) {
        validCards.sort((a,b) => {
            if(a.suit !== trump && b.suit === trump) return -1;
            if(a.suit === trump && b.suit !== trump) return 1;
            return currentRanks.indexOf(a.rank) - currentRanks.indexOf(b.rank);
        });
        let c = validCards[0];
        
        const bots = players.filter(p => p.isBot);
        const botIdxInList = bots.findIndex(b => b.id === idx);
        const botWrap = document.querySelectorAll('.opponent-wrap')[botIdxInList];
        const fieldEl = document.getElementById('field');
        if (botWrap && fieldEl) {

            let bRect = botWrap.getBoundingClientRect();
            const startRect = {
                left: bRect.left,
                top: bRect.top,
                width: bRect.width,
                height: bRect.height,
                cardW: 60,
                cardH: 90
            };
            const endRect = fieldEl.getBoundingClientRect();
            const randomRot = (Math.random() * 8 - 4);
            const targetRect = {
                left: endRect.left,
                top: endRect.top,
                width: endRect.width,
                height: endRect.height,
                transform: `rotate(${randomRot}deg)`
            };

            isPolling = true;
            flyCard(c, startRect, targetRect, () => {
                p.hand = p.hand.filter(card => card !== c);
                field.push({attack: c, defend: null});
                sounds.cardPlay();
                // Clear passes since field changed
                passedPlayers.clear();
                phase = 'defend';
                humanPassed = false;
                isPolling = false;
                render();
                runAILoop();
            });
            return true;
        } else {
            p.hand = p.hand.filter(card => card !== c);
            field.push({attack: c, defend: null});
            sounds.cardPlay();
            passedPlayers.clear();
            return true;
        }
    }
    return false;
}


function runAILoop() {
    if (gameEnded || isPolling) return;
    checkWinConditions();
    if(gameEnded) return;

    if (phase === 'defend') {
        let def = players[defenderIdx];
        if (def && def.isBot && def.state === 'active') {
             isPolling = true;
             setTimeout(() => {
                 isPolling = false;
                 botDefend(defenderIdx);
             }, 800);
        }
        
        // Also check if other bots can throw cards during defense phase
        let attackOrder = [];
        let cur = attackerIdx;
        for(let i=0; i<players.length; i++) {
            if(cur !== defenderIdx && players[cur].state === 'active' && players[cur].isBot) attackOrder.push(cur);
            cur = (cur + 1) % players.length;
        }
        
        for(let aId of attackOrder) {
             if(botAttack(aId)) return; // botAttack handles isPolling and further runAILoop
        }

    } else if (phase === 'attack') {
        let maxAttacks = Math.min(6, defenderInitialHandSize);
        if (field.length >= maxAttacks || field.length >= 6) {
             isPolling = true;
             setTimeout(() => { isPolling=false; completeRoundBito(); }, 800);
             return;
        }

        let attacked = false;
        
        let attackOrder = [];
        let cur = attackerIdx;
        for(let i=0; i<players.length; i++) {
            if(cur !== defenderIdx && players[cur].state === 'active') attackOrder.push(cur);
            cur = (cur + 1) % players.length;
        }

        // Check if everyone has passed
        let allPassed = true;
        for(let aId of attackOrder) {
            let p = players[aId];
            if (p.isBot) {
                if (botAttack(p.id)) {
                    attacked = true;
                    allPassed = false;
                    break;
                } else {
                    passedPlayers.add(p.id);
                }
            } else {
                if (!passedPlayers.has(p.id)) {
                    // Check if human even has valid cards
                    if (!p.hand.some(c => canPlayAttack(c, p.id))) {
                        // Don't auto-pass human immediately unless we want strict gameplay.
                        // But if we want to wait for "Bito": we can skip setting allPassed = true
                    }
                    allPassed = false; 
                }
            }
        }

        if (!attacked && allPassed) {
            isPolling = true;
            setTimeout(() => { isPolling=false; completeRoundBito(); }, 600);
        }
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', restartGame);
} else {
    restartGame();
}
