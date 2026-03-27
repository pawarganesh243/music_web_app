// Form validation
document.addEventListener('DOMContentLoaded', function() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            if (validateForm(form)) {
                // Save email to localStorage for login forms
                const emailInput = form.querySelector('input[type="email"]');
                if (emailInput && emailInput.value) {
                    localStorage.setItem('userEmail', emailInput.value);
                }
                // Redirect to dashboard
                window.location.href = 'dashboard.html';
            }
        });
    });

    // Music player controls (for dashboard)
    let currentSongIndex = 0;
    let isPlaying = false;
    let isShuffled = false;
    let isRepeated = false;
    let progressInterval;
    const songs = [
        { title: 'Blinding Lights', artist: 'The Weeknd', duration: 200 }, // in seconds
        { title: 'Watermelon Sugar', artist: 'Harry Styles', duration: 174 },
        { title: 'Levitating', artist: 'Dua Lipa', duration: 203 },
        { title: 'Good 4 U', artist: 'Olivia Rodrigo', duration: 178 },
        { title: 'Stay', artist: 'The Kid Laroi & Justin Bieber', duration: 141 },
        { title: 'Peaches', artist: 'Justin Bieber ft. Daniel Caesar & Giveon', duration: 198 },
        { title: 'Drivers License', artist: 'Olivia Rodrigo', duration: 242 },
        { title: 'As It Was', artist: 'Harry Styles', duration: 167 }
    ];
    let shuffledSongs = [...songs];

    function updatePlayer(song) {
        const songTitle = document.querySelector('.song-details h4');
        const songArtist = document.querySelector('.song-details p');
        const endTime = document.querySelector('.progress-container span:last-child');
        
        if (songTitle) songTitle.textContent = song.title;
        if (songArtist) songArtist.textContent = song.artist;
        if (endTime) endTime.textContent = formatTime(song.duration);
        
        // Reset progress
        const progress = document.querySelector('.progress');
        const startTime = document.querySelector('.progress-container span:first-child');
        if (progress) progress.style.width = '0%';
        if (startTime) startTime.textContent = '0:00';
    }

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    function playSong() {
        isPlaying = true;
        const playBtn = document.getElementById('play');
        if (playBtn) playBtn.textContent = '⏸';
        
        const song = shuffledSongs[currentSongIndex];
        let currentTime = 0;
        
        progressInterval = setInterval(() => {
            currentTime++;
            const progress = document.querySelector('.progress');
            const startTime = document.querySelector('.progress-container span:first-child');
            
            if (progress) {
                const percentage = (currentTime / song.duration) * 100;
                progress.style.width = `${percentage}%`;
            }
            if (startTime) startTime.textContent = formatTime(currentTime);
            
            if (currentTime >= song.duration) {
                clearInterval(progressInterval);
                if (isRepeated) {
                    playSong();
                } else {
                    nextSong();
                }
            }
        }, 1000);
    }

    function pauseSong() {
        isPlaying = false;
        const playBtn = document.getElementById('play');
        if (playBtn) playBtn.textContent = '▶';
        clearInterval(progressInterval);
    }

    function nextSong() {
        if (isPlaying) pauseSong();
        currentSongIndex = (currentSongIndex + 1) % shuffledSongs.length;
        updatePlayer(shuffledSongs[currentSongIndex]);
        if (isPlaying) playSong();
    }

    function prevSong() {
        if (isPlaying) pauseSong();
        currentSongIndex = currentSongIndex > 0 ? currentSongIndex - 1 : shuffledSongs.length - 1;
        updatePlayer(shuffledSongs[currentSongIndex]);
        if (isPlaying) playSong();
    }

    function shuffleSongs() {
        isShuffled = !isShuffled;
        if (isShuffled) {
            shuffledSongs = [...songs].sort(() => Math.random() - 0.5);
            currentSongIndex = 0;
        } else {
            shuffledSongs = [...songs];
            currentSongIndex = 0;
        }
        updatePlayer(shuffledSongs[currentSongIndex]);
        if (isPlaying) {
            pauseSong();
            playSong();
        }
    }

    const playBtn = document.getElementById('play');
    if (playBtn) {
        playBtn.addEventListener('click', function() {
            if (isPlaying) {
                pauseSong();
            } else {
                playSong();
            }
        });
    }

    const prevBtn = document.getElementById('prev');
    if (prevBtn) {
        prevBtn.addEventListener('click', prevSong);
    }

    const nextBtn = document.getElementById('next');
    if (nextBtn) {
        nextBtn.addEventListener('click', nextSong);
    }

    const shuffleBtn = document.getElementById('shuffle');
    if (shuffleBtn) {
        shuffleBtn.addEventListener('click', function() {
            this.classList.toggle('active');
            shuffleSongs();
        });
    }

    const repeatBtn = document.getElementById('repeat');
    if (repeatBtn) {
        repeatBtn.addEventListener('click', function() {
            this.classList.toggle('active');
            isRepeated = !isRepeated;
        });
    }

    // Song list interaction
    const songItems = document.querySelectorAll('.song-item');
    songItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            if (isPlaying) pauseSong();
            currentSongIndex = index;
            updatePlayer(songs[index]);
            playSong();
        });
    });

    // Initialize with first song
    updatePlayer(songs[0]);

    // Check if user is logged in (has email in localStorage)
    const userEmail = localStorage.getItem('userEmail');
    if (!userEmail && window.location.pathname.includes('dashboard.html')) {
        // Redirect to login if not logged in and trying to access dashboard
        window.location.href = 'login.html';
    }

    // Load and display user email from localStorage
    const savedEmail = localStorage.getItem('userEmail');
    if (savedEmail) {
        const profileToggle = document.getElementById('profile-toggle');
        if (profileToggle) {
            // Extract username from email (part before @)
            const username = savedEmail.split('@')[0];
            profileToggle.textContent = `👤 ${username}`;
        }

        // Update the profile dropdown with user info
        const profileName = document.querySelector('.profile-info h4');
        const profileEmail = document.querySelector('.profile-info p');
        if (profileName) {
            // Capitalize first letter of username
            const username = savedEmail.split('@')[0];
            profileName.textContent = username.charAt(0).toUpperCase() + username.slice(1);
        }
        if (profileEmail) {
            profileEmail.textContent = savedEmail;
        }
    }

    // Mobile menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('show');
            // Close profile dropdown if open
            if (profileDropdown) profileDropdown.classList.remove('show');
        });
    }

    // Profile dropdown toggle
    const profileToggle = document.getElementById('profile-toggle');
    const profileDropdown = document.getElementById('profile-dropdown');
    if (profileToggle && profileDropdown) {
        profileToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            profileDropdown.classList.toggle('show');
            // Close mobile nav menu if open
            if (navMenu) navMenu.classList.remove('show');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!profileToggle.contains(e.target) && !profileDropdown.contains(e.target)) {
                profileDropdown.classList.remove('show');
            }
        });

        // Close dropdown when clicking on menu items
        const profileMenuItems = profileDropdown.querySelectorAll('a');
        profileMenuItems.forEach(item => {
            item.addEventListener('click', function() {
                profileDropdown.classList.remove('show');
                // Handle logout
                if (this.id === 'logout') {
                    localStorage.removeItem('userEmail');
                }
            });
        });
    }
});

function validateForm(form) {
    const inputs = form.querySelectorAll('input[required]');
    let isValid = true;

    inputs.forEach(input => {
        if (!input.value.trim()) {
            alert(`${input.previousElementSibling.textContent} is required.`);
            isValid = false;
            return;
        }
    });

    // For signup, check password match
    if (form.querySelector('input[placeholder="Confirm password"]')) {
        const password = form.querySelector('input[placeholder="Create password"]').value;
        const confirmPassword = form.querySelector('input[placeholder="Confirm password"]').value;
        if (password !== confirmPassword) {
            alert('Passwords do not match.');
            isValid = false;
        }
    }

    return isValid;
}