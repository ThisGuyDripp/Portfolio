(() => {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const supportsHover = window.matchMedia('(hover: hover)').matches;
    const isLocalFile = window.location.protocol === 'file:';

    // --- YouTube IFrame Player State (On-Demand Mount & Destroy — Zero Hidden Iframes) ---
    let ytPlayerInstance = null;
    let isPlayerReady = false;
    let isYouTubeApiReady = Boolean(window.YT && window.YT.Player);
    let pendingVideoId = null;
    let activeVideoId = null;
    let loaderFallbackTimer = null;
    let sdkFallbackTimer = null;
    let modalHideTimer = null;

    // --- Bento Hover Preview State (Max 1 active preview) ---
    let hoverIntentTimer = null;
    let activeHoverCard = null;

    // --- Modal Accessibility Focus State ---
    let lastFocusedBeforeModal = null;
    let activeModalEl = null;

    function getFocusableElements(container) {
        return Array.from(
            container.querySelectorAll(
                'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
            )
        ).filter(el => !el.classList.contains('hidden') && el.offsetParent !== null);
    }

    function handleModalFocusTrap(e) {
        if (e.key !== 'Tab' || !activeModalEl) return;
        const focusables = getFocusableElements(activeModalEl);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }

    function showPlayerLoader() {
        const loader = document.getElementById('theatre-player-loader');
        if (loader) loader.classList.remove('is-hidden');
    }

    function hidePlayerLoader() {
        const loader = document.getElementById('theatre-player-loader');
        if (loader) loader.classList.add('is-hidden');
    }

    function buildEmbedUrl(videoId, { autoplay = 1, mute = 0, controls = 1, loop = 1 } = {}) {
        const params = new URLSearchParams({
            autoplay: String(autoplay),
            mute: String(mute),
            controls: String(controls),
            rel: '0',
            modestbranding: '1',
            iv_load_policy: '3',
            playsinline: '1',
            enablejsapi: '1'
        });
        if (loop) {
            params.set('loop', '1');
            params.set('playlist', videoId);
        }
        if (!isLocalFile && window.location.origin && window.location.origin !== 'null') {
            params.set('origin', window.location.origin);
        }
        return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
    }

    function updateAudioButtonState(isMuted) {
        const unmuteBtn = document.getElementById('theatre-unmute-btn');
        if (!unmuteBtn) return;

        unmuteBtn.classList.remove('theatre-audio-btn--muted', 'theatre-audio-btn--unmuted');
        unmuteBtn.classList.add(isMuted ? 'theatre-audio-btn--muted' : 'theatre-audio-btn--unmuted');
        unmuteBtn.setAttribute('aria-pressed', String(!isMuted));
        unmuteBtn.setAttribute('aria-label', isMuted ? 'Unmute video audio' : 'Mute video audio');

        const dot = unmuteBtn.querySelector('[data-audio-dot]');
        const iconOff = unmuteBtn.querySelector('[data-icon-muted]');
        const iconOn = unmuteBtn.querySelector('[data-icon-unmuted]');
        const label = unmuteBtn.querySelector('[data-audio-label]');

        if (dot) {
            dot.style.background = isMuted ? '#eab308' : '#052e16';
        }
        if (iconOff) iconOff.classList.toggle('hidden', !isMuted);
        if (iconOn) iconOn.classList.toggle('hidden', isMuted);
        if (label) label.textContent = isMuted ? 'Muted' : 'Volume ON';
    }

    function destroyYouTubePlayer() {
        if (ytPlayerInstance && typeof ytPlayerInstance.destroy === 'function') {
            try {
                ytPlayerInstance.destroy();
            } catch (_) {
                // Ignore cleanup errors if iframe already detached
            }
        }
        ytPlayerInstance = null;
        isPlayerReady = false;

        // Restore clean empty mount node inside #theatre-modal__player-wrap
        const wrap = document.getElementById('theatre-modal__player-wrap');
        if (wrap) {
            const existing = document.getElementById('theatre-player-target');
            if (existing) existing.remove();
            const freshTarget = document.createElement('div');
            freshTarget.id = 'theatre-player-target';
            wrap.appendChild(freshTarget);
        }
    }

    function mountYouTubePlayer(videoId) {
        if (!isYouTubeApiReady || typeof window.YT === 'undefined' || typeof window.YT.Player !== 'function') {
            pendingVideoId = videoId;
            return false;
        }

        destroyYouTubePlayer();
        pendingVideoId = null;

        const playerVars = {
            autoplay: 1,
            mute: 0,
            controls: 1,
            rel: 0,
            modestbranding: 1,
            iv_load_policy: 3,
            playsinline: 1,
            enablejsapi: 1
        };
        if (!isLocalFile && window.location.origin && window.location.origin !== 'null') {
            playerVars.origin = window.location.origin;
        }

        ytPlayerInstance = new window.YT.Player('theatre-player-target', {
            height: '100%',
            width: '100%',
            videoId,
            playerVars,
            events: {
                onReady: (event) => {
                    isPlayerReady = true;
                    hidePlayerLoader();
                    try {
                        event.target.unMute();
                        event.target.setVolume(100);
                        event.target.playVideo();
                        updateAudioButtonState(false);
                    } catch (_) {
                        updateAudioButtonState(true);
                    }
                },
                onStateChange: (event) => {
                    const YTState = window.YT.PlayerState;
                    if (event.data === YTState.PLAYING || event.data === YTState.BUFFERING) {
                        hidePlayerLoader();
                    }
                    // Reliable single-video looping (YouTube ignores loop:1 without playlist)
                    if (event.data === YTState.ENDED && activeVideoId) {
                        event.target.seekTo(0, true);
                        event.target.playVideo();
                    }
                },
                onError: () => {
                    hidePlayerLoader();
                }
            }
        });
        return true;
    }

    window.onYouTubeIframeAPIReady = () => {
        isYouTubeApiReady = true;
        if (pendingVideoId && activeVideoId === pendingVideoId) {
            mountYouTubePlayer(pendingVideoId);
        }
    };

    // Clear any active grid hover preview so background videos never compete with the modal
    function clearHoverPreview() {
        if (hoverIntentTimer) {
            clearTimeout(hoverIntentTimer);
            hoverIntentTimer = null;
        }
        if (activeHoverCard) {
            const iframe = activeHoverCard.querySelector('.video-card__preview-iframe');
            if (iframe) iframe.remove();
            activeHoverCard = null;
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        // Dynamic copyright year
        const yearEl = document.getElementById('copyright-year');
        if (yearEl) yearEl.textContent = String(new Date().getFullYear());

        // File protocol notice
        if (isLocalFile) {
            document.getElementById('protocol-warning')?.classList.remove('hidden');
        }

        // Respect reduced motion on hero background video
        const heroVideo = document.getElementById('hero-video-loop');
        if (heroVideo && prefersReducedMotion) {
            heroVideo.removeAttribute('autoplay');
            heroVideo.pause();
        }

        // Smooth scroll button in hero -> enters Creative Brief Pipeline
        const heroScrollBtn = document.getElementById('hero-scroll-btn');
        if (heroScrollBtn) {
            heroScrollBtn.addEventListener('click', () => {
                const target = document.getElementById('creative-pipeline') || document.getElementById('campaign-focus');
                if (target) {
                    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
                }
            });
        }

        // Initialize WebGL glass shards (deferred & resilient)
        if (window.LiquidGlassShards) {
            window.LiquidGlassShards.init(prefersReducedMotion);
        }

        // Check if YouTube IFrame API already finished loading before DOMContentLoaded
        if (window.YT && window.YT.Player) {
            isYouTubeApiReady = true;
        }

        // --- Dynamic Bento Grid, Niche/Angle Filters & Track Switching ---
        const portfolioData = window.PORTFOLIO_DATA;
        const focusCards = document.querySelectorAll('.focus-card');
        const showcaseSection = document.getElementById('showcase-section');
        const bentoGridTarget = document.getElementById('bento-grid-target');
        const bentoFilterBar = document.getElementById('bento-filter-bar');
        const trackTitleElem = document.getElementById('showcase-track-title');
        const switchTrackBtn = document.getElementById('back-to-focus-btn');
        const switchTrackLabel = document.getElementById('switch-track-label');
        let currentTrack = 'ecom';
        let currentFilter = 'all';

        function findVideoById(videoId) {
            if (!portfolioData?.tracks) return null;
            const all = [...(portfolioData.tracks.ecom || []), ...(portfolioData.tracks.social || [])];
            return all.find(v => v.id === videoId) || null;
        }

        // --- Signature Section: Creative Brief.pdf -> Meta Ad -> 3 Staggered Hook Variations (Relay Spotlight) ---
        let pausePipelineVideos = () => {};
        let resumePipelineVideos = () => {};

        function initCreativePipeline() {
            const stage = document.getElementById('brief-variations-stage');
            const controlsEl = document.getElementById('pipeline-controls');
            const sectionEl = document.getElementById('creative-pipeline');
            const variations = portfolioData?.briefVariations;
            if (!stage || !controlsEl || !sectionEl || !variations?.length) return;

            let activeIdx = 1; // Center card ("Hook 02 · Top Performer") starts spotlighted
            let relayTimer = null;
            let isPipelineInView = false;
            let isUserHovering = false;
            let isPausedExternally = false;
            const cardEls = [];
            const ctrlEls = [];

            stage.innerHTML = '';
            controlsEl.innerHTML = '';

            variations.forEach((v, idx) => {
                const card = document.createElement('button');
                card.type = 'button';
                card.className = 'brief-var-card';
                card.setAttribute('data-var-index', String(idx));
                card.setAttribute('aria-label', `${v.code}: ${v.label} — click to watch full ad`);

                card.innerHTML = `
                    <div class="brief-var-card__media">
                        <img class="brief-var-card__poster" src="${v.poster}" alt="${v.label} preview frame" loading="lazy" decoding="async">
                    </div>
                    <div class="brief-var-card__scrim" aria-hidden="true"></div>
                    <div class="brief-var-card__top" aria-hidden="true">
                        <span class="brief-var-card__sponsored">Sponsored &middot; ${v.code}</span>
                        <span class="brief-var-card__live">
                            <span class="brief-var-card__live-dot"></span>
                            <span data-live-text>Standby</span>
                        </span>
                    </div>
                    <div class="brief-var-card__bottom" aria-hidden="true">
                        <span class="brief-var-card__badge${v.isWinner ? ' brief-var-card__badge--winner' : ''}"></span>
                        <div class="brief-var-card__hook"></div>
                        <div class="brief-var-card__meta">
                            <span data-var-metric></span>
                            <span class="brief-var-card__watch">Watch &rarr;</span>
                        </div>
                    </div>
                `;

                card.querySelector('.brief-var-card__badge').textContent = v.badge;
                card.querySelector('.brief-var-card__hook').textContent = v.hookLine;
                card.querySelector('[data-var-metric]').textContent = v.metric;

                card.addEventListener('mouseenter', () => {
                    if (!supportsHover) return;
                    isUserHovering = true;
                    stopRelayTimer();
                    setSpotlight(idx, true);
                });

                card.addEventListener('mouseleave', () => {
                    if (!supportsHover) return;
                    isUserHovering = false;
                    startRelayTimer();
                });

                card.addEventListener('click', () => {
                    const matched = findVideoById(v.linkedVideoId);
                    if (matched) {
                        openVideo(matched, card);
                    }
                });

                stage.appendChild(card);
                cardEls.push(card);

                // Spotlight Control Pill
                const ctrl = document.createElement('button');
                ctrl.type = 'button';
                ctrl.className = 'pipeline-ctrl-btn';
                ctrl.setAttribute('role', 'tab');
                ctrl.setAttribute('aria-selected', 'false');
                ctrl.innerHTML = `<span class="pipeline-ctrl-btn__code"></span><span data-ctrl-label></span>`;
                ctrl.querySelector('.pipeline-ctrl-btn__code').textContent = v.code;
                ctrl.querySelector('[data-ctrl-label]').textContent = v.label;

                ctrl.addEventListener('click', () => {
                    stopRelayTimer();
                    setSpotlight(idx, true);
                    startRelayTimer();
                });

                controlsEl.appendChild(ctrl);
                ctrlEls.push(ctrl);
            });

            function stopCardVideo(card) {
                const existingIframe = card.querySelector('.brief-var-card__iframe');
                if (existingIframe) {
                    existingIframe.remove();
                }
            }

            function playCardVideo(card, v) {
                if (prefersReducedMotion || isPausedExternally || document.hidden || !isPipelineInView) return;
                if (!v.youtubeId) return;
                const mediaWrap = card.querySelector('.brief-var-card__media');
                if (!mediaWrap) return;

                // Reuse if already mounted on this spotlight card
                if (mediaWrap.querySelector(`.brief-var-card__iframe[data-yt-id="${v.youtubeId}"]`)) {
                    return;
                }

                stopCardVideo(card);
                const iframe = document.createElement('iframe');
                iframe.className = 'brief-var-card__iframe';
                iframe.setAttribute('data-yt-id', v.youtubeId);
                iframe.src = buildEmbedUrl(v.youtubeId, { autoplay: 1, mute: 1, controls: 0, loop: 1 });
                iframe.title = `${v.label} silent live preview`;
                iframe.allow = 'autoplay; encrypted-media';
                iframe.tabIndex = -1;
                iframe.setAttribute('aria-hidden', 'true');
                iframe.addEventListener('load', () => {
                    if (card.classList.contains('is-spotlight')) {
                        iframe.classList.add('is-loaded');
                    }
                });
                mediaWrap.appendChild(iframe);
            }

            function setSpotlight(index, shouldPlayVideo = true) {
                activeIdx = index;
                cardEls.forEach((card, i) => {
                    const isSpot = i === index;
                    card.classList.toggle('is-spotlight', isSpot);
                    const liveText = card.querySelector('[data-live-text]');
                    if (liveText) liveText.textContent = isSpot ? 'Live' : 'Standby';
                    if (isSpot && shouldPlayVideo) {
                        playCardVideo(card, variations[i]);
                    } else {
                        stopCardVideo(card);
                    }
                });

                ctrlEls.forEach((ctrl, i) => {
                    const isSpot = i === index;
                    ctrl.classList.toggle('is-active', isSpot);
                    ctrl.setAttribute('aria-selected', String(isSpot));
                });
            }

            function stopRelayTimer() {
                if (relayTimer) {
                    clearInterval(relayTimer);
                    relayTimer = null;
                }
            }

            function startRelayTimer() {
                stopRelayTimer();
                if (prefersReducedMotion || isPausedExternally || isUserHovering || !isPipelineInView || document.hidden) return;
                relayTimer = setInterval(() => {
                    const nextIdx = (activeIdx + 1) % variations.length;
                    setSpotlight(nextIdx, true);
                }, 4600);
            }

            pausePipelineVideos = () => {
                isPausedExternally = true;
                stopRelayTimer();
                cardEls.forEach(stopCardVideo);
            };

            resumePipelineVideos = () => {
                isPausedExternally = false;
                if (isPipelineInView) {
                    setSpotlight(activeIdx, true);
                    startRelayTimer();
                }
            };

            if ('IntersectionObserver' in window) {
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        isPipelineInView = entry.isIntersecting;
                        if (isPipelineInView && !isPausedExternally) {
                            setSpotlight(activeIdx, true);
                            startRelayTimer();
                        } else {
                            stopRelayTimer();
                            cardEls.forEach(stopCardVideo);
                        }
                    });
                }, { threshold: 0.2 });
                observer.observe(sectionEl);
            } else {
                isPipelineInView = true;
                setSpotlight(activeIdx, true);
            }

            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    stopRelayTimer();
                    cardEls.forEach(stopCardVideo);
                } else if (isPipelineInView && !isPausedExternally) {
                    setSpotlight(activeIdx, true);
                    startRelayTimer();
                }
            });

            // Initialize default spotlight visually (paused until in view)
            setSpotlight(activeIdx, false);
        }

        initCreativePipeline();

        function syncTrackUI(trackKey) {
            focusCards.forEach(card => {
                const isActive = card.getAttribute('data-track') === trackKey;
                card.classList.toggle('focus-card--active', isActive);
                card.setAttribute('aria-pressed', String(isActive));
                const badge = card.querySelector('[data-track-status]');
                if (badge) {
                    badge.textContent = isActive
                        ? 'Active Track'
                        : (card.getAttribute('data-track-number') || '');
                }
            });

            if (portfolioData?.trackMeta?.[trackKey]) {
                if (trackTitleElem) {
                    trackTitleElem.innerHTML = portfolioData.trackMeta[trackKey].titleHtml;
                }
                if (switchTrackLabel) {
                    switchTrackLabel.textContent = portfolioData.trackMeta[trackKey].switchLabel;
                }
            }
        }

        function renderFilterBar(trackKey) {
            if (!bentoFilterBar || !portfolioData?.trackMeta?.[trackKey]?.filters) return;

            const allVideos = portfolioData.tracks[trackKey] || [];
            const filters = portfolioData.trackMeta[trackKey].filters;
            bentoFilterBar.innerHTML = '';

            filters.forEach(f => {
                const count = f.key === 'all'
                    ? allVideos.length
                    : allVideos.filter(v => v.category === f.key).length;

                const pill = document.createElement('button');
                pill.type = 'button';
                pill.className = `filter-pill${currentFilter === f.key ? ' is-active' : ''}`;
                pill.setAttribute('role', 'tab');
                pill.setAttribute('aria-selected', String(currentFilter === f.key));
                pill.setAttribute('data-filter', f.key);
                pill.innerHTML = `<span data-pill-label></span><span class="filter-pill__count"></span>`;
                pill.querySelector('[data-pill-label]').textContent = f.label;
                pill.querySelector('.filter-pill__count').textContent = String(count);

                pill.addEventListener('click', () => {
                    if (currentFilter === f.key) return;
                    currentFilter = f.key;
                    renderFilterBar(currentTrack);
                    renderBentoGrid(currentTrack, currentFilter);
                    if (typeof window.ScrollTrigger !== 'undefined') {
                        requestAnimationFrame(() => window.ScrollTrigger.refresh());
                    }
                });

                bentoFilterBar.appendChild(pill);
            });
        }

        function attachHoverPreview(card, video) {
            if (!supportsHover || prefersReducedMotion) return;

            card.addEventListener('mouseenter', () => {
                clearHoverPreview();
                hoverIntentTimer = setTimeout(() => {
                    if (activeModalEl) return;
                    const mediaWrap = card.querySelector('.video-card__media');
                    if (!mediaWrap) return;

                    const iframe = document.createElement('iframe');
                    iframe.className = 'video-card__preview-iframe';
                    iframe.src = buildEmbedUrl(video.id, { autoplay: 1, mute: 1, controls: 0, loop: 1 });
                    iframe.title = `${video.title} silent preview`;
                    iframe.allow = 'autoplay; encrypted-media';
                    iframe.tabIndex = -1;
                    iframe.setAttribute('aria-hidden', 'true');
                    mediaWrap.appendChild(iframe);
                    activeHoverCard = card;
                }, 260);
            });

            card.addEventListener('mouseleave', () => {
                if (activeHoverCard === card || hoverIntentTimer) {
                    clearHoverPreview();
                }
            });
        }

        function renderBentoGrid(trackKey, filterKey = 'all') {
            if (!bentoGridTarget || !portfolioData?.tracks?.[trackKey]) return;

            clearHoverPreview();
            currentTrack = trackKey;
            currentFilter = filterKey;
            syncTrackUI(trackKey);
            renderFilterBar(trackKey);

            const allVideos = portfolioData.tracks[trackKey];
            const videos = filterKey === 'all'
                ? allVideos
                : allVideos.filter(v => v.category === filterKey);
            const fragment = document.createDocumentFragment();

            videos.forEach(vid => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `video-card${vid.aspect === '16:9' ? ' video-card--landscape' : ''}`;
                btn.setAttribute('data-video-id', vid.id);
                btn.setAttribute('data-aspect-ratio', vid.aspect);
                btn.setAttribute('aria-label', `Play ${vid.title} — ${vid.metric}`);

                btn.innerHTML = `
                    <div class="video-card__media">
                        <img
                            class="video-card__thumb"
                            src="https://i.ytimg.com/vi/${encodeURIComponent(vid.id)}/hqdefault.jpg"
                            alt="${vid.title} thumbnail"
                            loading="lazy"
                            decoding="async"
                        />
                    </div>
                    <div class="video-card__scrim" aria-hidden="true"></div>
                    <div class="video-card__meta">
                        <span class="video-card__badge"></span>
                        <h3 class="video-card__title"></h3>
                        <p class="video-card__metric"></p>
                    </div>
                    <span class="video-card__play-pill" aria-hidden="true">
                        <svg class="icon-svg icon-svg--fill" viewBox="0 0 24 24" width="14" height="14">
                            <path d="M8 5.14v14l11-7-11-7z"/>
                        </svg>
                    </span>
                `;

                btn.querySelector('.video-card__badge').textContent = vid.badge;
                btn.querySelector('.video-card__title').textContent = vid.title;
                btn.querySelector('.video-card__metric').textContent = vid.metric;

                btn.addEventListener('click', () => openVideo(vid, btn));
                attachHoverPreview(btn, vid);
                fragment.appendChild(btn);
            });

            bentoGridTarget.innerHTML = '';
            bentoGridTarget.appendChild(fragment);

            if (!prefersReducedMotion && typeof window.gsap !== 'undefined') {
                window.gsap.fromTo(
                    bentoGridTarget.querySelectorAll('.video-card'),
                    { opacity: 0, y: 16, scale: 0.97 },
                    { opacity: 1, y: 0, scale: 1, duration: 0.35, stagger: 0.035, ease: 'power2.out', clearProps: 'transform' }
                );
            }
        }

        function selectTrack(trackKey, shouldScroll = true) {
            renderBentoGrid(trackKey, 'all');
            if (shouldScroll && showcaseSection) {
                showcaseSection.scrollIntoView({
                    behavior: prefersReducedMotion ? 'auto' : 'smooth',
                    block: 'start'
                });
            }
            if (typeof window.ScrollTrigger !== 'undefined') {
                requestAnimationFrame(() => window.ScrollTrigger.refresh());
            }
        }

        focusCards.forEach(card => {
            card.addEventListener('click', () => {
                const trackKey = card.getAttribute('data-track');
                if (trackKey) selectTrack(trackKey, true);
            });
        });

        if (switchTrackBtn) {
            switchTrackBtn.addEventListener('click', () => {
                const nextTrack = currentTrack === 'ecom' ? 'social' : 'ecom';
                selectTrack(nextTrack, false);
            });
        }

        // Initial render of default track (0 YouTube iframes on load!)
        renderBentoGrid('ecom');

        // --- Theatre Modal Logic ---
        const theatreModal = document.getElementById('theatre-modal');
        const playerWrap = document.getElementById('theatre-modal__player-wrap');
        const closeBtn = document.getElementById('theatre-modal__close');
        const unmuteBtn = document.getElementById('theatre-unmute-btn');
        const modalTextLeft = document.getElementById('modal-text-left');
        const modalNicheTag = document.getElementById('modal-niche-tag');
        const modalMetricSummary = document.getElementById('modal-metric-summary');
        const anatomyHook = document.getElementById('anatomy-hook');
        const anatomyRetention = document.getElementById('anatomy-retention');
        const anatomyAngle = document.getElementById('anatomy-angle');
        const panelLeft = document.getElementById('modal-panel-left');
        const panelRight = document.getElementById('modal-panel-right');

        function openVideo(video, triggerEl) {
            if (!theatreModal || !playerWrap) return;

            clearHoverPreview();
            pausePipelineVideos();
            if (window.LiquidGlassShards) window.LiquidGlassShards.pause();
            if (modalHideTimer) {
                clearTimeout(modalHideTimer);
                modalHideTimer = null;
            }

            lastFocusedBeforeModal = triggerEl || document.activeElement;
            activeModalEl = theatreModal;
            activeVideoId = video.id;

            const isShort = (video.aspect || '9:16') === '9:16';
            playerWrap.classList.toggle('player--portrait', isShort);
            playerWrap.classList.toggle('player--landscape', !isShort);

            if (modalTextLeft) modalTextLeft.textContent = video.title || 'Premium Production';
            if (modalNicheTag) modalNicheTag.textContent = video.niche || video.badge || 'Performance Creative';
            if (modalMetricSummary) modalMetricSummary.textContent = video.metric || 'High-Retention Visual Flow';

            const anatomy = video.anatomy || {};
            if (anatomyHook) anatomyHook.textContent = anatomy.hook || 'Scroll-stopping opening frame built for muted social feeds.';
            if (anatomyRetention) anatomyRetention.textContent = anatomy.retention || 'Tight breath-trimmed pacing, kinetic captions, and visual resets.';
            if (anatomyAngle) anatomyAngle.textContent = anatomy.angle || 'Direct-response storytelling engineered for measurable conversions.';

            showPlayerLoader();

            if (loaderFallbackTimer) clearTimeout(loaderFallbackTimer);
            if (sdkFallbackTimer) clearTimeout(sdkFallbackTimer);

            theatreModal.classList.add('is-visible');
            void theatreModal.offsetWidth;
            theatreModal.classList.add('is-open');
            theatreModal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('modal-open');

            const mounted = mountYouTubePlayer(video.id);
            if (!mounted) {
                // Real dynamic fallback iframe if YouTube IFrame SDK hasn't initialized yet
                sdkFallbackTimer = setTimeout(() => {
                    if (!isPlayerReady && activeVideoId === video.id) {
                        const targetEl = document.getElementById('theatre-player-target');
                        if (targetEl && targetEl.tagName !== 'IFRAME') {
                            targetEl.innerHTML = '';
                            const fallbackIframe = document.createElement('iframe');
                            fallbackIframe.src = buildEmbedUrl(video.id, { autoplay: 1, mute: 0, controls: 1, loop: 1 });
                            fallbackIframe.title = `${video.title} video player`;
                            fallbackIframe.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
                            fallbackIframe.allowFullscreen = true;
                            fallbackIframe.onload = hidePlayerLoader;
                            targetEl.appendChild(fallbackIframe);
                        }
                    }
                }, 1400);
            }

            loaderFallbackTimer = setTimeout(hidePlayerLoader, 2000);

            if (unmuteBtn) {
                unmuteBtn.classList.remove('hidden');
                updateAudioButtonState(false);
            }

            if (!prefersReducedMotion && typeof window.gsap !== 'undefined' && panelLeft && panelRight) {
                const isNarrow = window.innerWidth < 900;
                window.gsap.fromTo(
                    panelLeft,
                    { x: isNarrow ? 0 : -32, y: isNarrow ? -16 : 0, opacity: 0 },
                    { x: 0, y: 0, opacity: 1, duration: 0.45, delay: 0.12, ease: 'power3.out' }
                );
                window.gsap.fromTo(
                    panelRight,
                    { x: isNarrow ? 0 : 32, y: isNarrow ? 16 : 0, opacity: 0 },
                    { x: 0, y: 0, opacity: 1, duration: 0.45, delay: 0.12, ease: 'power3.out' }
                );
            } else if (panelLeft && panelRight) {
                panelLeft.style.opacity = '1';
                panelRight.style.opacity = '1';
            }

            if (closeBtn) closeBtn.focus();
        }

        function closeTheatre() {
            if (!theatreModal || !theatreModal.classList.contains('is-open')) return;

            activeVideoId = null;
            pendingVideoId = null;
            if (loaderFallbackTimer) clearTimeout(loaderFallbackTimer);
            if (sdkFallbackTimer) clearTimeout(sdkFallbackTimer);

            // Fully destroy YouTube iframe so zero hidden iframes remain in DOM
            destroyYouTubePlayer();

            if (unmuteBtn) unmuteBtn.classList.add('hidden');
            hidePlayerLoader();

            theatreModal.classList.remove('is-open');
            theatreModal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('modal-open');
            activeModalEl = null;

            modalHideTimer = setTimeout(() => {
                if (!theatreModal.classList.contains('is-open')) {
                    theatreModal.classList.remove('is-visible');
                }
            }, 280);

            if (window.LiquidGlassShards) window.LiquidGlassShards.resume();
            resumePipelineVideos();

            if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
                lastFocusedBeforeModal.focus();
                lastFocusedBeforeModal = null;
            }
        }

        if (unmuteBtn) {
            unmuteBtn.addEventListener('click', () => {
                if (ytPlayerInstance && isPlayerReady && typeof ytPlayerInstance.isMuted === 'function') {
                    if (ytPlayerInstance.isMuted()) {
                        ytPlayerInstance.unMute();
                        ytPlayerInstance.setVolume(100);
                        updateAudioButtonState(false);
                    } else {
                        ytPlayerInstance.mute();
                        updateAudioButtonState(true);
                    }
                }
            });
        }

        if (closeBtn) closeBtn.addEventListener('click', closeTheatre);
        if (theatreModal) {
            theatreModal.addEventListener('click', (e) => {
                if (
                    !e.target.closest('#theatre-modal__player-wrap') &&
                    !e.target.closest('#modal-panel-left') &&
                    !e.target.closest('#modal-panel-right') &&
                    !e.target.closest('#theatre-unmute-btn')
                ) {
                    closeTheatre();
                }
            });
        }

        // --- Archives Modal Logic ---
        const archiveModal = document.getElementById('archive-modal');
        const navArchivesBtn = document.getElementById('nav-archives-btn');
        const archiveCloseBtn = document.getElementById('archive-modal__close');

        let archiveHideTimer = null;

        function openArchive() {
            if (!archiveModal) return;
            clearHoverPreview();
            pausePipelineVideos();
            if (window.LiquidGlassShards) window.LiquidGlassShards.pause();
            if (archiveHideTimer) {
                clearTimeout(archiveHideTimer);
                archiveHideTimer = null;
            }

            lastFocusedBeforeModal = document.activeElement;
            activeModalEl = archiveModal;
            archiveModal.classList.add('is-visible');
            void archiveModal.offsetWidth;
            archiveModal.classList.add('is-open');
            archiveModal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('modal-open');
            if (archiveCloseBtn) archiveCloseBtn.focus();
        }

        function closeArchive() {
            if (!archiveModal || !archiveModal.classList.contains('is-open')) return;
            archiveModal.classList.remove('is-open');
            archiveModal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('modal-open');
            activeModalEl = null;

            archiveHideTimer = setTimeout(() => {
                if (!archiveModal.classList.contains('is-open')) {
                    archiveModal.classList.remove('is-visible');
                }
            }, 280);

            if (window.LiquidGlassShards) window.LiquidGlassShards.resume();
            resumePipelineVideos();

            if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
                lastFocusedBeforeModal.focus();
                lastFocusedBeforeModal = null;
            }
        }

        if (navArchivesBtn) navArchivesBtn.addEventListener('click', openArchive);
        if (archiveCloseBtn) archiveCloseBtn.addEventListener('click', closeArchive);
        if (archiveModal) {
            archiveModal.addEventListener('click', (e) => {
                if (e.target === archiveModal) closeArchive();
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (theatreModal?.classList.contains('is-open')) closeTheatre();
                if (archiveModal?.classList.contains('is-open')) closeArchive();
            }
            handleModalFocusTrap(e);
        });

        // --- 3D Mouse Parallax Tilt (Scroll-Safe & Preserves CSS Hover Transitions) ---
        if (supportsHover && !prefersReducedMotion) {
            const tiltPanels = document.querySelectorAll(
                '.focus-card, #services .glass-panel, #contact .glass-panel, #showcase-header-glass, #brand-ticker .ticker-shell, nav .glass-panel'
            );

            const invalidateRects = () => {
                tiltPanels.forEach(panel => {
                    panel._cachedRect = null;
                });
            };

            window.addEventListener('scroll', invalidateRects, { passive: true });
            window.addEventListener('resize', invalidateRects, { passive: true });

            tiltPanels.forEach(panel => {
                let rAF = null;

                panel.addEventListener('mouseenter', () => {
                    panel._cachedRect = panel.getBoundingClientRect();
                    panel.style.willChange = 'transform';
                    panel.style.transition = 'border-color 0.35s ease, box-shadow 0.35s ease, transform 0.1s ease-out';
                });

                panel.addEventListener('mousemove', (e) => {
                    const clientX = e.clientX;
                    const clientY = e.clientY;

                    if (rAF) cancelAnimationFrame(rAF);
                    rAF = requestAnimationFrame(() => {
                        const rect = panel._cachedRect || panel.getBoundingClientRect();
                        panel._cachedRect = rect;
                        if (!rect.width || !rect.height) return;

                        const normX = Math.max(-1, Math.min(1, ((clientX - rect.left) - rect.width / 2) / (rect.width / 2)));
                        const normY = Math.max(-1, Math.min(1, ((clientY - rect.top) - rect.height / 2) / (rect.height / 2)));

                        let maxRotX = 6.0;
                        let maxRotY = 6.0;
                        let maxTransZ = 8;

                        if (panel.closest('nav')) {
                            maxRotX = 3.2;
                            maxRotY = 4.0;
                            maxTransZ = 4;
                        } else if (panel.id === 'showcase-header-glass' || panel.classList.contains('ticker-shell')) {
                            maxRotX = 4.0;
                            maxRotY = 3.2;
                            maxTransZ = 6;
                        } else if (panel.closest('#contact')) {
                            maxRotX = 5.5;
                            maxRotY = 5.5;
                            maxTransZ = 10;
                        }

                        const rotateX = (normY * -maxRotX).toFixed(2);
                        const rotateY = (normX * maxRotY).toFixed(2);
                        panel.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(${maxTransZ}px)`;
                    });
                });

                panel.addEventListener('mouseleave', () => {
                    if (rAF) {
                        cancelAnimationFrame(rAF);
                        rAF = null;
                    }
                    panel._cachedRect = null;
                    panel.style.transition = 'border-color 0.35s ease, box-shadow 0.35s ease, transform 0.65s cubic-bezier(0.23, 1, 0.32, 1)';
                    panel.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
                    setTimeout(() => {
                        if (!panel._cachedRect) panel.style.willChange = 'auto';
                    }, 700);
                });
            });
        }

        // --- GSAP & ScrollTrigger Animations + Fixed ScrollSpy ---
        if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
            const gsap = window.gsap;
            const ScrollTrigger = window.ScrollTrigger;
            gsap.registerPlugin(ScrollTrigger);

            if (prefersReducedMotion) {
                gsap.utils.toArray('.skill-bar-fill').forEach(fill => {
                    const level = parseFloat(fill.getAttribute('data-skill-level') || '0');
                    gsap.set(fill, { scaleX: level });
                });
                // Reduced motion: show 3 fanned variations directly beside/below without scroll pinning
                const varCards = document.querySelectorAll('#brief-variations-stage .brief-var-card');
                if (varCards.length === 3 && window.innerWidth >= 768) {
                    const pdfCard = document.getElementById('brief-pdf-card');
                    if (pdfCard) pdfCard.style.display = 'none';
                    gsap.set(varCards[0], { xPercent: -115, opacity: 1, scale: 0.96 });
                    gsap.set(varCards[1], { xPercent: 0, opacity: 1, scale: 1 });
                    gsap.set(varCards[2], { xPercent: 115, opacity: 1, scale: 0.96 });
                }
            } else {
                // Desktop Pinned Timelines (Hero Pin-and-Scale + Creative Brief -> 3-Hook Split)
                const mm = gsap.matchMedia();
                mm.add('(min-width: 768px)', () => {
                    const heroTL = gsap.timeline({
                        scrollTrigger: {
                            trigger: '#hero-viewport',
                            start: 'top top',
                            end: '+=130%',
                            pin: true,
                            scrub: 1,
                            anticipatePin: 1,
                            invalidateOnRefresh: true
                        }
                    });

                    heroTL
                        .to('#hero-sizzle-container', {
                            scale: 0.9,
                            borderRadius: '24px',
                            ease: 'power1.inOut',
                            duration: 1
                        }, 0)
                        .to('.hero-text', {
                            opacity: 0,
                            y: -30,
                            ease: 'power2.in',
                            duration: 0.5
                        }, 0);

                    // Signature Scroll Morph: Creative Brief.pdf -> Master Meta Ad -> 3 Staggered Hook Variations
                    const pdfCard = document.getElementById('brief-pdf-card');
                    const briefRows = document.querySelectorAll('#brief-pdf-card .brief-pdf__row');
                    const phasePills = document.querySelectorAll('#creative-pipeline .pipeline-phase-pill');
                    const varCards = document.querySelectorAll('#brief-variations-stage .brief-var-card');

                    if (pdfCard && varCards.length === 3) {
                        const setActivePhase = (phaseNum) => {
                            phasePills.forEach(p => {
                                p.classList.toggle('is-active', Number(p.getAttribute('data-phase')) === phaseNum);
                            });
                        };

                        gsap.set(varCards, { opacity: 0, scale: 0.82, xPercent: 0, rotate: 0, pointerEvents: 'none' });
                        gsap.set(pdfCard, { opacity: 1, scale: 1, rotateY: 0 });

                        const pipelineTL = gsap.timeline({
                            scrollTrigger: {
                                trigger: '#creative-pipeline',
                                start: 'top 6%',
                                end: '+=145%',
                                pin: true,
                                scrub: 1,
                                anticipatePin: 1,
                                invalidateOnRefresh: true,
                                onUpdate: (self) => {
                                    const p = self.progress;
                                    // Illuminate PDF brief rows during Phase 1
                                    briefRows.forEach((row, i) => {
                                        row.classList.toggle('is-lit', p > 0.04 + i * 0.075 && p < 0.45);
                                    });
                                    // Update top Phase Progress Pills
                                    if (p < 0.34) {
                                        setActivePhase(1);
                                    } else if (p < 0.64) {
                                        setActivePhase(2);
                                    } else {
                                        setActivePhase(3);
                                    }
                                    // Enable clicking the variation cards once morphed in
                                    const clickable = p > 0.42;
                                    varCards.forEach(c => {
                                        c.style.pointerEvents = clickable ? 'auto' : 'none';
                                    });
                                }
                            }
                        });

                        // Phase 1 (0 -> 0.32): Brief gently floats & scans
                        pipelineTL
                            .to(pdfCard, { scale: 1.03, y: -6, duration: 0.30, ease: 'power1.inOut' }, 0)
                            // Phase 2 (0.30 -> 0.60): PDF folds into Master Meta Ad (Center card)
                            .to(pdfCard, { opacity: 0, scale: 0.72, rotateY: -55, duration: 0.28, ease: 'power2.in' }, 0.30)
                            .to(varCards[1], { opacity: 1, scale: 1.04, duration: 0.30, ease: 'power2.out' }, 0.38)
                            // Phase 3 (0.62 -> 1.00): Master Meta Ad splits into 3 distinct Hook Variations
                            .to(varCards[1], { scale: 1, duration: 0.34, ease: 'power2.inOut' }, 0.64)
                            .to(varCards[0], { opacity: 1, xPercent: -115, rotate: -2.2, scale: 0.96, duration: 0.36, ease: 'power3.out' }, 0.64)
                            .to(varCards[2], { opacity: 1, xPercent: 115, rotate: 2.2, scale: 0.96, duration: 0.36, ease: 'power3.out' }, 0.64);
                    }
                });

                ScrollTrigger.batch('#campaign-focus .focus-card-float', {
                    start: 'top 86%',
                    onEnter: (batch) => {
                        gsap.fromTo(
                            batch,
                            { opacity: 0, y: 28, scale: 0.97 },
                            {
                                opacity: 1,
                                y: 0,
                                scale: 1,
                                duration: 0.6,
                                ease: 'power2.out',
                                stagger: 0.14,
                                clearProps: 'transform'
                            }
                        );
                    },
                    once: true
                });

                ScrollTrigger.batch('#services .service-card-float', {
                    start: 'top 86%',
                    onEnter: (batch) => {
                        gsap.fromTo(
                            batch,
                            { opacity: 0, y: 24, scale: 0.97 },
                            {
                                opacity: 1,
                                y: 0,
                                scale: 1,
                                duration: 0.5,
                                ease: 'power2.out',
                                stagger: 0.08,
                                clearProps: 'transform'
                            }
                        );
                    },
                    once: true
                });

                gsap.utils.toArray('.skill-bar-fill').forEach(fill => {
                    const level = parseFloat(fill.getAttribute('data-skill-level') || '0');
                    gsap.to(fill, {
                        scaleX: level,
                        duration: 1.4,
                        ease: 'power2.out',
                        scrollTrigger: {
                            trigger: '#services',
                            start: 'top 80%',
                            toggleActions: 'play none none none'
                        }
                    });
                });

                gsap.from('#contact h2', {
                    y: 36,
                    opacity: 0,
                    duration: 0.75,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: '#contact',
                        start: 'top 78%',
                        toggleActions: 'play none none none'
                    }
                });

                gsap.from('#contact .contact-card__desc', {
                    y: 26,
                    opacity: 0,
                    duration: 0.6,
                    delay: 0.12,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: '#contact',
                        start: 'top 78%',
                        toggleActions: 'play none none none'
                    }
                });
            }

            // Fixed Active ScrollSpy Navigation (uses onLeaveBack to clear at Hero)
            const navLinks = document.querySelectorAll('.nav-link');
            function setActiveNav(targetHref) {
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === targetHref);
                });
            }

            const spyMap = [
                { id: 'campaign-focus', href: '#campaign-focus', clearOnLeaveBack: true },
                { id: 'showcase-section', href: '#campaign-focus', clearOnLeaveBack: false },
                { id: 'services', href: '#services', clearOnLeaveBack: false },
                { id: 'contact', href: '#contact', clearOnLeaveBack: false }
            ];

            spyMap.forEach(({ id, href, clearOnLeaveBack }) => {
                const el = document.getElementById(id);
                if (!el) return;
                ScrollTrigger.create({
                    trigger: el,
                    start: 'top 45%',
                    end: 'bottom 45%',
                    onEnter: () => setActiveNav(href),
                    onEnterBack: () => setActiveNav(href),
                    onLeaveBack: () => {
                        if (clearOnLeaveBack) setActiveNav('');
                    }
                });
            });

            window.addEventListener('load', () => ScrollTrigger.refresh());
            ScrollTrigger.refresh();
        } else {
            // Fallback if GSAP CDN is blocked: immediately fill skill bars
            document.querySelectorAll('.skill-bar-fill').forEach(fill => {
                const level = fill.getAttribute('data-skill-level') || '0';
                fill.style.transform = `scaleX(${level})`;
            });
        }
    });
})();
