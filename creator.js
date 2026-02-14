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

/* --- LIVE PREVIEW LOGIC (FIXED SPOTIFY URL) --- */
document.getElementById('spotifyInput').addEventListener('input', function(e) {
    const spotifyId = getSpotifyId(e.target.value);
    const previewContainer = document.getElementById('spotifyPreviewContainer');
    
    if (spotifyId) {
        previewContainer.style.display = 'block';
        // Corrected Spotify Embed Link
        previewContainer.innerHTML = `
            <iframe src="https://open.spotify.com/embed/track/${spotifyId}" 
                width="100%" height="80" frameborder="0" 
                allowtransparency="true" allow="encrypted-media"></iframe>`;
    } else {
        previewContainer.style.display = 'none';
    }
});

/* --- SHARE & COPY LOGIC (FIXED FOR VERCEL/HTTPS) --- */
document.getElementById('copyBtn').addEventListener('click', function() {
    const linkInput = document.getElementById('finalLink');
    
    navigator.clipboard.writeText(linkInput.value).then(() => {
        const originalText = this.innerText;
        this.innerText = "✅ Copied!";
        setTimeout(() => this.innerText = originalText, 2000);
    }).catch(err => {
        // Fallback for older browsers
        linkInput.select();
        document.execCommand('copy');
        alert("Link copied!");
    });
});

document.getElementById('shareBtn').addEventListener('click', async function() {
    const finalUrl = document.getElementById('finalLink').value;

    if (navigator.share) {
        try {
            await navigator.share({
                title: 'Check out my Valentine Card!',
                text: 'I made a special card for you!',
                url: finalUrl
            });
        } catch (err) {
            console.log("Share cancelled or failed", err);
        }
    } else {
        // Fallback: Copy to clipboard if Share API is missing
        navigator.clipboard.writeText(finalUrl);
        alert("Share menu not supported on this device. Link has been copied to your clipboard!");
    }
});