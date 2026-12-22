/** Retos de práctica: oído fino, verbos irregulares y caza el error. */
const pairs = (text) => text.trim().split('\n').map((line) => line.split('|').map((part) => part.trim()));

/** Dos palabras que suenan parecido: [a, significado, b, significado, pista]. */
const EAR = pairs(`
ship | barco | sheep | oveja | Sheep alarga la i: “shiiip”.
live | vivir | leave | irse | Leave alarga la i.
bit | poquito | beat | vencer | Beat alarga la i.
fill | llenar | feel | sentir | Feel alarga la i.
chip | papa frita | cheap | barato | Cheap alarga la i.
sit | sentarse | seat | asiento | Seat alarga la i.
bad | malo | bed | cama | En bad la boca se abre más.
man | hombre | men | hombres | En man la boca se abre más.
pan | sartén | pen | bolígrafo | En pan la boca se abre más.
cat | gato | cut | cortar | Cut es corta, como una “a” relajada.
hat | sombrero | hut | cabaña | Hut es corta, como una “a” relajada.
think | pensar | sink | lavaplatos | En think la lengua toca los dientes.
three | tres | tree | árbol | En three sale aire entre los dientes.
thank | agradecer | tank | tanque | En thank sale aire entre los dientes.
very | muy | berry | baya | En very los dientes tocan el labio.
vest | chaleco | best | mejor | En vest los dientes tocan el labio.
chair | silla | share | compartir | Share suena como pedir silencio: “sh”.
watch | reloj | wash | lavar | Wash termina en “sh”, suave.
yellow | amarillo | jello | gelatina | Jello empieza con un golpe: “dch”.
year | año | ear | oreja | Year empieza con una “i” rápida.
walk | caminar | work | trabajar | En work la lengua se enrolla hacia atrás.
thirteen | trece | thirty | treinta | Thirteen lleva la fuerza al final.
fifteen | quince | fifty | cincuenta | Fifteen lleva la fuerza al final.
coat | abrigo | caught | atrapó | Coat termina cerrando los labios en “ou”.
`).map(([a, aEs, b, bEs, tip]) => ({ a, aEs, b, bEs, tip }));

const VERBS = pairs(`
go | went | ir | She went home early.
eat | ate | comer | We ate pizza last night.
see | saw | ver | I saw a good movie.
buy | bought | comprar | He bought a new phone.
have | had | tener | They had a great time.
do | did | hacer | I did my homework.
make | made | hacer, crear | Mom made a cake.
come | came | venir | My friends came to the party.
take | took | tomar, llevar | She took a taxi.
give | gave | dar | He gave me a present.
drink | drank | beber | I drank two cups of tea.
sleep | slept | dormir | We slept eight hours.
write | wrote | escribir | She wrote a long email.
read | read | leer | I read the news yesterday.
speak | spoke | hablar | He spoke to the teacher.
think | thought | pensar | I thought about you.
bring | brought | traer | She brought her dog.
teach | taught | enseñar | My uncle taught me to drive.
find | found | encontrar | We found the keys.
lose | lost | perder | He lost his wallet.
leave | left | salir, dejar | The bus left at nine.
feel | felt | sentir | I felt very tired.
know | knew | saber | She knew the answer.
meet | met | conocer | We met in Bogotá.
run | ran | correr | The dog ran fast.
swim | swam | nadar | They swam in the lake.
sing | sang | cantar | She sang a beautiful song.
break | broke | romper | I broke a glass.
wake up | woke up | despertarse | He woke up late.
pay | paid | pagar | We paid in cash.
say | said | decir | She said hello.
tell | told | contar | He told me a secret.
get | got | conseguir, recibir | I got a new job.
drive | drove | manejar | She drove to work.
fly | flew | volar | We flew to Miami.
fall | fell | caer | The boy fell in the park.
win | won | ganar | Our team won the game.
send | sent | enviar | I sent the photos.
build | built | construir | They built a house.
forget | forgot | olvidar | He forgot my name.
`).map(([base, past, es, ex]) => ({ base, past, es, ex }));

const ERRORS = pairs(`
I am 25 years old. | I have 25 years. | La edad va con to be.
I agree with you. | I am agree with you. | Agree ya es un verbo.
She has two brothers. | She have two brothers. | Con she: has.
He doesn’t like fish. | He don’t like fish. | Con he: doesn’t.
People are friendly here. | People is friendly here. | People es plural.
I didn’t go to work. | I didn’t went to work. | Después de did, el verbo vuelve a su forma normal.
It is raining. | Is raining. | En inglés siempre hay sujeto.
I am a teacher. | I am teacher. | Las profesiones llevan a o an.
I want to learn English. | I want learn English. | Want lleva to antes del verbo.
She can swim. | She can to swim. | Después de can no va to.
This car is better. | This car is more better. | Better ya significa “más bueno”.
I like listening to music. | I like listening music. | Listen siempre lleva to.
It depends on the weather. | It depends of the weather. | Se dice depend on.
I made a mistake. | I did a mistake. | Los errores van con make.
Can I ask a question? | Can I make a question? | Las preguntas van con ask.
My birthday is in May. | My birthday is on May. | Los meses llevan in.
See you on Monday. | See you in Monday. | Los días llevan on.
There are many cars. | There is many cars. | Con plural: there are.
I need some information. | I need some informations. | Information no tiene plural.
He is taller than me. | He is more tall than me. | Los adjetivos cortos llevan -er.
I was born in Cali. | I born in Cali. | Se dice I was born.
Where do you live? | Where you live? | Las preguntas en presente llevan do o does.
Does she work here? | Does she works here? | Con does, el verbo va sin s.
I have a red car. | I have a car red. | El color va antes de la cosa.
I’m interested in art. | I’m interesting in art. | Lo que sientes termina en -ed.
We are going to travel. | We going to travel. | Falta el verbo are.
Thank you for your help. | Thank you for you help. | “Tu” antes de una cosa es your.
I have lived here for ten years. | I live here since ten years. | Algo que sigue hoy: have lived y for.
Yesterday I went to the beach. | Yesterday I go to the beach. | Si ya pasó, va en pasado.
I’m bored. | I’m boring. | I’m boring significa “soy aburrido”.
`).map(([right, wrong, why]) => ({ right, wrong, why }));

export const DRILLS = [
  { id: 'ear', title: 'Oído fino', text: 'Ship o sheep: distingue sonidos que se parecen.', items: EAR, round: 10 },
  { id: 'verbs', title: 'Verbos en pasado', text: 'Go, went: los verbos irregulares que más se usan.', items: VERBS, round: 10 },
  { id: 'errors', title: 'Caza el error', text: 'Elige la frase correcta y evita las fallas típicas.', items: ERRORS, round: 10 },
];
export const drillById = (id) => DRILLS.find((drill) => drill.id === id) || null;
