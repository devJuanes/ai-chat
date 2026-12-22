/**
 * Lori sin inteligencia artificial: conversaciones guiadas y corrección de los errores
 * más comunes de quien habla español. Se usa cuando el servicio de IA no responde.
 */

const IRREGULAR = { go: 'went', eat: 'ate', see: 'saw', buy: 'bought', have: 'had', do: 'did', make: 'made', come: 'came', take: 'took', drink: 'drank', sleep: 'slept', write: 'wrote', meet: 'met', give: 'gave', find: 'found', feel: 'felt', run: 'ran', speak: 'spoke', wake: 'woke', lose: 'lost', win: 'won', teach: 'taught', drive: 'drove', sing: 'sang', swim: 'swam', play: 'played', work: 'worked', study: 'studied', visit: 'visited', watch: 'watched', cook: 'cooked', walk: 'walked', call: 'called', travel: 'traveled', dance: 'danced', clean: 'cleaned' };
const BASE = Object.fromEntries(Object.entries(IRREGULAR).map(([base, past]) => [past, base]));
const VERBS = 'like|work|live|want|need|play|eat|study|go|do|speak|know|love|think|make|take|come|watch|drink|sleep|buy|cook|help|teach|drive|write|sing|run|travel|dance|walk|call|feel|visit|learn|listen|say|see|clean|swim';
// También son sustantivos: “I need help” está bien.
const NOUNS = new Set(['help', 'work', 'play', 'love', 'dance', 'drink', 'walk', 'call', 'visit', 'sleep', 'travel', 'cook', 'run', 'drive', 'say']);
const third = (verb) => ({ go: 'goes', do: 'does', have: 'has', study: 'studies', teach: 'teaches', watch: 'watches' }[verb] || `${verb}s`);
const AUX = "(?<!\\b(?:does|did|do|can|could|will|would|should|must|may|might|let|help|shall|doesn't|didn't|if|that|and|or|than|see|saw|hear|heard|watch|watched|makes?|made) )";
const JOBS = 'student|teacher|doctor|engineer|nurse|lawyer|driver|cook|chef|waiter|waitress|accountant|architect|artist|musician|singer|actor|actress|farmer|police officer|programmer|designer|mechanic|dentist|journalist|photographer|secretary|manager';
const STATES = { hungry: 'hungry', hunger: 'hungry', thirsty: 'thirsty', thirst: 'thirsty', cold: 'cold', hot: 'hot', heat: 'hot', sleepy: 'sleepy', fear: 'afraid', reason: 'right', 'the reason': 'right', hurry: 'in a hurry' };
const NUMBER = '(?:\\d{1,3}|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)';
const be = (who) => ({ i: 'I am', you: 'you are', we: 'we are', they: 'they are', he: 'he is', she: 'she is' }[who.toLowerCase()]);

/* [patrón, corrección, explicación]. El orden importa: de lo particular a lo general. */
const RULES = [
  [`\\b(I|you|we|they|he|she) (?:have|has) (${NUMBER}) years?(?: old)?\\b(?! (?:of|in|working|living|here|experience|left))`, (_, who, n) => `${be(who)} ${n} years old`, 'La edad va con el verbo to be: I am, no I have.'],
  [`\\b(I|you|we|they|he|she) (?:have|has) (${Object.keys(STATES).sort((a, b) => b.length - a.length).join('|')})\\b(?! \\w+(?:s|er|ee)\\b)(?=[.,!?]|$| and| now| today| because)`, (_, who, state) => `${be(who)} ${STATES[state.toLowerCase()]}`, 'Hambre, frío, sueño o miedo van con to be en inglés: I am hungry.'],
  ['\\b(I|you|we|they) am agree\\b|\\b(I)(?:\'m| am) agree\\b', () => 'I agree', 'Agree ya es un verbo: se dice I agree, sin am.'],
  ['\\bI(?:\'m| am) not agree\\b', () => "I don't agree", 'Agree ya es un verbo: I don’t agree.'],
  ['\\bpeople is\\b', () => 'people are', 'People es plural: people are.'],
  ['\\bpeople has\\b', () => 'people have', 'People es plural: people have.'],
  ['\\b(you|we|they) was\\b', (_, who) => `${who} were`, 'Con you, we y they se usa were.'],
  ['\\bI is\\b', () => 'I am', 'Con I se usa am.'],
  ['\\b(I|we|you|they) doesn\'t\\b', (_, who) => `${who} don't`, 'Doesn’t es solo para he, she e it.'],
  [`${AUX}\\b(he|she|it) don't\\b`, (_, who) => `${who} doesn't`, 'Con he, she e it se usa doesn’t.'],
  [`\\b(I|we|you|they) no (${VERBS}|have|understand)\\b`, (_, who, verb) => `${who} don't ${verb}`, 'Para negar se usa don’t antes del verbo.'],
  [`\\b(he|she|it) no (${VERBS}|have|understand)s?\\b`, (_, who, verb) => `${who} doesn't ${verb}`, 'Con he y she se niega con doesn’t.'],
  [`\\b(didn't|did not|did (?:I|you|he|she|it|we|they)) (${Object.keys(BASE).join('|')})\\b`, (_, did, past) => `${did} ${BASE[past.toLowerCase()]}`, 'Después de did el verbo vuelve a su forma normal.'],
  [`\\b(does (?:he|she|it)|doesn't) (${VERBS.split('|').map(third).join('|')}|has)\\b`, (_, does, verb) => `${does} ${verb.toLowerCase() === 'has' ? 'have' : VERBS.split('|').find((base) => third(base) === verb.toLowerCase())}`, 'Después de does el verbo va sin s.'],
  [`${AUX}\\b(he|she) have\\b`, (_, who) => `${who} has`, 'Con he y she, have cambia a has.'],
  [`(?:^|(?<=[.,!?] )|(?<=because ))(he|she) (${VERBS})\\b`, (_, who, verb) => `${who} ${third(verb.toLowerCase())}`, 'Con he y she el verbo lleva s en presente.'],
  ['\\b(can|must|should|could|will|would) to (?=[a-z])', (_, modal) => `${modal} `, 'Después de can, must o should el verbo va sin to.'],
  [`\\b(want|need|hope|decided) (${VERBS.split('|').filter((verb) => !NOUNS.has(verb)).join('|')})\\b`, (_, first, verb) => `${first} to ${verb}`, 'Después de want y need se usa to antes del otro verbo.'],
  ['\\b(I|we|they|you) (like|love) (play|eat|swim|cook|read|travel|sing|go|watch|listen|write|run|learn|study|speak)\\b', (_, who, first, verb) => `${who} ${first} to ${verb}`, 'Después de like se usa to y el verbo.'],
  [`\\b(yesterday|last (?:night|week|month|year|weekend|\\w+day)),? (I|we|they|he|she|you) (${Object.keys(IRREGULAR).join('|')})\\b`, (_, when, who, verb) => `${when} ${who} ${IRREGULAR[verb.toLowerCase()]}`, 'Si ya pasó, el verbo va en pasado.'],
  [`(?:^|(?<=[.,!?] ))(I|we|they|he|she|you) (${Object.keys(IRREGULAR).join('|')})\\b(?=[^.?!]*\\b(?:yesterday|last (?:night|week|month|year|weekend))\\b)`, (_, who, verb) => `${who} ${IRREGULAR[verb.toLowerCase()]}`, 'Si ya pasó, el verbo va en pasado.'],
  ['\\bmore (better|bigger|easier|cheaper|faster|older|younger|smaller|taller|happier|worse|nicer|stronger)\\b', (_, word) => word, 'Better o bigger ya significan “más”: no llevan more.'],
  ['\\bmore (big|small|tall|cheap|fast|old|young|easy|happy|good|bad)\\b(?! (?:news|people|things|ideas))', (_, word) => ({ big: 'bigger', easy: 'easier', happy: 'happier', good: 'better', bad: 'worse' }[word.toLowerCase()] || `${word}er`), 'Los adjetivos cortos cambian: taller, bigger, better.'],
  ['\\b(information|advice|homework|furniture|luggage|equipment)s\\b', (_, word) => word, 'Esa palabra no tiene plural en inglés.'],
  ['\\bpeoples\\b', () => 'people', 'People ya es plural.'],
  ['\\bchildrens\\b(?!\')', () => 'children', 'Children ya es plural.'],
  ['\\bdepends? of\\b', (all) => all.replace(/of$/i, 'on'), 'Se dice depend on.'],
  ['\\bmarried with\\b(?= (?:a|an|my|his|her|him|me|the)\\b)', () => 'married to', 'Se dice married to.'],
  ['\\b(listen|listening) (music|the radio|podcasts|songs|me|him|her)\\b', (_, verb, what) => `${verb} to ${what}`, 'Listen siempre lleva to: listen to music.'],
  ['\\bexplain me\\b', () => 'explain to me', 'Se dice explain to me.'],
  ['\\bsay me\\b', () => 'tell me', 'Para “dime” se usa tell me.'],
  ['\\bdiscuss about\\b', () => 'discuss', 'Discuss no lleva about.'],
  ['\\b(make|made|making) (a|some) questions?\\b', (all, verb) => all.replace(verb, { make: 'ask', made: 'asked', making: 'asking' }[verb.toLowerCase()]), 'Las preguntas se “preguntan”: ask a question.'],
  ['\\b(do|did|doing) (a|some|many) mistakes?\\b', (all, verb) => all.replace(verb, { do: 'make', did: 'made', doing: 'making' }[verb.toLowerCase()]), 'Los errores van con make: make a mistake.'],
  ['\\b(make|made|making) (my |the |his |her )?(homework|exercise|sports?|yoga)\\b', (all, verb) => all.replace(verb, { make: 'do', made: 'did', making: 'doing' }[verb.toLowerCase()]), 'Tareas y ejercicio van con do: do my homework.'],
  [`\\b(I|we|they) (live|work|study) ([^.?!]*?)since (${NUMBER}) (years|months|weeks|days)\\b(?! ago)`, (_, who, verb, rest, n, unit) => `${who} have ${{ live: 'lived', work: 'worked', study: 'studied' }[verb.toLowerCase()]} ${rest}for ${n} ${unit}`, 'Algo que empezó antes y sigue hoy: I have lived here for 3 years.'],
  [`\\bsince (${NUMBER}) (years|months|weeks|days|hours)\\b(?! ago)`, (_, n, unit) => `for ${n} ${unit}`, 'Con una duración se usa for; since es para el momento en que empezó.'],
  ['\\b(?:in|at) (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)s?\\b', (all) => all.replace(/^\w+/, 'on'), 'Con los días de la semana se usa on.'],
  ['\\bI (?:born|was borned|am born)\\b', () => 'I was born', 'Se dice I was born.'],
  ['\\bI(?:\'m| am) (interesting|boring) (in|of|with)\\b', (_, word) => (word.toLowerCase() === 'boring' ? 'I am bored with' : 'I am interested in'), 'Lo que sientes termina en -ed: interested, bored.'],
  ['\\bI(?:\'m| am) boring\\b(?=[.,!?]|$| today| now)', () => 'I am bored', 'I am boring significa “soy aburrido”. Si estás aburrido: I am bored.'],
  ['\\bmuch (people|friends|things|books|houses|cars|dogs|cats|brothers|sisters|children|students|problems|places|countries)\\b', (_, what) => `many ${what}`, 'Con cosas que se cuentan se usa many.'],
  ['\\bmany (money|water|work|homework|information|food|coffee|traffic|rain)\\b', (_, what) => `a lot of ${what}`, 'Eso no se cuenta: se usa a lot of o much.'],
  [`\\b(I am|I'm|he is|she is|he's|she's|you are) (${JOBS})\\b(?=[.,!?]|$| and| in| at| from)`, (_, who, job) => `${who} ${/^[aeiou]/i.test(job) ? 'an' : 'a'} ${job}`, 'Las profesiones llevan a o an: I am a student.'],
  ['\\ba (apple|orange|egg|umbrella|engineer|idea|animal|hour|island|office|elephant|artist|actor|ice cream|airport|uncle|aunt|accident|interview|example|email|old|important|interesting|easy|expensive|amazing)\\b', (_, word) => `an ${word}`, 'Antes de sonido de vocal se usa an.'],
  ['(?:^|(?<=[.!?] )|(?<=because ))is (raining|cold|hot|sunny|late|early|difficult|easy|important|beautiful|good|a|the|my|very)\\b(?=[^?]*$)', (_, word) => `it is ${word}`, 'En inglés siempre hay sujeto: it is.'],
  ['\\blost (?:the|my) (bus|flight|train|plane)\\b', (_, what) => `missed my ${what}`, 'Perder un bus o un vuelo es miss, no lose.'],
  ['\\bknow to (swim|cook|drive|dance|play|speak|read|write|sing)\\b', (_, verb) => `know how to ${verb}`, 'Para “saber hacer algo”: know how to.'],
].map(([pattern, to, why]) => [new RegExp(pattern, 'gi'), to, why]);

const tidy = (text) => {
  const value = text.replace(/\bi\b/g, 'I').replace(/\s+/g, ' ').trim();
  const start = value.charAt(0).toUpperCase() + value.slice(1);
  return /[.!?]$/.test(start) ? start : `${start}.`;
};

/** Devuelve { wrong, right, why } si reconoce un error típico, o null. */
export function correctEnglish(said) {
  const original = String(said || '').replace(/[’`´]/g, "'").trim();
  let text = original;
  let why = '';
  for (const [pattern, to, reason] of RULES) {
    const next = text.replace(pattern, to);
    if (next !== text) {
      why ||= reason;
      text = next;
    }
  }
  return why ? { wrong: original, right: tidy(text), why } : null;
}

const SPANISH = new Set('hola yo soy tengo años me llamo quiero gracias por favor que como esta estoy muy bien mi una el la los las de en y pero porque cuando donde gusta vivo trabajo estudio no se puedo buenos dias'.split(' '));
export function looksSpanish(said) {
  const words = String(said || '').toLowerCase().match(/[\p{L}]+/gu) || [];
  const hits = words.filter((word) => SPANISH.has(word) && word !== 'no' && word !== 'me').length;
  return /[ñ¿¡]/.test(said) ? hits > 0 || words.length > 1 : hits >= 2 && hits / words.length >= 0.4;
}

/* Cada paso: pregunta | español | una respuesta de ejemplo */
const STEPS = `
# meet
Hi! I’m Lori. What’s your name? | ¡Hola! Soy Lori. ¿Cómo te llamas? | My name is Ana.
How old are you? | ¿Cuántos años tienes? | I am 25 years old.
Where are you from? | ¿De dónde eres? | I am from Colombia.
Do you live with your family? | ¿Vives con tu familia? | Yes, I live with my parents.
What do you do? Do you work or study? | ¿Qué haces? ¿Trabajas o estudias? | I am a student.
What do you like to do on weekends? | ¿Qué te gusta hacer los fines de semana? | I like to play soccer.
# restaurant
Welcome to Lori’s Café! What would you like to eat? | ¡Te doy la bienvenida al café de Lori! ¿Qué quieres comer? | I would like a chicken sandwich, please.
And what would you like to drink? | ¿Y qué quieres tomar? | An orange juice, please.
Would you like some dessert? | ¿Quieres postre? | Yes, a piece of cake, please.
How is your food? | ¿Cómo está tu comida? | It is delicious, thank you.
Do you need anything else? | ¿Necesitas algo más? | Can I have the bill, please?
Cash or card? | ¿Efectivo o tarjeta? | Card, please.
# directions
Hello! You look lost. Where do you want to go? | ¡Hola! Parece que te perdiste. ¿A dónde quieres ir? | I want to go to the museum.
OK! Go straight and turn left at the bank. Do you want to walk or take a bus? | ¡Listo! Sigue derecho y gira a la izquierda en el banco. ¿Quieres caminar o tomar un bus? | I want to take a bus.
The bus stop is next to the park. Do you have some coins? | El paradero está al lado del parque. ¿Tienes monedas? | Yes, I do. How much is it?
It’s two dollars. What time do you need to be there? | Cuesta dos dólares. ¿A qué hora tienes que estar allá? | I need to be there at ten.
You have time! Is this your first visit to the city? | ¡Tienes tiempo! ¿Es tu primera visita a la ciudad? | Yes, this is my first time here.
What do you want to see after the museum? | ¿Qué quieres ver después del museo? | I want to see the old town.
# doctor
Good morning. I’m Doctor Lori. How do you feel today? | Buenos días. Soy la doctora Lori. ¿Cómo te sientes hoy? | I don’t feel well. I have a headache.
I’m sorry to hear that. When did it start? | Lo siento mucho. ¿Cuándo empezó? | It started yesterday.
Do you have a fever or a cough? | ¿Tienes fiebre o tos? | I have a cough.
Did you sleep well last night? | ¿Dormiste bien anoche? | No, I slept only four hours.
How much water do you drink every day? | ¿Cuánta agua tomas al día? | I drink two glasses of water.
Rest and drink more water. Do you have any questions? | Descansa y toma más agua. ¿Tienes alguna pregunta? | Can I go to work tomorrow?
# interview
Thanks for coming. Can you tell me a little about yourself? | Gracias por venir. ¿Me cuentas un poco sobre ti? | I am a designer with three years of experience.
What are you good at? | ¿En qué eres bueno? | I am good at solving problems.
Tell me about a problem you solved at work or school. | Cuéntame de un problema que resolviste en el trabajo o el estudio. | We were late, so I made a new plan with my team.
How do you work with other people? | ¿Cómo trabajas con otras personas? | I listen first and I share my ideas.
Why do you want this job? | ¿Por qué quieres este trabajo? | Because I want to learn and grow.
When can you start? | ¿Cuándo puedes empezar? | I can start next Monday.
# debate
Let’s debate! Do you think phones should be allowed in schools? | ¡Debatamos! ¿Crees que se deberían permitir los celulares en los colegios? | I think they should be allowed, because they help students learn.
Some teachers say phones are a distraction. What would you tell them? | Algunos profesores dicen que los celulares distraen. ¿Qué les dirías? | I see their point, but clear rules can solve that.
Can you give me a real example? | ¿Me das un ejemplo real? | In my school, we used phones to look for information.
Now think about remote work. Is it better than going to an office? | Ahora piensa en el trabajo remoto. ¿Es mejor que ir a una oficina? | It depends. You save time, but you see fewer people.
What is the biggest problem with social media? | ¿Cuál es el mayor problema de las redes sociales? | People compare their lives all the time.
Has this conversation changed your mind about anything? | ¿Esta conversación te cambió la opinión sobre algo? | Not really, but I understand the other side better.
# chat
Hey! It’s Lori. How is your day going? | ¡Hola! Soy Lori. ¿Cómo va tu día? | It’s going well, thank you. And yours?
What did you do this morning? | ¿Qué hiciste esta mañana? | I got up early and had breakfast.
What’s your favorite food? | ¿Cuál es tu comida favorita? | My favorite food is pizza.
Do you have any pets? | ¿Tienes mascotas? | Yes, I have a dog.
What’s the weather like today? | ¿Cómo está el clima hoy? | It’s sunny and hot.
What music do you like? | ¿Qué música te gusta? | I like salsa and rock.
Tell me about your best friend. | Cuéntame de tu mejor amigo o amiga. | My best friend is funny and kind.
What are you going to do tomorrow? | ¿Qué vas a hacer mañana? | I am going to visit my grandmother.
What’s the last movie you watched? | ¿Cuál es la última película que viste? | I watched a comedy last weekend.
If you could travel anywhere, where would you go? | Si pudieras viajar a cualquier lugar, ¿a dónde irías? | I would go to Japan.
What time do you usually get up? | ¿A qué hora te levantas normalmente? | I usually get up at six.
What do you like about your city? | ¿Qué te gusta de tu ciudad? | I like the parks and the people.
What are you learning right now? | ¿Qué estás aprendiendo ahora? | I am learning English.
What was your favorite game as a child? | ¿Cuál era tu juego favorito cuando eras niño? | I used to play hide and seek.
Do you prefer the beach or the mountains? | ¿Prefieres la playa o la montaña? | I prefer the beach because I love the sea.
What makes you happy? | ¿Qué te hace feliz? | Spending time with my family.
What would you do with a million dollars? | ¿Qué harías con un millón de dólares? | I would buy a house for my parents.
What’s something you are good at? | ¿Para qué eres bueno? | I am good at cooking.
Why are you learning English? | ¿Por qué estás aprendiendo inglés? | Because I want a better job.
What’s your dream? | ¿Cuál es tu sueño? | My dream is to have my own business.
`;
const SCRIPT = {};
{
  let key = '';
  for (const line of STEPS.trim().split('\n')) {
    if (line.startsWith('# ')) SCRIPT[key = line.slice(2)] = [];
    else {
      const [q, es, hint] = line.split(' | ');
      SCRIPT[key].push({ q, es, hint });
    }
  }
}
export const loriScript = (scene) => SCRIPT[scene] || SCRIPT.chat;

const NICE = [['Great!', '¡Genial!'], ['I see!', '¡Ya veo!'], ['That’s interesting!', '¡Qué interesante!'], ['Good answer!', '¡Buena respuesta!'], ['Thanks for telling me!', '¡Gracias por contarme!'], ['Cool!', '¡Qué bien!']];
const NAME = /\b(?:my name is|my name's|i am called|call me)\s+([\p{L}]+)/iu;
const NOT_NAME = /^(from|a|an|the|not|very|so|fine|good|ok|okay|happy|sad|tired|sorry|hungry|here|in|at|going|years|student)$/i;
const ages = (text) => text.match(new RegExp(`\\b(?:i am|i'm|i have) (${NUMBER})(?= years|[.,!]|$)`, 'i'))?.[1]?.toLowerCase();

function nameIn(text, askedName) {
  const direct = text.match(NAME)?.[1];
  if (direct) return direct;
  if (!askedName) return '';
  const short = text.match(/^(?:hi|hello|hey)?[,! ]*(?:i am|i'm|it's|it is)?\s*([\p{L}]+)[.!]?$/iu)?.[1];
  return short && !NOT_NAME.test(short) ? short : '';
}
const capital = (word) => word.charAt(0).toUpperCase() + word.slice(1);

/* Preguntas que la gente le hace a Lori. */
const ASKED = [
  [/\bhow are you\b|\band you\b|\band yours\b/i, 'I’m great, thank you!', '¡Muy bien, gracias!'],
  [/\bwhat(?:'s| is) your name\b|\bwho are you\b/i, 'My name is Lori. I’m a parrot!', 'Me llamo Lori. ¡Soy un loro!'],
  [/\bhow old are you\b/i, 'I’m five years old. That’s a lot for a parrot!', 'Tengo cinco años. ¡Es mucho para un loro!'],
  [/\bwhere (?:are you from|do you live)\b/i, 'I’m from the Amazon, but I live in your phone!', 'Soy del Amazonas, ¡pero vivo en tu teléfono!'],
  [/\bwhat do you (?:like|eat)\b|\byour favorite food\b/i, 'I love mangoes and good conversations.', 'Me encantan los mangos y las buenas conversaciones.'],
  [/\bhow much is it\b/i, 'It’s five dollars.', 'Cuesta cinco dólares.'],
  [/\bi love you\b/i, 'Aw, thank you! You make me happy.', '¡Ay, gracias! Me haces feliz.'],
];

/**
 * Un turno de conversación. `history` son los mensajes anteriores [{ role, content }].
 * Devuelve { reply, replyEs, fix, hint } y siempre termina con una pregunta.
 */
export function loriTurn({ scene = 'chat', said, history = [] }) {
  const text = String(said || '').replace(/[’`´]/g, "'").trim();
  const past = history.filter((item) => item.role === 'assistant').map((item) => item.content);
  const mine = history.filter((item) => item.role === 'user').map((item) => String(item.content).replace(/[’`´]/g, "'"));
  const steps = [...loriScript(scene), ...(scene === 'chat' ? [] : SCRIPT.chat.slice(1))];
  // El último paso preguntado; así la charla sigue aunque se cierre la app.
  const lastSaid = past.at(-1) || '';
  const at = steps.findIndex((step) => lastSaid.includes(step.q));
  const current = steps[at] || steps[0];
  const answer = (reply, replyEs, step, fix = null) => ({ reply: [reply, step.q].filter(Boolean).join(' '), replyEs: [replyEs, step.es].filter(Boolean).join(' '), fix, hint: step.hint });

  if (looksSpanish(text)) return answer('In English, please! You can do it.', '¡En inglés, por favor! Tú puedes.', current, { wrong: text, right: current.hint, why: 'Una forma de responder en inglés. Cámbiala con tus datos.' });
  if (/\b(repeat|again|don't understand|do not understand|what do you mean|slower|slowly|pardon)\b/i.test(text)) return answer('No problem! I’ll say it again.', '¡No hay problema! Lo repito.', current);
  if (/^(ok |okay |well )?(bye|goodbye|good bye|see you)\b/i.test(text)) return { reply: 'Bye! You did a great job today. See you soon!', replyEs: '¡Chao! Hoy lo hiciste muy bien. ¡Nos vemos pronto!', fix: null, hint: '' };

  const fix = correctEnglish(text);
  const age = ages(text);
  const before = age ? mine.map(ages).findLast(Boolean) : '';
  if (before && before !== age) return { reply: `Wait! Before, you said you are ${before}. Now you say ${age}. How old are you?`, replyEs: `¡Espera! Antes dijiste que tienes ${before} y ahora dices ${age}. ¿Cuántos años tienes?`, fix, hint: `I am ${age} years old.` };

  // Siguiente pregunta que Lori no haya hecho todavía.
  const next = steps.find((step, index) => index > at && !past.some((line) => line.includes(step.q)))
    || steps.find((step) => step !== current && !past.slice(-6).some((line) => line.includes(step.q))) || steps[0];
  const asked = ASKED.find(([pattern]) => pattern.test(text));
  if (asked) return answer(asked[1], asked[2], next, fix);
  const name = nameIn(text, /What’s your name\?/.test(lastSaid));
  if (name) return answer(`Nice to meet you, ${capital(name)}!`, `¡Mucho gusto, ${capital(name)}!`, next, fix);
  // Frases que ya traen su propia reacción no llevan otra delante.
  if (/^(OK!|I’m sorry|It’s two|You have time|Rest and|Some teachers|Now think)/.test(next.q)) return answer('', '', next, fix);
  if (/^(yes|no|yeah|nope|maybe)[.!]?$/i.test(text) && scene === 'chat') return answer('OK! Try a longer answer next time.', '¡Bien! La próxima intenta una respuesta más larga.', next, fix);
  const fresh = NICE.filter(([line]) => !lastSaid.startsWith(line));
  const [en, es] = fresh[text.split(' ').length < 2 ? 0 : (mine.length + text.length) % fresh.length];
  return answer(en, es, next, fix);
}
