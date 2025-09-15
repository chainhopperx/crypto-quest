// Fireworks API key – paste yours from app.fireworks.ai
const API_KEY = 'fw_3ZkXdWydB1DmTF2fG1Fp4HKX'; // REPLACE THIS!

// Game state – lean and mean
let storyHistory = ''; // Tracks story for Dobby’s context
let score = 0; // Counts “smart” choices (e.g., hacking > running)
let maxSteps = 5; // Short game, 5 steps max
let currentStep = 0;

// DOM elements – quick grabs
const storyDiv = document.getElementById('story');
const choicesDiv = document.getElementById('choices');
const startBtn = document.getElementById('start');
const restartBtn = document.getElementById('restart');
const chaosCheckbox = document.getElementById('chaos');
const scoreP = document.getElementById('score');

// Kick off the quest
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

// Fetch Dobby’s magic – API call
async function fetchFromDobby(prompt) {
    try {
        const response = await fetch('https://api.fireworks.ai/inference/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`,
            },
            body: JSON.stringify({
                model: 'accounts/sentientfoundation/models/dobby-unhinged-llama-3-3-70b-new',
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 300, // Keep it snappy
                temperature: 0.9, // Creative but controlled chaos
            }),
        });
        if (!response.ok) throw new Error(`API error: ${response.status}`);
        const data = await response.json();
        return JSON.parse(data.choices[0].message.content); // Expect JSON
    } catch (error) {
        console.error('Dobby’s blockchain broke:', error);
        return {
            story: 'Crypto gremlins crashed the chain! Try again, punk.',
            choices: [],
            is_ending: true
        };
    }
}

// Start or restart the epic
async function startGame() {
    storyHistory = '';
    score = 0;
    currentStep = 0;
    storyDiv.innerHTML = 'Spinning up the blockchain abyss...';
    choicesDiv.innerHTML = '';
    startBtn.style.display = 'none';
    restartBtn.style.display = 'none';
    scoreP.textContent = '';

    const chaos = chaosCheckbox.checked ? 'extra unhinged, rude, and chaotic' : 'fun, sharp, and pro-crypto';
    const initialPrompt = `You are Dobby, a rogue AI for crypto quests. Generate a short adventure start (50-80 words) about a blockchain heist or NFT chase. Be ${chaos}. Include 2-3 choices as A/B/C. Output STRICTLY in JSON: {"story": "...", "choices": ["A: Hack the vault", "B: Bribe with ETH", "C: Flee"], "is_ending": false}. No extra text.`;
    
    const result = await fetchFromDobby(initialPrompt);
    updateGame(result, true);
}

// Update game state – render story & choices
function updateGame(result, isInitial = false) {
    if (!result || !result.story) {
        endGame('Dobby’s circuits fried! Quest aborted.');
        return;
    }

    storyHistory += `\n${result.story}\nChoices: ${result.choices.join(', ')}`;
    storyDiv.innerHTML = result.story.replace(/\n/g, '<br>'); // Clean breaks
    
    choicesDiv.innerHTML = '';
    if (result.is_ending || currentStep >= maxSteps) {
        endGame(result.story);
        return;
    }

    result.choices.forEach((choice, index) => {
        const btn = document.createElement('button');
        btn.className = 'choice-button';
        btn.textContent = choice;
        btn.addEventListener('click', () => handleChoice(choice));
        choicesDiv.appendChild(btn);
        // Creative score: Assume A is “decentralized” (e.g., hack) for +1
        if (index === 0 && !isInitial) score += 1;
    });

    currentStep++;
}

// Handle player’s choice
async function handleChoice(choice) {
    choicesDiv.innerHTML = '<p>Hacking the matrix...</p>';
    const chaos = chaosCheckbox.checked ? 'extra unhinged, rude, and chaotic' : 'fun, sharp, and pro-crypto';
    const nextPrompt = `Continue the crypto quest from: ${storyHistory}\nUser chose: ${choice}. Generate next short segment (50-80 words), be ${chaos}. Include 2-3 new choices if not ending. End if dramatic (win or epic fail). STRICTLY JSON: {"story": "...", "choices": [...], "is_ending": boolean}. No extra text.`;
    
    const result = await fetchFromDobby(nextPrompt);
    updateGame(result);
}

// End with swagger
function endGame(finalStory) {
    storyDiv.innerHTML += '<br><br>--- Quest Over: Chain Sealed ---';
    choicesDiv.innerHTML = '';
    scoreP.textContent = `Decentralized Score: ${score}/${maxSteps} – ${score >= 4 ? 'Crypto Legend!' : score >= 2 ? 'HODLer!' : 'Fiat Noob!'}`;
    restartBtn.style.display = 'block';
}