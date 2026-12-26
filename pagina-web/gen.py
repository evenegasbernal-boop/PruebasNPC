from urllib.parse import quote
CSS = """<style>
.nsv{font-family:'Inter',system-ui,sans-serif;color:#000;max-width:1200px;margin:0 auto;padding:64px 24px}
.nsv .k{font:400 12px/1.3 'JetBrains Mono',ui-monospace,monospace;text-transform:uppercase;margin:0 0 12px}
.nsv h2{font-size:clamp(28px,4vw,44px);line-height:1.1;letter-spacing:-.03em;margin:0 0 32px;padding:0;color:#000}
.nsv ul{list-style:none;margin:0;padding:0;display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}
.nsv li{background:#f3f3f3;border-radius:24px;padding:28px;display:flex;flex-direction:column}
.nsv h3{font-size:20px;line-height:1.25;margin:0 0 10px;padding:0;color:#000}
.nsv p{font-size:16px;line-height:1.55;margin:0 0 20px;padding:0}
.nsv a{margin-top:auto;align-self:flex-start;background:#d1ffca;color:#000;border-radius:999px;padding:12px 20px;font-weight:500;text-decoration:none}
</style>"""
def bloque(titulo, etiqueta, items):
    cards = "\n".join(
        f'<li><h3>{t}</h3><p>{d}</p><a href="https://wa.me/525551813054?text={quote("Hola, quiero informes sobre: "+t)}">Pedir informes →</a></li>'
        for t, d in items)
    return f'{CSS}\n<section class="nsv">\n<p class="k">{etiqueta}</p>\n<h2>{titulo}</h2>\n<ul>\n{cards}\n</ul>\n</section>\n'

adultos = [
 ("Memoria y concentración","Olvidos, distracciones o sensación de lentitud que afectan el trabajo, el estudio o la casa."),
 ("Autismo en adultos","Valoración de la comunicación, la interacción social y la flexibilidad en personas que no fueron evaluadas en la infancia."),
 ("Después de un evento vascular cerebral","Se identifica qué funciones cambiaron y cuáles se conservan, para orientar la rehabilitación."),
 ("Después de un golpe en la cabeza","Valoración de atención, memoria y funciones ejecutivas tras un traumatismo craneoencefálico."),
 ("Epilepsia","Revisión de memoria, atención y lenguaje y de su efecto en la vida diaria, como apoyo al equipo médico."),
 ("Estrés, ánimo y rendimiento","Cuando cuesta pensar con claridad, la evaluación ayuda a ver qué factores pueden estar influyendo."),
]
mayores = [
 ("Deterioro cognitivo leve","Para cambios de memoria o atención mayores de lo esperado, cuando la persona sigue siendo independiente."),
 ("Demencia: apoyo al diagnóstico","Perfil de capacidades y dificultades que se integra con la valoración médica y otros estudios."),
 ("Después de un evento vascular cerebral","Valoración de las funciones afectadas y conservadas para planear apoyos y rehabilitación."),
 ("Enfermedad de Parkinson","Revisión de atención, planeación, memoria y habilidades visuoespaciales."),
 ("Seguimiento de la memoria","Nueva evaluación para comparar con resultados anteriores y saber qué ha cambiado."),
 ("Estimulación cognitiva","Sesiones con actividades adaptadas a la persona para favorecer su participación en la vida diaria."),
 ("Orientación a la familia","Pautas sobre rutinas, comunicación y apoyos en casa, cuidando la autonomía de la persona."),
]
a = bloque("Más motivos de consulta en adultos","Adultos",adultos)
m = bloque("Cómo puedo acompañar a una persona mayor","Adultos mayores",mayores)
open("servicios-adultos.html","w").write(a)
open("servicios-adultos-mayores.html","w").write(m)
open("vista-previa.html","w").write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0">'+a+m)
