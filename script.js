
/*==================================================
SETUP
==================================================*/

// Prevent the browser from restoring an old scroll position on reload,
// since the intro video should always start the page at the top.
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

$(function () {
    $("body").addClass("intro-lock");

    const $video = $('#envelope-video');
    const video = $video[0];
    const $poster = $('#envelope-poster');
    const $hint = $('#tap-hint');
    const $videoScreen = $('#video-screen');
    const $hero = $('#hero');
    const $reveal = $('#reveal');
    const $countdown = $('#countdown-section');
    const $countdownInner = $('#countdown-inner');

    let phase = 'intro'; // intro | playing | hero


    // // later to delete
    // const SKIP_VIDEO = true; // change to false when you finish working

    // if (SKIP_VIDEO) {
    //     phase = 'hero';
    //     $videoScreen.remove();          // removes the video overlay completely
    //     $("body").removeClass("intro-lock");
    //     $hero.removeClass('d-none');
    //     bindShare();
    // }

    /*==================================================
    INTRO VIDEO
    ==================================================*/

    // Tap the envelope to start playback
    $videoScreen.on('click', function () {

        if (phase !== 'intro') return;

        music.volume = 0.30;
        music.currentTime = 12;

        music.play().then(function () {
            $(".vinyl").css("animation-play-state", "running");
        }).catch(function (err) {
            console.log(err);
        });

        phase = 'playing';

        video.muted = false;

        const p = video.play();

        if (p && p.catch) {
            p.catch(function () {
                video.muted = true;
                video.play().catch(function () { });
            });
        }

        $poster.fadeOut(200);
        $hint.fadeOut(200);
    });

    // When the envelope-opening video finishes, reveal the hero section
    $video.on('ended', function () {
        phase = 'hero';
        window.scrollTo(0, 0);

        $videoScreen.addClass('d-none');
        $("body").removeClass("intro-lock");
        $hero.removeClass('d-none');
        $reveal.removeClass('d-none');
        $countdown.removeClass('d-none');
        bindShare();
    });

    // "Our Invitation" button -> reveal all sections, then scroll down
    $('#invitation-btn').on('click', function () {
        $('body').addClass('opened');

        setTimeout(function () {
            document.getElementById('invitation-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    });
    /*==================================================
    SCRATCH CARDS
    ==================================================*/

    $(function () {

        let canvases = [];
        let alreadyRevealed = false;

        let scratched = {
            DAY: false,
            MONTH: false,
            YEAR: false

        }

        /*----------------------------
        Create Scratch Hearts
        -----------------------------*/

        $(".scratchCanvas").each(function () {

            const canvas = this;

            canvases.push(canvas);

            createScratch(canvas);

        });


        /*----------------------------
        Scratch Layer
        -----------------------------*/

        function createScratch(canvas) {



            const size = canvas.offsetWidth;

            const dpr = window.devicePixelRatio || 1;

            canvas.width = size * dpr;
            canvas.height = size * dpr;

            const ctx = canvas.getContext("2d", { willReadFrequently: true });

            ctx.scale(dpr, dpr);

            /* Premium Gradient */

            const g = ctx.createLinearGradient(0, 0, size, size);

            g.addColorStop(0, "#3a0d10");
            g.addColorStop(.35, "#7b1920");
            g.addColorStop(.55, "#aa3641");
            g.addColorStop(.75, "#681419");
            g.addColorStop(1, "#2d0708");

            ctx.fillStyle = g;

            ctx.fillRect(0, 0, size, size);

            /* Gold Dots */

            ctx.fillStyle = "rgba(232,194,111,.45)";

            for (let i = 0; i < 45; i++) {

                ctx.beginPath();

                ctx.arc(

                    Math.random() * size,

                    Math.random() * size,

                    Math.random() * 1.6,

                    0,

                    Math.PI * 2

                );

                ctx.fill();

            }

            /* Text */

            ctx.fillStyle = "rgba(255,230,170,.9)";

            ctx.font = "500 " + Math.round(size * .075) + "px Cormorant Garamond";

            ctx.textAlign = "center";

            ctx.fillText("SCRATCH", size / 2, size / 2 - 6);

            ctx.globalCompositeOperation = "destination-out";

            let drawing = false;

            /* Mouse */

            canvas.addEventListener("mousedown", function (e) {

                drawing = true;

                erase(e);

            });

            window.addEventListener("mouseup", function () {

                drawing = false;

                checkProgress();

            });

            canvas.addEventListener("mousemove", function (e) {

                if (!drawing) return;

                erase(e);

            });

            /* Touch */

            canvas.addEventListener("touchstart", function (e) {

                drawing = true;

                eraseTouch(e);

            });

            canvas.addEventListener("touchmove", function (e) {

                if (!drawing) return;

                e.preventDefault();

                eraseTouch(e);

            }, { passive: false });

            window.addEventListener("touchend", function () {

                drawing = false;

                checkProgress();

            });

            /* Erase */

            function erase(e) {

                const r = canvas.getBoundingClientRect();

                const x = (e.clientX - r.left);

                const y = (e.clientY - r.top);

                ctx.beginPath();

                ctx.arc(x, y, size * .15, 0, Math.PI * 2);

                ctx.fill();

            }

            function eraseTouch(e) {

                const touch = e.touches[0];

                const r = canvas.getBoundingClientRect();

                const x = (touch.clientX - r.left);

                const y = (touch.clientY - r.top);

                ctx.beginPath();

                ctx.arc(x, y, size * .15, 0, Math.PI * 2);

                ctx.fill();

            }

            /* Scratch Percentage */

            function checkProgress() {

                if (alreadyRevealed) return;

                if (scratched[canvas.dataset.label]) return;

                const img = ctx.getImageData(

                    0,

                    0,

                    canvas.width,

                    canvas.height

                );

                let clear = 0;

                let total = 0;

                for (let i = 3; i < img.data.length; i += 32) {

                    total++;

                    if (img.data[i] == 0) {

                        clear++;

                    }

                }

                let percent = clear / total;


                if (percent > 0.10) {

                    scratched[canvas.dataset.label] = true;

                    $(canvas).parent().addClass("completed");

                    setTimeout(function () {

                        $(canvas).parent().removeClass("completed");

                    }, 700);

                    if (
                        scratched.DAY &&
                        scratched.MONTH &&
                        scratched.YEAR &&
                        !alreadyRevealed
                    ) {

                        alreadyRevealed = true;
                        revealAll();

                    }

                }

            }

        }

        /*=========================================
        Reveal Everything
        =========================================*/

        function revealAll() {

            /* Fade all hearts */

            $(".scratchCanvas").each(function () {

                $(this).addClass("hide");

            });


            /* Small delay */

            setTimeout(function () {

                celebrate();

            }, 500);

        }


        /*=========================================
        Premium Confetti
        =========================================*/

        function celebrate() {

            const colors = [
                "#D4AF37",
                "#F5D98A",
                "#B8860B",
                "#FFF4D1",
                "#8A1F2D"
            ];

            confetti({

                particleCount: 160,

                spread: 90,

                startVelocity: 40,

                scalar: 1.15,

                ticks: 250,

                origin: {
                    y: .55
                },

                colors: colors

            });

            setTimeout(function () {

                confetti({

                    particleCount: 70,

                    angle: 60,

                    spread: 60,

                    origin: {
                        x: 0,
                        y: .6
                    },

                    colors: colors

                });

                confetti({

                    particleCount: 70,

                    angle: 120,

                    spread: 60,

                    origin: {
                        x: 1,
                        y: .6
                    },

                    colors: colors

                });

            }, 250);


            /* Scroll */

            $("#countdownSection").addClass("show");

            setTimeout(function () {

                $("html,body").animate({

                    scrollTop: $("#countdownSection").offset().top - 20

                }, 1000);

            }, 500);



            setTimeout(function () {

                $("#countdownSection").addClass("show");

                // Animate countdown boxes one by one
                $(".countdown div").each(function (i) {

                    const card = $(this);

                    setTimeout(function () {

                        card.css({
                            opacity: 1,
                            transform: "translateY(0) scale(1)"
                        });

                    }, i * 700);

                });

            }, 800);


        }


        /*==================================================
        COUNTDOWN
        ==================================================*/

        const weddingDate = new Date("January 19, 2027 00:00:00").getTime();

        function updateCountdown() {

            const now = new Date().getTime();

            const distance = weddingDate - now;

            if (distance <= 0) {

                $("#days").text("00");
                $("#hours").text("00");
                $("#minutes").text("00");
                $("#seconds").text("00");

                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));

            const hours = Math.floor(
                (distance % (1000 * 60 * 60 * 24)) /
                (1000 * 60 * 60)
            );

            const minutes = Math.floor(
                (distance % (1000 * 60 * 60)) /
                (1000 * 60)
            );

            const seconds = Math.floor(
                (distance % (1000 * 60)) /
                1000
            );

            $("#days").text(String(days).padStart(2, "0"));
            $("#hours").text(String(hours).padStart(2, "0"));
            $("#minutes").text(String(minutes).padStart(2, "0"));
            $("#seconds").text(String(seconds).padStart(2, "0"));

        }

        updateCountdown();

        setInterval(updateCountdown, 1000);

    });


    // to delete later
    // }); 

    /*==================================================
    PHOTO GALLERY
    ==================================================*/

    // Duplicate the gallery track so the CSS marquee animation (galleryMove)
    // can loop seamlessly.
    const track = document.querySelector(".gallery-track");

    if (track && !track.dataset.cloned) {
        track.dataset.cloned = "1";

        // add a second copy of every card, so the loop never ends
        const originals = Array.from(track.children);
        originals.forEach(function (card) {
            const copy = card.cloneNode(true);
            copy.setAttribute("aria-hidden", "true");
            track.appendChild(copy);
        });

        // one full set = distance from the first card to the first copied card
        function measureGallery() {
            const shift = track.children[originals.length].offsetLeft - track.children[0].offsetLeft;
            if (shift > 0) {
                track.style.setProperty("--shift", shift + "px");
                track.classList.add("is-running");
            }
        }

        measureGallery();
        window.addEventListener("load", measureGallery);       // again when all pictures have loaded
        window.addEventListener("resize", measureGallery);
        window.addEventListener("orientationchange", measureGallery);
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(measureGallery);          // again when the fonts have loaded
        }
    }
    /*==================================================
    SCROLL-REVEAL OBSERVER (Wedding Functions / Invitation)
    ==================================================*/

    const observer = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {

                entry.target.classList.add("show");

            }

        });

    }, { threshold: .1 });

    document.querySelectorAll(".function-card,.family-card").forEach(function (el) {

        observer.observe(el);

    });


});

/*==================================================
ROSE PETALS
==================================================*/

function spawnRosePetals(count) {
    var $wrap = $('#rose-petals');
    var frag = '';
    for (var i = 0; i < count; i++) {
        var left = Math.random() * 100;
        var size = 16 + Math.random() * 16;
        var duration = 16 + Math.random() * 12;
        var delay = -Math.random() * (duration + 2);
        var drift = (Math.random() - 0.5) * 180;
        var sway = 30 + Math.random() * 60;
        var op = 0.3 + Math.random() * 0.03;
        var hue = 340 + Math.random() * 20;
        var svg = rosePetalSvg(hue);

        frag += '<span class="rose-petal" style="' +
            'left:' + left + '%;' +
            'width:' + size + 'px;' +
            'height:' + (size * 1.4) + 'px;' +
            'animation-duration:' + duration + 's;' +
            'animation-delay:' + delay + 's;' +
            '--drift:' + drift + 'px;' +
            '--sway:' + sway + 'px;' +
            '--rose-op:' + op + ';' +
            'opacity:0;' +
            '">' + svg + '</span>';
    }

    $wrap.append(frag);

    setTimeout(function () {

        $wrap.children(".rose-petal").first().remove();

    }, 30000);
}

function rosePetalSvg(hue) {
    var light = 'hsl(44, 65%, 87%)';
    var mid = 'hsl(39, 58%, 72%)';
    var deep = 'hsl(33, 48%, 52%)';
    var id = 'rp-' + Math.floor(hue * 100);
    return '<svg viewBox="0 0 40 56" xmlns="http://www.w3.org/2000/svg" ' +
        'style="width:100%;height:100%;filter:drop-shadow(0 2px 4px rgba(160,50,90,0.18));">' +
        '<defs><radialGradient id="' + id + '" cx="35%" cy="30%" r="80%">' +
        '<stop offset="0%" stop-color="' + light + '"/>' +
        '<stop offset="55%" stop-color="' + mid + '"/>' +
        '<stop offset="100%" stop-color="' + deep + '"/>' +
        '</radialGradient></defs>' +
        '<path d="M20 2 C34 10 38 26 30 42 C26 50 22 54 20 54 C18 54 14 50 10 42 C2 26 6 10 20 2 Z" fill="url(#' + id + ')"/>' +
        '<path d="M20 6 C22 20 22 36 20 52" stroke="' + deep + '" stroke-opacity="0.25" stroke-width="0.6" fill="none"/>' +
        '</svg>';
}

/*==================================================
GOLD BURST (defined but not currently triggered anywhere — kept as-is)
==================================================*/

var goldBurstPlayed = false;
function spawnGoldBurst(count) {
    if (goldBurstPlayed) return;
    goldBurstPlayed = true;
    var $wrap = $('#gold-burst');
    var GOLD_TONES = [
        // 'linear-gradient(135deg, #f7e7a3 0%, #e6c76a 45%, #b8862c 100%)',
        // 'linear-gradient(135deg, #fff2c2 0%, #f1cf6b 50%, #9c6f1e 100%)',
        // 'linear-gradient(135deg, #fdf6d8 0%, #d9b26a 55%, #7a5316 100%)',
        // 'linear-gradient(135deg, #fffbe6 0%, #f4d98a 50%, #c39a3a 100%)'

        '#E9D8A6', // Champagne Gold
        '#D4AF37', // Metallic Gold
        '#C9A86A', // Antique Gold
        '#F6E7C1', // Ivory Gold
        '#B8860B', // Dark Gold
        '#F4E4BC', // Soft Gold
        '#C97C8B', // Dusty Rose
        '#8C4A5B'  // Burgundy

    ];
    var html = '';
    for (var i = 0; i < count; i++) {
        var kindRoll = Math.random();
        var kind =
            kindRoll < 0.35 ? 'strip' :
                kindRoll < 0.65 ? 'star' :
                    kindRoll < 0.90 ? 'dot' :
                        'diamond';
        var spread = (Math.random() - 0.5) * Math.PI * 0.95;
        var angle = -Math.PI / 2 + spread;
        var velocity = 420 + Math.random() * 920;
        var gravity = 380 + Math.random() * 220;
        var dx = Math.cos(angle) * velocity;
        var dy = Math.sin(angle) * velocity + gravity;
        var size =
            kind === 'strip' ? 18 + Math.random() * 18 :
                kind === 'star' ? 14 + Math.random() * 12 :
                    kind === 'diamond' ? 10 + Math.random() * 8 :
                        8 + Math.random() * 8;
        var rot = (Math.random() - 0.5) * 1500;
        var delay = 0.15 + Math.random() * 0.45;
        var duration = 2.2 + Math.random() * 1.4;
        var tone = GOLD_TONES[Math.floor(Math.random() * GOLD_TONES.length)];
        var originX = (Math.random() - 0.5) * 120;

        var style = 'left:calc(50% + ' + originX + 'px);' +
            '--dx:' + dx + 'px;--dy:' + dy + 'px;--rot:' + rot + 'deg;' +
            'animation-duration:' + duration + 's;animation-delay:' + delay + 's;';
        style += 'box-shadow:0 0 12px rgba(255,215,120,0.5);';

        if (kind === 'strip') {
            style += 'width:' + (size * 0.35) + 'px;height:' + (size * 0.4) + 'px;background:' + tone + ';';
            html += '<span class="gold-particle gold-strip" style="' + style + '"></span>';
        } else if (kind === 'star') {
            style += 'width:' + size + 'px;height:' + size + 'px;';
            html += '<span class="gold-particle gold-star" style="' + style + '"></span>';
        }
        else if (kind === 'diamond') {

            style +=
                'width:' + size +
                'px;height:' + size +
                'px;background:' + tone +
                ';transform:rotate(45deg);border-radius:2px;';

            html +=
                '<span class="gold-particle gold-diamond" style="' +
                style +
                '"></span>';
        } else {
            style += 'width:' + size + 'px;height:' + size + 'px;';
            html += '<span class="gold-particle gold-dot" style="' + style + '"></span>';
        }

    }
    $wrap.append(html);
    setTimeout(function () { $wrap.addClass('done'); }, 4200);
}

/*==================================================
INTERVALS
==================================================*/

// Continuously spawn a new rose petal every 2 seconds
setInterval(function () {

    spawnRosePetals(1);

}, 2000);

/*==================================================
music player
==================================================*/
const music = document.getElementById("bgMusic");

// $("#enterBtn").click(function () {

//     music.volume = .30;
//     music.currentTime = 0;

//     music.play();

//     $(".vinyl").css("animation-play-state", "running");

// });
$("#musicPlayer").click(function () {

    if (music.paused) {
        music.play().then(function () {
            music.currentTime = 12;
            $(".vinyl").css("animation-play-state", "running");
        }).catch(function (err) {
            console.log(err);
        });
    }
    else {

        music.pause();

        $(".vinyl").css("animation-play-state", "paused");

    }

});

/*==================================================
share button
==================================================*/

function bindShare() {
    $('#share-btn').on('click', async function () {
        const $btn = $(this);

        if ($btn.prop('disabled')) return;

        $btn.prop('disabled', true);
        $btn.find('.share-idle').addClass('d-none');
        $btn.find('.share-loading').removeClass('d-none');

        const shareData = {
            title: 'Riddhi & Miric Ji Wedding Invitation',
            text: 'You are invited to our wedding 💍',
            url: window.location.href
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(window.location.href);
                alert('Invitation link copied to clipboard!');
            }
        } catch (err) {
            console.log('Share cancelled or failed:', err);
        }

        $btn.prop('disabled', false);
        $btn.find('.share-loading').addClass('d-none');
        $btn.find('.share-idle').removeClass('d-none');
    });
}

/*==================================================
PREMIUM BUTTERFLIES (gold / rose-gold / pearl)
==================================================*/
(function () {

    var MAX = 3;              // butterflies on screen at once
    var EVERY = 6000;         // ms between new butterflies
    var started = false;
    var uid = 0;

    // [light, mid, deep, edge line]
    var PALETTES = [
        ['#fff4cf', '#e9c46a', '#b8862c', '#7a5316'],   // champagne gold
        ['#fff4cf', '#e9c46a', '#b8862c', '#7a5316'],   // champagne gold
        ['#ffe3e0', '#e8a6a0', '#b76e79', '#6b2f3a'],   // rose gold
        ['#f3d28b', '#b8485a', '#5a1420', '#3a0c14']    // burgundy and gold
    ];

    /* ---- switch off the older emoji butterflies, if they were pasted ---- */
    window.startButterflies = function () { };
    document.querySelectorAll('.butterfly-layer, #butterfly-sky').forEach(function (el) { el.remove(); });

    function getLayer() {
        var layer = document.getElementById('ebf-sky');          // old emoji layer
        if (!layer) {
            layer = document.createElement('div');
            layer.id = 'ebf-sky';
            document.body.appendChild(layer);
        }
        // fill it with dummies so the old emoji code can never add butterflies to it
        while (layer.children.length < 12) {
            var d = document.createElement('i');
            d.className = 'ebf-off';
            layer.appendChild(d);
        }

        var sky = document.getElementById('pbf-sky');
        if (!sky) {
            sky = document.createElement('div');
            sky.id = 'pbf-sky';
            sky.setAttribute('aria-hidden', 'true');
            document.body.appendChild(sky);
        }
        return sky;
    }

    function wingMarkup(g1, g2, gh, edge) {
        return '' +
            // upper wing
            '<path d="M60 46 C66 26 82 6 100 6 C116 6 118 26 108 40 C100 50 80 54 60 48 Z" ' +
            'fill="url(#' + g1 + ')" stroke="' + edge + '" stroke-width=".7" stroke-opacity=".7"/>' +
            // lower wing
            '<path d="M60 50 C78 54 96 58 98 74 C100 88 84 92 74 82 C66 74 62 62 60 50 Z" ' +
            'fill="url(#' + g2 + ')" stroke="' + edge + '" stroke-width=".7" stroke-opacity=".7"/>' +
            // soft shine
            '<ellipse cx="88" cy="22" rx="13" ry="6.5" transform="rotate(-28 88 22)" fill="url(#' + gh + ')"/>' +
            // veins
            '<g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".6" stroke-linecap="round">' +
            '<path d="M60 47 C72 32 88 18 102 11"/>' +
            '<path d="M60 47 C74 38 92 32 111 30"/>' +
            '<path d="M60 48 C74 44 90 42 106 42"/>' +
            '<path d="M61 52 C76 58 90 68 94 82"/>' +
            '<path d="M61 53 C70 62 76 74 78 84"/>' +
            '</g>' +
            // wing rings
            '<circle cx="93" cy="25" r="5" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".8"/>' +
            '<circle cx="93" cy="25" r="2" fill="#fff" fill-opacity=".85"/>' +
            '<circle cx="85" cy="76" r="3.2" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".7"/>' +
            // dotted edge
            '<g fill="#fff" fill-opacity=".85">' +
            '<circle cx="100" cy="9" r="1.2"/><circle cx="108" cy="12" r="1.2"/>' +
            '<circle cx="113" cy="20" r="1.2"/><circle cx="113" cy="29" r="1.2"/>' +
            '<circle cx="108" cy="37" r="1.1"/><circle cx="96" cy="79" r="1"/>' +
            '<circle cx="94" cy="86" r="1"/><circle cx="82" cy="87" r="1"/>' +
            '</g>';
    }

    function butterflySvg(p) {
        var n = ++uid;
        var g1 = 'pbfA' + n, g2 = 'pbfB' + n, gh = 'pbfH' + n, gb = 'pbfC' + n;
        var wings = wingMarkup(g1, g2, gh, p[3]);

        return '<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">' +
            '<defs>' +
            '<linearGradient id="' + g1 + '" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="' + p[2] + '"/>' +
            '<stop offset=".35" stop-color="' + p[1] + '"/>' +
            '<stop offset=".7" stop-color="' + p[0] + '"/>' +
            '<stop offset="1" stop-color="' + p[1] + '"/>' +
            '</linearGradient>' +
            '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="' + p[1] + '"/>' +
            '<stop offset=".6" stop-color="' + p[0] + '"/>' +
            '<stop offset="1" stop-color="' + p[2] + '"/>' +
            '</linearGradient>' +
            '<radialGradient id="' + gh + '">' +
            '<stop offset="0" stop-color="#fff" stop-opacity=".75"/>' +
            '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
            '</radialGradient>' +
            '<linearGradient id="' + gb + '" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="' + p[3] + '"/>' +
            '<stop offset="1" stop-color="#2a0c10"/>' +
            '</linearGradient>' +
            '</defs>' +
            '<g class="pbf-wing"><g>' + wings + '</g></g>' +
            '<g class="pbf-wing"><g transform="translate(120 0) scale(-1 1)">' + wings + '</g></g>' +
            // body and antennae
            '<ellipse cx="60" cy="53" rx="2.4" ry="16" fill="url(#' + gb + ')"/>' +
            '<circle cx="60" cy="36" r="2.8" fill="' + p[3] + '"/>' +
            '<g fill="none" stroke="' + p[3] + '" stroke-width="1" stroke-linecap="round">' +
            '<path d="M59 35 C56 26 50 20 45 18"/><path d="M61 35 C64 26 70 20 75 18"/>' +
            '</g>' +
            '<circle cx="45" cy="18" r="1.6" fill="' + p[2] + '"/><circle cx="75" cy="18" r="1.6" fill="' + p[2] + '"/>' +
            '</svg>';
    }

    function launch() {
        var sky = getLayer();
        if (sky.children.length >= MAX) return;

        var W = window.innerWidth, H = window.innerHeight;
        var r = Math.random();
        var width = r < 0.40 ? 20 + Math.random() * 10      // small  (20 to 30px)  ~40% of them
            : r < 0.75 ? 36 + Math.random() * 14      // medium (36 to 50px)  ~35%
                : 42 + Math.random() * 28;     // big    (62 to 90px)  ~25%                       // 36px to 60px
        var depthOpacity = width < 32 ? 0.4 : 0.6;
        var p = PALETTES[Math.floor(Math.random() * PALETTES.length)];

        var b = document.createElement('div');
        b.className = 'pbf';
        b.style.width = width + 'px';
        b.style.height = (width * 0.83) + 'px';
        b.style.setProperty('--glow', p[1]);
        b.innerHTML = butterflySvg(p);

        var dur = (0.28 + Math.random() * 0.2) + 's';              // flap speed
        b.querySelectorAll('.pbf-wing').forEach(function (w) { w.style.animationDuration = dur; });
        sky.appendChild(b);

        var ltr = Math.random() > 0.5;
        var startX = ltr ? -80 : W + 80;
        var endX = ltr ? W + 80 : -80;
        var startY = H * (0.25 + Math.random() * 0.7);
        var endY = H * (-0.05 + Math.random() * 0.6);              // drifts upward
        var amp = 30 + Math.random() * 70;
        var waves = 1.5 + Math.random() * 2.5;
        var steps = 70, pts = [], i;

        for (i = 0; i <= steps; i++) {
            var t = i / steps;
            pts.push({
                x: startX + (endX - startX) * t,
                y: startY + (endY - startY) * t + Math.sin(t * Math.PI * 2 * waves) * amp
            });
        }

        // turn to face the direction of travel (head points up in the drawing)
        var frames = [], last = null;
        for (i = 0; i <= steps; i++) {
            var a = pts[i], c = pts[Math.min(i + 1, steps)];
            if (i === steps) { a = pts[i - 1]; c = pts[i]; }
            var ang = Math.atan2(c.y - a.y, c.x - a.x) * 180 / Math.PI + 90;
            if (last !== null) {                                   // avoid 360 degree spins
                while (ang - last > 180) ang -= 360;
                while (ang - last < -180) ang += 360;
            }
            last = ang;
            frames.push({
                transform: 'translate(' + pts[i].x + 'px,' + pts[i].y + 'px) rotate(' + ang + 'deg)',
                offset: i / steps
            });
        }

        var anim = b.animate(frames, {
            duration: 15000 + Math.random() * 10000,
            easing: 'linear',
            fill: 'forwards'
        });
        anim.onfinish = function () { b.remove(); };
    }

    function start() {
        if (started) return;
        started = true;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        launch();
        setTimeout(launch, 1500);
        setInterval(launch, EVERY);
    }

    var waitTimer = setInterval(function () {
        var hero = document.getElementById('hero');
        if (hero && !hero.classList.contains('d-none')) {
            clearInterval(waitTimer);
            start();
        }
    }, 400);

})();

/*==================================================
FIREFLIES ON FUNCTION IMAGES
==================================================*/
(function () {

    var PER_IMAGE = 20;      // fireflies on each image

    function rnd(range) { return (Math.random() - 0.5) * range; }

    document.querySelectorAll('.function-card .image-border').forEach(function (photo) {

        var layer = document.createElement('div');
        layer.className = 'firefly-layer';
        layer.setAttribute('aria-hidden', 'true');

        for (var i = 0; i < PER_IMAGE; i++) {
            var f = document.createElement('span');
            f.className = 'firefly';

            var size = 3 + Math.random() * 4;                 // 3px to 7px
            f.style.cssText =
                'left:' + (5 + Math.random() * 90) + '%;' +
                'top:' + (5 + Math.random() * 90) + '%;' +
                'width:' + size + 'px;height:' + size + 'px;' +
                '--x1:' + rnd(60) + 'px;--y1:' + rnd(60) + 'px;' +
                '--x2:' + rnd(60) + 'px;--y2:' + rnd(60) + 'px;' +
                '--x3:' + rnd(60) + 'px;--y3:' + rnd(60) + 'px;' +
                '--dur:' + (9 + Math.random() * 8) + 's;' +     // drift speed
                '--glow:' + (2.5 + Math.random() * 3) + 's;' +   // blink speed
                '--delay:' + (-Math.random() * 10) + 's;';

            layer.appendChild(f);
        }

        photo.appendChild(layer);
    });

})();
