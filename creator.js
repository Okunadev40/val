/* --- HELPER FUNCTIONS --- */
function getSpotifyId(url) {
    if (!url) return null;
    const match = url.match(/track\/([a-zA-Z0-9]+)/);
    return match ? match[1] : null;
}

/* --- LIVE PREVIEW LOGIC --- */

// Update Text & Character Count
document.getElementById('messageInput').addEventListener('input', function(e) {
    const text = e.target.value;
    document.getElementById('previewText').innerText = text || "Enter your message...";
    document.getElementById('charCounter').innerText = `${text.length} / 600 characters`;
});

// Update Font Style
document.getElementById('fontSelect').addEventListener('change', function(e) {
    document.getElementById('previewText').style.fontFamily = e.target.value;
});

// Update Image Preview (Local browser preview)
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

// Heart Animation Factory for Preview Section
function createHeart() {
    const container = document.getElementById('previewHeartContainer');
    if(!container) return;
    const heart = document.createElement('div');
    heart.classList.add('heart');
    heart.style.left = Math.random() * 100 + '%';
    // Randomize colors between pinks/reds
    const colors = ['#cc4f66', '#ffb6c1', '#ff758f'];
    heart.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    heart.style.animation = `heartFloat ${3 + Math.random() * 2}s linear forwards`;
    container.appendChild(heart);
    setTimeout(() => heart.remove(), 5000);
}
setInterval(createHeart, 800);

/* --- MAIN GENERATE LOGIC (PAYSTACK + CLOUDINARY) --- */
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
        amount: 50000, // 500 Naira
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

    overlay.style.display = 'flex'; // Show loading spinner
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

        const currentPath = window.location.pathname;
        const directory = currentPath.substring(0, currentPath.lastIndexOf('/') + 1);
        const baseUrl = window.location.origin + directory + 'card.html';
        const finalUrl = `${baseUrl}?data=${encodedData}`;
        
        document.getElementById('finalLink').value = finalUrl;
        document.getElementById('resultArea').style.display = 'block';
        document.getElementById('resultArea').scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
       console.error("Error:", error);
       alert(`Upload failed. Ref: ${paystackRef}. Contact support!`);
    } finally {
       overlay.style.display = 'none';
       btn.innerText = "Card Generated! ❤️";
    }
}

/* --- SPOTIFY LIVE PREVIEW --- */
document.getElementById('spotifyInput').addEventListener('input', function(e) {
    const spotifyId = getSpotifyId(e.target.value);
    const previewContainer = document.getElementById('spotifyPreviewContainer');
    
    if (spotifyId) {
        previewContainer.style.display = 'block';
        previewContainer.innerHTML = `
            <iframe src="https://open.spotify.com/embed/track/${spotifyId}" 
                width="100%" height="80" frameborder="0" 
                allowtransparency="true" allow="encrypted-media"></iframe>`;
    } else {
        previewContainer.style.display = 'none';
    }
});

/* --- SHARE & COPY LOGIC --- */
document.getElementById('copyBtn').addEventListener('click', function() {
    const linkInput = document.getElementById('finalLink');
    navigator.clipboard.writeText(linkInput.value).then(() => {
        const originalText = this.innerText;
        this.innerText = "✅ Copied!";
        setTimeout(() => this.innerText = originalText, 2000);
    });
});

// Changed from whatsappBtn to match HTML button ID
document.getElementById('whatsappBtn').addEventListener('click', async function() {
    const finalUrl = document.getElementById('finalLink').value;
    if (navigator.share) {
        try {
            await navigator.share({
                title: 'My Valentine E-Card',
                url: finalUrl
            });
        } catch (err) { console.log("Share error"); }
    } else {
        // Fallback to WhatsApp direct link if browser share fails
        const waUrl = `https://wa.me/?text=${encodeURIComponent("Check out my Valentine card: " + finalUrl)}`;
        window.open(waUrl, '_blank');
    }
});