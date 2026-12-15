
export const LANGUAGES = ['en', 'es'];

const STRINGS = {
  en: {
    decks: 'Decks',
    indexNote: "Pick the deck for the room you're walking into.",
    draft: 'Draft',
    slideCount: 'slides',
    gateNote: 'Internal. Enter the team password to see the list.',
    gateLabel: 'Password',
    gateSubmit: 'Enter',
    gateError: 'That password is not right.',
    gateFoot: 'A deck you were sent opens without this.',
    backToDecks: '← Decks',
    pause: 'Pause',
    play: 'Play',
    share: 'Share',
    shareNormal: 'Normal',
    shareStory: 'Story',
    shareSeconds: 'Seconds per slide',
    shareCopy: 'Copy link',
    shareCopied: 'Copied',
  },
  es: {
    decks: 'Decks',
    indexNote: 'Elige el deck para la junta a la que vas entrando.',
    draft: 'Borrador',
    slideCount: 'slides',
    gateNote: 'Interno. Escribe la contraseña del equipo para ver la lista.',
    gateLabel: 'Contraseña',
    gateSubmit: 'Entrar',
    gateError: 'Esa contraseña no es.',
    gateFoot: 'Un deck que te mandaron abre sin esto.',
    backToDecks: '← Decks',
    pause: 'Pausar',
    play: 'Reanudar',
    share: 'Compartir',
    shareNormal: 'Normal',
    shareStory: 'Story',
    shareSeconds: 'Segundos por slide',
    shareCopy: 'Copiar link',
    shareCopied: 'Copiado',
  },
};

export function normalizeLanguage(language) {
  const base = String(language ?? '').toLowerCase().split('-')[0];
  return LANGUAGES.includes(base) ? base : 'en';
}

export function uiStrings(language) {
  return STRINGS[normalizeLanguage(language)];
}
