const video = document.getElementById('webcam');
const startButton = document.getElementById('start-button');
const loadingMessage = document.getElementById('loading-message');
const responseArea = document.getElementById('response-area');
const responseContent = document.getElementById('response-content');

// Disable button until models load
startButton.disabled = true;

// Load models
Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri('/static/models'),
    faceapi.nets.faceLandmark68Net.loadFromUri('/static/models'),
    faceapi.nets.faceRecognitionNet.loadFromUri('/static/models'),
    faceapi.nets.faceExpressionNet.loadFromUri('/static/models')
]).then(modelsLoaded);

function modelsLoaded() {
    console.log('Face-API models loaded successfully.');
    loadingMessage.innerText = 'Models loaded. Click "Start Camera" to begin.';
    startButton.disabled = false;
    startButton.addEventListener('click', startWebcam);
}

function startWebcam() {
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
            video.srcObject = stream;
            startButton.style.display = 'none';
            const privacyText = document.querySelector('#start-button + p');
            if (privacyText) {
                privacyText.style.display = 'none';
            }
        })
        .catch(err => {
            console.error('Error accessing webcam:', err);
            loadingMessage.innerText = 'Could not access the camera. Please check browser permissions.';
        });
}

video.addEventListener('play', () => {
    loadingMessage.style.display = 'none';

    const canvas = document.getElementById('overlay');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const displaySize = { width: video.videoWidth, height: video.videoHeight };
    faceapi.matchDimensions(canvas, displaySize);

    setInterval(async () => {
        const detections = await faceapi
            .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceExpressions();

        const resized = faceapi.resizeResults(detections, displaySize);
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (resized.length > 0) {
            faceapi.draw.drawDetections(canvas, resized);
            faceapi.draw.drawFaceExpressions(canvas, resized);

            const expressions = resized[0].expressions;
            const dominantEmotion = Object.keys(expressions)
                .reduce((a, b) => expressions[a] > expressions[b] ? a : b);

            showResponse(dominantEmotion);
        }
    }, 200);
});

// Suggestion logic
const responses = {
    happy: { title: "That's great! Let's cherish this moment.", content: `<p> -Enjoy it 🌟 <br>
                 -Keep smiling! 😄 Happiness is contagious.<br>
                 -Share your joy with a friend 🤗.<br>
                 -Practice gratitude journaling for 5 minutes 📝.<br>
                 -Do a quick dance or movement exercise 💃 to boost energy.<br>
                 -Take a short nature walk 🌳 and enjoy the surroundings.</p>` },
    sad: { title: "It's okay to feel sad.", content: `<p>-Try some deep breathing 💙 <br>
                 -Try deep breathing for 2 minutes 🌬️.<br>
                 -Listen to calming or uplifting music 🎵.<br>
                 -Write down your feelings in a journal 📝.<br>
                 -Practice 5 minutes of mindful meditation 🧘.<br>
                 -Reach out to a friend for support 🤝."</p>` },
    angry: { title: "Anger is valid.", content: `<p>-Pause & breathe 🔴 <br>
                 -Take a short walk 🚶 to release tension.<br>
                 - Try progressive muscle relaxation 💪 for 5 minutes.<br>
                 - Write down what's bothering you, then set it aside 📝.<br>
                 - Practice box breathing: inhale 4, hold 4, exhale 4, hold 4 🫁.<br>
                 - Listen to calming music 🎧 to soothe your mood.</p>` },
    neutral: { title: "Neutral mood.", content: `<p>-A great time for a small boost ☕ <br>
                -Stretch or do a light movement exercise 🤸.</p>` },
    surprised: { title: "Feeling surprised!", content: `<p>-Life is full of surprises 😲 <br> 
                 -Take a moment to process your thoughts 🤔.<br>
                 -Try a short grounding exercise: name 5 things you see, 4 things you feel, 3 things you hear 👀✋👂.<br>
                 -Do a quick stretch 🧎 to release tension.<br>
                 -Reflect on what caused this surprise and note it in your journal 📝.<br>
                 -Take a few deep breaths 🌬️ to calm your mind.</p>` },
    fearful: { title: "It's okay to feel afraid.", content: `<p>-Ground yourself 🌱 <br>
                 -Practice slow, deep breathing 🌬️ to calm your nervous system.<br>
                 -Challenge negative thoughts with positive affirmations 💡.<br>
                 -Write down your worries and set a plan to address them 📝.<br>
                 -Do a 5-minute visualization of a safe and peaceful place 🏞️.<br>
                 -Stretch or move gently to release tension 🧘‍♂️.</p>` },
    disgusted: { title: "That feels unpleasant.", content: `<p>-Shift focus to something nice 🌸 <br>
                 -Identify what triggered this feeling and distance yourself if possible 🚪.<br>
                 -Take a short break and breathe deeply 🌬️.<br>
                 -Practice mindful observation of your surroundings 👀.<br>
                 -Engage in a small enjoyable task or exercise 🎨 to shift focus.<br>
                 -Drink a glass of water 💧 and relax for a few minutes.</p>` },
    default: { title: "Acknowledging your feelings is good.", content: `<p>-You're taking care of yourself 🧡</p>` }
};

let lastEmotion = '';

function showResponse(emotion) {
    if (emotion === lastEmotion) return;
    lastEmotion = emotion;

    const responseData = responses[emotion] || responses.default;
    responseArea.classList.remove('hidden');
    responseContent.innerHTML = `
        <h3 class="text-lg font-bold mb-2 text-gray-800">${responseData.title}</h3>
        <div class="text-gray-600">${responseData.content}</div>


        
    `;
}
