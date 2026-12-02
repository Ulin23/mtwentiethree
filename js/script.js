/* Existentialist Café — landing page behaviour */

document.addEventListener('DOMContentLoaded', () => {
    initParallaxTitle();
    initBackgroundParticles();
    initFloatingSquares();
    initCursorSpotlight();
    initClickToRevealTime();
    initClickToRevealLocation();
    initEssenceScroll();
    initWhoAmI();
    initTimeTravelVideo();
    initAudioOnFirstTouch();
    initSmallScreenNotice();
});

/* ---- title / subtitle + mirror fade on scroll ---- */
function initParallaxTitle() {
    const title = document.querySelector('.title');
    const subtitle = document.querySelector('.subtitle');
    const mirror = document.getElementById('mirror');

    // 1 at the top of the page (full mirror color) -> 0 at the bottom (pure whitesmoke)
    function updateMirror() {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
        mirror.style.opacity = 1 - Math.min(1, Math.max(0, progress));
    }

    window.addEventListener('scroll', updateMirror, { passive: true });
    window.addEventListener('resize', updateMirror);
    updateMirror(); // in case the browser restores a scrolled position on reload

    setTimeout(() => title.classList.add('active'), 500);

    title.addEventListener('click', () => subtitle.classList.toggle('active'));
}

/* ---- background particle field (particles.js) ---- */
function initBackgroundParticles() {
    particlesJS('particles', {
        particles: {
            number: { value: 800, density: { enable: true, value_area: 800 } },
            color: { value: '#71CED9' },
            shape: { type: 'circle', stroke: { width: 0, color: '#F26A4B' } },
            opacity: { value: 0.7, random: true, anim: { enable: true, speed: 0.2, opacity_min: 0 } },
            size: { value: 3, random: true, anim: { enable: true, speed: 2, size_min: 0 } },
            line_linked: { enable: false },
            move: { enable: true, speed: 0.2, direction: 'top', random: true, straight: false, out_mode: 'out' },
        },
        interactivity: {
            events: { onhover: { enable: true, mode: 'repulse' } },
            modes: { repulse: { distance: 80, duration: 0.4 } },
        },
    });
}

/* ---- drifting squares in the background ---- */
function initFloatingSquares() {
    const squareContainer = document.getElementById('square-container');
    const MIN_SQUARES = 17;
    const MAX_SQUARES = 23;
    const count = randomInt(MIN_SQUARES, MAX_SQUARES);

    for (let i = 0; i < count; i++) {
        const square = document.createElement('div');
        square.classList.add('square');
        squareContainer.appendChild(square);
        placeSquare(square);
        animateSquare(square);
    }

    // smaller, slower squares on small screens so they don't cover the collage
    function screenScale() {
        return Math.min(1, Math.max(0.45, window.innerWidth / 900));
    }

    function placeSquare(square) {
        const size = (Math.random() * 90 + 10) * screenScale();
        square.style.width = `${size}px`;
        square.style.height = `${size}px`;
        square.style.left = `${Math.random() * (window.innerWidth - size)}px`;
        square.style.top = `${Math.random() * window.innerHeight}px`;
    }

    function animateSquare(square) {
        const speed = (Math.random() * 3 + 1) * screenScale();
        let directionX = Math.random() < 0.5 ? 1 : -1;
        let directionY = Math.random() < 0.5 ? 1 : -1;

        function step() {
            let left = parseFloat(square.style.left) + speed * directionX;
            let top = parseFloat(square.style.top) + speed * directionY;
            const maxLeft = window.innerWidth - square.clientWidth;
            const maxTop = window.innerHeight - square.clientHeight;

            if (left < 0 || left > maxLeft) directionX *= -1;
            if (top < 0 || top > maxTop) directionY *= -1;

            // if the screen got smaller (phone rotated), bring the square back inside
            left = Math.min(Math.max(left, 0), Math.max(maxLeft, 0));
            top = Math.min(Math.max(top, 0), Math.max(maxTop, 0));

            square.style.left = `${left}px`;
            square.style.top = `${top}px`;
            requestAnimationFrame(step);
        }

        requestAnimationFrame(step);
    }
}

/* ---- cursor-following spotlight ---- */
function initCursorSpotlight() {
    const spotlight = document.getElementById('cursor-spotlight');

    function moveTo(x, y) {
        spotlight.style.left = `${x}px`;
        spotlight.style.top = `${y}px`;
    }

    window.addEventListener('mousemove', (event) => moveTo(event.clientX, event.clientY));

    // touch screens: the spotlight follows the finger
    function followTouch(event) {
        const touch = event.touches[0];
        if (touch) moveTo(touch.clientX, touch.clientY);
    }
    window.addEventListener('touchstart', followTouch, { passive: true });
    window.addEventListener('touchmove', followTouch, { passive: true });
}

/* ---- "What Time Is It Now?" toggles the live clock ---- */
function initClickToRevealTime() {
    const timeEl = document.getElementById('time');
    const originalText = timeEl.innerHTML;
    let showingTime = false;

    function render() {
        timeEl.innerHTML = showingTime ? new Date().toString() : originalText;
    }

    timeEl.addEventListener('click', () => {
        showingTime = !showingTime;
        render();
    });

    setInterval(render, 1000);
}

/* ---- "! & Here I Am!" toggles the visitor's geolocation ---- */
function initClickToRevealLocation() {
    const locationEl = document.getElementById('location');
    const originalText = locationEl.innerHTML;
    let showingLocation = false;

    locationEl.addEventListener('click', () => {
        showingLocation = !showingLocation;

        if (!showingLocation) {
            locationEl.innerHTML = originalText;
            return;
        }

        if (!navigator.geolocation) {
            locationEl.innerHTML = 'Geolocation is not supported by this browser.';
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                locationEl.innerHTML = `Latitude: ${latitude}<br>Longitude: ${longitude}`;
            },
            (error) => {
                console.error('Error getting geolocation:', error.message);
                locationEl.innerHTML = 'Unable to retrieve location.';
            }
        );
    });
}

/* ---- clicking "essence" scrolls to the circle ---- */
function initEssenceScroll() {
    document.getElementById('essence').addEventListener('click', () => {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    });
}

/* ---- "Who Am I?" swaps to "What Do I Do?" then plays the transition video ---- */
function initWhoAmI() {
    const whoAmI = document.getElementById('who-am-i');
    const startingPoint = document.getElementById('starting-point');
    const HOVER_OUT_DELAY_MS = 300;
    const TAP_GUARD_MS = 500;
    let hoverTimeout;
    let revealedAt = 0;

    function revealStartingPoint() {
        clearTimeout(hoverTimeout);
        if (startingPoint.style.display !== 'flex') revealedAt = Date.now();
        whoAmI.style.display = 'none';
        startingPoint.style.display = 'flex';
    }

    whoAmI.addEventListener('mouseenter', revealStartingPoint);
    // touch screens have no hover: the first tap reveals "What Do I Do?", the second tap starts the video
    whoAmI.addEventListener('click', revealStartingPoint);

    startingPoint.addEventListener('mouseleave', () => {
        hoverTimeout = setTimeout(() => {
            startingPoint.style.display = 'none';
            whoAmI.style.display = 'flex';
        }, HOVER_OUT_DELAY_MS);
    });

    startingPoint.addEventListener('click', () => {
        // ignore the same tap that just revealed this button
        if (Date.now() - revealedAt < TAP_GUARD_MS) return;
        startingPoint.style.display = 'none';
        const video = document.getElementById('video');
        video.style.display = 'block';
        video.currentTime = 0;
        video.play().catch((err) => console.error('Time travel video failed to play:', err));
    });
}

/* ---- clicking the transition video moves to the café interior ---- */
function initTimeTravelVideo() {
    document.getElementById('video').addEventListener('click', () => {
        window.location.href = 'inside.html';
    });
}

/* ---- phones block autoplay sound, so start the music on the first tap/click instead ---- */
function initAudioOnFirstTouch() {
    const audio = document.querySelector('audio');
    if (!audio) return;

    function start() {
        if (audio.paused) audio.play().catch(() => {});
        window.removeEventListener('pointerdown', start);
        window.removeEventListener('keydown', start);
    }

    window.addEventListener('pointerdown', start);
    window.addEventListener('keydown', start);
}

/* ---- phones and tablets get a one-time "built for a bigger screen" notice ---- */
function initSmallScreenNotice() {
    const notice = document.getElementById('small-screen-notice');
    const enterButton = document.getElementById('notice-enter');
    if (!notice || !enterButton) return;

    // a small screen, or a touch device with no mouse (covers large tablets held sideways)
    const isPhoneOrTablet = window.matchMedia('(max-width: 1024px), (hover: none) and (pointer: coarse)').matches;
    if (!isPhoneOrTablet) return;

    // only once per visit, so it doesn't come back after returning from inside the café
    const SEEN_KEY = 'smallScreenNoticeSeen';
    try {
        if (sessionStorage.getItem(SEEN_KEY)) return;
    } catch (err) { /* storage blocked: just show it */ }

    function close() {
        notice.classList.remove('active');
        setTimeout(() => { notice.hidden = true; }, 500);
        try {
            sessionStorage.setItem(SEEN_KEY, '1');
        } catch (err) { /* ignore */ }
    }

    notice.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => notice.classList.add('active')));
    enterButton.addEventListener('click', close);
    enterButton.focus({ preventScroll: true });
}

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
