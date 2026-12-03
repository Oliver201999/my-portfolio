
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

        button.setAttribute('aria-pressed', String(paused));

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
