document.addEventListener("DOMContentLoaded", () => {
    // 1. Inicializar Lenis (Smooth Scroll)
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Conectar Lenis con GSAP ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);
    
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time)=>{
      lenis.raf(time * 1000)
    });
    gsap.ticker.lagSmoothing(0);


    // 2. Global Navbar Logic (Hide on scroll down, Show on scroll up, Add Glassmorphism)
    let isNavbarForcedHidden = false;
    let navAnim = gsap.from('.header', {
        yPercent: -150,
        paused: true,
        duration: 0.4,
        ease: 'power3.inOut'
    }).progress(1); // Set to fully visible initially

    ScrollTrigger.create({
        start: 'top -50',
        end: 99999,
        toggleClass: { className: 'is-scrolled', targets: '.header' },
        onUpdate: (self) => {
            if (isNavbarForcedHidden) return; // Si estamos en la sección 2, ignoramos la lógica global
            
            // Fix del flickering: en lugar de crear un gsap.to constante, 
            // le damos play o reverse a una sola animación en caché.
            if (self.direction === 1) {
                navAnim.reverse();
            } else {
                navAnim.play();
            }
        }
    });

    // 3. Hero Parallax Effect Reveal Mask
    // Como pediste Text Reveal (line-by-line) de tu catálogo
    // Usamos SplitType para separar por líneas.
    const splitTitle = new SplitType('.hero__title', { types: 'lines' });
    
    // Envolvemos cada línea en un contenedor overflow:hidden para el efecto de "máscara"
    splitTitle.lines.forEach(line => {
        const wrapper = document.createElement('div');
        wrapper.classList.add('line-wrapper');
        line.parentNode.insertBefore(wrapper, line);
        wrapper.appendChild(line);
    });

    // 3. Crear el Timeline de entrada (On Load)
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    // Header visible pero con opacidad 0 inicialmente (gestionado por JS)
    gsap.set('.header', { opacity: 0, y: -20 });

    // Preloader
    tl.to('.preloader__logo', { opacity: 1, duration: 0.8 })
      .to('.preloader__logo', { opacity: 0, duration: 0.4, delay: 0.6 })
      .to('.curtain', { yPercent: -100, duration: 0.8, stagger: 0.1, ease: 'power4.inOut' })
      .set('.preloader', { display: 'none' })

    // a. Navbar entra con stagger (logo primero, luego links)
      .to('.header', { opacity: 1, y: 0, duration: 0.1 }, "-=0.4")
      .fromTo('.nav__logo', { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.8 }, "-=0.4")
      .fromTo('.nav__link', { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, "-=0.6")
    
    // b. Texto por línea (Text Reveal)
    .fromTo(splitTitle.lines,
        { yPercent: 100 },
        { yPercent: 0, duration: 1.2, stagger: 0.1 },
        "-=0.6" // Comienza poco antes de que terminen los links
    )
    
    // c. Botones e interactivos (Fade In Up)
    .fromTo('.btn-primary',
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 1 },
        "-=0.6"
    )
    
    // d. Decorativos (Footer con texto y scroll btn)
    .fromTo('.hero__footer',
        { opacity: 0 },
        { opacity: 1, duration: 1 },
        "-=0.6"
    )

    // e. Watermark de fondo
    .fromTo('.hero__watermark',
        { opacity: 0, scale: 0.95 },
        { opacity: 0.08, scale: 1, duration: 1.5, ease: 'power2.out' },
        "-=2" // Animamos este junto con el texto
    );

    // 4. ScrollTrigger: Parallax de la marca de agua y de la imagen de fondo
    // Al scrollear, la palabra "aura" de fondo se mueve hacia arriba (más lento que el scroll)
    gsap.to('.hero__watermark', {
        y: -150,
        ease: "none",
        scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });

    // 5. & 6. Concepts Section (Pinned & Progress Bar with Stagger) & Navbar Hide
    // Ocultar todos los elementos internos inicialmente
    gsap.set('.concept__center, .concept__left, .concept__right', { autoAlpha: 0, y: 30 });

    const conceptsTl = gsap.timeline({
        scrollTrigger: {
            trigger: '.concepts',
            start: 'top top',
            end: '+=4000', // Pinned duration
            pin: true,
            scrub: 1, // Smooth scrub
            // Ocultar Navbar forzosamente en esta sección
            onEnter: () => {
                isNavbarForcedHidden = true;
                gsap.to('.header', { yPercent: -150, duration: 0.3, overwrite: 'auto' });
            },
            onLeave: () => isNavbarForcedHidden = false,
            onEnterBack: () => {
                isNavbarForcedHidden = true;
                gsap.to('.header', { yPercent: -150, duration: 0.3, overwrite: 'auto' });
            },
            onLeaveBack: () => {
                isNavbarForcedHidden = false;
                gsap.to('.header', { yPercent: 0, duration: 0.3, overwrite: 'auto' }); // Para que aparezca al subir al Hero
            }
        }
    });

    // Fase 1: Entrada de Slide 1 (Imagen -> Izquierda/Derecha escalonado)
    conceptsTl.to('.slide-1 .concept__center', { autoAlpha: 1, y: 0, duration: 0.5 })
              .to('.slide-1 .concept__left, .slide-1 .concept__right', { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.2 }, "-=0.2");
              
    // Llenar segmento 1
    conceptsTl.to('.segment-1', { width: '100%', ease: 'none', duration: 1.5 });

    // Fase 2: Salida Slide 1, Entrada Slide 2
    conceptsTl.to('.slide-1 .concept__center', { autoAlpha: 0, y: -30, duration: 0.4 })
              .to('.slide-1 .concept__left, .slide-1 .concept__right', { autoAlpha: 0, y: -30, duration: 0.4, stagger: 0.1 }, "-=0.2");
              
    conceptsTl.to('.slide-2 .concept__center', { autoAlpha: 1, y: 0, duration: 0.5 })
              .to('.slide-2 .concept__left, .slide-2 .concept__right', { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.2 }, "-=0.2");

    // Llenar segmento 2
    conceptsTl.to('.segment-2', { width: '100%', ease: 'none', duration: 1.5 });

    // Fase 3: Salida Slide 2, Entrada Slide 3
    conceptsTl.to('.slide-2 .concept__center', { autoAlpha: 0, y: -30, duration: 0.4 })
              .to('.slide-2 .concept__left, .slide-2 .concept__right', { autoAlpha: 0, y: -30, duration: 0.4, stagger: 0.1 }, "-=0.2");
              
    conceptsTl.to('.slide-3 .concept__center', { autoAlpha: 1, y: 0, duration: 0.5 })
              .to('.slide-3 .concept__left, .slide-3 .concept__right', { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.2 }, "-=0.2");

    // Llenar segmento 3
    conceptsTl.to('.segment-3', { width: '100%', ease: 'none', duration: 1.5 });
    
    // Padding al final para que el usuario pueda ver el Slide 3 completo antes de que se despinee
    conceptsTl.to({}, { duration: 0.5 });

    // 7. Expand Image Section (Section 3)
    // Setup Text Reveal for Title
    const splitExpandTitle = new SplitType('.expand__title', { types: 'lines' });
    splitExpandTitle.lines.forEach(line => {
        const wrapper = document.createElement('div');
        wrapper.classList.add('line-wrapper');
        line.parentNode.insertBefore(wrapper, line);
        wrapper.appendChild(line);
    });

    // Initial state: Hidden
    gsap.set(splitExpandTitle.lines, { yPercent: 100 });
    gsap.set('.expand__desc, .btn-glass', { autoAlpha: 0, y: 30 });

    const expandTl = gsap.timeline({
        scrollTrigger: {
            trigger: '.expand-section',
            start: 'top top',
            end: '+=2000', // Pinned for 2000px
            pin: true,
            scrub: 1, // Smooth scrub
        }
    });

    // Expand Image (Masking)
    expandTl.to('.expand__mask', {
        width: '100vw',
        height: '100vh',
        borderRadius: '0px',
        ease: 'power2.inOut',
        duration: 2
    });

    // Text Reveal (Line by line) - Aparece cuando la imagen va por el 80% (1.6s)
    expandTl.to(splitExpandTitle.lines, {
        yPercent: 0,
        stagger: 0.2,
        duration: 0.8,
        ease: 'power3.out'
    }, 1.6);

    // Desc & Button
    expandTl.to('.expand__desc', {
        autoAlpha: 1,
        y: 0,
        duration: 0.5,
        ease: 'power3.out'
    }, 1.8)
    .to('.btn-glass', {
        autoAlpha: 1,
        y: 0,
        duration: 0.5,
        ease: 'power3.out'
    }, 1.9);

    // --- Fix for Chameleon Navbar Flickering ---
    // Count active light sections to avoid flickering when transitioning between them
    let lightSectionsActive = 0;
    const updateChameleon = (add) => {
        if (add) {
            lightSectionsActive++;
            document.querySelector('.header').classList.add('nav--dark');
        } else {
            lightSectionsActive--;
            if (lightSectionsActive <= 0) {
                lightSectionsActive = 0;
                document.querySelector('.header').classList.remove('nav--dark');
            }
        }
    };

    const lightSections = ['.text-section', '.categories-section', '.features-section'];
    lightSections.forEach(selector => {
        ScrollTrigger.create({
            trigger: selector,
            start: 'top 50px',
            end: 'bottom 50px',
            onEnter: () => updateChameleon(true),
            onLeaveBack: () => updateChameleon(false),
            onLeave: () => updateChameleon(false),
            onEnterBack: () => updateChameleon(true)
        });
    });

    // 8. Text Section (Section 4)
    const splitTextPhrase = new SplitType('.text__phrase', { types: 'words' });
    
    // Stagger text animation (Not pinned)
    gsap.from(splitTextPhrase.words, {
        scrollTrigger: {
            trigger: '.text-section',
            start: 'top 70%'
        },
        opacity: 0,
        y: 30,
        duration: 0.8,
        stagger: 0.05,
        ease: 'power3.out'
    });

    // 9. Categories Section (Section 5)
    gsap.to('.category', {
        scrollTrigger: {
            trigger: '.categories-section',
            start: 'top 70%'
        },
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.2,
        ease: 'power3.out'
    });

    // 10. Features Section (Section 6)
    const featuresTl = gsap.timeline({
        scrollTrigger: {
            trigger: '.features-section',
            start: 'top 60%'
        }
    });
    
    featuresTl.from('.features__image', { opacity: 0, scale: 0.9, duration: 1, ease: 'power3.out' })
              .from('.features__title', { opacity: 0, y: 30, duration: 0.8, ease: 'power3.out' }, "-=0.6")
              .from('.features__right-box', { opacity: 0, x: 30, duration: 0.8, ease: 'power3.out' }, "-=0.6")
              .from('.features__left-box', { opacity: 0, x: -30, duration: 0.8, ease: 'power3.out' }, "-=0.6");

    // 11. Products Section (Section 7)
    const productsTl = gsap.timeline({
        scrollTrigger: {
            trigger: '.products-section',
            start: 'top 60%'
        }
    });

    productsTl.from('.products-wrapper', {
        opacity: 0,
        y: 50,
        duration: 0.8,
        ease: 'power3.out'
    })
    .from('.products-title', {
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: 'power3.out'
    }, "-=0.4")
    .from('.product-card', {
        opacity: 0,
        y: 50,
        duration: 0.8,
        stagger: 0.2,
        ease: 'power3.out'
    }, "-=0.2");

    // 12. CTA Section (Section 8)
    const splitCtaTitle = new SplitType('.cta__title', { types: 'lines' });
    splitCtaTitle.lines.forEach(line => {
        const wrapper = document.createElement('div');
        wrapper.classList.add('line-wrapper');
        line.parentNode.insertBefore(wrapper, line);
        wrapper.appendChild(line);
    });

    gsap.set(splitCtaTitle.lines, { yPercent: 100 });
    gsap.set('.cta__desc, .cta__right .btn-glass', { autoAlpha: 0, y: 30 });

    const ctaTl = gsap.timeline({
        scrollTrigger: {
            trigger: '.cta-section',
            start: 'top 60%'
        }
    });

    ctaTl.to(splitCtaTitle.lines, {
        yPercent: 0,
        stagger: 0.3,
        duration: 1.2,
        ease: 'power3.out'
    })
    .to('.cta__desc', {
        autoAlpha: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out'
    }, "-=0.8")
    .to('.cta__right .btn-glass', {
        autoAlpha: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out'
    }, "-=0.8");

    // 13. Footer Stagger
    gsap.from('.footer__left, .footer__column', {
        scrollTrigger: {
            trigger: '.footer',
            start: 'top 80%'
        },
        y: 40,
        opacity: 0,
        stagger: 0.2,
        duration: 1,
        ease: 'power3.out'
    });

    // 14. Mobile Menu Toggle
    const mobileToggle = document.querySelector('.nav__mobile-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    const header = document.querySelector('.header');
    const navLinks = document.querySelectorAll('.mobile-menu__link');
    
    if (mobileToggle && mobileMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('is-active');
            mobileMenu.classList.toggle('is-active');
            if(header) header.classList.toggle('is-active');
        });

        // Close menu when a link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.classList.remove('is-active');
                mobileMenu.classList.remove('is-active');
                if(header) header.classList.remove('is-active');
            });
        });
    }

});
