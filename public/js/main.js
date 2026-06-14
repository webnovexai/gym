/**
 * =======================================================================
 * APEX Gym - Premium Core Architecture Engine (Client-Side)
 * =======================================================================
 * Orchestrates Luxury Structural Elements:
 * 1. Micro-Interactive Navigation Hub & Accessibility Expanders
 * 2. High-Performance Intersection Observer HTML5 Video Playback Loops
 * 3. Kinetic Fluid Testimonial Slider & Track Transitions
 * 4. Advanced Multi-Field Intercept Form Validation & Fetch Lifecycle
 * =======================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // =====================================================================
  // 1. MOBILE RESPONSIVE NAVIGATION MECHANICAL CORE
  // =====================================================================
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (navToggle && navLinks) {
    const toggleNavigationMenu = () => {
      const isExpanded = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isExpanded.toString());
    };

    navToggle.addEventListener('click', toggleNavigationMenu);

    // Contextual auto-closing framework for responsive internal anchor layouts
    navLinks.querySelectorAll('a').forEach((anchor) => {
      anchor.addEventListener('click', () => {
        if (navLinks.classList.contains('open')) {
          toggleNavigationMenu();
        }
      });
    });
  }

  // =====================================================================
  // 2. INTERSECTION OBSERVATION ENGINE FOR REPETITIVE INLINE VIDEOS
  // =====================================================================
  const contextualVideos = document.querySelectorAll('.class-video, .hero-video');

  if ('IntersectionObserver' in window && contextualVideos.length > 0) {
    const videoViewportConfiguration = {
      root: null,
      rootMargin: '0px',
      threshold: 0.25
    };

    const videoObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const activeVideo = entry.target;
        
        if (entry.isIntersecting) {
          // Promise wrapper to gracefully catch pipeline restrictions or battery-saving blocks
          const playbackPromise = activeVideo.play();
          if (playbackPromise !== undefined) {
            playbackPromise.catch(() => {
              /* Silently capture safe browser autoplay blocks */
            });
          }
        } else {
          activeVideo.pause();
        }
      });
    }, videoViewportConfiguration);

    contextualVideos.forEach((video) => {
      videoObserver.observe(video);
    });
  }

  // =====================================================================
  // 3. FLUID TRANSITION TESTIMONIALS SLIDER ENGINE
  // =====================================================================
  const testimonialTrack = document.getElementById('testimonials-track');
  const prevControlBtn = document.querySelector('.testimonials-prev');
  const nextControlBtn = document.querySelector('.testimonials-next');

  if (testimonialTrack) {
    const cards = testimonialTrack.querySelectorAll('.testimonial-card');
    let dynamicCurrentIndex = 0;

    const determineSlidesPerView = () => {
      return window.innerWidth > 768 ? 2 : 1;
    };

    const recalculateSliderPosition = () => {
      const totalSlides = cards.length;
      const slidesPerView = determineSlidesPerView();
      const maximalIndexAllowed = Math.max(0, totalSlides - slidesPerView);

      // Clamping bounds check safely wrapping navigation ranges
      if (dynamicCurrentIndex > maximalIndexAllowed) {
        dynamicCurrentIndex = maximalIndexAllowed;
      }

      const individualCardWidth = cards[0].getBoundingClientRect().width;
      const trackGutterGap = parseFloat(window.getComputedStyle(testimonialTrack).gap) || 0;
      
      const absoluteOffsetTranslation = dynamicCurrentIndex * (individualCardWidth + trackGutterGap);
      testimonialTrack.style.transform = `translateX(-${absoluteOffsetTranslation}px)`;
    };

    nextControlBtn?.addEventListener('click', () => {
      const slidesPerView = determineSlidesPerView();
      if (dynamicCurrentIndex < cards.length - slidesPerView) {
        dynamicCurrentIndex++;
        recalculateSliderPosition();
      } else {
        // Aesthetic bounce or return loop sequence
        dynamicCurrentIndex = 0;
        recalculateSliderPosition();
      }
    });

    prevControlBtn?.addEventListener('click', () => {
      if (dynamicCurrentIndex > 0) {
        dynamicCurrentIndex--;
        recalculateSliderPosition();
      } else {
        const slidesPerView = determineSlidesPerView();
        dynamicCurrentIndex = Math.max(0, cards.length - slidesPerView);
        recalculateSliderPosition();
      }
    });

    // Device orientation recalculation hook
    let resizeThrottlingTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeThrottlingTimeout);
      resizeThrottlingTimeout = setTimeout(recalculateSliderPosition, 100);
    });
  }

  // =====================================================================
  // 4. INTERACTIVE LUXURY SLOT BOOKING VALIDATION & SUBMISSION HUB
  // =====================================================================
  const bookingModalOverlay = document.getElementById('booking-modal');
  const bookingFormElement = document.getElementById('booking-form');
  const clientSuccessState = document.getElementById('booking-success');

  // Verify core form structure components explicitly before binding event hooks
  if (bookingModalOverlay && bookingFormElement) {
    const modalCloseTrigger = bookingModalOverlay.querySelector('.modal-close');
    const formSubmissionButton = bookingFormElement.querySelector('.modal-submit');
    const targetClassDropdown = document.getElementById('field-class');
    
    // International standard match expression allowing explicit routing filters (+ optional, 7-15 length digits)
    const GLOBAL_PHONE_FORMAT = /^\+?[1-9]\d{6,14}$/;

    const activateModalSystem = (extractedClassName) => {
      flushFormValidationStates();
      
      if (targetClassDropdown && extractedClassName) {
        targetClassDropdown.value = extractedClassName;
      }

      bookingModalOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';

      // Set accessible element focus limits for keyboard navigation sequences
      const standardFirstInput = bookingFormElement.querySelector('input, select');
      if (standardFirstInput) {
        setTimeout(() => standardFirstInput.focus(), 80);
      }
    };

    const deactivateModalSystem = () => {
      bookingModalOverlay.classList.remove('open');
      document.body.style.overflow = '';
      setTimeout(restoreCleanFormDefaults, 400);
    };

    // Global interface binding catch-points for triggering slots on classes.html
    document.body.addEventListener('click', (event) => {
      const contextualTargetButton = event.target.closest('.reserve-btn');
      if (contextualTargetButton) {
        const embeddedClassName = contextualTargetButton.getAttribute('data-class');
        activateModalSystem(embeddedClassName);
      }
    });

    modalCloseTrigger?.addEventListener('click', deactivateModalSystem);

    bookingModalOverlay.addEventListener('click', (event) => {
      if (event.target === bookingModalOverlay) {
        deactivateModalSystem();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && bookingModalOverlay.classList.contains('open')) {
        deactivateModalSystem();
      }
    });

    /** Form Validation Logic Components */
    function flushFormValidationStates() {
      const activeErrors = bookingFormElement.querySelectorAll('.form-error');
      const activeFields = bookingFormElement.querySelectorAll('.form-input, .form-select');
      
      activeErrors.forEach((errContainer) => errContainer.textContent = '');
      activeFields.forEach((fieldItem) => fieldItem.parentNode.classList.remove('has-error'));
      
      clientSuccessState?.classList.remove('active');
      bookingFormElement.style.opacity = '1';
      bookingFormElement.style.pointerEvents = 'auto';
    }

    function displayFieldSpecificError(inputIdentifier, feedbackMessage) {
      const fieldTarget = document.getElementById(inputIdentifier);
      if (fieldTarget) {
        fieldTarget.parentNode.classList.add('has-error');
        const errorContainer = document.getElementById(`error-${inputIdentifier}`);
        if (errorContainer) {
          errorContainer.textContent = feedbackMessage;
        }
      }
    }

    function verifyFormInputs() {
      let isFormExecutionValid = true;
      flushFormValidationStates();

      const individualName = document.getElementById('field-name');
      const connectionPhone = document.getElementById('field-phone');
      const activeSlotSelection = document.getElementById('field-slot');

      if (!individualName || !individualName.value.trim() || individualName.value.trim().length < 2) {
        displayFieldSpecificError('field-name', 'Please state a recognizable name (minimum 2 characters).');
        isFormExecutionValid = false;
      }

      if (!connectionPhone || !connectionPhone.value.trim() || !GLOBAL_PHONE_FORMAT.test(connectionPhone.value.trim().replace(/\s+/g, ''))) {
        displayFieldSpecificError('field-phone', 'Provide a valid contact number featuring country codes (e.g. +919876543210).');
        isFormExecutionValid = false;
      }

      if (!targetClassDropdown || !targetClassDropdown.value) {
        displayFieldSpecificError('field-class', 'Please pick an elite path specialization.');
        isFormExecutionValid = false;
      }

      if (!activeSlotSelection || !activeSlotSelection.value) {
        displayFieldSpecificError('field-slot', 'An athletic timeframe must be allocated.');
        isFormExecutionValid = false;
      }

      return isFormExecutionValid;
    }

    function toggleFormButtonSpinner(isRequestProcessing) {
      if (!formSubmissionButton) return;
      
      formSubmissionButton.disabled = isRequestProcessing;
      const structuralLabel = formSubmissionButton.querySelector('.btn-text');
      
      if (isRequestProcessing) {
        formSubmissionButton.classList.add('is-loading');
        if (structuralLabel) structuralLabel.textContent = 'Securing Coordinates...';
      } else {
        formSubmissionButton.classList.remove('is-loading');
        if (structuralLabel) structuralLabel.textContent = 'Confirm Reservation';
      }
    }

    function restoreCleanFormDefaults() {
      bookingFormElement.reset();
      flushFormValidationStates();
    }

    // Expose utility globally onto safely accessed windows to backup clear parameters in inline buttons
    window.resetForm = restoreCleanFormDefaults;

    /** Async Network Event Gateway Processing Middleware */
    bookingFormElement.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (!verifyFormInputs()) {
        return;
      }

      const activePayload = {
        customerName: document.getElementById('field-name').value.trim(),
        phoneNumber: document.getElementById('field-phone').value.trim().replace(/\s+/g, ''),
        className: targetClassDropdown.value,
        slotTime: document.getElementById('field-slot').value
      };

      toggleFormButtonSpinner(true);

      try {
        // Kept relative to ensure portability across local environment and live serverless Vercel function instances
        const serverEndpointResponse = await fetch('/api/bookings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(activePayload)
        });

        const unifiedResultData = await serverEndpointResponse.json();

        if (serverEndpointResponse.ok && unifiedResultData.success) {
          // Handle response mapping onto high-end UI success transforms
          bookingFormElement.style.opacity = '0';
          bookingFormElement.style.pointerEvents = 'none';
          
          if (clientSuccessState) {
            clientSuccessState.classList.add('active');
          }
          
          // Auto-trigger soft modal teardown delays to allow micro-copy processing reads
          setTimeout(() => {
            deactivateModalSystem();
          }, 3500);

        } else {
          // Parse internal backend validator arrays or handle broad singular system alerts
          if (Array.isArray(unifiedResultData.errors) && unifiedResultData.errors.length > 0) {
            unifiedResultData.errors.forEach((errDetail) => {
              // Gracefully pass field pointers forward if error mappings exist
              if (errDetail.toLowerCase().includes('name')) displayFieldSpecificError('field-name', errDetail);
              else if (errDetail.toLowerCase().includes('phone')) displayFieldSpecificError('field-phone', errDetail);
              else if (errDetail.toLowerCase().includes('class')) displayFieldSpecificError('field-class', errDetail);
              else if (errDetail.toLowerCase().includes('slot')) displayFieldSpecificError('field-slot', errDetail);
            });
          } else {
            // General structural boundary fallback messages
            displayFieldSpecificError('field-slot', unifiedResultData.message || 'System error encountered during entry save.');
          }
        }
      } catch (networkInterfaceError) {
        console.error('APEX Engine Network Fault:', networkInterfaceError);
        displayFieldSpecificError('field-slot', 'Connection dropped. If testing locally, open your project through http://localhost:5000 instead of Live Server.');
      } finally {
        toggleFormButtonSpinner(false);
      }
    });
  }
});