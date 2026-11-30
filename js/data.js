// Verified Portfolio Video Catalog with Niche/Angle Filters & 3-Part Ad Anatomy
window.PORTFOLIO_DATA = {
    trackMeta: {
        ecom: {
            titleHtml: 'A.I Ecommerce <span class="text-gold">&amp;</span> Meta Ads Pipeline',
            switchLabel: 'Switch to Reels & Social Media (10)',
            filters: [
                { key: 'all', label: 'All Formats' },
                { key: 'ugc', label: 'AI UGC & Avatars' },
                { key: 'interrupt', label: '3D & Pattern Interrupt' },
                { key: 'vsl', label: 'VSL & AI Systems' }
            ]
        },
        social: {
            titleHtml: 'Reels, Social Media <span class="text-gold">&amp;</span> Meta Ads',
            switchLabel: 'Switch to A.I Ecommerce Ads (16)',
            filters: [
                { key: 'all', label: 'All Formats' },
                { key: 'authority', label: 'Talking Head & Local Services' },
                { key: 'property', label: 'Real Estate & Lead-Gen' },
                { key: 'brand', label: 'Brand Reels & Commercial' }
            ]
        }
    },

    // Staggered 3-Variation Showcase Data (Creative Brief -> Meta Ad -> 3 Hook Variations)
    briefVariations: [
        {
            id: 'hook-a',
            code: 'Hook 01',
            label: '3D Pixar Story',
            badge: '3D Pixar',
            hookLine: 'Pixar Style Vet Clinic Hook',
            metric: 'Higgsfield Visual Lock & 3D Story',
            poster: 'https://i.ytimg.com/vi/ib0r4vyvVx8/hqdefault.jpg',
            youtubeId: 'ib0r4vyvVx8',
            linkedVideoId: 'ib0r4vyvVx8'
        },
        {
            id: 'hook-b',
            code: 'Hook 02',
            label: 'X-Ray Mechanism + Avatar',
            badge: 'Top Performer',
            isWinner: true,
            hookLine: 'X-Ray Anatomy & AI Avatar Hook',
            metric: 'Greenscreen Sync & Mechanism Proof',
            poster: 'https://i.ytimg.com/vi/W4EZxVC1ma4/hqdefault.jpg',
            youtubeId: 'W4EZxVC1ma4',
            linkedVideoId: 'W4EZxVC1ma4'
        },
        {
            id: 'hook-c',
            code: 'Hook 03',
            label: 'Zack-Style 3D Explainer',
            badge: 'AI Animation',
            hookLine: 'Zack Films Viral Explainer Hook',
            metric: 'Edutainment Pacing & Flow',
            poster: 'https://i.ytimg.com/vi/Tl4yncmb8ao/hqdefault.jpg',
            youtubeId: 'Tl4yncmb8ao',
            linkedVideoId: 'Tl4yncmb8ao'
        }
    ],

    tracks: {
        // TRACK 1: A.I Ecommerce Meta Ads (16 AI & VSL Videos)
        ecom: [
            {
                id: 'HP0mwxCNMoI',
                title: 'UGC Product Showcase',
                badge: 'AI UGC',
                category: 'ugc',
                niche: 'DTC Ecommerce · Meta Paid Social',
                metric: 'Avatar 5 • Photorealistic UGC Realism',
                aspect: '9:16',
                anatomy: {
                    hook: 'Native handheld-style opening engineered to blend into organic Meta & TikTok feeds in under 2 seconds.',
                    retention: 'Tight breath-trimmed pacing, expression-locked Avatar 5 cuts, and high-contrast sound-off captions.',
                    angle: 'Problem → Instant Demo UGC framework designed to lower cold-traffic CPA.'
                }
            },
            {
                id: 'KPCIDy8e1Vg',
                title: 'UGC Product Showcase',
                badge: 'AI UGC',
                category: 'ugc',
                niche: 'DTC Product Demo · Paid Social',
                metric: 'Dynamic Hook & Product Integration',
                aspect: '9:16',
                anatomy: {
                    hook: 'Immediate product-in-hand framing paired with a curiosity-gap text hook above the safe zone.',
                    retention: 'Alternates creator delivery with tight product B-roll every 1.8–2.5 seconds to reset viewer attention.',
                    angle: 'Benefit-first demonstration built for rapid hook-testing batches.'
                }
            },
            {
                id: 'kbKMss-Etgo',
                title: 'UGC Ad',
                badge: 'AI UGC',
                category: 'ugc',
                niche: 'Direct-Response DTC · UGC',
                metric: 'Script Segmentation & Expression Locking',
                aspect: '9:16',
                anatomy: {
                    hook: 'Direct audience callout in frame 1 to self-qualify high-intent Meta buyers immediately.',
                    retention: 'Micro-segmented line delivery prevents uncanny AI drift while keeping conversational rhythm.',
                    angle: 'Relatable pain-point agitation into a frictionless soft CTA.'
                }
            },
            {
                id: 'TH9XKEPxF1Q',
                title: 'UGC Ad',
                badge: 'AI UGC',
                category: 'ugc',
                niche: 'High-Retention Paid Social',
                metric: 'High-Retention Direct Response Hook',
                aspect: '9:16',
                anatomy: {
                    hook: 'Bold claim paired with synchronized kinetic typography for instant thumbstop on mute.',
                    retention: 'Punch-in jump cuts and subtle SFX risers maintain hold rate through the mid-funnel pitch.',
                    angle: 'Direct-response problem/solution engineered for cold Meta prospecting.'
                }
            },
            {
                id: 'W4EZxVC1ma4',
                title: 'Avatar Ad',
                badge: 'AI Avatar',
                category: 'ugc',
                niche: 'DTC Founder / Spokesperson Clone',
                metric: 'Greenscreen Script Sync & Lip Matching',
                aspect: '9:16',
                anatomy: {
                    hook: 'Greenscreen proof overlay puts the claim and visual evidence on screen from second zero.',
                    retention: 'Precision lip-sync alignment and layered background callouts replace static talking-head fatigue.',
                    angle: 'Authority explainer angle that scales new scripts without reshooting talent.'
                }
            },
            {
                id: 'FaBwFNETQ2I',
                title: 'Skeleton Ad',
                badge: 'Skeleton Ad',
                category: 'interrupt',
                niche: 'Health & Wellness DTC',
                metric: 'Retention Structure & Visual Pacing',
                aspect: '9:16',
                anatomy: {
                    hook: 'High-contrast anatomical pattern interrupt stops fast scrollers before they register it as an ad.',
                    retention: 'Visualizes internal pain mechanics alongside snappy voiceover pacing and sound design.',
                    angle: 'Mechanism-led education hook that builds instant belief in the product solution.'
                }
            },
            {
                id: 'ib0r4vyvVx8',
                title: 'Pixar Style Ad',
                badge: '3D Pixar',
                category: 'interrupt',
                niche: 'DTC Brand Storytelling · Meta Ads',
                metric: 'Higgsfield Visual Lock & 3D Stylization',
                aspect: '9:16',
                anatomy: {
                    hook: 'Hyper-stylized 3D character opener breaks feed fatigue against standard live-action ads.',
                    retention: 'Visual-locked scene continuity keeps character identity stable across rapid narrative beats.',
                    angle: 'Emotional visual metaphor that simplifies complex pain points into shareable creative.'
                }
            },
            {
                id: 'GbIO_yqYP54',
                title: 'VSL Campaign — High Retention',
                badge: 'VSL',
                category: 'vsl',
                niche: 'Direct-Response Funnel · VSL',
                metric: '65% Retention Rate • Rapid Pacing',
                aspect: '9:16',
                anatomy: {
                    hook: 'High-stakes curiosity opener engineered to qualify buyers in the first 3 seconds.',
                    retention: 'Relentless B-roll cadence, highlighted keyword captions, and SFX punctuation hold 65% retention.',
                    angle: 'Longer-form direct-response VSL persuasion structure tailored for vertical ad placements.'
                }
            },
            {
                id: 'u0h5kLsBeFA',
                title: 'UGC VSL Asset Development',
                badge: 'UGC VSL',
                category: 'vsl',
                niche: 'DTC Scaling Creative',
                metric: '40% Increase in Engagement',
                aspect: '9:16',
                anatomy: {
                    hook: 'Blends authentic creator-style delivery with bold VSL headline framing.',
                    retention: 'Structured proof stack + rhythmic caption emphasis drives +40% engagement lift.',
                    angle: 'Hybrid UGC-meets-VSL format built to convert skeptical cold audiences.'
                }
            },
            {
                id: 'honXnuby9OQ',
                title: 'Generative AI Video Production',
                badge: 'AI VSL',
                category: 'vsl',
                niche: 'AI Commercial Production',
                metric: 'Google Flow • Automated Flow',
                aspect: '9:16',
                anatomy: {
                    hook: 'Cinematic AI-generated visual hook impossible to capture on a standard UGC budget.',
                    retention: 'Seamless flow transitions and synchronized ElevenLabs voiceover pacing eliminate dead air.',
                    angle: 'High-perceived-value brand ad produced at rapid iteration speed.'
                }
            },
            {
                id: '2nuzdKu2r1k',
                title: 'Advanced AI Workflow Automation',
                badge: 'HeyGen',
                category: 'vsl',
                niche: 'Modular Ad Testing Pipeline',
                metric: 'Custom Masks & Cinematic B-Roll Sync',
                aspect: '9:16',
                anatomy: {
                    hook: 'Clean masked transition pulls viewers straight from visual intrigue into the core value prop.',
                    retention: 'Modular timeline architecture allows swapping opening hooks in minutes without re-editing the body.',
                    angle: 'Scalable creative-testing asset designed for weekly Meta ad refreshes.'
                }
            },
            {
                id: 'L9oImKQZc_w',
                title: 'Conversation AD Concept',
                badge: 'AI Animation',
                category: 'interrupt',
                niche: 'DTC Scroll-Stopper Concept',
                metric: 'Higgsfield • Google Flow • ElevenLabs',
                aspect: '9:16',
                anatomy: {
                    hook: 'Two-character dialogue opener triggers natural eavesdropping psychology in the feed.',
                    retention: 'Fast shot-reverse-shot cadence with distinct synthesized voices keeps viewers watching to the punchline.',
                    angle: 'Objection-handling skit format that answers buyer doubts entertainingly.'
                }
            },
            {
                id: 'LaAUKcxEjv8',
                title: 'SuperHero Concept',
                badge: 'AI Animation',
                category: 'interrupt',
                niche: 'Viral Brand Concept Ad',
                metric: 'Higgsfield • Google Flow • ElevenLabs',
                aspect: '9:16',
                anatomy: {
                    hook: 'Unexpected cinematic action framing creates an immediate pattern interrupt in social feeds.',
                    retention: 'Dynamic camera motion, punchy SFX hits, and tight beat-synced cuts maintain momentum.',
                    angle: 'Hero-transformation narrative positioning the product as the clear catalyst.'
                }
            },
            {
                id: 'Tl4yncmb8ao',
                title: 'Zack Films Concept',
                badge: 'AI Animation',
                category: 'interrupt',
                niche: 'Edutainment / Explainer Ad',
                metric: 'Higgsfield • Google Flow • ElevenLabs',
                aspect: '9:16',
                anatomy: {
                    hook: 'Viral 3D explainer aesthetic familiar to millions of Shorts & Reels viewers for instant watch-time.',
                    retention: 'Visual-first storytelling explains the "why" in seconds with zero wasted frames.',
                    angle: 'High-retention edutainment bridge that transitions seamlessly into a product pitch.'
                }
            },
            {
                id: 'rfNPIGZkjN4',
                title: 'Ranking Solutions AD',
                badge: 'AI Animation',
                category: 'interrupt',
                niche: 'Comparison & Listicle DTC Ad',
                metric: 'Higgsfield • Google Flow • ElevenLabs',
                aspect: '9:16',
                anatomy: {
                    hook: 'Countdown/ranking visual structure hooks curiosity immediately ("Which one actually works?").',
                    retention: 'Numbered on-screen progression gives viewers a psychological open loop until #1 is revealed.',
                    angle: 'Us-vs-Them comparison framework that frames the brand as the obvious #1 choice.'
                }
            },
            {
                id: 'UJwewcDy8Mc',
                title: 'Vlog Concept',
                badge: 'AI UGC',
                category: 'ugc',
                niche: 'Organic-Style Creator Ad',
                metric: 'Higgsfield • Google Flow • ElevenLabs',
                aspect: '9:16',
                anatomy: {
                    hook: 'First-person vlog POV feels like a friend’s story rather than a paid placement.',
                    retention: 'Naturalistic pacing, casual ambient audio, and native-style captions maximize watch completion.',
                    angle: 'Day-in-the-life product integration built for high trust and low ad-blindness.'
                }
            }
        ],

        // TRACK 2: Reels, Social Media & Meta Ads (10 Non-AI, Local Service, Real Estate & Brand Formats)
        social: [
            {
                id: 'mNpPd-e0Stk',
                title: 'Executive Talking Head',
                badge: 'Authority Ad',
                category: 'authority',
                niche: 'Founder & Local Service Lead-Gen',
                metric: 'Micro-Cuts & Advanced Audio Design',
                aspect: '9:16',
                anatomy: {
                    hook: 'Cuts straight into the strongest authority statement—zero throat-clearing or slow intros.',
                    retention: 'Removes all dead air, adds subtle punch-in zooms, kinetic captions, and clean vocal EQ.',
                    angle: 'High-ticket trust builder ideal for founders, contractors, loft conversions & consultants.'
                }
            },
            {
                id: 'WZunFxVDESI',
                title: 'Neurology Service Presentation',
                badge: 'Local Service',
                category: 'authority',
                niche: 'Clinic & High-Ticket Service Marketing',
                metric: 'Institutional Motion Graphics & Flow',
                aspect: '9:16',
                anatomy: {
                    hook: 'Establishes clinical authority and patient relevance within the opening 2 seconds.',
                    retention: 'Clean brand-safe motion graphics and visual callouts make complex services effortless to understand.',
                    angle: 'Credibility-first lead-generation showcase designed to convert high-value consultations.'
                }
            },
            {
                id: 'ql2P7xAj8Xs',
                title: 'Viral Presentation Showcase',
                badge: 'Shorts',
                category: 'authority',
                niche: 'Personal Brand & Organic Growth',
                metric: '5K+ Organic Views 1st Week',
                aspect: '9:16',
                anatomy: {
                    hook: 'Contrarian opening line paired with bold animated captions for immediate retention.',
                    retention: 'Rhythmic emphasis zooms and B-roll overlays propelled 5K+ organic views in week one.',
                    angle: 'Authority-building organic Reel that warms audiences before retargeting ads.'
                }
            },
            {
                id: 'bt9riy1RdfM',
                title: 'Meta Ad Real Estate',
                badge: 'Meta Ad',
                category: 'property',
                niche: 'Real Estate & Home Transformation Ads',
                metric: 'Direct Response Walkthrough & Hook',
                aspect: '9:16',
                anatomy: {
                    hook: 'Leads with the highest-impact architectural shot paired with a direct buyer callout.',
                    retention: 'Beat-matched spatial transitions keep prospects touring every key selling point without drop-off.',
                    angle: 'Local Meta lead-gen ad engineered to drive qualified viewing & quote inquiries.'
                }
            },
            {
                id: 'dlOzDGhKINo',
                title: 'Premium Real Estate Walkthrough',
                badge: 'Real Estate',
                category: 'property',
                niche: 'Phone-to-Premium Property Marketing',
                metric: 'Phone Footage • Smooth Cuts',
                aspect: '9:16',
                anatomy: {
                    hook: 'Transforms raw handheld phone clips into a luxury-grade opening reveal.',
                    retention: 'Stabilized motion pacing, clean color balance, and smooth cut flow elevate perceived value.',
                    angle: 'Proof that raw job-site or smartphone footage can look like a premium agency shoot.'
                }
            },
            {
                id: 'wOKvf4_xyuo',
                title: 'Luxury Property Walkthrough',
                badge: 'Real Estate',
                category: 'property',
                niche: 'High-Ticket Property & Interior Showcase',
                metric: 'Smooth Handheld Stabilization',
                aspect: '9:16',
                anatomy: {
                    hook: 'Sweeping hero-space opener immediately anchors premium craftsmanship and lifestyle.',
                    retention: 'Precision stabilization, speed-ramp rhythm, and warm cinematic grade hold affluent viewers.',
                    angle: 'High-ticket prestige positioning for luxury real estate, architects & renovation brands.'
                }
            },
            {
                id: 'gzi9n2tPnOE',
                title: 'Premium Beverage Showcase',
                badge: 'Commercial',
                category: 'brand',
                niche: 'DTC Food & Beverage Commercial',
                metric: 'Speed Ramps & Color Grade',
                aspect: '9:16',
                anatomy: {
                    hook: 'Tactile high-speed pour & motion ramp creates instant sensory appetite appeal.',
                    retention: 'Sound-designed foley, crisp speed ramps, and rich commercial color grading hold every frame.',
                    angle: 'Thumb-stopping brand awareness & retargeting creative for CPG/DTC products.'
                }
            },
            {
                id: 'uArWbRr3xDY',
                title: 'Event Highlights',
                badge: 'Social Media',
                category: 'brand',
                niche: 'Brand Experience & Live Proof',
                metric: 'Cinematic Recap & Rhythm Cuts',
                aspect: '9:16',
                anatomy: {
                    hook: 'High-energy crowd/moment flash hook captures atmosphere in the first 1.5 seconds.',
                    retention: 'Percussive beat-synced editing and dynamic pacing compress hours of footage into pure momentum.',
                    angle: 'Social-proof brand equity piece that drives FOMO and authority.'
                }
            },
            {
                id: 'MkKHHu-xaWE',
                title: 'Social Media',
                badge: 'Social Media',
                category: 'brand',
                niche: 'Short-Form Retention Reels',
                metric: 'Dynamic Engagement & Motion Pacing',
                aspect: '9:16',
                anatomy: {
                    hook: 'Fast visual movement + clean text anchor captures mobile scrollers instantly.',
                    retention: 'Tight cut cadence and motion pacing maximize replays and watch-through rate.',
                    angle: 'Algorithm-friendly short-form content built for consistent brand reach.'
                }
            },
            {
                id: 'cPLIGshFkHo',
                title: 'Long-Form Gameplay Mastercut',
                badge: 'YouTube',
                category: 'brand',
                niche: 'Long-Form YouTube Retention',
                metric: 'Dynamic Cuts & Audio SFX Mix',
                aspect: '16:9',
                anatomy: {
                    hook: 'Cold-open highlight tease establishes stakes in the opening 5 seconds.',
                    retention: 'Layered SFX mix, comedic timing cuts, and narrative momentum sustain long-form AVD.',
                    angle: 'High-retention YouTube storytelling engineered to maximize session watch time.'
                }
            }
        ]
    }
};
