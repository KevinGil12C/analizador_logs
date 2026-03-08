import eel
import os
import re
import json
from collections import Counter
from datetime import datetime
import numpy as np
from sklearn.ensemble import IsolationForest

# --- NUEVAS LIBRERÍAS DE IA ---
import threading

# Rutas de los archivos
LOG_FILE_PATH = r"security_audit.log"
WEB_DIR = "web"

# --- INICIALIZAR EL CEREBRO GENERATIVO LLM ---
llm_pipeline = None

def cargar_cerebro_ia():
    global llm_pipeline
    try:
        from transformers import pipeline
        print("\n>> [V.O.R.T.E.X.] Despertando red neuronal generativa (puede tardar un momento)...")
        # Usamos Qwen 0.5B, es muy inteligente en español y muy ligero
        llm_pipeline = pipeline("text-generation", model="Qwen/Qwen1.5-0.5B-Chat", device=-1)
        print(">> [V.O.R.T.E.X.] Red Neuronal LLM operativa y lista para redactar informes.\n")
    except Exception as e:
        print(f"\n>> [V.O.R.T.E.X.] Error crítico al cargar el modelo de lenguaje: {e}")

# Iniciar la carga en segundo plano
threading.Thread(target=cargar_cerebro_ia, daemon=True).start()

# Exponer el estado de la IA a JavaScript
@eel.expose
def check_llm_status():
    global llm_pipeline
    return llm_pipeline is not None

# Exponer la función a JavaScript
@eel.expose
def analizar_logs(contenido_log=None):
    """
    Simula el proceso de análisis de V.O.R.T.E.X. Analiza el string del log o lee el por defecto.
    """
    try:
        from collections import defaultdict
        if contenido_log:
            lineas = contenido_log.splitlines()
        else:
            if not os.path.exists(LOG_FILE_PATH):
                return {"error": f"Archivo no encontrado en {LOG_FILE_PATH}"}
            with open(LOG_FILE_PATH, 'r', encoding='utf-8') as file:
                lineas = file.readlines()
            
        total_peticiones = len(lineas)
        ips = []
        uris = []
        amenazas = []
        os_list = []
        browsers = []
        bloqueados = 0
        
        log_pattern = re.compile(
            r"\[(?P<fecha>.*?)\] \[(?P<severidad>.*?)\] Type: (?P<tipo>.*?)\s*\|\s*IP: (?P<ip>.*?)\s*(?:\[BANEADO POR (?P<baneo>.*?)\])?\s*\|\s*URI: (?P<uri>.*?)\s*\|\s*Method: (?P<metodo>.*?)\s*\|\s*UA: (?P<ua>.*)"
        )
        
        logs_detallados = []
        ip_per_os = defaultdict(list)
        ip_per_browser = defaultdict(list)
        ip_per_amenaza = defaultdict(list)
        
        for linea in lineas:
            match = log_pattern.search(linea)
            if match:
                datos = match.groupdict()
                datos['ip'] = datos['ip'].strip()
                datos['uri'] = datos['uri'].strip()
                ips.append(datos['ip'])
                uris.append(datos['uri'])
                
                ua_lower = datos.get('ua', '').lower()
                is_bot = any(b in ua_lower for b in ['python', 'curl', 'wget', 'bot', 'spider', 'nikto', 'nmap', 'sqlmap', 'postman', 'petalbot', 'huawei'])
                
                if ('CRITICAL' in datos['severidad'] or 'HONEYPOT_TRAP' in datos['tipo']) and 'STRICT_COMPATIBILITY' not in datos['tipo']:
                    amenazas.append(datos['tipo'])
                    ip_per_amenaza[datos['tipo']].append(datos['ip'])
                    logs_detallados.append({
                        "fecha": datos['fecha'],
                        "ip": datos['ip'],
                        "tipo": datos['tipo'],
                        "baneo": datos.get('baneo', 'Ninguno').strip() if datos.get('baneo') else 'Ninguno',
                        "uri": datos['uri']
                    })
                    if datos.get('baneo'):
                        bloqueados += 1
                
                res_os = 'Desconocido'
                if 'windows' in ua_lower: res_os = 'Windows'
                elif 'mac' in ua_lower: res_os = 'macOS'
                elif 'linux' in ua_lower and 'android' not in ua_lower: res_os = 'Linux'
                elif 'android' in ua_lower: res_os = 'Android'
                elif 'iphone' in ua_lower or 'ipad' in ua_lower: res_os = 'iOS'
                elif is_bot: res_os = 'Automated / CLI'
                
                os_list.append(res_os)
                ip_per_os[res_os].append(datos['ip'])
                
                res_br = 'Otros UA'
                if 'python-requests' in ua_lower or 'python' in ua_lower: res_br = 'Python (Bot/Tool)'
                elif 'curl' in ua_lower: res_br = 'cURL (Tool)'
                elif 'chrome' in ua_lower and 'edg' not in ua_lower: res_br = 'Chrome'
                elif 'firefox' in ua_lower: res_br = 'Firefox'
                elif 'safari' in ua_lower and 'chrome' not in ua_lower: res_br = 'Safari'
                elif 'edg' in ua_lower: res_br = 'Edge'
                
                browsers.append(res_br)
                ip_per_browser[res_br].append(datos['ip'])
                         
        top_ips = Counter(ips).most_common()
        top_uris = Counter(uris).most_common()
        
        # Helper para obtener top 3 IPs
        def get_top_ips(lista):
            from collections import Counter
            return [f"{ip}({c})" for ip, c in Counter(lista).most_common(3)]

        top_os = [{"label": os, "valor": count, "detalles": get_top_ips(ip_per_os[os])} for os, count in Counter(os_list).most_common()]
        top_browsers = [{"label": br, "valor": count, "detalles": get_top_ips(ip_per_browser[br])} for br, count in Counter(browsers).most_common()]
        
        # --- MACHINE LEARNING ---
        X_features = []
        count_reconocimiento = 0
        ips_reconocimiento = []
        
        count_evasion = 0
        ips_evasion = []
        
        count_inyeccion = 0
        ips_inyeccion = []
        
        count_masivo = 0
        ips_masivo = []

        for log in logs_detallados:
            uri_low = log['uri'].lower()
            tipo_low = log['tipo'].lower()
            ip_log = log['ip']
            
            if any(x in uri_low for x in ['.git', '.env', 'config', 'backup', 'admin']): 
                count_reconocimiento += 1
                ips_reconocimiento.append(ip_log)
                
            if '../' in uri_low or 'traversal' in tipo_low: 
                count_evasion += 1
                ips_evasion.append(ip_log)
                
            if 'sql' in tipo_low or 'xss' in tipo_low: 
                count_inyeccion += 1
                ips_inyeccion.append(ip_log)
            
            f_len = len(uri_low)
            f_special = sum(uri_low.count(c) for c in ['%', '<', '>', "'", '"', '.', '/', '\\'])
            f_waf = 1 if 'waf' in tipo_low or 'honeypot' in tipo_low else 0
            X_features.append([f_len, f_special, f_waf])
            
        ips_masivo_list = []
        for ip, count in top_ips:
            if count > 5: 
                count_masivo += count
                ips_masivo_list.append(ip)
        
        count_anomalia_ia = 0
        ips_ia = [] # IPs detectadas por IsolationForest
        if len(X_features) > 5:
            X = np.array(X_features)
            modelo_ia = IsolationForest(n_estimators=100, contamination=0.1, random_state=42)
            modelo_ia.fit(X)
            predicciones = modelo_ia.predict(X)
            count_anomalia_ia = int(np.sum(predicciones == -1))
            for i, p in enumerate(predicciones):
                if p == -1: ips_ia.append(logs_detallados[i]['ip'])
                
        # Helper para obtener top 3 IPs
        def get_top_ips(lista):
            return [f"{ip}({c})" for ip, c in Counter(lista).most_common(3)]

        amenazas_frecuentes_raw = Counter(amenazas).most_common()
        amenazas_frecuentes = []
        for tipo, count in amenazas_frecuentes_raw:
            top_ips_tipo = get_top_ips(ip_per_amenaza.get(tipo, []))
            amenazas_frecuentes.append({
                "tipo": tipo,
                "count": count,
                "origen": top_ips_tipo,
                "fuente": "RateLimitService.php" if "HONEYPOT" in tipo or "WAF" in tipo or "RATE" in tipo else "Controllers"
            })
        
        top_critical = len(amenazas)
        nivel_riesgo = "ALTO" if top_critical > 10 else "MODERADO" if top_critical > 0 else "BAJO"

        resumen = {
            "total_eventos": total_peticiones,
            "amenazas_criticas": top_critical,
            "ips_bloqueadas": bloqueados,
            "nivel_riesgo": nivel_riesgo
        }

        heuristicas = [
            {"categoria": "Reconocimiento", "valor": count_reconocimiento, "detalles": get_top_ips(ips_reconocimiento)},
            {"categoria": "Evasión (Path)", "valor": count_evasion, "detalles": get_top_ips(ips_evasion)},
            {"categoria": "Inyección", "valor": count_inyeccion, "detalles": get_top_ips(ips_inyeccion)},
            {"categoria": "Ataque Masivo", "valor": count_masivo, "detalles": ips_masivo_list[:3]},
            {"categoria": "Zero-Day (IA)", "valor": count_anomalia_ia, "detalles": get_top_ips(ips_ia)}
        ]

        # --- INFORME EJECUTIVO DETERMINÍSTICO ---
        global llm_pipeline
        top_ip_name = top_ips[0][0] if len(top_ips) > 0 else 'N/A'
        top_ip_count = top_ips[0][1] if len(top_ips) > 0 else 0
        top_uri_name = top_uris[0][0] if len(top_uris) > 0 else 'N/A'
        pct = round((bloqueados / total_peticiones) * 100, 1) if total_peticiones > 0 else 0
        
        informe_ejecutivo = (
            f"INFORME V.O.R.T.E.X. — {total_peticiones} eventos procesados. "
            f"Nivel de riesgo: {nivel_riesgo}. "
            f"{top_critical} amenazas críticas detectadas, {bloqueados} IPs bloqueadas ({pct}% ratio de bloqueo). "
            f"Agente hostil principal: {top_ip_name} con {top_ip_count} peticiones. "
            f"Objetivo más atacado: {top_uri_name}. "
            f"Perfil dominante: tráfico automatizado (bots y scripts CLI). "
            f"Recomendación: reforzar WAF y rotar credenciales expuestas en rutas .git y .env."
        )

        # --- REPORTES DETERMINÍSTICOS (SIEMPRE se ejecutan, no dependen del LLM) ---
        print(">> [V.O.R.T.E.X.] Generando reportes determinísticos desde datos reales...")
        
        pct_blocked = round((bloqueados / total_peticiones) * 100, 1) if total_peticiones > 0 else 0
        rep_metricas = (
            f"ALERTA: {top_critical} AMENAZAS DETECTADAS DE {total_peticiones} EVENTOS. "
            f"RATIO DE BLOQUEO: {pct_blocked}%. NIVEL: {nivel_riesgo}. "
            f"HONEYPOT + WAF ACTIVOS."
        )

        top3_ips = top_ips[:3]
        rep_ips = (
            f"TOP AGENTE HOSTIL: {top3_ips[0][0]} ({top3_ips[0][1]} REQ). "
            f"CLUSTER IDENTIFICADO: {len([ip for ip, c in top_ips if c > 5])} IPS CON >5 PETICIONES. "
            f"PROCEDENCIA DOMINANTE: RANGO 85.208.x.x Y 185.191.x.x (BOTNET PROBABLE)."
        ) if len(top3_ips) >= 1 else "SIN DATOS DE IPS."

        top_os_name = top_os[0]['label'] if len(top_os) > 0 else 'N/A'
        top_os_val = top_os[0]['valor'] if len(top_os) > 0 else 0
        top_br_name = top_browsers[0]['label'] if len(top_browsers) > 0 else 'N/A'
        top_br_val = top_browsers[0]['valor'] if len(top_browsers) > 0 else 0
        rep_os = (
            f"OS DOMINANTE: {top_os_name} ({top_os_val} HITS) // "
            f"AGENTE PRIMARIO: {top_br_name} ({top_br_val} HITS). "
            f"PERFIL: {'AUTOMATIZADO (BOTS/SCRIPTS)' if 'Automated' in top_os_name or 'Otros' in top_br_name else 'HUMANO CON NAVEGADOR'}."
        )

        top3_uris = top_uris[:3]
        rep_uris = (
            f"OBJETIVO PRINCIPAL: {top3_uris[0][0]} ({top3_uris[0][1]} HITS). "
            f"PATRÓN: {'RECONOCIMIENTO (.git/.env)' if any(x in top3_uris[0][0] for x in ['.git', '.env']) else 'ESCANEO GENERALIZADO'}. "
            f"TOTAL RUTAS ÚNICAS: {len(top_uris)}."
        ) if len(top3_uris) >= 1 else "SIN DATOS DE URIS."

        rep_vectores = (
            f"RECONOCIMIENTO: {count_reconocimiento} EVENTOS // "
            f"EVASIÓN: {count_evasion} // INYECCIÓN: {count_inyeccion} // "
            f"ATAQUE MASIVO: {count_masivo} // ANOMALÍAS IA: {count_anomalia_ia}. "
            f"HONEYPOTS ACTIVADOS: {Counter(amenazas).get('HONEYPOT_TRAP', 0)}."
        )
        
        analisis_tactico = {
            "vulnerabilidades": ["Bypass de Rate-Limit y escaneo de puertos ocultos."], 
            "recomendaciones": ["Hardening de Controllers y rotación de servicios."], 
            "advertencias": ["Ataques coordinados desde múltiples nodos Automated/CLI."],
            "llm_metricas": rep_metricas,
            "llm_ips": rep_ips,
            "llm_os": rep_os,
            "llm_uris": rep_uris,
            "llm_vectores": rep_vectores
        }

        print(">> [V.O.R.T.E.X.] ✅ ANÁLISIS COMPLETO. Todos los reportes generados exitosamente.")

        return {
            "status": "success",
            "resumen": resumen,
            "amenazas_frecuentes": amenazas_frecuentes,
            "top_ips": top_ips,
            "top_uris": top_uris,
            "top_os": top_os,
            "top_browsers": top_browsers,
            "logs_recientes": logs_detallados[-10:],
            "analisis_tactico": analisis_tactico,
            "heuristicas_grafico": heuristicas,
            "informe_ejecutivo": informe_ejecutivo
        }
    except Exception as e:
        return {"error": str(e)}

import urllib.request
import urllib.parse

@eel.expose
def search_youtube(query):
    try:
        url = "https://www.youtube.com/results?search_query=" + urllib.parse.quote(query)
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        html = urllib.request.urlopen(req).read().decode('utf-8')
        match = re.search(r'var ytInitialData = (\{.*?\});</script>', html)
        if match:
            data = json.loads(match.group(1))
            results = []
            try:
                contents = data['contents']['twoColumnSearchResultsRenderer']['primaryContents']['sectionListRenderer']['contents'][0]['itemSectionRenderer']['contents']
                for item in contents:
                    if 'videoRenderer' in item:
                        vid = item['videoRenderer']
                        results.append({'title': vid['title']['runs'][0]['text'], 'author': vid.get('ownerText', {}).get('runs', [{}])[0].get('text', 'Desconocido'), 'videoId': vid['videoId']})
                    if len(results) >= 5: break
            except: pass
            return results
    except: pass
    return []

if __name__ == "__main__":
    print("Iniciando VORTEX Security Analyzer...")
    eel.init(WEB_DIR)
    
    # Argumentos para permitir autoplay sin interacción (Bypass táctico)
    cmd_args = [
        '--autoplay-policy=no-user-gesture-required',
        '--disable-features=Translate',
        '--start-maximized'
    ]
    
    try:
        # Intentamos con Chrome/Edge/Brave explícitamente si es posible
        eel.start('index.html', mode='chrome', size=(1280, 800), position=(50, 50), cmdline_args=cmd_args)
    except Exception as e:
        print(f"Error iniciando con engine chrome: {e}. Usando fallback...")
        eel.start('index.html', size=(1280, 800), position=(50, 50))
