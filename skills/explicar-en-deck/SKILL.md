---
name: explicar-en-deck
description: Úsala cuando alguien pida que le expliquen algo "en deck", "en slides", "como story", "en algo visual" o "en algo que pueda mandar o compartir", o cuando una explicación que ya diste la van a reenviar a otras personas. Entrega un link a un deck que avanza solo, hecho con el motor de deckkit.
---

# Explicar en deck

Una explicación entregada como deck de deckkit: un solo archivo HTML que se
presenta como PowerPoint (flechas, `P`, `O`), se ve bien en el celular y abre
en **modo story**, avanzando solo una slide a la vez, como un video que se
puede pausar, adelantar y leer.

No hace falta tener deckkit instalado, ni cuenta de nada. Solo Node 18+.

## Cuándo

- **Lo piden:** "explícamelo en slides", "hazme un deck de esto", "algo que le
  pueda mandar a mi equipo", "como story". → Hazlo.
- **No lo piden pero lo van a compartir:** ofrece en una línea, una sola vez:
  *"¿Te lo armo como deck para que lo mandes como link?"*. No lo hagas sin que
  digan que sí.
- **Una pregunta rápida para ellos mismos:** contesta en texto. Un deck para
  una respuesta de dos líneas es ruido.

## La forma de una explicación

Un deck de explicación es esto, en este orden:

| # | type | Qué lleva |
|---|---|---|
| 1 | `title` | La pregunta, tal como la haría la persona. `body`: una línea de para quién es. |
| 2 | `statement` | La respuesta en una frase. Si solo vieran esta slide, ya entendieron. |
| 3–7 | `point` · `steps` · `bullets` | Una idea por slide. `point` para conceptos numerados, `steps` para un proceso, `bullets` para una lista sin orden. |
| 8 | `statement` o `quote` | Un ejemplo concreto, con números de verdad o un caso real. |
| 9 | `closing` | "En resumen": máximo 3 líneas que la persona pueda repetir. |

Entre **6 y 10 slides**. En story cada slide dura ~6 segundos: el `body` cabe
en **25 palabras**, los `items` en **5 renglones cortos**. Si no cabe, son dos
slides.

El título dice la idea, no el tema: no "El interés compuesto", sino
"Tu dinero gana intereses <strong>sobre sus intereses.</strong>". La parte en
`<strong>` es el giro; el resto va regular.

**Cada cifra lleva `source`** en esa slide (aparece al pie). Si no sabes la
fuente de un número, no lo pongas: usa un ejemplo con números redondos y
dilo ("con 10% anual, por ejemplo").

Escribe en el idioma de la persona.

## deck.json

```json
{
  "title": "¿Cómo funciona el interés compuesto?",
  "description": "Explicación en 8 slides.",
  "lang": "es",
  "story": 6,
  "slides": [
    { "type": "title", "title": "¿Cómo funciona el <strong>interés compuesto?</strong>", "body": "Para quien empieza a ahorrar." },
    { "type": "statement", "title": "Tu dinero gana intereses <strong>sobre sus intereses.</strong>", "body": "Por eso crece lento al principio y rápido después." },
    { "type": "point", "title": "El primer año ganas sobre lo que pusiste", "body": "Con $10,000 al 10% anual, ganas $1,000." },
    { "type": "steps", "title": "Cada año <strong>se repite.</strong>", "items": ["Ganas intereses", "Se suman al total", "El año siguiente ganas sobre el total"] },
    { "type": "bullets", "title": "Lo que lo acelera", "items": ["Más tiempo", "Una tasa más alta", "No sacar los intereses"], "closing": "El tiempo pesa más que la tasa." },
    { "type": "quote", "title": "Un ejemplo", "quote": "$10,000 al 10% anual se vuelven $67,275 en 20 años.", "source": "Cálculo: 10,000 × 1.1²⁰" },
    { "type": "closing", "title": "En <strong>resumen</strong>", "lines": ["Los intereses generan intereses.", "Empezar antes importa más que poner más."] }
  ]
}
```

| Campo | Valores |
|---|---|
| `type` | `title` · `statement` · `steps` · `bullets` · `point` · `quote` · `closing` |
| `bg` | `paper` (claro, por defecto) · `deep` (oscuro, por defecto en `title` y `closing`). Alterna para marcar secciones; no hay colores que escoger. |
| `title` | Obligatorio. Acepta `<strong>`, `<em>`, `<code>`, `<wbr>` (para cortar palabras largas en el celular). |
| `body` / `lines` | Texto o lista de párrafos. Acepta `**negritas**` y `<a href="https://...">`. |
| `items` | En `steps` y `bullets`. |
| `closing` | Una línea debajo de `steps`, `bullets` o `quote`. |
| `quote`, `by` | En `quote`. |
| `n` | En `point`: el número a la izquierda. Por defecto 01, 02, 03… |
| `source` | Al pie de la slide. Obligatorio si hay una cifra. |
| `notes` | Lo que dirías en voz alta; solo se ve con `?notes`. |
| `story` (deck) | Segundos por slide, 2–30. Por defecto 6. `false` abre en modo normal. |
| `credit` (deck) | `false` quita el logo de deckkit del pie. |

## Construir

Escribe `deck.json` en tu carpeta temporal y corre, con la ruta de esta skill:

```bash
node <carpeta-de-esta-skill>/build.mjs deck.json explicacion.html
```

- `✗` es un error: el archivo no se generó. Arréglalo y vuelve a correr.
- `⚠` es una slide que trae de más: se va a ver más chica que las demás.
  **Corta o divide**; no lo ignores.

## Entregar

1. **Si tienes la herramienta Artifact:** construye con `--artifact`
   (`node .../build.mjs deck.json explicacion.html --artifact`), publica ese
   archivo como artefacto (icono `slides`, `description` de una frase) y da el
   link. Es privado hasta que la persona lo comparta. Sin `--artifact` el
   archivo trae su propio `<html>` y el artefacto lo envuelve dos veces.
2. **Si no:** manda el archivo. Abre con doble clic en cualquier navegador.

Al entregar, di en una línea cómo se usa: *"Avanza solo; toca a la derecha
para adelantar, a la izquierda para regresar, mantén para pausar. En compu,
`Esc` lo detiene y las flechas lo mueven."*

## Errores comunes

| Error | Arreglo |
|---|---|
| Un párrafo largo en una slide | En story nadie lo alcanza a leer. Una idea, 25 palabras. |
| Título que nombra el tema | El título es la conclusión de la slide. |
| Una cifra sin `source` | Fuente, o ejemplo con números redondos dicho como ejemplo. |
| Una palabra larga sin espacios (URL, nombre de archivo) en el título | Ponle `<wbr>` donde pueda cortarse, o no cabe en el celular. |
| Más de 10 slides | Es un documento, no un deck. Recorta o propón un doc. |
