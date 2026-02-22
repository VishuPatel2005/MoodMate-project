// --- Elements ---
const chatWindow = document.getElementById('chat-window');
const chatInput = document.getElementById('chat-input');
const initialMessage = chatWindow ? chatWindow.querySelector('div') : null;

// --- State Management ---
let conversationState = {
    lastQuestion: null, // e.g., 'breathing_prompt', 'music_prompt'
    lastEmotion: null // stores last detected emotion from face-api if needed
};

// --- Event Listener ---
if (chatInput) {
    chatInput.addEventListener("keyup", function(event) {
        if (event.key === "Enter") {
            sendMessage();
        }
    });
}

// --- Send User Message ---
function sendMessage() {
    const userMessage = chatInput.value.trim();
    if (!userMessage) return;

    if (initialMessage && initialMessage.parentElement === chatWindow) {
        chatWindow.removeChild(initialMessage);
    }

    addMessage(userMessage, 'user');
    chatInput.value = '';

    // Get bot responses
    const botResponses = getBotResponse(userMessage);
    displayBotMessages(botResponses);
}

// --- Display Bot Messages ---
function displayBotMessages(responses) {
    const messages = Array.isArray(responses) ? responses : [responses];
    let delay = 600;

    messages.forEach(message => {
        setTimeout(() => {
            addMessage(message, 'bot');
        }, delay);
        delay += 1200;
    });
}

// --- Add Chat Bubble ---
function addMessage(text, sender) {
    if (!chatWindow) return;
    const bubble = document.createElement('div');
    bubble.className = `w-full flex mb-2 ${sender === 'user' ? 'justify-end' : 'justify-start'}`;

    const messageText = document.createElement('p');
    messageText.className = `max-w-xs md:max-w-md lg:max-w-xs xl:max-w-md p-3 rounded-2xl shadow`;
    messageText.innerHTML = text;

    if (sender === 'user') {
        messageText.classList.add('bg-blue-500', 'text-white', 'rounded-br-lg');
    } else {
        messageText.classList.add('bg-gray-200', 'text-gray-800', 'rounded-bl-lg');
    }

    bubble.appendChild(messageText);
    chatWindow.appendChild(bubble);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

// --- Random Helper ---
function getRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// --- Bot Response Generator ---
function getBotResponse(userMessage) {
    const msg = userMessage.toLowerCase();

    const affirmative = ['yes','sure','ok','yeah','yep','please','ready'];
    const negative = ['no','nah','not really','nope','no thanks'];

    const greetings = ['hello','hi','hey','good morning','good afternoon','good evening','yo','hiya'];
    const positive = ['happy','great','good','excited','amazing','wonderful','joyful','glad','cheerful','content'];
    const negativeMood = ['sad','down','depressed','crying','unhappy','lonely','stressed','anxious','worried','overwhelmed','nervous','angry','mad','frustrated','annoyed','pissed'];
    const sleepWords = ['sleep','tired','insomnia','rest','nap','fatigue'];
    const exerciseWords = ['exercise','workout','run','yoga','stretch','gym','walk','cycling'];
    const foodWords = ['hungry','eat','food','snack','meal','breakfast','lunch','dinner','drink','thirsty'];
    const thanksWords = ['thank you','thanks','thx','thankful'];

    // --- Follow-ups based on state ---
    if (conversationState.lastQuestion) {
        const lastQ = conversationState.lastQuestion;
        conversationState.lastQuestion = null;

        if (affirmative.some(word => msg.includes(word))) {
            if (lastQ === 'breathing_prompt') {
                return [
                    "Excellent. Let's begin. Find a comfortable spot and close your eyes.",
                    "Now, breathe in slowly through your nose for 4 seconds...",
                    "...hold it for 7 seconds...",
                    "...and exhale completely from your mouth for 8 seconds.",
                    "Let's repeat once more. How do you feel now? 🌬️"
                ];
            }
            if (lastQ === 'music_prompt') {
                return "Great! Search for 'calm piano music' or 'lo-fi beats'. Relax and enjoy the moment. 🎶";
            }
            if (lastQ === 'mindfulness_prompt') {
                return [
                    "Perfect. Try this grounding exercise:",
                    "Close your eyes and focus on your feet touching the floor. Notice textures and sensations.",
                    "This brings your mind back to the present. Feeling calmer already?"
                ];
            }
            if (lastQ === 'quote_prompt') {
                const quotes = [
                    "The secret of getting ahead is getting started.",
                    "It does not matter how slowly you go as long as you do not stop.",
                    "The best way to predict the future is to create it.",
                    "Happiness is not something ready made. It comes from your own actions.",
                    "Believe you can and you're halfway there."
                ];
                return `Here's one: "${getRandom(quotes)}" 🌟 Hope it inspires you!`;
            }
        } else if (negative.some(word => msg.includes(word))) {
            return "No worries! We can try something else. What would you like to do instead?";
        }
    }

    // --- Greetings ---
    if (greetings.some(word => msg.includes(word))) {
        const greetResponses = [
            "Hello there! How are you feeling today? 😊",
            "Hi! Nice to see you. How's your day going?",
            "Hey! I'm here to listen. How are you feeling?",
            "Hiya! Hope you're doing well. What's on your mind?"
        ];
        return getRandom(greetResponses);
    }

    // --- Positive mood ---
    if (positive.some(word => msg.includes(word))) {
        const responses = [
            "That's awesome! 🎉 What’s making you feel so good today?",
            "I love hearing that! 😊 Tell me more about what's going on.",
            "Your positivity is contagious! Keep it up! 😄"
        ];
        return getRandom(responses);
    }

    // --- Negative mood ---
    if (negativeMood.some(word => msg.includes(word))) {
        if (['sad','down','depressed','crying','unhappy','lonely'].some(w => msg.includes(w))) {
            conversationState.lastQuestion = 'breathing_prompt';
            const responses = [
                "I'm sorry to hear that 😔. A few deep breaths can help. Want to try a breathing exercise?",
                "It sounds tough. Let's try calming the mind together. Want to do a quick breathing exercise? 🌬️"
            ];
            return getRandom(responses);
        }
        if (['stressed','anxious','worried','overwhelmed','nervous'].some(w => msg.includes(w))) {
            conversationState.lastQuestion = 'music_prompt';
            const responses = [
                "Feeling stressed? 🎶 Listening to calming music can help. Want me to suggest something?",
                "Overwhelmed? Taking a short music break can ease the mind. Shall we try? 🎵"
            ];
            return getRandom(responses);
        }
        if (['angry','mad','frustrated','annoyed','pissed'].some(w => msg.includes(w))) {
            conversationState.lastQuestion = 'mindfulness_prompt';
            const responses = [
                "Anger is natural 😤. Mindfulness can help. Would you like a short exercise?",
                "Feeling frustrated? Let's try a grounding exercise to calm the mind. Want to try?"
            ];
            return getRandom(responses);
        }
    }

    // --- Sleep topics ---
    if (sleepWords.some(word => msg.includes(word))) {
        return [
            "Sleep is important! 😴 Try winding down with some calm music or reading.",
            "Feeling tired? Deep breathing for a few minutes before bed can help. 🌙"
        ];
    }

    // --- Exercise topics ---
    if (exerciseWords.some(word => msg.includes(word))) {
        return [
            "Exercise boosts mood! 💪 Even a 10-min walk or stretch helps.",
            "Feeling active? Yoga or a short workout can clear your mind. 🧘‍♂️"
        ];
    }

    // --- Food / nutrition topics ---
    if (foodWords.some(word => msg.includes(word))) {
        return [
            "Remember to nourish yourself! 🍎 Healthy snacks can boost energy.",
            "Hungry? A balanced meal will help you feel focused and energized. 🥗"
        ];
    }

    // --- Thanks / gratitude ---
    if (thanksWords.some(word => msg.includes(word))) {
        return "You're welcome! 😊 Anything else I can help with?";
    }

    // --- Default fallback ---
    conversationState.lastQuestion = 'quote_prompt';
    const fallbacks = [
        "Thanks for sharing. Would you like to talk more, or get a motivational quote? ✨",
        "I'm listening. What's been your biggest challenge today?",
        "That's interesting. Tell me more, or I can share a fun fact to lighten your mood!"
    ];
    return getRandom(fallbacks);
}
