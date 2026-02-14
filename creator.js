/* --- HELPER FUNCTIONS --- */
function getSpotifyId(url) {
    if (!url) return null;
    const match = url.match(/track\/([a-zA-Z0-9]+)/);
    return match ? match[1] : null;
}

/* --- LIVE PREVIEW LOGIC --- */
document.getElementById('messageInput').addEventListener('input', function(e) {
    const text = e.target.value;
    document.getElementById('previewText').innerText = text || "Enter your message...";
    document.getElementById('charCounter').innerText = `${text.length} / 600 characters`;
});

document.getElementById('fontSelect').addEventListener('change', function(e) {
    document.getElementById('previewText').style.fontFamily = e.target.value;
});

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

function createHeart() {
    const container = document.getElementById('previewHeartContainer');
    if(!container) return;
    const heart = document.createElement('div');
    heart.classList.add('heart');
    heart.style.left = Math.random() * 100 + '%';
    const colors = ['#cc4f66', '#ffb6c1', '#ff758f'];
    heart.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    heart.style.animation = `heartFloat ${3 + Math.random() * 2}s linear forwards`;
    container.appendChild(heart);
    setTimeout(() => heart.remove(), 5000);
}
setInterval(createHeart, 800);

/* --- MAIN GENERATE LOGIC --- */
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
        key: 'pk_test_d1f33f111cfc90aa89c0649513bedc466ab04e22', 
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

       // Safer way to handle Emojis and special characters
        // --- REPLACE THE OLD ENCODED DATA LOGIC WITH THIS ---
// --- COPY THIS EXACTLY ---
const jsonString = JSON.stringify(cardData);
const bytes = new TextEncoder().encode(jsonString);
const binString = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
const encodedData = btoa(binString);
// -------------------------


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
        // FIXED: Corrected the template literal syntax from 0{spotifyId} to ${spotifyId}
        previewContainer.innerHTML = `
            <iframe src="https://open.spotify.com/embed/track/${spotifyId}" 
                width="100%" height="80" frameborder="0" 
                allowtransparency="true" allow="encrypted-media"></iframe>`;
    } else {
        previewContainer.style.display = 'none';
    }
});

/* --- SHARE & COPY LOGIC --- */

// Optimized Copy function with fallback
document.getElementById('copyBtn').addEventListener('click', function() {
    const linkInput = document.getElementById('finalLink');
    
    // Select the text for visual feedback
    linkInput.select();
    linkInput.setSelectionRange(0, 99999); 

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(linkInput.value).then(() => {
            updateCopyStatus(this);
        });
    } else {
        // Fallback for non-HTTPS or older browsers
        document.execCommand('copy');
        updateCopyStatus(this);
    }
});

function updateCopyStatus(btn) {
    const originalText = btn.innerText;
    btn.innerText = "✅ Copied!";
    setTimeout(() => btn.innerText = originalText, 2000);
}

// Optimized Share function
document.getElementById('whatsappBtn').addEventListener('click', async function() {
    const finalUrl = document.getElementById('finalLink').value;
    const shareText = "I created a special Valentine card for you! Check it out here: ";

    if (navigator.share) {
        try {
            await navigator.share({
                title: 'Valentine E-Card',
                text: shareText,
                url: finalUrl
            });
        } catch (err) {
            // If user cancels or error occurs, fallback to WhatsApp
            window.open(`https://wa.me/?text=${encodeURIComponent(shareText + finalUrl)}`, '_blank');
        }
    } else {
        // Fallback to WhatsApp direct link
        window.open(`https://wa.me/?text=${encodeURIComponent(shareText + finalUrl)}`, '_blank');
    }
});