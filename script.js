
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
   PERSONAL PHOTO CAROUSEL
======================================== */

document.querySelectorAll('.personal-carousel').forEach(gallery => {

    const slides = [
        ...gallery.querySelectorAll('.personal-slide')
    ];

    if (slides.length < 2) return;

    const controls = gallery.querySelector('.personal-controls');
    const count = gallery.querySelector('.photo-count');

    let index = 0;

    function show(next) {
        index = (next + slides.length) % slides.length;

        slides.forEach((slide, i) => {
            slide.hidden = i !== index;
        });

        count.textContent = `${index + 1} / ${slides.length}`;
    }

    controls.querySelectorAll('[data-photo-step]').forEach(button => {
        button.addEventListener('click', () => {
            show(index + Number(button.dataset.photoStep));
        });
    });

    controls.hidden = false;

    show(0);
});
