// Sistema VORTEX - Control Frontend

document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const dropText = document.getElementById('drop-text');
    const fileInput = document.getElementById('file-input');
    const terminal = document.getElementById('terminal');
    const statusText = document.getElementById('status-text');
    const riesgoDisplay = document.getElementById('val-risk');

    let lastAuditData = null; // Guardar datos para vistas de detalle


    // Arranque
    const startupOverlay = document.getElementById('startup-overlay');
    const bootLogo = document.getElementById('boot-logo');
    const bootText = document.getElementById('boot-text');
    const appContainer = document.getElementById('app');
    const bgAudio = document.getElementById('bg-audio');

    // Motor de Voz VORTEX
    let synth = window.speechSynthesis;
    let vortexVoice = null;

    const initVoice = () => {
        const voices = synth.getVoices();
        // Voz tipo JARVIS en español: masculina, profunda
        vortexVoice = voices.find(v => v.lang.includes('es') && (v.name.includes('Pablo') || v.name.includes('Jorge') || v.name.includes('Carlos'))) ||
            voices.find(v => v.lang.includes('es') && v.name.includes('Google español')) ||
            voices.find(v => v.lang.includes('es'));
    };

    synth.onvoiceschanged = initVoice;

    const vortexSpeak = (text) => {
        if (!synth) return;
        const utterance = new SpeechSynthesisUtterance(text);
        if (vortexVoice) utterance.voice = vortexVoice;
        utterance.pitch = 1.0;   // JARVIS: natural, fluido, inteligente
        utterance.rate = 0.9;    // JARVIS: ligeramente pausado, medido
        utterance.volume = 1.0;
        synth.speak(utterance);
    };

    const vortexInterrupt = (text) => {
        if (!synth) return;
        synth.cancel(); // Detener audios anteriores de golpe
        vortexSpeak(text);
    };

    const runBootSequence = () => {
        // Intentar reproducir audio (usualmente bloqueado sin click previo)
        bgAudio.volume = 0.15;
        bgAudio.play().catch(e => {
            console.log("Audio de fondo bloqueado, esperando interacción...");
        });

        initVoice();

        const hour = new Date().getHours();
        let saludo = "Buenas noches";
        if (hour >= 5 && hour < 12) saludo = "Buenos días";
        else if (hour >= 12 && hour < 19) saludo = "Buenas tardes";

        // EL GUION REBRANDED - JARVIS MODE
        vortexInterrupt(`${saludo} Kevscl. Conectando heurísticas visuales y encendiendo motores centrales. Iniciando protocolos de seguridad V.O.R.T.E.X.`);

        // Secuencia visual tipo V.O.R.T.E.X. HUD Booting
        const bootConsole = document.getElementById('boot-console');
        const bootLogo = document.getElementById('boot-logo');

        // Activar efecto de resurgimiento del AI Core
        if (bootLogo) bootLogo.classList.add('resurging');

        if (bootText) {
            bootText.textContent = '';
            const vortexName = 'V.O.R.T.E.X.';
            let charIdx = 0;
            const buildInterval = setInterval(() => {
                if (charIdx < vortexName.length) {
                    bootText.textContent += vortexName[charIdx];
                    charIdx++;
                } else {
                    clearInterval(buildInterval);
                }
            }, 120);
        }
        bootConsole.innerHTML = '';

        const bootSteps = [
            { text: ">> ESTABLECIENDO CONEXIÓN SEGURA... [OK]", voice: "Estableciendo conexión segura." },
            { text: ">> CALIBRANDO RED NEURAL TÁCTICA... [OK]", voice: "Calibrando red neural." },
            { text: ">> CARGANDO MÓDULOS DE INTERFAZ GRÁFICA... [OK]", voice: "Cargando interfaz." },
            { text: ">> ACTIVANDO MONITORES PERIMETRALES... [OK]", voice: "Activando monitores perimetrales." },
            { text: ">> SISTEMAS AL 100%. INICIALIZANDO UI...", voice: "Sistemas al cien por ciento. Bienvenido, Kevscl." }
        ];

        bootSteps.forEach((step, index) => {
            setTimeout(() => {
                const p = document.createElement('p');
                p.textContent = step.text;
                p.className = 'animate-fade-in typing-effect w-full text-left pl-10';
                bootConsole.appendChild(p);
                if (index > 0) vortexSpeak(step.voice); // Darle ese toque de "reporte constante"
                playBeep();
            }, index * 1000);
        });

        // Ocultar Overlay y mostrar UI después de los pasos
        setTimeout(() => {
            startupOverlay.style.opacity = '0';
            setTimeout(() => {
                startupOverlay.style.display = 'none';
                appContainer.style.display = 'flex';
                appContainer.classList.add('animate-fade-in');
                initCharts();
                resetUploadState();
                pollLlmStatus();

                try {
                    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                    const oscillator = audioCtx.createOscillator();
                    const gainNode = audioCtx.createGain();
                    oscillator.type = 'sine';
                    oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.5);
                    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
                    gainNode.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.1);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
                    oscillator.connect(gainNode);
                    gainNode.connect(audioCtx.destination);
                    oscillator.start();
                    oscillator.stop(audioCtx.currentTime + 0.5);
                } catch (e) { }

            }, 1000);
        }, bootSteps.length * 1000 + 500);
    };

    // Arranque Automático Total (Con Bypass de Autoplay por Command Line)
    setTimeout(runBootSequence, 500);

    // Mantenemos esto solo como respaldo extremo por si los flags fallan en algún entorno
    document.addEventListener('click', () => {
        if (bgAudio.paused) bgAudio.play().catch(() => { });
        if (synth && !synth.speaking) {
            console.log("Activación manual de síntesis detectada.");
        }
    }, { once: true });


    // --- INSTANCIAS DE GRÁFICOS (Chart.js) ---
    let trafficChartInstance = null;
    let threatChartInstance = null;

    const initCharts = () => {
        // Grafico 1: Tráfico
        const ctxTraffic = document.getElementById('trafficChart').getContext('2d');
        trafficChartInstance = new Chart(ctxTraffic, {
            type: 'doughnut',
            data: {
                labels: ['Normal', 'Bloqueado'],
                datasets: [{
                    data: [1, 1], // Fake inicial
                    backgroundColor: ['rgba(0, 210, 255, 0.4)', 'rgba(255, 0, 60, 0.6)'],
                    borderColor: ['#00d2ff', '#ff003c'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(3, 11, 20, 0.9)',
                        titleFont: { family: 'Share Tech Mono' },
                        bodyFont: { family: 'Share Tech Mono' },
                        borderColor: '#00d2ff',
                        borderWidth: 1
                    }
                },
                cutout: '70%',
                animation: { animateScale: true }
            }
        });

        // Grafico 2: Barras
        const ctxThreat = document.getElementById('threatChart').getContext('2d');
        threatChartInstance = new Chart(ctxThreat, {
            type: 'bar',
            data: {
                labels: ['-'],
                datasets: [{
                    label: 'Puntaje de Severidad',
                    data: [0],
                    backgroundColor: 'rgba(255, 0, 60, 0.6)',
                    borderColor: '#ff003c',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        display: false
                    },
                    x: {
                        ticks: { color: 'rgba(0, 210, 255, 0.5)', font: { family: 'Share Tech Mono', size: 9 } },
                        grid: { color: 'rgba(0, 210, 255, 0.1)' }
                    }
                },
                plugins: { legend: { display: false } }
            }
        });
    };

    // Elementos HUD Valores
    const valTotal = document.getElementById('val-total');
    const valThreats = document.getElementById('val-threats');
    const valBanned = document.getElementById('val-banned');

    // Listas
    const listThreats = document.getElementById('list-threats');
    const listIps = document.getElementById('list-ips');
    const listUris = document.getElementById('list-uris');

    // Reproducir un sonido sintético sutil
    const playBeep = () => {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();
            osc.connect(gainNode);
            gainNode.connect(ctx.destination);
            osc.type = 'sine';
            osc.frequency.value = 800;
            gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
            osc.start();
            gainNode.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.1);
            osc.stop(ctx.currentTime + 0.1);
        } catch (e) {
            console.log("Audio desactivado temporalmente");
        }
    };

    const addTerminalLog = (message, isAlert = false) => {
        const div = document.createElement('div');
        div.className = `font-mono typing-effect ${isAlert ? 'text-vortex-alert' : 'text-vortex-blue'} mb-1`;
        div.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        terminal.appendChild(div);

        // Scroll suave al fondo con cada entrada
        requestAnimationFrame(() => {
            terminal.scrollTo({
                top: terminal.scrollHeight,
                behavior: 'smooth'
            });
        });
    };

    const animateValue = (obj, start, end, duration) => {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                obj.innerHTML = end; // Garantizar valor final exacto
            }
        };
        window.requestAnimationFrame(step);
    };

    const updateHUD = (datos) => {
        lastAuditData = datos; // Guardar referencia para modales
        // Actualizar Nivel de Riesgo Visual
        riesgoDisplay.textContent = datos.resumen.nivel_riesgo;
        if (datos.resumen.nivel_riesgo === 'ALTO') {
            riesgoDisplay.classList.add('text-vortex-alert', 'text-shadow-alert', 'animate-pulse');
            riesgoDisplay.classList.remove('text-vortex-blue');
        } else {
            riesgoDisplay.classList.remove('text-vortex-alert', 'text-shadow-alert', 'animate-pulse');
            riesgoDisplay.classList.add('text-orange-400');
        }

        // Animación de números
        animateValue(valTotal, 0, datos.resumen.total_eventos, 1500);
        animateValue(valThreats, 0, datos.resumen.amenazas_criticas, 1500);
        animateValue(valBanned, 0, datos.resumen.ips_bloqueadas, 1500);

        // Opinion de Métricas Globales
        const panelMetricas = valTotal.closest('.data-panel');
        const oldLlmMetricas = panelMetricas.querySelectorAll('.llm-opinion');
        oldLlmMetricas.forEach(el => el.remove());

        if (datos.analisis_tactico && datos.analisis_tactico.llm_metricas) {
            setTimeout(() => {
                const div = document.createElement('div');
                div.className = "llm-opinion mt-4 p-2 border-l-2 border-vortex-alert bg-vortex-alert/10 text-[0.65rem] italic opacity-90 animate-fade-in";
                div.innerHTML = `V.O.R.T.E.X.: ${datos.analisis_tactico.llm_metricas}`;
                panelMetricas.appendChild(div);
            }, 1800);
        }

        // Actualizar Amenazas Frecuentes
        listThreats.innerHTML = '';
        datos.amenazas_frecuentes.forEach((amenaza, index) => {
            setTimeout(() => {
                const li = document.createElement('li');
                li.className = 'flex flex-col border-b border-vortex-blue/10 pb-2 animate-fade-in text-vortex-alert shrink-0 gap-1';
                li.innerHTML = `
                    <div class="flex justify-between items-center">
                        <span><span class="opacity-50 mr-2">[${(index + 1).toString().padStart(2, '0')}]</span> ${amenaza.tipo}</span>
                        <span class="font-bold opacity-80">${amenaza.count}</span>
                    </div>
                    ${amenaza.origen.length > 0 ? `<div class="text-[0.55rem] opacity-60 font-mono text-vortex-blue">⤷ ORIGEN: ${amenaza.origen.join(' | ')}</div>` : ''}
                `;
                listThreats.appendChild(li);
                if (index < 5) playBeep();
            }, Math.min(index * 100, 1000));
        });

        // Opinion de Vectores
        const panelVectores = listThreats.closest('.data-panel');
        const oldLlmVectores = panelVectores.querySelectorAll('.llm-opinion');
        oldLlmVectores.forEach(el => el.remove());

        if (datos.analisis_tactico && datos.analisis_tactico.llm_vectores) {
            setTimeout(() => {
                const div = document.createElement('div');
                div.className = "llm-opinion mt-4 p-2 border-l-2 border-vortex-alert bg-vortex-alert/10 text-[0.65rem] italic opacity-90 animate-fade-in";
                div.innerHTML = `V.O.R.T.E.X.: ${datos.analisis_tactico.llm_vectores}`;
                panelVectores.appendChild(div);
            }, 1800);
        }

        // Actualizar Top IPs
        listIps.innerHTML = '';
        datos.top_ips.forEach((ipData, index) => {
            setTimeout(() => {
                const li = document.createElement('li');
                li.className = 'flex justify-between items-center border-b border-vortex-blue/10 pb-1 animate-fade-in flex-wrap pr-1 shrink-0';
                li.innerHTML = `<span class="font-mono text-vortex-blue text-shadow-glow">${ipData[0]}</span> <span class="text-[0.65rem] border border-vortex-blue px-2 rounded-sm">${ipData[1]} req</span>`;
                listIps.appendChild(li);
            }, 1000 + Math.min(index * 50, 1000));
        });
        if (datos.analisis_tactico && datos.analisis_tactico.llm_ips) {
            setTimeout(() => {
                listIps.innerHTML += `<div class="mt-2 p-2 border-l-2 border-vortex-alert bg-vortex-alert/10 text-[0.65rem] italic opacity-90 animate-fade-in shrink-0">V.O.R.T.E.X.: ${datos.analisis_tactico.llm_ips}</div>`;
            }, 1800);
        }

        // Actualizar Top URIs
        listUris.innerHTML = '';
        datos.top_uris.forEach((uriData, index) => {
            setTimeout(() => {
                const li = document.createElement('li');
                li.className = 'flex justify-between items-center border-b border-vortex-blue/10 pb-1 animate-fade-in text-[0.65rem] pr-1 shrink-0';
                li.innerHTML = `<span class="truncate w-3/4 opacity-80" title="${uriData[0]}">${uriData[0]}</span> <span class="text-vortex-alert">${uriData[1]}</span>`;
                listUris.appendChild(li);
            }, 1500 + Math.min(index * 50, 1000));
        });
        if (datos.analisis_tactico && datos.analisis_tactico.llm_uris) {
            setTimeout(() => {
                listUris.innerHTML += `<div class="mt-2 p-2 border-l-2 border-vortex-alert bg-vortex-alert/10 text-[0.65rem] italic opacity-90 animate-fade-in">V.O.R.T.E.X.: ${datos.analisis_tactico.llm_uris}</div>`;
            }, 1800);
        }

        // Actualizar Tactical Insights
        const insightsBox = document.getElementById('box-insights');
        if (datos.analisis_tactico) {
            setTimeout(() => {
                insightsBox.innerHTML = '';

                // Mostrar vulnerabilidades
                datos.analisis_tactico.vulnerabilidades.forEach(vul => {
                    insightsBox.innerHTML += `<div class="mb-2 text-vortex-alert"><span class="font-bold">> RIESGO DETECTADO:</span><br>${vul}</div>`;
                });
                // Mostrar Recomendaciones
                datos.analisis_tactico.recomendaciones.forEach(rec => {
                    insightsBox.innerHTML += `<div class="mb-2 text-green-400"><span class="font-bold">> DIRECTIVA RECOMENDADA:</span><br>${rec}</div>`;
                });
                // Mostrar Advertencias
                datos.analisis_tactico.advertencias.forEach(adv => {
                    insightsBox.innerHTML += `<div class="mb-2 text-orange-400"><span class="font-bold">> AVISO (POSIBLE FP):</span><br>${adv}</div>`;
                });
            }, 1800);
        }

        // Actualizar Top OS
        const listOs = document.getElementById('list-os');
        if (listOs && datos.top_os) {
            listOs.innerHTML = '';
            datos.top_os.forEach((osData, index) => {
                setTimeout(() => {
                    const li = document.createElement('li');
                    li.className = "flex justify-between items-center bg-vortex-blue/10 px-2 py-1 rounded border border-vortex-blue/20 animate-fade-in text-vortex-blue/80 shrink-0";
                    li.innerHTML = `<span>${osData.label}</span> <span class="font-bold tabular-nums opacity-60">${osData.valor}</span>`;
                    listOs.appendChild(li);
                }, 1000 + Math.min(index * 50, 1000));
            });
        }

        // Actualizar Top Browsers
        const listBrowsers = document.getElementById('list-browsers');
        if (listBrowsers && datos.top_browsers) {
            listBrowsers.innerHTML = '';
            datos.top_browsers.forEach((navData, index) => {
                setTimeout(() => {
                    const li = document.createElement('li');
                    li.className = "flex justify-between items-center bg-vortex-blue/10 px-2 py-1 rounded border border-vortex-blue/20 animate-fade-in text-vortex-blue/80 shrink-0";
                    li.innerHTML = `<span>${navData.label}</span> <span class="font-bold tabular-nums opacity-60">${navData.valor}</span>`;
                    listBrowsers.appendChild(li);
                }, 1000 + Math.min(index * 50, 1000));
            });
        }

        // Opinion de OS/ENTORNOS
        const parentOsNav = document.getElementById('list-browsers').parentElement.parentElement;
        const oldLlmOs = parentOsNav.querySelector('.llm-opinion');
        if (oldLlmOs) oldLlmOs.remove();

        if (datos.analisis_tactico && datos.analisis_tactico.llm_os) {
            setTimeout(() => {
                const div = document.createElement('div');
                div.className = "llm-opinion mt-4 p-2 border-l-2 border-vortex-alert bg-vortex-alert/10 text-[0.65rem] italic opacity-90 animate-fade-in";
                div.innerHTML = `V.O.R.T.E.X.: ${datos.analisis_tactico.llm_os}`;
                parentOsNav.appendChild(div);
            }, 1800);
        }

        // Actualizar Informe Ejecutivo
        const textExecutive = document.getElementById('text-executive');
        if (datos.informe_ejecutivo && textExecutive) {
            textExecutive.innerHTML = '';
            let i = 0;
            const typingInterval = setInterval(() => {
                if (i < datos.informe_ejecutivo.length) {
                    textExecutive.innerHTML += datos.informe_ejecutivo.charAt(i);
                    i++;
                } else {
                    clearInterval(typingInterval);
                }
            }, 30);
        }

        // Actualizar Gráficos Chart.js
        if (trafficChartInstance && threatChartInstance && datos.heuristicas_grafico) {
            let trafficData = [datos.resumen.total_eventos - datos.resumen.ips_bloqueadas, datos.resumen.ips_bloqueadas];
            trafficChartInstance.data.datasets[0].data = trafficData;
            trafficChartInstance.update();

            let labelsThreats = datos.heuristicas_grafico.map(h => h.categoria);
            let dataThreats = datos.heuristicas_grafico.map(h => h.valor);
            threatChartInstance.data.labels = labelsThreats;
            threatChartInstance.data.datasets[0].data = dataThreats;
            threatChartInstance.update();
        }

        // Simular logs entrando en la terminal
        setTimeout(() => {
            datos.logs_recientes.forEach((log, index) => {
                setTimeout(() => {
                    addTerminalLog(`DETECTADO: ${log.tipo} IP: ${log.ip} -> URI: ${log.uri}`, true);
                    if (log.baneo !== 'Ninguno') {
                        addTerminalLog(`> ACCIÓN: IP BANEADA POR ${log.baneo}`, false);
                    }
                    playBeep();
                }, index * 800);
            });

            setTimeout(() => {
                addTerminalLog(">> ANÁLISIS COMPLETADO. SISTEMAS ESTABILIZADOS.");
                statusText.textContent = 'STANDBY';
                statusText.className = 'text-sm font-bold text-vortex-blue animate-pulse';

                // Activar eventos de lectura por voz
                const bindPlayButton = (panelId, textFn) => {
                    const el = document.getElementById(panelId);
                    if (!el) return;
                    const panel = el.closest('.data-panel');
                    if (!panel) return;
                    const btn = panel.querySelector('.vortex-btn-play');
                    if (!btn) return;
                    btn.onclick = (e) => {
                        e.stopPropagation();
                        vortexInterrupt(textFn());
                    };
                };

                bindPlayButton('panel-executive', () => datos.informe_ejecutivo);
                bindPlayButton('val-total', () => datos.analisis_tactico.llm_metricas || "Métricas globales cargadas.");
                bindPlayButton('list-threats', () => datos.analisis_tactico.llm_vectores || "Vectores analizados.");
                bindPlayButton('box-insights', () => "Insights estratégicos generados por V.O.R.T.E.X.");
                bindPlayButton('list-ips', () => datos.analisis_tactico.llm_ips || "Agentes hostiles identificados.");
                bindPlayButton('list-os', () => datos.analisis_tactico.llm_os || "Entornos de ejecución determinados.");
                bindPlayButton('list-uris', () => datos.analisis_tactico.llm_uris || "Objetivos de ataque localizados.");

            }, datos.logs_recientes.length * 800 + 500);
        }, 2000);
    };

    let isProcessing = true;
    let isLlmReady = false;

    const pollLlmStatus = async () => {
        try {
            const status = await eel.check_llm_status()();
            if (status && !isLlmReady) {
                isLlmReady = true;
                resetUploadState("Arrastra archivo .log aquí o click");
                addTerminalLog(">> RED NEURONAL LLM CENTRAL LISTA.");
                vortexSpeak("Sistemas generativos en línea. Estoy listo para procesar los registros cuando usted lo indique, Kevscl.");
            } else if (!status) {
                setTimeout(pollLlmStatus, 2000);
            }
        } catch (e) {
            setTimeout(pollLlmStatus, 2000);
        }
    };

    const resetUploadState = (text = "Arrastra archivo .log aquí o click") => {
        if (!isLlmReady) {
            dropText.textContent = "CARGANDO IA NEURONAL...";
            dropZone.classList.add('opacity-50', 'cursor-wait');
            isProcessing = true;
        } else {
            dropText.textContent = text;
            dropZone.classList.remove('opacity-50', 'cursor-not-allowed', 'cursor-wait', 'bg-vortex-blue/20', 'border-vortex-blue');
            isProcessing = false;
        }
        fileInput.value = '';
    };

    const procesarArchivo = (file) => {
        if (!file || isProcessing) return;

        isProcessing = true;
        playBeep();

        dropText.textContent = 'Procesando...';
        dropZone.classList.add('opacity-50', 'cursor-not-allowed');
        statusText.textContent = 'PROCESSING';
        statusText.className = 'text-sm font-bold text-orange-400 animate-pulse';

        addTerminalLog(">> SISTEMA V.O.R.T.E.X. INICIADO.");
        addTerminalLog(`>> CARGANDO ARCHIVO TÁCTICO: ${file.name}`);
        vortexInterrupt("He recibido el archivo de registro. Transfiriendo datos al módulo analítico principal.");

        const reader = new FileReader();
        reader.onload = async (e) => {
            const contenido = e.target.result;
            addTerminalLog(">> LECTURA COMPLETADA. INICIANDO ESCÁNER DE AMENAZAS...");
            vortexSpeak("Lectura completada. Ejecutando escáner heurístico.");

            try {
                const data = await eel.analizar_logs(contenido)();
                if (data.error) {
                    addTerminalLog(`>> ERROR: ${data.error}`, true);
                    resetUploadState("REINTENTAR");
                    return;
                }
                setTimeout(() => {
                    updateHUD(data);
                    resetUploadState("Actualizar / Cargar Otro");
                    if (data.informe_ejecutivo) vortexSpeak(data.informe_ejecutivo);
                }, 1000);
            } catch (err) {
                addTerminalLog(">> ERROR DE CONEXIÓN AL NÚCLEO.", true);
                resetUploadState("REINTENTAR");
            }
        };
        reader.readAsText(file);
    };

    fileInput.addEventListener('change', (e) => { if (e.target.files.length > 0) procesarArchivo(e.target.files[0]); });
    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('bg-vortex-blue/20', 'border-vortex-blue'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('bg-vortex-blue/20', 'border-vortex-blue'));
    dropZone.addEventListener('drop', (e) => { e.preventDefault(); dropZone.classList.remove('bg-vortex-blue/20', 'border-vortex-blue'); if (e.dataTransfer.files.length > 0) procesarArchivo(e.dataTransfer.files[0]); });

    // YouTube API
    const tag = document.createElement('script');
    tag.src = "https://www.youtube.com/iframe_api";
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

    let ytPlayer = null;
    let baseIsYtReady = false;
    window.onYouTubeIframeAPIReady = () => baseIsYtReady = true;

    const extractYtId = (url) => {
        const match = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/);
        return (match && match[2].length === 11) ? match[2] : null;
    };
    const extractPlaylistId = (url) => {
        const match = /[&?]list=([^&]+)/i.exec(url);
        return match ? match[1] : null;
    };

    const ytInput = document.getElementById('yt-input');
    const ytSelect = document.getElementById('yt-select');
    const ytStatus = document.getElementById('yt-status');
    const ytVol = document.getElementById('yt-volumen');
    const ytBtnPlay = document.getElementById('yt-btn-play');
    const ytBtnPause = document.getElementById('yt-btn-pause');
    const ytSearchInput = document.getElementById('yt-search-input');
    const ytBtnSearch = document.getElementById('yt-btn-search');

    if (ytBtnSearch) {
        ytBtnSearch.addEventListener('click', async () => {
            const query = ytSearchInput.value.trim();
            if (!query) return;
            ytStatus.textContent = 'BUSCANDO...';
            try {
                const results = await eel.search_youtube(query)();
                ytSelect.innerHTML = '<option value="">Resultados...</option>';
                if (results && results.length > 0) {
                    results.forEach(res => {
                        const opt = document.createElement('option');
                        opt.value = `https://www.youtube.com/watch?v=${res.videoId}`;
                        opt.textContent = `${res.title} (${res.author})`;
                        ytSelect.appendChild(opt);
                    });
                    ytSelect.classList.remove('hidden');
                    ytStatus.textContent = 'LISTO';
                } else {
                    ytStatus.textContent = 'SIN RESULTADOS';
                }
            } catch (err) { ytStatus.textContent = 'ERROR'; }
        });
    }

    if (ytSelect && ytInput) {
        ytSelect.addEventListener('change', (e) => { if (e.target.value) ytInput.value = e.target.value; });
    }

    if (ytBtnPlay) {
        ytBtnPlay.addEventListener('click', () => {
            if (!baseIsYtReady) return;
            let url = ytInput ? ytInput.value.trim() : '';
            if (!url && ytSelect && ytSelect.value) url = ytSelect.value;
            if (!url) {
                if (ytPlayer && typeof ytPlayer.playVideo === 'function') ytPlayer.playVideo();
                return;
            }
            const videoId = extractYtId(url);
            const playlistId = extractPlaylistId(url);

            if (!ytPlayer) {
                ytStatus.textContent = 'CONNECTING...';
                ytPlayer = new YT.Player('yt-player-container', {
                    height: '0', width: '0',
                    videoId: playlistId ? '' : videoId,
                    playerVars: { 'autoplay': 1, 'controls': 0, 'rel': 0 },
                    events: {
                        'onReady': (event) => { event.target.setVolume(ytVol ? ytVol.value : 30); event.target.playVideo(); ytStatus.textContent = 'STREAMING ONLINE'; },
                        'onStateChange': (event) => { if (event.data === YT.PlayerState.PLAYING) ytStatus.textContent = 'PLAYING...'; else if (event.data === YT.PlayerState.PAUSED) ytStatus.textContent = 'PAUSED'; },
                        'onError': () => ytStatus.textContent = 'SIGNAL LOST'
                    }
                });
            } else {
                if (playlistId) ytPlayer.loadPlaylist({ list: playlistId });
                else if (videoId) ytPlayer.loadVideoById(videoId);
                else ytPlayer.playVideo();
            }
        });
    }

    if (ytBtnPause) ytBtnPause.addEventListener('click', () => { if (ytPlayer && typeof ytPlayer.pauseVideo === 'function') ytPlayer.pauseVideo(); });
    if (ytVol) ytVol.addEventListener('input', (e) => { if (ytPlayer && typeof ytPlayer.setVolume === 'function') ytPlayer.setVolume(e.target.value); });
    // --- MODAL DETALLE TÁCTICO ---
    const modal = document.getElementById('tactical-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalViewList = document.getElementById('modal-view-list');
    const modalViewChart = document.getElementById('modal-view-chart');
    const modalClose = document.getElementById('modal-close');
    const modalTabs = document.querySelectorAll('.modal-tab-btn');

    let modalChartInstance = null;
    let currentModalData = null;
    let currentPanelId = null;
    let currentPage = 1;
    const pageSize = 10;

    // Paginación Dashboard
    let dashboardPages = { ips: 1, uris: 1 };
    const dashboardPageSize = 5;

    const openTacticalDetail = (panelId) => {
        currentPanelId = panelId;
        currentModalData = lastAuditData;
        if (!currentModalData) return;

        modal.classList.add('active');
        vortexSpeak(`Abriendo vista expandida del panel ${panelId}.`);

        switchModalView('list');
        renderModalContent(panelId);
    };

    const switchModalView = (view) => {
        modalTabs.forEach(btn => {
            if (btn.dataset.view === view) btn.classList.add('active');
            else btn.classList.remove('active');
        });

        if (view === 'list') {
            modalViewList.classList.remove('hidden');
            modalViewChart.classList.add('hidden');
        } else {
            modalViewList.classList.add('hidden');
            modalViewChart.classList.remove('hidden');
            renderModalChart();
        }
    };

    const renderModalContent = (panelId) => {
        modalViewList.innerHTML = '';
        let title = "DETALLE TÁCTICO";
        let conclusion = "V.O.R.T.E.X. PROCESANDO INTELIGENCIA... [ESPERE]";
        let listHtml = "";

        const getGeoHint = (ip) => {
            if (ip.startsWith('207.')) return 'USA_EAST';
            if (ip.startsWith('192.') || ip.startsWith('10.')) return 'LOCAL_NETWORK';
            if (ip.startsWith('45.')) return 'EUROPE_CENTRAL';
            if (ip.startsWith('185.')) return 'RUSSIA_EXIT_NODE';
            return 'UNKNOWN_REGION';
        };

        switch (panelId) {
            case 'metricas':
                title = "MÉTRICAS GLOBALES_HD";
                conclusion = currentModalData.analisis_tactico.llm_metricas;
                listHtml = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                        <div class="p-6 border border-vortex-blue/20 bg-vortex-blue/5">
                            <h4 class="text-vortex-blue mb-4 tracking-widest text-lg border-b border-vortex-blue/10 pb-2">DATOS DE AUDITORÍA</h4>
                            <ul class="flex flex-col gap-4 text-xl font-mono">
                                <li>TOTAL EVENTOS: <span class="float-right text-gray-400">${currentModalData.resumen.total_eventos}</span></li>
                                <li>AMENAZAS CRÍTICAS: <span class="float-right text-vortex-alert">${currentModalData.resumen.amenazas_criticas}</span></li>
                                <li>IPS BLOQUEADAS: <span class="float-right text-orange-400">${currentModalData.resumen.ips_bloqueadas}</span></li>
                                <li>NIVEL DE RIESGO: <span class="float-right font-bold ${currentModalData.resumen.nivel_riesgo === 'ALTO' ? 'text-vortex-alert' : 'text-orange-400'}">${currentModalData.resumen.nivel_riesgo}</span></li>
                            </ul>
                        </div>
                        <div class="p-6 border border-vortex-blue/20 bg-vortex-blue/5">
                            <h4 class="text-vortex-blue mb-4 tracking-widest text-lg border-b border-vortex-blue/10 pb-2">DISTRIBUCIÓN DE SEGURIDAD</h4>
                            <p class="text-[0.65rem] opacity-60 mb-2 uppercase">Eventos procesados por el motor heurístico v2.</p>
                            <div class="flex flex-col gap-2">
                                <div class="bg-vortex-blue/10 p-2 border border-vortex-blue/20">ACCESO AUTORIZADO: ${currentModalData.resumen.total_eventos - currentModalData.resumen.ips_bloqueadas}</div>
                                <div class="bg-vortex-alert/10 p-2 border border-vortex-alert/20">AGENTES NEUTRALIZADOS: ${currentModalData.resumen.ips_bloqueadas}</div>
                            </div>
                        </div>
                    </div>
                `;
                break;
            case 'vectores':
                title = "VECTORES DE AMENAZA_HD";
                conclusion = currentModalData.analisis_tactico.llm_vectores;
                const totalVectores = currentModalData.amenazas_frecuentes.length;
                const totalPagesVec = Math.ceil(totalVectores / pageSize);
                const startVec = (currentPage - 1) * pageSize;
                const pagedVectores = currentModalData.amenazas_frecuentes.slice(startVec, startVec + pageSize);

                listHtml = `
                    <div class="flex flex-col gap-4 mb-8">
                        ${pagedVectores.map((am, i) => `
                            <div class="p-4 border border-vortex-alert/30 bg-vortex-alert/5 group hover:bg-vortex-alert/10 transition-all">
                                <div class="flex justify-between items-center mb-2">
                                    <span class="text-lg font-bold text-vortex-alert text-shadow-alert"><span class="opacity-40 font-mono">${(startVec + i + 1).toString().padStart(2, '0')}</span> ${am.tipo}</span>
                                    <span class="text-3xl text-vortex-alert font-mono opacity-80">${am.count}</span>
                                </div>
                                <div class="flex flex-wrap gap-2 text-[0.6rem] font-mono border-t border-vortex-alert/10 pt-2">
                                    ${am.origen.length > 0 ? am.origen.map(ip => `<span class="text-vortex-blue border border-vortex-blue/20 px-2 py-0.5">⤷ ${ip}</span>`).join('') : '<span class="opacity-40">SIN IPS ESPECÍFICAS</span>'}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="vortex-pagination flex justify-center items-center gap-6 mb-8 border-y border-vortex-alert/10 py-4">
                        <button class="pag-btn prev border border-vortex-alert/40 px-4 py-1 text-xs hover:bg-vortex-alert/20 disabled:opacity-20 disabled:pointer-events-none" ${currentPage === 1 ? 'disabled' : ''}>[ ANTERIOR ]</button>
                        <span class="text-[0.7rem] font-mono tracking-widest text-vortex-alert/60">PAGE: ${currentPage} / ${totalPagesVec}</span>
                        <button class="pag-btn next border border-vortex-alert/40 px-4 py-1 text-xs hover:bg-vortex-alert/20 disabled:opacity-20 disabled:pointer-events-none" ${currentPage === totalPagesVec ? 'disabled' : ''}>[ SIGUIENTE ]</button>
                    </div>
                `;
                break;
            case 'ips':
                title = "AGENTES HOSTILES_FULL_LIST";
                conclusion = currentModalData.analisis_tactico.llm_ips;
                listHtml = '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">';
                currentModalData.top_ips.forEach(ip => {
                    listHtml += `
                        <div class="p-4 border border-vortex-blue/30 bg-vortex-blue/10 flex flex-col gap-2 font-mono group hover:border-vortex-blue transition-all">
                            <div class="flex justify-between items-center">
                                <span class="text-lg text-vortex-blue font-bold">${ip[0]}</span>
                                <span class="bg-vortex-blue text-black text-[0.6rem] px-2 font-bold py-0.5 animate-pulse">BANNED</span>
                            </div>
                            <div class="text-[0.65rem] border-t border-white/5 pt-2 flex justify-between">
                                <span class="opacity-40">PROCEDENCIA:</span>
                                <span class="text-vortex-blue">${getGeoHint(ip[0])}</span>
                            </div>
                            <div class="text-[0.65rem] opacity-60 flex justify-between">
                                <span>INTENTOS AGRESIVOS:</span>
                                <span class="text-white">${ip[1]}</span>
                            </div>
                        </div>
                    `;
                });
                listHtml += '</div>';
                break;
            case 'entornos':
                title = "SISTEMAS Y NAVEGADORES_TAB";
                conclusion = currentModalData.analisis_tactico.llm_os;
                listHtml = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                        <div class="p-6 border border-vortex-blue/20 bg-vortex-dark/40 backdrop-blur-md">
                            <h4 class="text-vortex-blue border-b border-vortex-blue/30 mb-6 pb-2 tracking-[0.2em] font-bold">OS_DISTRIBUTION_STREAM</h4>
                            <div class="flex flex-col gap-3">
                                ${currentModalData.top_os.map(os => `
                                    <div class="flex justify-between items-center p-3 bg-vortex-blue/5 border-l-2 border-vortex-blue/40 group hover:bg-vortex-blue/10">
                                        <span class="font-mono text-sm">${os.label}</span>
                                        <b class="text-lg text-vortex-blue">${os.valor}</b>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        <div class="p-6 border border-vortex-blue/20 bg-vortex-dark/40 backdrop-blur-md">
                            <h4 class="text-vortex-blue border-b border-vortex-blue/30 mb-6 pb-2 tracking-[0.2em] font-bold">CLIENT_AGENT_FINGERPRINT</h4>
                            <div class="flex flex-col gap-3">
                                ${currentModalData.top_browsers.map(br => `
                                    <div class="flex justify-between items-center p-3 bg-vortex-blue/5 border-l-2 border-vortex-blue/40 group hover:bg-vortex-blue/10">
                                        <span class="font-mono text-sm">${br.label}</span>
                                        <b class="text-lg text-vortex-blue">${br.valor}</b>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                `;
                break;
            case 'uris':
                title = "OBJETIVOS DE ACCESO_SCAN";
                conclusion = currentModalData.analisis_tactico.llm_uris;
                const totalUris = currentModalData.top_uris.length;
                const totalPages = Math.ceil(totalUris / pageSize);
                const start = (currentPage - 1) * pageSize;
                const pagedUris = currentModalData.top_uris.slice(start, start + pageSize);

                listHtml = `
                    <div class="flex flex-col gap-2 mb-8">
                        ${pagedUris.map((uri, i) => `
                            <div class="p-3 border-b border-vortex-blue/10 flex justify-between items-center gap-4 font-mono group hover:bg-vortex-blue/5">
                                <div class="flex items-center gap-3">
                                    <span class="text-[0.6rem] opacity-30">${(start + i + 1).toString().padStart(2, '0')}</span>
                                    <span class="truncate text-vortex-blue max-w-2xl">${uri[0]}</span>
                                </div>
                                <span class="text-vortex-alert font-bold bg-vortex-alert/10 px-3 py-1 text-sm border border-vortex-alert/20">${uri[1]} HITS</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="vortex-pagination flex justify-center items-center gap-6 mb-8 border-y border-vortex-blue/10 py-4">
                        <button class="pag-btn prev border border-vortex-blue/40 px-4 py-1 text-xs hover:bg-vortex-blue/20 disabled:opacity-20 disabled:pointer-events-none" ${currentPage === 1 ? 'disabled' : ''}>[ ANTERIOR ]</button>
                        <span class="text-[0.7rem] font-mono tracking-widest text-vortex-blue/60">PAGE: ${currentPage} / ${totalPages}</span>
                        <button class="pag-btn next border border-vortex-blue/40 px-4 py-1 text-xs hover:bg-vortex-blue/20 disabled:opacity-20 disabled:pointer-events-none" ${currentPage === totalPages ? 'disabled' : ''}>[ SIGUIENTE ]</button>
                    </div>
                `;
                break;
        }

        modalViewList.innerHTML = `
            ${listHtml}
            <div class="mt-12 p-8 border border-orange-400/30 bg-orange-400/5 relative overflow-visible animate-fade-in group">
                <div class="absolute top-0 right-0 p-2 text-[0.5rem] opacity-20 font-bold">V.O.R.T.E.X_INTEL_MODULE // AT-X02</div>
                <h4 class="text-orange-400 mb-6 tracking-[0.4em] font-bold text-sm flex items-center gap-3">
                    <span class="w-3 h-3 bg-orange-400 animate-pulse rounded-full shadow-[0_0_10px_#fb923c]"></span>
                    REPORT_INTEL_DE_ORIGEN_Y_HALLAZGO
                </h4>
                <div class="bg-black/40 p-6 border-l-4 border-orange-400/60 mb-6">
                    <p class="text-gray-100 leading-relaxed text-xl font-mono">${conclusion}</p>
                </div>
                <div class="mt-6 flex justify-between items-center bg-vortex-dark/60 p-4 border border-white/5">
                    <div class="text-[0.65rem] opacity-50 font-mono leading-tight">
                        <span class="text-orange-400 font-bold">[!] DATA SOURCE:</span> security_audit.log :: ${new Date().toLocaleTimeString()}<br>
                        <span class="text-orange-400 font-bold">[!] METHOD:</span> Deep Heuristic Neural Engine v3.1 (Tactical Mode)<br>
                        <span class="text-orange-400 font-bold">[!] INTEGRITY:</span> 99.8% Analysis Confidence
                    </div>
                    <button class="vortex-btn-play-modal border-2 border-orange-400/50 text-orange-400 px-6 py-3 text-sm hover:bg-orange-400 hover:text-black transition-all font-black tracking-widest bg-orange-400/5">
                        ▶ REPRODUCIR INFORME TÁCTICO
                    </button>
                </div>
            </div>
        `;

        // Listeners Paginación
        const prevBtn = modalViewList.querySelector('.pag-btn.prev');
        const nextBtn = modalViewList.querySelector('.pag-btn.next');
        if (prevBtn) prevBtn.onclick = () => { currentPage--; renderModalContent(panelId); };
        if (nextBtn) nextBtn.onclick = () => { currentPage++; renderModalContent(panelId); };

        const playBtn = modalViewList.querySelector('.vortex-btn-play-modal');
        if (playBtn) playBtn.onclick = () => vortexInterrupt(conclusion);

        modalTitle.textContent = title;
    };

    const renderModalChart = () => {
        if (modalChartInstance) modalChartInstance.destroy();
        const ctx = document.getElementById('modalChart').getContext('2d');
        let type = 'bar';
        let labels = [];
        let data = [];
        let label = "VALORES";
        let color = 'rgba(0, 210, 255, 0.6)';
        let borderColor = '#00d2ff';

        if (currentPanelId === 'metricas') {
            type = 'pie';
            labels = ['Normal', 'Bloqueado'];
            data = [currentModalData.resumen.total_eventos - currentModalData.resumen.ips_bloqueadas, currentModalData.resumen.ips_bloqueadas];
            color = ['rgba(0, 210, 255, 0.6)', 'rgba(255, 0, 60, 0.6)'];
            borderColor = ['#00d2ff', '#ff003c'];
        } else if (currentPanelId === 'vectores') {
            labels = currentModalData.heuristicas_grafico.map(h => h.categoria);
            data = currentModalData.heuristicas_grafico.map(h => h.valor);
            label = "FRECUENCIA DE ATAQUE";
            color = 'rgba(255, 0, 60, 0.6)';
            borderColor = '#ff003c';
        } else if (currentPanelId === 'ips') {
            labels = currentModalData.top_ips.map(i => i[0]);
            data = currentModalData.top_ips.map(i => i[1]);
            label = "PETICIONES POR IP";
        } else if (currentPanelId === 'entornos') {
            const osLabels = currentModalData.top_os.map(o => `[OS] ${o.label}`);
            const brLabels = currentModalData.top_browsers.map(b => `[BR] ${b.label}`);
            labels = [...osLabels, ...brLabels];
            const osData = currentModalData.top_os.map(o => o.valor);
            const brData = currentModalData.top_browsers.map(b => b.valor);
            data = [...osData, ...brData];
            label = "DISTRIBUCIÓN DE ENTORNOS (OS & BROWSERS)";
            // Colores duales
            color = labels.map(l => l.startsWith('[OS]') ? 'rgba(0, 210, 255, 0.6)' : 'rgba(147, 51, 234, 0.6)');
            borderColor = labels.map(l => l.startsWith('[OS]') ? '#00d2ff' : '#a855f7');
        } else if (currentPanelId === 'uris') {
            labels = currentModalData.top_uris.map(u => u[0].substring(0, 20));
            data = currentModalData.top_uris.map(u => u[1]);
            label = "HITS POR RUTA";
        }

        modalChartInstance = new Chart(ctx, {
            type: type,
            data: {
                labels: labels,
                datasets: [{
                    label: label,
                    data: data,
                    backgroundColor: color,
                    borderColor: borderColor,
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#00d2ff', font: { family: 'Share Tech Mono' } } },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                let lbl = context.dataset.label || '';
                                if (lbl) lbl += ': ';
                                const val = context.parsed.y !== undefined ? context.parsed.y : context.parsed;
                                lbl += val;
                                return lbl;
                            },
                            afterLabel: function (context) {
                                let items = [];
                                if (currentPanelId === 'vectores') {
                                    const threat = currentModalData.heuristicas_grafico.find(h => h.categoria === context.label);
                                    if (threat && threat.detalles) items = threat.detalles;
                                } else if (currentPanelId === 'entornos') {
                                    const rawLabel = context.label.replace('[OS] ', '').replace('[BR] ', '');
                                    const source = context.label.startsWith('[OS]') ? currentModalData.top_os : currentModalData.top_browsers;
                                    const entry = source.find(e => e.label === rawLabel);
                                    if (entry && entry.detalles) items = entry.detalles;
                                }

                                if (items.length > 0) {
                                    return ['TOP AGENTES ORIGEN:', ...items.map(ip => ` > ${ip}`)];
                                }
                                return null;
                            }
                        },
                        backgroundColor: 'rgba(0, 5, 20, 0.9)',
                        titleFont: { family: 'Share Tech Mono', size: 14 },
                        bodyFont: { family: 'Share Tech Mono', size: 12 },
                        borderColor: '#ff003c',
                        borderWidth: 1
                    }
                },
                scales: type !== 'pie' ? {
                    y: { grid: { color: 'rgba(0, 210, 255, 0.1)' }, ticks: { color: '#00d2ff' } },
                    x: { grid: { color: 'rgba(0, 210, 255, 0.1)' }, ticks: { color: '#00d2ff' } }
                } : {}
            }
        });
    };

    modalClose.onclick = () => {
        modal.classList.remove('active');
        if (modalChartInstance) modalChartInstance.destroy();
    };

    modalTabs.forEach(btn => {
        btn.onclick = () => switchModalView(btn.dataset.view);
    });

    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('vortex-btn-detail')) {
            const panelId = e.target.dataset.panel;
            openTacticalDetail(panelId);
        }
    });
});


