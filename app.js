/* ==========================================================================
   MENTAL LABS - CORE APPLICATION SCRIPT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. STATE INITIALIZATION & DATABASE
    initializeForumsDB();
    
    // 2. REGISTER EVENT LISTENERS
    setupSPARouting();
    setupDownloadModal();
    setupForumsSystem();
    setupNewsletter();
    
    // 3. INITIAL RENDER
    renderForumsCategory('all');
    renderHomeWidget();
    checkInitialHash();
});

/* ==========================================================================
   1. DATABASE - LOCAL STORAGE MANAGEMENT
   ========================================================================== */
const STORAGE_KEY = 'mental_labs_forum_db';

const defaultThreads = [
    {
        id: 'thread_1',
        title: 'Ajuste "Metal Crunch" - ¡Increíble definición y pegada!',
        category: 'presets',
        author: 'djent_master',
        date: '2026-05-15T10:30:00Z',
        upvotes: 42,
        upvotedBy: [], // Track IPs or states
        body: `Acabo de subir un preset que he estado diseñando con mi guitarra de 7 cuerdas. Tiene un timbre súper agresivo y crujiente, perfecto para metal moderno o djent. He modelado esto buscando un sonido británico de alta ganancia pero con mucha definición en los palm mutes.
        
        Aquí tienes los valores del ecualizador que usé:
        • Gain: 8.5
        • Bass: 4.0
        • Middle: 6.8
        • Treble: 7.5
        • Presence: 6.0
        • Volume: 7.0
        
        Prueben y díganme qué les parece en Reaper con una simulación de pantalla 4x12 clásica.`,
        tags: ['Preset', 'Djent', 'V1.0'],
        presetData: { gain: 8.5, bass: 4.0, mid: 6.8, treble: 7.5, presence: 6.0, volume: 7.0, name: 'Metal Crunch' },
        comments: [
            {
                id: 'c_1_1',
                author: 'riff_maker_92',
                date: '2026-05-15T11:45:00Z',
                body: '¡Suena brutal! Lo acabo de probar con mi Ibanez de 7 cuerdas en Reaper y tiene una pegada espectacular en las frecuencias bajas. ¡Gran trabajo con el modelado de la distorsión!'
            },
            {
                id: 'c_1_2',
                author: 'tube_warmth',
                date: '2026-05-15T14:20:00Z',
                body: '¿Qué pastillas usas? A mí me suena un poco brillante en los agudos superiores, pero bajando el potenciómetro de Presence a 5.0 se solucionó. Definitivamente el mejor ampli high-gain gratis del mercado.'
            }
        ]
    },
    {
        id: 'thread_2',
        title: 'Ruido de fondo (zumbido) al usar ganancia extrema en FL Studio',
        category: 'bugs',
        author: 'fl_producer',
        date: '2026-05-16T15:10:00Z',
        upvotes: 18,
        upvotedBy: [],
        body: `Hola a todos. Acabo de descargar el plugin "NoEraClean" en su versión VST3 para Windows, y lo estoy cargando en FL Studio 21.
        
        He notado que al activar el canal Lead y subir la ganancia al máximo, se filtra un zumbido o ruido de masa exageradamente alto, incluso cuando no estoy tocando la guitarra. ¿A alguien más le pasa esto? ¿Hay alguna forma de solucionarlo en el propio plugin?`,
        tags: ['Bug', 'Windows', 'FL-Studio'],
        comments: [
            {
                id: 'c_2_1',
                author: 'Alex (Mental Labs Team)',
                date: '2026-05-16T16:40:00Z',
                body: `¡Hola fl_producer! Gracias por reportar esto. Al simular válvulas reales de alta ganancia, el software amplifica todo lo que entra. 
                
                Para solucionarlo, asegúrate de activar la "Gate" (Puerta de ruido) integrada en la barra inferior del chasis virtual del amplificador. Desliza el potenciómetro de Noise Gate hacia la derecha hasta que el ruido desaparezca mientras no toques. También comprueba que la ganancia de tu interfaz física de audio no esté clipeando.`
            },
            {
                id: 'c_2_2',
                author: 'fl_producer',
                date: '2026-05-16T18:15:00Z',
                body: '¡Gracias Alex! Activar la Gate y configurarla en -65dB solucionó el ruido por completo. Ahora suena extremadamente silencioso entre notas. Qué gran soporte del equipo.'
            }
        ]
    },
    {
        id: 'thread_3',
        title: 'Sugerencia: Añadir pedal de Delay analógico en la cadena de efectos interna',
        category: 'suggestions',
        author: 'ambient_guitars',
        date: '2026-05-17T08:22:00Z',
        upvotes: 35,
        upvotedBy: [],
        body: `El amplificador tiene un tono limpio-roto sensacional y responde increíble a la dinámica del volumen de la guitarra. Es perfecto para improvisaciones ambientales de post-rock.
        
        Sin embargo, echo en falta un efecto de Delay simple antes del Cabinet Simulator para conseguir espacio y profundidad tridimensional sin tener que cargar otros plugins externos en mi DAW. ¿Sería posible integrar un pedal de delay analógico básico de cinta en una próxima actualización?`,
        tags: ['Sugerencia', 'Pedales', 'FeatureRequest'],
        comments: [
            {
                id: 'c_3_1',
                author: 'strat_clean_tone',
                date: '2026-05-17T10:05:00Z',
                body: 'Apoyo totalmente esta sugerencia. Un delay analógico vintage con control de feedback y mezcla completaría la pedalera integrada perfectamente.'
            },
            {
                id: 'c_3_2',
                author: 'Martina (Mental Labs Team)',
                date: '2026-05-17T12:30:00Z',
                body: `¡Hola ambient_guitars! Nos encanta tu propuesta. De hecho, te adelanto en primicia que estamos trabajando en la versión v1.1.0 del "NoEraClean". 
                
                Incluiremos dos nuevos pedales en la cadena: un delay de cinta de estilo analógico de los años 70 y una reverb de muelles (spring reverb). ¡Muchas gracias por el feedback y por formar parte de la comunidad!`
            }
        ]
    }
];

function initializeForumsDB() {
    if (!localStorage.getItem(STORAGE_KEY)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultThreads));
    }
}

function getForumsDB() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultThreads;
}

function saveForumsDB(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    updateCategoryCounts();
}

/* ==========================================================================
   2. SPA ROUTING SYSTEM
   ========================================================================== */
function setupSPARouting() {
    const links = {
        'home': document.getElementById('link-home'),
        'forums': document.getElementById('link-forums'),
        'about': document.getElementById('link-about')
    };

    const logo = document.getElementById('nav-logo');
    const exploreBtn = document.getElementById('btn-hero-explore');
    const teaserForumBtn = document.getElementById('btn-teaser-forums');

    // Section Switching Logic
    window.switchSection = function(sectionId) {
        const sections = document.querySelectorAll('.spa-section');
        sections.forEach(sec => {
            sec.classList.remove('active');
        });

        // Hide detail view when entering forums anew, showing the list instead
        if (sectionId === 'forums') {
            document.getElementById('forum-detail-view').classList.add('hidden');
            document.getElementById('forum-list-view').classList.remove('hidden');
            renderForumsCategory(activeCategory);
        }

        const targetSec = document.getElementById(`sec-${sectionId}`);
        if (targetSec) {
            targetSec.classList.add('active');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // Active class on Nav links
        Object.keys(links).forEach(key => {
            if (links[key]) {
                if (key === sectionId) {
                    links[key].classList.add('active');
                } else {
                    links[key].classList.remove('active');
                }
            }
        });
    };

    // Nav link click event handlers
    Object.keys(links).forEach(key => {
        if (links[key]) {
            links[key].addEventListener('click', (e) => {
                e.preventDefault();
                window.location.hash = `#${key}`;
            });
        }
    });

    // Logo click goes home
    if (logo) {
        logo.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.hash = '#home';
        });
    }

    // Secondary buttons triggers
    if (exploreBtn) {
        exploreBtn.addEventListener('click', () => {
            window.location.hash = '#forums';
        });
    }

    if (teaserForumBtn) {
        teaserForumBtn.addEventListener('click', () => {
            window.location.hash = '#forums';
        });
    }

    // Monitor url hash changes
    window.addEventListener('hashchange', () => {
        checkInitialHash();
    });
}

function checkInitialHash() {
    const hash = window.location.hash.substring(1);
    const validSections = ['home', 'forums', 'about'];
    
    if (validSections.includes(hash)) {
        window.switchSection(hash);
    } else {
        window.switchSection('home');
    }
}

/* ==========================================================================
   3. DOWNLOAD FLOW & MODAL MANAGEMENT
   ========================================================================== */
function setupDownloadModal() {
    const dlModal = document.getElementById('dl-modal');
    const openDlNav = document.getElementById('btn-nav-dl');
    const openDlHero = document.getElementById('btn-hero-download');
    const closeDl = document.getElementById('btn-close-dl-modal');
    const finishDl = document.getElementById('btn-dl-finish');

    const osCards = document.getElementById('os-cards-container');
    const progressSec = document.getElementById('dl-progress-section');
    const successSec = document.getElementById('dl-success-section');
    
    const progressBar = document.getElementById('dl-progress-bar');
    const percentageText = document.getElementById('dl-percentage-text');
    const statusMsg = document.getElementById('dl-status-msg');
    const filenameMsg = document.getElementById('dl-filename-msg');

    // SVG Circumference calculation
    // Circle R = 50, C = 2 * PI * r = 314.159
    const circumference = 314.159;
    if (progressBar) {
        progressBar.style.strokeDasharray = `${circumference} ${circumference}`;
        progressBar.style.strokeDashoffset = circumference;
    }

    function setCircleProgress(percent) {
        if (!progressBar) return;
        const offset = circumference - (percent / 100) * circumference;
        progressBar.style.strokeDashoffset = offset;
        percentageText.textContent = `${Math.round(percent)}%`;
    }

    function openModal() {
        dlModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Lock background scrolling
        // Reset modal to OS selection state
        osCards.classList.remove('hidden');
        progressSec.classList.add('hidden');
        successSec.classList.add('hidden');
    }

    function closeModal() {
        dlModal.classList.add('hidden');
        document.body.style.overflow = ''; // Unlock scrolling
    }

    if (openDlNav) openDlNav.addEventListener('click', openModal);
    if (openDlHero) openDlHero.addEventListener('click', openModal);
    if (closeDl) closeDl.addEventListener('click', closeModal);
    if (finishDl) finishDl.addEventListener('click', closeModal);

    // Close on click outside modal content
    dlModal.addEventListener('click', (e) => {
        if (e.target === dlModal) closeModal();
    });

    // OS selection logic
    const cards = document.querySelectorAll('.os-card');
    cards.forEach(card => {
        card.addEventListener('click', () => {
            const os = card.getAttribute('data-os');
            startSimulatedDownload(os);
        });
    });

    function startSimulatedDownload(os) {
        osCards.classList.add('hidden');
        progressSec.classList.remove('hidden');
        
        let filename = 'noeraclean_installer_win64.exe';
        if (os === 'mac') filename = 'noeraclean_installer_universal.dmg';
        if (os === 'linux') filename = 'noeraclean_v1.0.0_linux.tar.gz';

        filenameMsg.textContent = `Preparando ${filename}...`;
        
        const statusSteps = [
            { limit: 15, msg: 'Resolviendo servidores de distribución de Mental Labs...' },
            { limit: 35, msg: 'Estableciendo conexión TLS segura de alta fidelidad...' },
            { limit: 60, msg: 'Descargando paquetes de emulación valvular "NoEraClean"...' },
            { limit: 80, msg: 'Analizando integridad binaria del instalador DSP...' },
            { limit: 95, msg: 'Finalizando escritura local y manual de configuración...' },
            { limit: 100, msg: '¡Listo para instalar!' }
        ];

        let progress = 0;
        setCircleProgress(0);

        const interval = setInterval(() => {
            // Speed up or slow down randomly to make it feel organic
            progress += Math.random() * 8 + 2;
            
            if (progress >= 100) {
                progress = 100;
                setCircleProgress(100);
                clearInterval(interval);
                
                // Show success view
                setTimeout(() => {
                    progressSec.classList.add('hidden');
                    successSec.classList.remove('hidden');
                    // Actually trigger dynamic read manual file download
                    triggerProductManualDownload(filename);
                }, 600);
            } else {
                setCircleProgress(progress);
                // Update status step message based on progress %
                const currentStep = statusSteps.find(step => progress <= step.limit);
                if (currentStep) {
                    statusMsg.textContent = currentStep.msg;
                }
            }
        }, 150);
    }

    // Dynamic file creation and automated browser download trigger
    function triggerProductManualDownload(installerName) {
        const textContent = `========================================================================
MENTAL LABS - NOERACLEAN AMPLIFICATOR V1.0.0
========================================================================
¡Gracias por descargar el primer amplificador digital de Mental Labs!

DETALLES DEL INSTALADOR SIMULADO:
• Archivo descargado: ${installerName}
• Tipo: Emulador digital de amplificador de guitarra a válvulas.
• Formatos incluidos: VST3, AU, AAX y Standalone.

CÓMO INSTALAR EL PLUGIN:
1. Descomprime o abre el archivo descargado.
2. Ejecuta el asistente de instalación de Mental Labs.
3. Asegúrate de seleccionar la ruta por defecto de tus plugins VST3/AU.
4. Abre tu DAW favorito (Reaper, FL Studio, Ableton, Logic, ProTools).
5. Escanea tus carpetas y busca "NoEraClean" en la sección de instrumentos/efectos de distorsión.

CÓMO UNIRSE A LA COMUNIDAD:
Comparte tus presets, reporta fallos o solicita funciones en nuestro foro oficial:
http://localhost:5500/#forums (o a través de la pestaña Comunidad de la landing page).

¡Tu opinión como músico guía nuestro código DSP!

Atentamente,
El Equipo de Desarrollo de Mental Labs.
========================================================================`;

        const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'MentalLabs_NoEraClean_Manual.txt';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
}

/* ==========================================================================
   4. COMMUNITY FORUMS SYSTEM (ROBUST LOGIC)
   ========================================================================== */
let activeCategory = 'all';

function setupForumsSystem() {
    const catButtons = document.querySelectorAll('.category-btn');
    const searchInput = document.getElementById('forum-search-input');
    const sortSelect = document.getElementById('forum-sort-select');
    
    const backBtn = document.getElementById('btn-back-to-list');
    const createTrigger = document.getElementById('btn-create-thread-trigger');
    const cancelThreadBtn = document.getElementById('btn-cancel-thread');
    const createModal = document.getElementById('create-thread-modal');
    const closeThreadModal = document.getElementById('btn-close-thread-modal');
    
    const formCreateThread = document.getElementById('form-create-thread');
    const formAddComment = document.getElementById('form-add-comment');

    // Sidebar Category clicks
    catButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            catButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = btn.getAttribute('data-cat');
            renderForumsCategory(activeCategory);
        });
    });

    // Instant search input filtering
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            renderForumsCategory(activeCategory);
        });
    }

    // Sort order selections
    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            renderForumsCategory(activeCategory);
        });
    }

    // Back to Thread List button
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            document.getElementById('forum-detail-view').classList.add('hidden');
            document.getElementById('forum-list-view').classList.remove('hidden');
            renderForumsCategory(activeCategory);
        });
    }

    // Thread creation modal triggers
    function openCreateModal() {
        createModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeCreateModal() {
        createModal.classList.add('hidden');
        document.body.style.overflow = '';
        formCreateThread.reset();
    }

    if (createTrigger) createTrigger.addEventListener('click', openCreateModal);
    if (cancelThreadBtn) cancelThreadBtn.addEventListener('click', closeCreateModal);
    if (closeThreadModal) closeThreadModal.addEventListener('click', closeCreateModal);
    createModal.addEventListener('click', (e) => {
        if (e.target === createModal) closeCreateModal();
    });

    // Create Thread Form Submission
    if (formCreateThread) {
        formCreateThread.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const author = document.getElementById('thread-author').value.trim();
            const category = document.getElementById('thread-category').value;
            const title = document.getElementById('thread-title').value.trim();
            const tagInput = document.getElementById('thread-tag').value.trim();
            const body = document.getElementById('thread-body').value.trim();

            const tags = tagInput ? tagInput.split(',').map(t => t.trim()).filter(t => t.length > 0) : ['Comunidad'];
            
            const newThread = {
                id: `thread_${Date.now()}`,
                title: title,
                category: category,
                author: author,
                date: new Date().toISOString(),
                upvotes: 1,
                upvotedBy: [],
                body: body,
                tags: tags,
                comments: []
            };

            const db = getForumsDB();
            db.unshift(newThread);
            saveForumsDB(db);

            closeCreateModal();
            // Automatically view the newly created thread
            viewThreadDetail(newThread.id);
            renderHomeWidget();
        });
    }

    // Add Comment Form Submission
    if (formAddComment) {
        formAddComment.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const threadId = formAddComment.getAttribute('data-thread-id');
            const author = document.getElementById('comment-author').value.trim();
            const body = document.getElementById('comment-body').value.trim();

            const newComment = {
                id: `c_${Date.now()}`,
                author: author,
                date: new Date().toISOString(),
                body: body
            };

            const db = getForumsDB();
            const thread = db.find(t => t.id === threadId);
            
            if (thread) {
                thread.comments.push(newComment);
                saveForumsDB(db);
                
                // Refresh comments list
                renderThreadComments(thread);
                document.getElementById('comment-body').value = '';
                document.getElementById('comment-author').value = '';
                
                // Update detail counters
                document.getElementById('detail-comments-count-text').textContent = `${thread.comments.length} ${thread.comments.length === 1 ? 'Respuesta' : 'Respuestas'}`;
                renderHomeWidget();
            }
        });
    }
}

// Update sidebar counters dynamically
function updateCategoryCounts() {
    const db = getForumsDB();
    const counts = {
        all: db.length,
        presets: 0,
        general: 0,
        bugs: 0,
        suggestions: 0
    };

    db.forEach(t => {
        if (counts[t.category] !== undefined) {
            counts[t.category]++;
        }
    });

    Object.keys(counts).forEach(cat => {
        const counterEl = document.getElementById(`count-${cat}`);
        if (counterEl) {
            counterEl.textContent = counts[cat];
        }
    });
}

// Main Render Function for Forum Thread List
function renderForumsCategory(category) {
    updateCategoryCounts();
    
    const db = getForumsDB();
    const container = document.getElementById('threads-list-container');
    const resultsCountEl = document.getElementById('forum-results-count');
    const searchInput = document.getElementById('forum-search-input');
    const sortSelect = document.getElementById('forum-sort-select');
    const categoryTitleEl = document.getElementById('forum-category-title');

    if (!container) return;

    // 1. Update Title based on active category
    const catTitles = {
        all: 'Todos los Hilos',
        presets: 'Presets e Instrumentos',
        general: 'Discusión General',
        bugs: 'Reporte de Bugs',
        suggestions: 'Sugerencias'
    };
    categoryTitleEl.textContent = catTitles[category] || 'Comunidad';

    // 2. Filter by Category
    let threads = db;
    if (category !== 'all') {
        threads = db.filter(t => t.category === category);
    }

    // 3. Filter by Search input
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    if (query) {
        threads = threads.filter(t => 
            t.title.toLowerCase().includes(query) || 
            t.body.toLowerCase().includes(query) ||
            t.author.toLowerCase().includes(query)
        );
    }

    // 4. Sort Threads
    const sortVal = sortSelect ? sortSelect.value : 'newest';
    if (sortVal === 'newest') {
        threads.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (sortVal === 'popular') {
        threads.sort((a, b) => b.upvotes - a.upvotes);
    } else if (sortVal === 'comments') {
        threads.sort((a, b) => b.comments.length - a.comments.length);
    }

    // 5. Update display results count
    resultsCountEl.textContent = `Mostrando ${threads.length} ${threads.length === 1 ? 'hilo' : 'hilos'}`;

    // 6. Draw Threads
    if (threads.length === 0) {
        container.innerHTML = `
            <div class="empty-forum-state text-center">
                <i class="fa-solid fa-folder-open"></i>
                <h3>No se encontraron hilos</h3>
                <p>Prueba a buscar otro término o crea un nuevo hilo para iniciar el debate.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = threads.map(t => {
        const dateStr = formatRelativeDate(t.date);
        const commentsCount = t.comments.length;
        
        const catBadgeNames = {
            presets: 'Presets',
            general: 'General',
            bugs: 'Bug',
            suggestions: 'Sugerencia'
        };

        const tagClass = `tag-${t.category}`;
        const tagsHtml = t.tags.map(tag => `<span class="thread-custom-tag">${tag}</span>`).join('');

        return `
            <div class="thread-card" data-thread-id="${t.id}">
                <div class="thread-votes-widget">
                    <button class="vote-btn" data-thread-id="${t.id}" id="vote-btn-${t.id}">
                        <i class="fa-solid fa-chevron-up"></i>
                    </button>
                    <span class="votes-count" id="vote-count-${t.id}">${t.upvotes}</span>
                </div>
                <div class="thread-card-main">
                    <div class="thread-card-header">
                        <span class="thread-category-tag ${tagClass}">${catBadgeNames[t.category]}</span>
                        <span class="thread-meta-top">Publicado por <strong>@${t.author}</strong> hace ${dateStr}</span>
                    </div>
                    <h3 class="thread-card-title">${t.title}</h3>
                    <p class="thread-card-body-teaser">${t.body}</p>
                    <div class="thread-card-footer">
                        <div class="thread-tags-list">
                            ${tagsHtml}
                        </div>
                        <div class="thread-stats-footer">
                            <span class="thread-stat-item"><i class="fa-solid fa-comment"></i> ${commentsCount} ${commentsCount === 1 ? 'respuesta' : 'respuestas'}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // Attach click events on Thread cards (excluding vote button)
    const cards = container.querySelectorAll('.thread-card');
    cards.forEach(card => {
        card.addEventListener('click', (e) => {
            const threadId = card.getAttribute('data-thread-id');
            // If the user clicked the vote button, let the vote handler handle it
            if (e.target.closest('.vote-btn')) {
                e.stopPropagation();
                handleUpvote(threadId);
                return;
            }
            viewThreadDetail(threadId);
        });
    });
}

// Single Thread Detail rendering
function viewThreadDetail(threadId) {
    const db = getForumsDB();
    const thread = db.find(t => t.id === threadId);
    
    if (!thread) return;

    // Switch views in SPA panel
    document.getElementById('forum-list-view').classList.add('hidden');
    const detailView = document.getElementById('forum-detail-view');
    detailView.classList.remove('hidden');

    // Setup form references
    const formAddComment = document.getElementById('form-add-comment');
    formAddComment.setAttribute('data-thread-id', threadId);

    // Render Badge & Category
    const badgeNames = { presets: 'Presets e Instrumentos', general: 'Discusión General', bugs: 'Reporte de Bugs', suggestions: 'Sugerencias' };
    const badgeEl = document.getElementById('detail-category-badge');
    badgeEl.textContent = badgeNames[thread.category] || 'Foro';
    
    // Add correct badge color class
    badgeEl.className = 'category-tag-badge';
    badgeEl.classList.add(`tag-${thread.category}`);

    // Render Original Post Content
    const originalPostContainer = document.getElementById('detail-original-post');
    const relativeDate = formatRelativeDate(thread.date);
    
    // Check if there is preset data to show a preset application card
    let presetCardHtml = '';
    if (thread.presetData) {
        presetCardHtml = `
            <div class="preset-share-card">
                <div class="preset-info-left">
                    <h5><i class="fa-solid fa-sliders"></i> Preset Ajustado: "${thread.presetData.name}"</h5>
                    <p>Creado para el canal Lead. Gain: ${thread.presetData.gain} | Bass: ${thread.presetData.bass} | Mid: ${thread.presetData.mid} | Treble: ${thread.presetData.treble}</p>
                </div>
                <button class="btn btn-accent btn-small btn-load-preset" data-preset-id="${thread.id}"><i class="fa-solid fa-square-check"></i> Cargar Preset</button>
            </div>
        `;
    }

    originalPostContainer.innerHTML = `
        <div class="post-header">
            <div class="post-author-block">
                <div class="author-avatar">${thread.author.substring(0,2).toUpperCase()}</div>
                <div class="author-info">
                    <h4>@${thread.author}</h4>
                    <span>Publicado hace ${relativeDate}</span>
                </div>
            </div>
            <button class="btn btn-secondary btn-small btn-detail-vote" id="detail-vote-${thread.id}"><i class="fa-solid fa-chevron-up"></i> Votar (${thread.upvotes})</button>
        </div>
        <h1 class="post-title">${thread.title}</h1>
        <div class="post-content">${thread.body}</div>
        ${presetCardHtml}
        <div class="post-footer">
            <div class="thread-tags-list">
                ${thread.tags.map(tag => `<span class="thread-custom-tag">${tag}</span>`).join('')}
            </div>
        </div>
    `;

    // Hook vote button inside detail
    const detailVoteBtn = originalPostContainer.querySelector('.btn-detail-vote');
    detailVoteBtn.addEventListener('click', () => {
        handleUpvote(thread.id);
        // Refresh votes display on detailed button
        const updatedDb = getForumsDB();
        const updatedThread = updatedDb.find(t => t.id === thread.id);
        if (updatedThread) {
            detailVoteBtn.innerHTML = `<i class="fa-solid fa-chevron-up text-orange"></i> Votado (${updatedThread.upvotes})`;
            detailVoteBtn.style.borderColor = 'hsl(var(--color-orange))';
        }
    });

    // Hook Apply Preset button if exists
    const loadPresetBtn = originalPostContainer.querySelector('.btn-load-preset');
    if (loadPresetBtn) {
        loadPresetBtn.addEventListener('click', () => {
            applyPresetEasterEgg(thread.presetData);
        });
    }

    // Render comments timeline list
    renderThreadComments(thread);
    
    // Comments counter text
    document.getElementById('detail-comments-count-text').textContent = `${thread.comments.length} ${thread.comments.length === 1 ? 'Respuesta' : 'Respuestas'}`;
}

// Render comments timeline helper
function renderThreadComments(thread) {
    const commentsContainer = document.getElementById('detail-comments-container');
    if (!commentsContainer) return;

    if (thread.comments.length === 0) {
        commentsContainer.innerHTML = `
            <div style="padding: 2rem 0; color: hsl(var(--color-text-muted)); text-align: center; font-size: 0.9rem;">
                Aún no hay respuestas en este hilo. ¡Sé el primero en responder!
            </div>
        `;
        return;
    }

    commentsContainer.innerHTML = thread.comments.map(c => {
        const commentDate = formatRelativeDate(c.date);
        return `
            <div class="comment-card">
                <div class="comment-card-header">
                    <div class="comment-author-info">
                        <div class="comment-avatar">${c.author.substring(0,2).toUpperCase()}</div>
                        <span class="comment-author-name">@${c.author}</span>
                    </div>
                    <span class="comment-date">hace ${commentDate}</span>
                </div>
                <div class="comment-body">${c.body}</div>
            </div>
        `;
    }).join('');
}

// Dynamic upvotes mechanism
function handleUpvote(threadId) {
    const db = getForumsDB();
    const thread = db.find(t => t.id === threadId);
    
    if (thread) {
        // Simple local storage tracking to prevent multiple clicks
        const upvotedStoreKey = `mental_upvoted_${threadId}`;
        if (localStorage.getItem(upvotedStoreKey)) {
            // Already voted, let's allow retracting vote for realism!
            thread.upvotes--;
            localStorage.removeItem(upvotedStoreKey);
        } else {
            thread.upvotes++;
            localStorage.setItem(upvotedStoreKey, 'true');
        }
        
        saveForumsDB(db);
        
        // Update list indicators dynamically if they are displayed
        const countEl = document.getElementById(`vote-count-${threadId}`);
        const btnEl = document.getElementById(`vote-btn-${threadId}`);
        
        if (countEl) countEl.textContent = thread.upvotes;
        if (btnEl) {
            if (localStorage.getItem(upvotedStoreKey)) {
                btnEl.classList.add('upvoted');
            } else {
                btnEl.classList.remove('upvoted');
            }
        }
    }
}

// Preset Loader trigger Easter Egg
function applyPresetEasterEgg(preset) {
    // 1. Show nice alert toast to user
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        background: linear-gradient(135deg, hsl(var(--color-orange)), #d946ef);
        color: white;
        padding: 1.2rem 2rem;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        z-index: 2000;
        font-family: var(--font-primary);
        font-weight: 600;
        font-size: 0.95rem;
        display: flex;
        align-items: center;
        gap: 0.8rem;
        opacity: 0;
        transform: translateY(20px);
        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    `;
    toast.innerHTML = `<i class="fa-solid fa-circle-check" style="font-size: 1.3rem;"></i> <div>¡Preset <strong>"${preset.name}"</strong> cargado con éxito en NoEraClean!</div>`;
    
    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
    }, 100);

    // 2. Route back to Home (landing page)
    setTimeout(() => {
        window.location.hash = '#home';
    }, 1200);

    // 3. Remove toast and animate dials
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 400);

        // Fun interaction: flicker the amp graphic slightly to simulate load tube state
        const ampImg = document.getElementById('img-amp-mockup');
        if (ampImg) {
            ampImg.style.transition = 'filter 0.1s ease';
            let flickers = 0;
            const flickerInterval = setInterval(() => {
                ampImg.style.filter = flickers % 2 === 0 ? 'brightness(1.5) saturate(1.2) contrast(1.1)' : '';
                flickers++;
                if (flickers > 5) {
                    clearInterval(flickerInterval);
                    ampImg.style.filter = '';
                    ampImg.style.transition = '';
                }
            }, 80);
        }
    }, 3500);
}

/* ==========================================================================
   5. HOME WIDGETS - LATEST COMMUNTY ACTIVITY
   ========================================================================== */
function renderHomeWidget() {
    const container = document.getElementById('teaser-threads-container');
    if (!container) return;

    const db = getForumsDB();
    // Sort by latest comments count or date
    const sorted = [...db].sort((a,b) => b.comments.length - a.comments.length).slice(0, 3);

    container.innerHTML = sorted.map(t => {
        const catBadgeNames = { presets: 'Presets', general: 'General', bugs: 'Bugs', suggestions: 'Sugerencias' };
        return `
            <div class="teaser-thread-item" data-thread-id="${t.id}">
                <div class="t-thread-info">
                    <span class="t-thread-title">${t.title}</span>
                    <span class="t-thread-cat">${catBadgeNames[t.category]} • por @${t.author}</span>
                </div>
                <span class="t-thread-replies"><i class="fa-solid fa-comments"></i> ${t.comments.length}</span>
            </div>
        `;
    }).join('');

    // Attach clicks to home widget items to jump straight to detail thread
    const items = container.querySelectorAll('.teaser-thread-item');
    items.forEach(item => {
        item.addEventListener('click', () => {
            const id = item.getAttribute('data-thread-id');
            // Go to forum section and load detail
            window.location.hash = '#forums';
            setTimeout(() => {
                viewThreadDetail(id);
            }, 100);
        });
    });
}

/* ==========================================================================
   6. TECHNICAL NEWSLETTER FORM
   ========================================================================== */
function setupNewsletter() {
    const form = document.getElementById('newsletter-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = form.querySelector('input[type="email"]');
            const email = input ? input.value : '';
            
            // Render positive status inline
            const originalButton = form.querySelector('button');
            const originalText = originalButton.innerHTML;
            
            originalButton.disabled = true;
            originalButton.innerHTML = `<i class="fa-solid fa-circle-check"></i> Registrado`;
            originalButton.style.background = '#10b981';
            originalButton.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
            
            if (input) {
                input.value = '';
                input.disabled = true;
            }

            setTimeout(() => {
                originalButton.disabled = false;
                originalButton.innerHTML = originalText;
                originalButton.style.background = '';
                originalButton.style.boxShadow = '';
                if (input) input.disabled = false;
            }, 4000);
        });
    }
}

/* ==========================================================================
   7. UTILITY HELPERS (DATES FORMATTING)
   ========================================================================== */
function formatRelativeDate(isoDateStr) {
    const date = new Date(isoDateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'unos instantes';
    if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? 'minuto' : 'minutos'}`;
    if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hora' : 'horas'}`;
    return `${diffDays} ${diffDays === 1 ? 'día' : 'días'}`;
}
