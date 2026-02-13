/* --- HELPER FUNCTIONS --- */
function getSpotifyId(url) {
    if (!url) return null;
    const match = url.match(/track\/([a-zA-Z0-9]+)/);
    return match ? match[1] : null;
}

/* --- MAIN GENERATE LOGIC (WITH PAYSTACK) --- */
document.getElementById('generateBtn').addEventListener('click', function() {
    const fileInput = document.getElementById('imageInput');
    const message = document.getElementById('messageInput').value;
    const userEmail = document.getElementById('userEmail').value;

    if (!userEmail || !userEmail.includes('@')) {
        alert("Please enter a valid email address!");
        return;
    }
    if (!fileInput.files[0]) {
        alert("Please upload a photo!");
        return;
    }
    if (!message) {
        alert("Please write a message!");
        return;
    }

    const handler = PaystackPop.setup({
        key: 'pk_live_14a713ce8496cf27a197cc7ba6a1ab29fadf342c', 
        email: userEmail,
        amount: 50000, 
        currency: "NGN",
        callback: function(response) {
            processCardGeneration(response.reference);
        },
        onClose: function() {
            alert('Transaction cancelled.');
        }
    });
    handler.openIframe();
});

async function processCardGeneration(paystackRef) {
    const btn = document.getElementById('generateBtn');
    const overlay = document.getElementById('processingOverlay');
    const fileInput = document.getElementById('imageInput');
    const message = document.getElementById('messageInput').value;
    const font = document.getElementById('fontSelect').value;
    const spotifyUrl = document.getElementById('spotifyInput').value;

    overlay.style.display = 'flex';
    btn.innerText = "🚀 Finalizing...";
    btn.disabled = true;

    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'valentine upload'); 

    try {
        const cloudResponse = await fetch('https://api.cloudinary.com/v1_1/dvluiddaj/image/upload', {
            method: 'POST',
            body: formData
        });
        
        const cloudData = await cloudResponse.json();
        if (!cloudData.secure_url) throw new Error("Upload failed");

        const cardData = {
            msg: message,
            img: cloudData.secure_url,  
            fnt: font,
            spot: getSpotifyId(spotifyUrl),
            ref: paystackRef 
        };

        const jsonString = JSON.stringify(cardData);
        const encodedData = btoa(unescape(encodeURIComponent(jsonString)));

        // Robust URL construction for GitHub Pages
        const currentPath = window.location.pathname;
        const directory = currentPath.substring(0, currentPath.lastIndexOf('/') + 1);
        const baseUrl = window.location.origin + directory + 'card.html';
        const finalUrl = `${baseUrl}?data=${encodedData}`;
        
        document.getElementById('finalLink').value = finalUrl;
        document.getElementById('resultArea').style.display = 'block';
        document.getElementById('resultArea').scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
       console.error("Error:", error);
       alert(`Upload failed. Ref: ${paystackRef}. Contact support for manual help!`);
    } finally {
       overlay.style.display = 'none';
       btn.innerText = "Card Generated! ❤️";
    }
}

/* --- LIVE PREVIEW LOGIC --- */
document.getElementById('spotifyInput').addEventListener('input', function(e) {
    const spotifyId = getSpotifyId(e.target.value);
    const previewContainer = document.getElementById('spotifyPreviewContainer');
    
    if (spotifyId) {
        previewContainer.style.display = 'block';
        // Corrected Template Literal
        previewContainer.innerHTML = `
            <iframe src="https://open.spotify.com/embed/track/${spotifyId}" 
                width="100%" height="80" frameborder="0" 
                allowtransparency="true" allow="encrypted-media"></iframe>`;
    } else {
        previewContainer.style.display = 'none';
    }
});

/* --- SHARE BUTTON LOGIC --- */
document.getElementById('copyBtn').addEventListener('click', function() {
    const linkInput = document.getElementById('finalLink');
    linkInput.select();
    document.execCommand('copy');
    this.innerText = '✅ Copied!';
    setTimeout(() => { this.innerText = 'Copy Link'; }, 2000);
});

document.getElementById('whatsappBtn').addEventListener('click', function() {
    const link = document.getElementById('finalLink').value;
    const message = encodeURIComponent('💖 I made a special Valentine card for you! Open it here: ' + link);
    window.open(`https://wa.me/?text=${message}`, '_blank');
});

/* --- LIVE PREVIEW LOGIC --- */
document.getElementById('imageInput').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            document.getElementById('previewImage').src = event.target.result;
        };
        reader.readAsDataURL(file);
    }
});

document.getElementById('messageInput').addEventListener('input', function(e) {
    const text = e.target.value;
    const counter = document.getElementById('charCounter');
    counter.textContent = `${text.length} / 600 characters`;
    document.getElementById('previewText').innerText = text || 'Enter your message...';
});

document.getElementById('fontSelect').addEventListener('change', function(e) {
    document.getElementById('previewText').style.fontFamily = e.target.value;
});

/* --- HEART ANIMATION FACTORY --- */
function createPreviewHeart() {
    const container = document.getElementById('previewHeartContainer');
    if (!container) return;
    
    const heart = document.createElement('div');
    heart.classList.add('heart');
    heart.style.left = Math.random() * 100 + '%';
    const colors = ['#ff4d6d', '#ff758f', '#c9184a', '#ffb3c1'];
    heart.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    
    const duration = 4 + Math.random() * 3;
    heart.style.animation = `heartFloat ${duration}s linear forwards`;
    
    container.appendChild(heart);
    setTimeout(() => heart.remove(), duration * 1000);
}

// Start heart animation
setInterval(createPreviewHeart, 400);