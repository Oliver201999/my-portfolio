
/* ========================================
   SERVICE FLIP CARDS
======================================== */

document.querySelectorAll('.service-card').forEach(card => {

    card.addEventListener('click', () => {

        card.setAttribute(
            'aria-pressed',
            String(card.getAttribute('aria-pressed') !== 'true')
        );

    });

});


/* ========================================
   INFINITE TECHNOLOGY SLIDER
======================================== */

(() => {

    const section = document.querySelector('.tech-section');

    if (!section) return;

    const button = section.querySelector('.tech-pause');

    const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );


    function sync() {

        section.classList.toggle(
            'is-animated',
            !reduced.matches
        );

        button.hidden = reduced.matches;

    }


    button.addEventListener('click', () => {

        const paused = section.classList.toggle('is-paused');

        button.setAttribute(
            'aria-pressed',
            String(paused)
        );

        button.textContent = paused
            ? 'Resume animation'
            : 'Pause animation';

    });


    reduced.addEventListener('change', sync);

    sync();

})();


/* ========================================
   3D COVERFLOW PHOTO CAROUSEL
======================================== */

document.querySelectorAll('.coverflow').forEach(gallery => {

    const slides = [
        ...gallery.querySelectorAll('.personal-slide')
    ];

    if (slides.length < 2) return;

    const controls = gallery.querySelector('.personal-controls');

    const count = gallery.querySelector('.photo-count');

    const dots = gallery.querySelector('.photo-dots');

    let index = 0;


    /* Create pagination dots */

    const buttons = slides.map((slide, i) => {

        const button = document.createElement('button');

        button.type = 'button';

        button.setAttribute(
            'aria-label',
            `Show photo ${i + 1}`
        );

        button.addEventListener('click', () => show(i));

        dots.append(button);

        slide.addEventListener('click', () => show(i));

        return button;

    });


    /* Update active photo and card positions */

    function show(next) {

        index = (next + slides.length) % slides.length;

        slides.forEach((slide, i) => {

            const depth =
                (i - index + slides.length) % slides.length;

            slide.dataset.depth =
                depth < 3 ? String(depth) : 'other';

            slide.setAttribute(
                'aria-hidden',
                String(depth !== 0)
            );

            buttons[i].setAttribute(
                'aria-current',
                String(depth === 0)
            );

        });

        count.textContent =
            `${index + 1} / ${slides.length}`;

    }


    /* Previous and next buttons */

    controls.querySelectorAll('[data-photo-step]')
        .forEach(button => {

            button.addEventListener('click', () => {

                show(
                    index + Number(button.dataset.photoStep)
                );

            });

        });


    /* Keyboard navigation */

    gallery.addEventListener('keydown', event => {

        if (
            event.key === 'ArrowLeft' ||
            event.key === 'ArrowRight'
        ) {

            event.preventDefault();

            show(
                index + (event.key === 'ArrowRight' ? 1 : -1)
            );

        }

    });


    /* Mobile swipe functionality */

    let start = null;

    const stage = gallery.querySelector('.personal-slides');


    stage.addEventListener('touchstart', event => {

        start = event.changedTouches[0].clientX;

    }, { passive: true });


    stage.addEventListener('touchend', event => {

        if (start === null) return;

        const delta =
            event.changedTouches[0].clientX - start;

        start = null;

        if (Math.abs(delta) > 45) {

            show(index + (delta < 0 ? 1 : -1));

        }

    }, { passive: true });


    stage.addEventListener('touchcancel', () => {

        start = null;

    });


    /* Initialize carousel */

    show(0);

    gallery.classList.add('is-ready');

    controls.hidden = false;

});


/* ========================================
   CROSSED MARQUEE TAPES
======================================== */

(() => {

    document.querySelectorAll('.oc-marquee').forEach(root => {


        /* Prevent duplicate initialization */

        if (root.dataset.ocInitialized) return;

        root.dataset.ocInitialized = 'true';


        /* Select marquee elements */

        const stage = root.querySelector('.oc-marquee-stage');

        const button = root.querySelector('.oc-marquee-pause');

        const bands = [
            ...root.querySelectorAll('.oc-marquee-band')
        ].map(band => {

            const track = band.querySelector('.oc-marquee-track');

            return {
                band,
                track,
                seed: track.firstElementChild.cloneNode(true)
            };

        });

        let lastWidth = 0;


        /* Build seamless scrolling content */

        function build() {

            const width = stage.clientWidth;

            if (!width || width === lastWidth) return;

            lastWidth = width;

            bands.forEach(({ band, track, seed }) => {

                const group = seed.cloneNode(true);

                track.replaceChildren(group);

                const unitWidth =
                    group.getBoundingClientRect().width;

                if (!unitWidth) return;

                const count = Math.max(
                    1,
                    Math.ceil(
                        Math.max(width * 2, band.clientWidth)
                        / group.scrollWidth
                    )
                );

                const items = [...group.children];


                /* Repeat the original content */

                for (let i = 1; i < count; i++) {

                    items.forEach(item => {

                        group.append(item.cloneNode(true));

                    });

                }


                /* Duplicate group for seamless animation */

                track.append(group.cloneNode(true));

            });


            /* Start CSS animation */

            root.classList.add('is-ready');

        }


        /* Initialize marquee */

        build();


        /* Rebuild when the screen size changes */

        if ('ResizeObserver' in window) {

            new ResizeObserver(build).observe(stage);

        } else {

            window.addEventListener('resize', build);

        }


        /* Pause and resume animation */

        button.hidden = false;

        button.addEventListener('click', () => {

            const paused = root.classList.toggle('is-paused');

            button.setAttribute(
                'aria-pressed',
                String(paused)
            );

            button.textContent = paused
                ? 'Resume tape animation'
                : 'Pause tape animation';

        });

    });

})();


/* ========================================
   BREATHING BARS + FILM GRAIN
======================================== */

(() => {


    /* Detect mobile screen sizes */

    const mobile = window.matchMedia(
        '(max-width: 768px)'
    );


    /* Detect sections visible on screen */

    const observer = 'IntersectionObserver' in window

        ? new IntersectionObserver(entries => {

            entries.forEach(entry => {

                entry.target.classList.toggle(
                    'oc-atmosphere-visible',
                    entry.isIntersecting
                );

            });

        }) : null;


    /* Find all sections using the background effect */

    document.querySelectorAll('[data-oc-atmosphere]')
        .forEach(section => {


            /* Prevent duplicate background layers */

            if (
                section.querySelector(
                    ':scope > .oc-atmosphere-layer'
                )
            ) return;


            /* Create the decorative background layer */

            const layer = document.createElement('div');

            layer.className = 'oc-atmosphere-layer';

            layer.setAttribute('aria-hidden', 'true');


            /* Create the vertical bars container */

            const bars = document.createElement('div');

            bars.className = 'oc-atmosphere-bars';

            layer.append(bars);

            section.prepend(layer);


            /* Generate responsive vertical bars */

            function buildBars() {

                const count = mobile.matches ? 12 : 20;

                const fragment =
                    document.createDocumentFragment();


                /* Create each individual bar */

                for (let i = 0; i < count; i++) {

                    const bar =
                        document.createElement('span');

                    bar.className = 'oc-atmosphere-bar';


                    /* Gradually increase bar brightness */

                    bar.style.setProperty(
                        '--oc-bar-level',
                        (.25 + .75 * i / (count - 1))
                            .toFixed(3)
                    );


                    /* Stagger each animation */

                    bar.style.setProperty(
                        '--oc-bar-delay',
                        `${-i * .16}s`
                    );


                    /* Add the bar to the fragment */

                    fragment.append(bar);

                }


                /* Replace existing bars */

                bars.replaceChildren(fragment);

            }


            /* Initialize the background */

            buildBars();


            /* Rebuild when switching screen sizes */

            mobile.addEventListener('change', buildBars);


            /* Pause animations outside the viewport */

            if (observer) {

                observer.observe(section);

            } else {

                section.classList.add(
                    'oc-atmosphere-visible'
                );

            }

        });

})();



/* ========================================
   PHYSICS ID BADGE - VERLET ROPE
======================================== */

(() => {

    /* Physics configuration */

    const SEGMENTS = 12;
    const GRAVITY = 1100;
    const DAMPING = .978;
    const ITERATIONS = 18;
    const STEP = 1 / 60;
    const BREEZE = 24;
    const TAP_DISTANCE = 8;
    const MAX_THROW = 700;


    /* Reduced motion accessibility */

    const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );


    /* Find all physics ID badges */

    document.querySelectorAll('[data-oc-id]').forEach(root => {


        /* Prevent duplicate initialization */

        if (root.dataset.ocIdReady) return;


        /* Select required HTML elements */

        const stage = root.querySelector('.oc-id-stage');

        const card = root.querySelector('.oc-id-card');

        const paths = [
            ...root.querySelectorAll('.oc-id-rope path')
        ];

        const pause = root.querySelector('.oc-id-pause');

        const hint = root.querySelector('.oc-id-hint');


        /* Ensure required elements exist */

        if (
            !stage ||
            !card ||
            paths.length !== 2 ||
            !pause ||
            !hint
        ) return;

        root.dataset.ocIdReady = 'true';


        /* Simulation variables */

        let points = [];
        let anchor;
        let length;
        let width;
        let height;
        let frame = 0;

        let last = 0;
        let accumulator = 0;
        let time = 0;

        let visible = !('IntersectionObserver' in window);

        let paused = false;
        let drag = null;
        let suppressClick = false;


        /* Determine whether animation should run */

        const running = () =>
            visible &&
            !document.hidden &&
            !reduced.matches &&
            !paused;


        /* Get the last rope point */

        const end = () => points[SEGMENTS];


        /* ========================================
           RESET ROPE SIMULATION
        ======================================== */

        function reset() {

            width = stage.clientWidth;
            height = stage.clientHeight;

            if (!width || !height) return;


            /* Anchor at the top center */

            anchor = {
                x: width / 2,
                y: 14
            };


            /* Calculate responsive rope length */

            length = Math.max(
                42,
                Math.min(
                    width * .28,
                    height - card.offsetHeight - 42,
                    145
                )
            );


            /* Create connected rope points */

            points = Array.from(
                { length: SEGMENTS + 1 },
                (_, i) => ({

                    x: anchor.x,

                    y: anchor.y +
                        i * length / SEGMENTS,

                    px: anchor.x,

                    py: anchor.y +
                        i * length / SEGMENTS

                })
            );

            render();

        }


        /* ========================================
           RENDER SVG ROPE AND BADGE
        ======================================== */

        function render() {

            if (!points.length) return;


            /* Start SVG path */

            let d = `M ${points[0].x} ${points[0].y}`;


            /* Create a smooth curved rope */

            for (let i = 1; i < SEGMENTS; i++) {

                const p = points[i];
                const q = points[i + 1];

                d += ` Q ${p.x} ${p.y}
                    ${(p.x + q.x) / 2}
                    ${(p.y + q.y) / 2}`;

            }


            /* Connect rope to badge */

            const p = end();

            const q = points[SEGMENTS - 1];

            d += ` L ${p.x} ${p.y}`;


            /* Update SVG paths */

            paths.forEach(path => {

                path.setAttribute('d', d);

            });


            /* Calculate badge rotation */

            const angle = Math.max(
                -65,
                Math.min(
                    65,
                    -Math.atan2(
                        p.x - q.x,
                        p.y - q.y
                    ) * 180 / Math.PI
                )
            );


            /* Move badge with rope endpoint */

            card.style.left = `${p.x}px`;

            card.style.top = `${p.y}px`;

            card.style.transform =
                `translateX(-50%) rotate(${angle}deg)`;


            /* Update glossy photo reflection */

            card.style.setProperty(
                '--oc-id-sheen',
                `${angle * 1.1}%`
            );


            /* Update moving shadow */

            card.style.setProperty(
                '--oc-id-shadow',
                `${-angle * .4}px 18px 30px #0008`
            );

        }


        /* ========================================
           LIMIT DRAGGING DISTANCE
        ======================================== */

        function target(x, y) {

            const dx = x - anchor.x;

            const dy = Math.max(
                12,
                y - anchor.y
            );

            const ratio = Math.min(
                1,
                length / Math.max(
                    1,
                    Math.hypot(dx, dy)
                )
            );

            return {

                x: anchor.x + dx * ratio,

                y: anchor.y + dy * ratio

            };

        }


        /* ========================================
           VERLET PHYSICS SIMULATION
        ======================================== */

        function step() {

            time += STEP;


            /* Gentle two-sine breeze */

            const wind = BREEZE * (

                Math.sin(time * 1.4) +

                .45 * Math.sin(time * 2.7)

            );


            /* Update every movable rope point */

            for (let i = 1; i <= SEGMENTS; i++) {

                const p = points[i];


                /* Do not move the dragged endpoint */

                if (
                    drag?.moved &&
                    i === SEGMENTS
                ) continue;


                /* Calculate damped momentum */

                const vx =
                    (p.x - p.px) * DAMPING;

                const vy =
                    (p.y - p.py) * DAMPING;


                /* Save previous positions */

                p.px = p.x;

                p.py = p.y;


                /* Apply breeze and gravity */

                p.x += vx + wind * STEP * STEP;

                p.y += vy + GRAVITY * STEP * STEP;

            }


            /* Maintain rope segment lengths */

            for (
                let k = 0;
                k < ITERATIONS;
                k++
            ) {


                /* Attach endpoint to pointer */

                if (drag?.moved) {

                    Object.assign(
                        end(),
                        drag.target
                    );

                }


                /* Solve rope constraints */

                for (
                    let i = 0;
                    i < SEGMENTS;
                    i++
                ) {

                    const a = points[i];

                    const b = points[i + 1];


                    /* Distance between two points */

                    const dx = b.x - a.x;

                    const dy = b.y - a.y;

                    const dist =
                        Math.hypot(dx, dy) || .0001;


                    /* Calculate length error */

                    const error = (

                        dist - length / SEGMENTS

                    ) / dist;


                    /* Fixed anchor and dragged endpoint */

                    const wa = i === 0 ? 0 : 1;

                    const wb = (

                        i + 1 === SEGMENTS &&
                        drag?.moved

                    ) ? 0 : 1;


                    if (!wa && !wb) continue;


                    /* Correct point positions */

                    a.x +=
                        dx * error * wa / (wa + wb);

                    a.y +=
                        dy * error * wa / (wa + wb);

                    b.x -=
                        dx * error * wb / (wa + wb);

                    b.y -=
                        dy * error * wb / (wa + wb);

                }

            }

        }


        /* ========================================
           FIXED TIMESTEP ANIMATION LOOP
        ======================================== */

        function tick(now) {

            frame = 0;

            if (
                !running() ||
                !points.length
            ) return;


            /* Accumulate elapsed time */

            accumulator += last

                ? Math.min(
                    (now - last) / 1000,
                    .1
                )

                : 0;

            last = now;


            /* Run physics at fixed 60 Hz */

            while (accumulator >= STEP) {

                step();

                accumulator -= STEP;

            }


            /* Render current rope position */

            render();


            /* Request next animation frame */

            frame = requestAnimationFrame(tick);

        }


        /* Start or stop simulation */

        function sync() {

            if (frame) {

                cancelAnimationFrame(frame);

            }

            frame = 0;

            last = 0;

            accumulator = 0;


            if (
                running() &&
                points.length
            ) {

                frame = requestAnimationFrame(tick);

            }

        }


        /* ========================================
           3D BADGE FLIP
        ======================================== */

        function flip() {

            const back =

                card.getAttribute('aria-pressed')

                !== 'true';


            /* Toggle the card state */

            card.setAttribute(
                'aria-pressed',
                String(back)
            );


            /* Update face accessibility */

            card.querySelector('.oc-id-front')
                .setAttribute(
                    'aria-hidden',
                    String(back)
                );

            card.querySelector('.oc-id-back')
                .setAttribute(
                    'aria-hidden',
                    String(!back)
                );


            /* Update accessible description */

            card.setAttribute(

                'aria-label',

                back

                    ? 'Built for the web. 4 featured projects, 6 services, BSIT degree. Flip badge'

                    : 'Oliver Caintoy, WordPress Developer. Flip badge'

            );

        }


        /* ========================================
           POINTER DOWN - GRAB BADGE
        ======================================== */

        card.addEventListener('pointerdown', e => {

            if (
                !running() ||
                !points.length ||
                drag ||
                !e.isPrimary ||
                e.button !== 0
            ) return;

            suppressClick = false;

            const p = end();


            /* Save initial drag information */

            drag = {

                id: e.pointerId,

                x: e.clientX,

                y: e.clientY,

                offsetX: p.x,

                offsetY: p.y,

                moved: false,

                target: {
                    x: p.x,
                    y: p.y
                },

                vx: 0,

                vy: 0,

                stamp: e.timeStamp

            };


            /* Keep receiving pointer events */

            card.setPointerCapture(
                e.pointerId
            );

        });


        /* ========================================
           POINTER MOVE - DRAG BADGE
        ======================================== */

        card.addEventListener('pointermove', e => {

            if (
                !drag ||
                drag.id !== e.pointerId
            ) return;


            /* Calculate pointer movement */

            const dx = e.clientX - drag.x;

            const dy = e.clientY - drag.y;


            /* Separate tapping from dragging */

            if (

                !drag.moved &&

                Math.hypot(dx, dy) < TAP_DISTANCE

            ) return;

            drag.moved = true;


            /* Calculate next badge position */

            const next = target(

                drag.offsetX + dx,

                drag.offsetY + dy

            );


            /* Calculate movement time */

            const dt = Math.max(

                .008,

                (e.timeStamp - drag.stamp) / 1000

            );


            /* Calculate throwing velocity */

            drag.vx =

                (next.x - drag.target.x) / dt;

            drag.vy =

                (next.y - drag.target.y) / dt;


            /* Update drag information */

            drag.target = next;

            drag.stamp = e.timeStamp;

        });


        /* ========================================
           RELEASE AND THROW BADGE
        ======================================== */

        function release(e, cancelled = false) {

            if (
                !drag ||
                drag.id !== e.pointerId
            ) return;

            const old = drag;

            drag = null;


            /* Prevent accidental card flipping */

            suppressClick =
                old.moved || cancelled;


            /* Apply release momentum */

            if (
                old.moved &&
                points.length
            ) {

                const p = end();

                Object.assign(
                    p,
                    old.target
                );


                /* Measure throwing velocity */

                const v = Math.hypot(

                    old.vx,

                    old.vy

                ) || 1;


                /* Limit throwing strength */

                const factor =

                    cancelled ||

                    e.timeStamp - old.stamp > 100

                        ? 0

                        : Math.min(
                            1,
                            MAX_THROW / v
                        );


                /* Store momentum for Verlet physics */

                p.px =

                    p.x - old.vx * factor * STEP;

                p.py =

                    p.y - old.vy * factor * STEP;

            }


            /* Release pointer capture */

            if (
                card.hasPointerCapture(e.pointerId)
            ) {

                card.releasePointerCapture(
                    e.pointerId
                );

            }

        }


        /* Pointer release events */

        card.addEventListener(
            'pointerup',
            e => release(e)
        );

        card.addEventListener(
            'pointercancel',
            e => release(e, true)
        );

        card.addEventListener(
            'lostpointercapture',
            e => release(e, true)
        );


        /* ========================================
           CLICK AND KEYBOARD FLIPPING
        ======================================== */

        card.addEventListener('click', e => {

            if (
                e.detail !== 0 &&
                suppressClick
            ) {

                suppressClick = false;

                return;

            }

            suppressClick = false;

            flip();

        });


        /* ========================================
           ACCESSIBILITY AND MOTION SETTINGS
        ======================================== */

        function mode() {

            drag = null;

            pause.hidden = reduced.matches;


            /* Update interaction instructions */

            hint.textContent =

                reduced.matches || paused

                    ? 'Tap or press Enter to flip'

                    : 'Drag · throw · tap to flip';


            /* Keep badge stationary when required */

            if (
                reduced.matches ||
                paused
            ) {

                reset();

            }

            sync();

        }


        /* Pause and resume badge motion */

        pause.addEventListener('click', () => {

            paused = !paused;

            pause.textContent = paused

                ? 'Resume badge motion'

                : 'Pause badge motion';

            mode();

        });


        /* Detect reduced motion changes */

        reduced.addEventListener(
            'change',
            mode
        );


        /* ========================================
           BACKGROUND TAB OPTIMIZATION
        ======================================== */

        document.addEventListener(
            'visibilitychange',
            () => {

                drag = null;

                sync();

            }
        );


        /* ========================================
           OFF-SCREEN PERFORMANCE OPTIMIZATION
        ======================================== */

        if ('IntersectionObserver' in window) {

            new IntersectionObserver(

                ([entry]) => {

                    visible = entry.isIntersecting;

                    if (!visible) {

                        drag = null;

                    }

                    sync();

                }

            ).observe(stage);

        }


        /* ========================================
           RESPONSIVE RESIZING
        ======================================== */

        function resize() {

            if (

                stage.clientWidth === width &&

                stage.clientHeight === height

            ) return;

            drag = null;

            reset();

            sync();

        }


        /* Observe stage size changes */

        if ('ResizeObserver' in window) {

            new ResizeObserver(resize)
                .observe(stage);

        } else {

            window.addEventListener(
                'resize',
                resize
            );

        }


        /* ========================================
           INITIALIZE PHYSICS ID BADGE
        ======================================== */

        reset();

        mode();

    });

})();


/* ========================================
   SMART STICKY NAVIGATION
======================================== */

(() => {

    const header = document.querySelector('.oc-nav');

    if (!header || header.dataset.ocNavReady) return;

    header.dataset.ocNavReady = 'true';

    const root = document.documentElement;
    const nav = header.querySelector('nav');
    const toggle = header.querySelector('.menu-toggle');
    const progress = header.querySelector('.oc-nav-progress');

    const mobile = matchMedia('(max-width: 819px)');

    const reduced = matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    const links = [
        ...nav.querySelectorAll('a[href^="#"]')
    ];

    const sections = [
        ...document.querySelectorAll('[data-tone]')
    ];

    const targets = links
        .map(link => [
            link,
            document.getElementById(link.hash.slice(1))
        ])
        .filter(([, section]) => section);


    /* Move navigation directly into body */

    if (header.parentElement !== document.body) {
        document.body.prepend(header);
    }


    /* Navigation state */

    let frame = 0;
    let open = false;
    let height = 0;
    let inertItems = [];


    /* ========================================
       MEASURE NAVIGATION HEIGHT
    ======================================== */

    function measure() {

        height = header.offsetHeight;

        root.style.setProperty(
            '--oc-nav-height',
            height + 'px'
        );

        schedule();

    }


    /* ========================================
       SCROLL AND READING PROGRESS
    ======================================== */

    function update() {

        frame = 0;

        const y = Math.max(0, window.scrollY);

        const max = Math.max(
            0,
            root.scrollHeight - window.innerHeight
        );


        /* Detect section background tone */

        const rects = sections.map(section => [
            section,
            section.getBoundingClientRect()
        ]);

        const tone = rects.find(([, r]) =>
            r.top <= 36 && r.bottom > 36
        )?.[0].dataset.tone || 'dark';


        /* Detect active navigation section */

        const line = window.innerHeight * 0.45;

        let active = targets.find(([, section]) => {

            const r = section.getBoundingClientRect();

            return r.top <= line && r.bottom > line;

        })?.[0];


        /* Activate contact link at page bottom */

        if (max > 0 && y >= max - 2) {

            active = targets.at(-1)?.[0];

        }


        /* Switch light and dark navigation */

        header.dataset.navTone = tone;


        /* Enable blurred background after scrolling */

        header.classList.toggle(
            'oc-nav-scrolled',
            y > 40
        );


        /* Update orange reading progress line */

        progress.style.transform = `scaleX(${
            max ? Math.min(1, y / max) : 0
        })`;


        /* Update active navigation underline */

        links.forEach(link => {

            if (link === active) {

                link.setAttribute(
                    'aria-current',
                    'location'
                );

            } else {

                link.removeAttribute('aria-current');

            }

        });

    }


    /* ========================================
       SCROLL PERFORMANCE OPTIMIZATION
    ======================================== */

    function schedule() {

        if (!frame) {

            frame = requestAnimationFrame(update);

        }

    }


    /* ========================================
       MOBILE FULL-SCREEN MENU
    ======================================== */

    function setOpen(value, restore = false) {

        value = Boolean(value && mobile.matches);

        if (value === open) return;

        open = value;

        header.classList.toggle('menu-open', open);

        root.classList.toggle('oc-nav-lock', open);

        toggle.setAttribute(
            'aria-expanded',
            String(open)
        );

        toggle.setAttribute(
            'aria-label',
            open
                ? 'Close navigation menu'
                : 'Open navigation menu'
        );


        /* Disable background interaction */

        if (open) {

            inertItems = [
                ...document.querySelectorAll(
                    'body > main, body > footer'
                )
            ].map(el => [el, el.inert]);

            inertItems.forEach(([el]) => {
                el.inert = true;
            });

        } else {

            inertItems.forEach(([el, old]) => {
                el.inert = old;
            });

            inertItems = [];

            if (restore) {

                toggle.focus({
                    preventScroll: true
                });

            }

        }

        schedule();

    }


    /* Hamburger button interaction */

    toggle.addEventListener('click', () => {

        setOpen(!open);

    });


    /* ========================================
       KEYBOARD ACCESSIBILITY
    ======================================== */

    document.addEventListener('keydown', e => {

        if (!open) return;


        /* Escape closes mobile menu */

        if (e.key === 'Escape') {

            e.preventDefault();

            setOpen(false, true);

        }


        /* Keep keyboard focus inside navigation */

        if (e.key === 'Tab') {

            const items = [
                header.querySelector('.logo'),
                toggle,
                ...links
            ];

            const first = items[0];

            const last = items.at(-1);

            if (
                e.shiftKey &&
                document.activeElement === first
            ) {

                e.preventDefault();

                last.focus();

            } else if (
                !e.shiftKey &&
                document.activeElement === last
            ) {

                e.preventDefault();

                first.focus();

            }

        }

    });


    /* Close mobile menu when resizing */

    mobile.addEventListener('change', () => {

        setOpen(false);

        measure();

    });


    /* ========================================
       SMOOTH SCROLLING
    ======================================== */

    document.addEventListener('click', e => {

        const link = e.target.closest('a[href^="#"]');

        if (
            !link ||
            e.defaultPrevented ||
            e.button !== 0 ||
            e.ctrlKey ||
            e.metaKey ||
            e.shiftKey ||
            e.altKey
        ) return;


        /* Find corresponding section */

        const target = document.getElementById(
            link.hash.slice(1)
        );

        if (!target) return;

        e.preventDefault();


        /* Close mobile navigation */

        setOpen(false);


        /* Calculate position with header offset */

        const top = target.id === 'home'

            ? 0

            : Math.max(
                0,
                target.getBoundingClientRect().top +
                window.scrollY -
                height -
                12
            );


        /* Update URL hash */

        if (location.hash !== link.hash) {

            history.pushState(
                null,
                '',
                link.hash
            );

        }


        /* Accessibility focus */

        if (!target.hasAttribute('tabindex')) {

            target.setAttribute('tabindex', '-1');

        }

        target.focus({
            preventScroll: true
        });


        /* Native smooth scrolling */

        window.scrollTo({

            top,

            behavior: reduced.matches

                ? 'instant'

                : 'smooth'

        });

    });


    /* ========================================
       INITIALIZE SMART NAVIGATION
    ======================================== */

    header.classList.add('menu-ready');

    toggle.hidden = false;


    /* One passive scroll listener */

    window.addEventListener(
        'scroll',
        schedule,
        { passive: true }
    );


    /* Responsive navigation sizing */

    window.addEventListener(
        'resize',
        measure,
        { passive: true }
    );


    /* Update after page assets load */

    window.addEventListener(
        'load',
        measure
    );


    /* Cinematic intro compatibility */

    document.addEventListener(
        'ocg:intro-closed',
        measure
    );


    /* Detect content height changes */

    if ('ResizeObserver' in window) {

        const observer = new ResizeObserver(measure);

        observer.observe(header);

        observer.observe(
            document.querySelector('main')
        );

    }


    /* Initial navigation measurement */

    measure();

})();
