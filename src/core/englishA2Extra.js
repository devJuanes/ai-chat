/** Más contenido de A2: 13 unidades de 4 lecciones. El formato está explicado en englishA1Extra.js. */
import { parseLessons } from './englishA1Extra.js';

const TEXT = `
# a2-didyou | ¿Qué hiciste? | Preguntar por el fin de semana de alguien.
relax | descansar, relajarse | I want to relax this weekend. | Quiero descansar este fin de semana.
picnic | comida al aire libre | We had a picnic in the park. | Hicimos una comida al aire libre en el parque.
wedding | boda | The wedding was beautiful. | La boda fue hermosa.
barbecue | asado, parrillada | Did you go to the barbecue? | ¿Fuiste al asado?
sunset | atardecer | We watched the sunset. | Vimos el atardecer.
hang out | pasar el rato | I like to hang out with my friends. | Me gusta pasar el rato con mis amigos.
stay up late | acostarse tarde | Did you stay up late on Friday? | ¿Te acostaste tarde el viernes?
sunrise | amanecer | The sunrise was at six. | El amanecer fue a las seis.
G Did para preguntar | Para preguntar en pasado usa did + persona + verbo en su forma base: Did you work? Did marca el pasado, por eso el verbo no cambia.
E Did you relax on Sunday? | ¿Descansaste el domingo?
E What did she buy? | ¿Qué compró ella?
M Did you went to the wedding? | Did you go to the wedding? | Después de did, el verbo va en su forma base.
L Did you see the sunset? | Did you see the sunrise? | Do you see the sun?
D Es lunes y dos amigas hablan del fin de semana.
> Paula: What did you do on Saturday? | ¿Qué hiciste el sábado?
> Kate: I went to my cousin’s wedding. | Fui a la boda de mi prima.
> Paula: Did you dance a lot? | ¿Bailaste mucho?
> Kate: Yes! We danced until the sunrise. | ¡Sí! Bailamos hasta el amanecer.
? ¿Dónde estuvo Kate? | En una boda | En un asado | En el parque
O What did you do yesterday | ¿Qué hiciste ayer? | does
O Did she like the picnic | ¿Le gustó la comida al aire libre? | liked
Q Completa: Did you ___ to the barbecue? | go | went | going
Q Completa: What ___ you do last night? | did | do | were
Q Did he call? Respondes… | Yes, he did. | Yes, he does. | Yes, he called did.
Q Cuando el sol se va, ves el… | sunset | sunrise | picnic

# a2-didnt | Lo que no hiciste | Decir qué no pasó y dar una excusa.
late | tarde | The bus was late. | El bus llegó tarde.
traffic | tráfico | There was a lot of traffic. | Había mucho tráfico.
hurry | apurarse | Hurry! The movie starts now. | ¡Apúrate! La película empieza ya.
flat tire | llanta pinchada | My car had a flat tire. | Mi carro tenía una llanta pinchada.
knock | tocar (la puerta) | Please knock before you open. | Por favor toca antes de abrir.
be back | estar de vuelta | I will be back in ten minutes. | Estaré de vuelta en diez minutos.
excuse | excusa | That is a bad excuse. | Esa es una mala excusa.
bell | timbre, campana | I didn’t hear the bell. | No oí el timbre.
G Didn’t + verbo base | Para negar en pasado usa didn’t con cualquier persona: I didn’t go, she didn’t go. El verbo se queda en su forma base.
E We didn’t see the sign. | No vimos el letrero.
E He didn’t eat lunch. | Él no almorzó.
M I didn’t heard the bell. | I didn’t hear the bell. | Didn’t ya marca el pasado; no se marca dos veces.
L I didn’t hear the bell. | I didn’t hear the ball. | I did hear the bell.
D Marco llega tarde al trabajo.
> Boss: You are late, Marco. What happened? | Llegas tarde, Marco. ¿Qué pasó?
> Marco: I am sorry. My car had a flat tire. | Lo siento. Mi carro tenía una llanta pinchada.
> Boss: Why didn’t you call me? | ¿Por qué no me llamaste?
> Marco: I didn’t have my phone with me. | No tenía mi celular conmigo.
? ¿Por qué no llamó Marco? | No tenía su celular | Estaba dormido | Se le olvidó el número
O I didn’t hear the bell | No oí el timbre | heard
O She didn’t open the door | Ella no abrió la puerta | opened
Q Completa: They ___ come to class. | didn’t | wasn’t | don’t did
Q Completa: He didn’t ___ the door. | open | opened | opens
Q La negación de “I saw him” es… | I didn’t see him. | I didn’t saw him. | I not saw him.
Q Si hay muchos carros en la calle, hay mucho… | traffic | excuse | bell

# a2-irregular2 | Más pasados irregulares | Contar más cosas en pasado.
made | hizo, preparó | My mom made a cake. | Mi mamá preparó una torta.
gave | dio | He gave me his number. | Me dio su número.
wrote | escribió | She wrote a long letter. | Ella escribió una carta larga.
found | encontró | He found his keys under the sofa. | Encontró sus llaves debajo del sofá.
slept | durmió | The baby slept all night. | El bebé durmió toda la noche.
drank | bebió | She drank two glasses of water. | Ella bebió dos vasos de agua.
drove | manejó | My father drove to the coast. | Mi papá manejó hasta la costa.
thought | pensó | He thought about the problem. | Él pensó en el problema.
G Un pasado, todas las personas | Los irregulares cambian de forma, pero esa forma sirve para todos: I made, she made, they made. En preguntas y negaciones vuelve la forma base: Did she make it?
E I gave her a book. | Le di un libro.
E They drove all day. | Manejaron todo el día.
M She writed an email. | She wrote an email. | Write es irregular: su pasado es wrote.
L She made dinner for us. | She makes dinner for us. | She ate dinner with us.
D Un abuelo le cuenta a su nieta una historia de amor.
> Lucy: How did you meet Grandma? | ¿Cómo conociste a la abuela?
> Grandpa: I found her purse on a bus. | Encontré su bolso en un bus.
> Lucy: And then? | ¿Y luego?
> Grandpa: I gave it back, and she wrote me a letter. | Se lo devolví y ella me escribió una carta.
? ¿Qué encontró el abuelo? | Un bolso | Una carta | Un bus
O He gave me his number | Me dio su número | give
O My mom made this cake | Mi mamá preparó esta torta | makes
Q El pasado de drink es… | drank | drinked | drunk was
Q El pasado de think es… | thought | thinked | though
Q Completa: Did he ___ his keys? | find | found | finds
Q Completa: Last night I ___ eight hours. | slept | sleep | sleeped

# a2-could | Lo que podías hacer | Hablar de habilidades del pasado.
skate | patinar | I could skate when I was six. | Yo sabía patinar cuando tenía seis años.
whistle | silbar | My grandfather could whistle very well. | Mi abuelo sabía silbar muy bien.
dive | lanzarse al agua | She could dive when she was nine. | Ella sabía lanzarse al agua a los nueve años.
count | contar (números) | He could count to one hundred. | Él sabía contar hasta cien.
ride a horse | montar a caballo | My uncle could ride a horse. | Mi tío sabía montar a caballo.
by myself | yo solo, sin ayuda | I cooked dinner by myself. | Hice la cena yo solo, sin ayuda.
tie my shoes | amarrarme los zapatos | I couldn’t tie my shoes. | No sabía amarrarme los zapatos.
handwriting | letra (al escribir) | Your handwriting is very clear. | Tu letra es muy clara.
G Could, el pasado de can | Could dice lo que alguien podía o sabía hacer antes. La negación es couldn’t. El verbo que sigue va sin to: I could swim.
E I could read at four. | Yo sabía leer a los cuatro años.
E We couldn’t sleep. | No pudimos dormir.
M I could to skate. | I could skate. | Después de could no va to.
L I couldn’t swim at five. | I could swim at five. | I couldn’t sing at five.
D Una mamá y su hija miran fotos viejas.
> Sofi: Could you skate when you were little? | ¿Sabías patinar cuando eras pequeña?
> Mom: Yes, but I couldn’t swim. | Sí, pero no sabía nadar.
> Sofi: Really? I could swim at five! | ¿En serio? ¡Yo sabía nadar a los cinco!
> Mom: I know. I was your teacher. | Lo sé. Yo era tu profesora.
? ¿Qué no sabía hacer la mamá? | Nadar | Patinar | Leer
O I couldn’t swim very well | Yo no sabía nadar muy bien | can
O Could you read at five | ¿Sabías leer a los cinco? | did
Q Completa: She could ___ at seven. | dive | dives | to dive
Q El pasado de “I can’t skate” es… | I couldn’t skate. | I didn’t can skate. | I can’t skated.
Q I did it by myself significa… | Lo hice sin ayuda | Lo hice para mí | Lo hice con alguien
Q One, two, three… Eso es… | count | whistle | dive

# a2-personality | El carácter | Decir cómo es una persona por dentro.
polite | educado, amable | The waiter was very polite. | El mesero fue muy educado.
lazy | perezoso | My cat is really lazy. | Mi gato es muy perezoso.
generous | generoso | Your aunt is so generous. | Tu tía es muy generosa.
serious | serio | Our teacher looks serious. | Nuestro profesor parece serio.
cheerful | alegre | She is always cheerful. | Ella siempre está alegre.
messy | desordenado | My brother is a bit messy. | Mi hermano es un poco desordenado.
talkative | conversador | He is quite talkative. | Él es bastante conversador.
clever | ingenioso | That was a clever answer. | Esa fue una respuesta ingeniosa.
G De “un poco” a “muy” | Gradúa un adjetivo con estas palabras, de menos a más: a bit shy, quite shy, very shy, really shy. Van antes del adjetivo.
E He is a bit lazy. | Es un poco perezoso.
E They are quite serious. | Son bastante serios.
M She is polite very. | She is very polite. | Very va antes del adjetivo.
L He is quite polite. | He is quite quiet. | He isn’t polite.
D Hablan de la nueva compañera de apartamento.
> Tom: What is Julia like? | ¿Cómo es Julia?
> Mia: She is cheerful and really generous. | Es alegre y muy generosa.
> Tom: Does she have any bad habits? | ¿Tiene malos hábitos?
> Mia: Well, she is a bit messy. | Bueno, es un poco desordenada.
? ¿Qué defecto tiene Julia? | Es desordenada | Es perezosa | Es seria
O My sister is a bit messy | Mi hermana es un poco desordenada | very
O He was really polite to us | Él fue muy educado con nosotros | politely
Q Alguien que no quiere trabajar es… | lazy | clever | polite
Q Alguien que habla mucho es… | talkative | serious | messy
Q ¿Cuál es más fuerte? | really shy | a bit shy | quite shy
Q ¿Cuál está bien escrita? | She is very kind. | She is kind very. | She very is kind.

# a2-looks2 | Rasgos físicos | Describir el pelo y la cara de alguien.
beard | barba | My uncle has a long beard. | Mi tío tiene una barba larga.
mustache | bigote | He has a small mustache. | Él tiene un bigote pequeño.
curly | crespo, rizado | She has curly hair. | Ella tiene el pelo crespo.
blond | rubio | The boy is blond. | El niño es rubio.
bald | calvo | My grandfather is bald. | Mi abuelo es calvo.
slim | delgado, esbelto | The dancer is tall and slim. | La bailarina es alta y esbelta.
tattoo | tatuaje | He has a tattoo on his arm. | Él tiene un tatuaje en el brazo.
wrinkle | arruga | She has a wrinkle near her eye. | Ella tiene una arruga cerca del ojo.
G Be o have para describir | Usa be con adjetivos: he is bald, she is slim. Usa have con partes y cosas: he has a beard, she has curly hair. Hair va sin a.
E She has short curly hair. | Tiene el pelo corto y crespo.
E They are blond. | Son rubios.
M She has a curly hair. | She has curly hair. | Hair no lleva a cuando hablas de todo el pelo.
L He has a long beard. | He has a long bed. | He had a long beard.
D En el aeropuerto, una mujer busca a un cliente.
> Nora: What does Mr. Bell look like? | ¿Cómo es físicamente el señor Bell?
> Ivan: He is tall and bald. | Es alto y calvo.
> Nora: Does he have a mustache? | ¿Tiene bigote?
> Ivan: No, but he has a gray beard. | No, pero tiene la barba gris.
? ¿Cómo es el señor Bell? | Calvo y con barba | Rubio y con bigote | Bajo y con barba
O She has long curly hair | Ella tiene el pelo largo y crespo | is
O Does he have a mustache | ¿Él tiene bigote? | has
Q Completa: My father ___ bald. | is | has | have
Q Completa: Ana ___ curly hair. | has | is | have
Q Una persona sin pelo es… | bald | blond | slim
Q Lo que crece entre la nariz y la boca es el… | mustache | wrinkle | tattoo

# a2-reflexive | Uno mismo | Contar lo que alguien se hace a sí mismo.
introduce | presentar (a alguien) | Let me introduce myself. | Permíteme presentarme.
shave | afeitarse | He shaves every morning, but I shave on Mondays. | Él se afeita cada mañana, pero yo me afeito los lunes.
get ready | alistarse | We need to get ready now. | Tenemos que alistarnos ya.
burn | quemar | Be careful, don’t burn yourself. | Cuidado, no te quemes.
makeup | maquillaje | She wears makeup to work. | Ella usa maquillaje para ir a trabajar.
behave | portarse bien | Kids, please behave today. | Niños, por favor pórtense bien hoy.
each other | el uno al otro | They love each other. | Se aman el uno al otro.
themselves | a sí mismos | They see themselves in the mirror. | Se ven a sí mismos en el espejo.
G Myself, yourself, herself | Cuando la acción recae en la misma persona, usa myself, yourself, himself, herself, ourselves o themselves. Muchas rutinas no lo necesitan: I shave, I get dressed.
E I cut myself. | Me corté.
E She looked at herself. | Ella se miró.
M I wake up myself at six. | I wake up at six. | En inglés las rutinas no llevan “me”.
L He cut himself. | She cut herself. | He cut his hair.
D En la cocina, algo sale mal.
> Leo: Ouch! | ¡Ay!
> Emma: Did you burn yourself? | ¿Te quemaste?
> Leo: No, I cut myself with the knife. | No, me corté con el cuchillo.
> Emma: Sit down. I will help you. | Siéntate. Te voy a ayudar.
? ¿Qué le pasó a Leo? | Se cortó | Se quemó | Se cayó
O She cut herself with a knife | Ella se cortó con un cuchillo | himself
O Can you introduce yourself | ¿Puedes presentarte? | myself
Q Completa: He looked at ___ in the mirror. | himself | herself | myself
Q Completa: I burned ___. | myself | me | yourself
Q ¿Cuál es correcta? | I shave every day. | I shave me every day. | I myself shave me.
Q Ana ama a Luis y Luis ama a Ana. They love ___. | each other | themselves | himself

# a2-manner | Cómo se hace algo | Describir la manera de hacer las cosas.
quickly | rápidamente | He ate quickly. | Él comió rápidamente.
carefully | con cuidado | Please drive carefully. | Por favor maneja con cuidado.
loudly | en voz muy alta | They talk loudly. | Ellos hablan en voz muy alta.
quietly | sin hacer ruido | Close the door quietly. | Cierra la puerta sin hacer ruido.
well | bien | You speak English well. | Hablas bien inglés.
badly | mal | The team played badly. | El equipo jugó mal.
easily | con facilidad | She learns languages easily. | Ella aprende idiomas con facilidad.
safely | sin peligro | We arrived home safely. | Llegamos a casa sin peligro.
G Adjetivo + -ly | Para decir cómo se hace algo, agrega -ly al adjetivo: quick, quickly. Si termina en -y, cambia a -ily: easy, easily. Good es irregular: well. Fast y hard no cambian.
E She sings beautifully. | Ella canta hermosamente.
E He works hard. | Él trabaja duro.
M You speak English good. | You speak English well. | Good describe cosas; well describe acciones.
L He talks very quietly. | He talks very quickly. | He walks very quietly.
D Un instructor habla con su alumna después de manejar.
> Teacher: You drove very well today. | Hoy manejaste muy bien.
> Alma: Thank you! I tried to drive carefully. | ¡Gracias! Intenté manejar con cuidado.
> Teacher: But you stopped badly at the corner. | Pero frenaste mal en la esquina.
> Alma: OK, next time I will stop slowly. | Bien, la próxima vez frenaré despacio.
? ¿Qué hizo mal Alma? | Frenar | Girar | Salir
O She speaks English very well | Ella habla inglés muy bien | good
O He opened the letter carefully | Él abrió la carta con cuidado | careful
Q El adverbio de easy es… | easily | easyly | easy way
Q Completa: The baby is asleep. Talk ___. | quietly | loudly | quiet
Q Completa: He plays the guitar ___. | well | good | goodly
Q ¿Cuál está bien escrita? | She runs fast. | She runs fastly. | She fast runs.

# a2-newhome | Un barrio nuevo | Hablar de una casa o un barrio y cómo era antes.
furniture | muebles | The furniture is new. | Los muebles son nuevos.
elevator | ascensor | There was no elevator. | No había ascensor.
downstairs | abajo, en el piso de abajo | The kitchen is downstairs. | La cocina está en el piso de abajo.
upstairs | arriba, en el piso de arriba | The bedrooms are upstairs. | Las habitaciones están en el piso de arriba.
neighborhood | barrio | This is a quiet neighborhood. | Este es un barrio tranquilo.
roommate | compañero de vivienda | My roommate cooks very well. | Mi compañero de vivienda cocina muy bien.
move in | mudarse (entrar) | We can move in on Friday. | Podemos mudarnos el viernes.
basement | sótano | There were boxes in the basement. | Había cajas en el sótano.
G There was, there were | “Había” tiene dos formas: there was con una cosa y there were con varias. Se niega con there wasn’t y there weren’t.
E There was a park here. | Aquí había un parque.
E There were two bathrooms. | Había dos baños.
M There was many boxes. | There were many boxes. | Con varias cosas se usa were.
L There was a school here. | There is a school here. | There was a pool here.
D Una abuela muestra su antiguo barrio.
> Grandma: This was my neighborhood. | Este era mi barrio.
> Nico: Was there a supermarket? | ¿Había un supermercado?
> Grandma: No, but there were many small stores. | No, pero había muchas tiendas pequeñas.
> Nico: It looks very different now. | Ahora se ve muy diferente.
? ¿Qué había antes en el barrio? | Tiendas pequeñas | Un supermercado | Un ascensor
O There were two trees here | Aquí había dos árboles | was
O There wasn’t an elevator | No había ascensor | weren’t
Q Completa: There ___ a bank on this corner. | was | were | be
Q Completa: There ___ five people in the house. | were | was | is
Q Sofás, camas y mesas son… | furniture | basement | elevator
Q La parte de la casa que está bajo tierra es el… | basement | upstairs | elevator

# a2-housethings | Cosas útiles de la casa | Explicar para qué sirve algo.
drawer | cajón | The spoons are in the drawer. | Las cucharas están en el cajón.
shelf | estante | Put the books on the shelf. | Pon los libros en el estante.
curtain | cortina | Can you close the curtain? | ¿Puedes cerrar la cortina?
oven | horno | The cake is in the oven. | La torta está en el horno.
washing machine | lavadora | The washing machine is very old. | La lavadora es muy vieja.
vacuum cleaner | aspiradora | I use a vacuum cleaner for the carpet. | Uso una aspiradora para la alfombra.
heater | calentador | Turn the heater on, please. | Prende el calentador, por favor.
trash can | caneca de basura | The trash can is full. | La caneca de basura está llena.
G For + -ing para el uso | Para decir para qué sirve un objeto, usa for y el verbo con -ing: It is for cleaning. Para tu intención usa to: I use it to clean.
E This knife is for cutting bread. | Este cuchillo es para cortar pan.
E I use it to open bottles. | Lo uso para abrir botellas.
M It is for to cook. | It is for cooking. | Después de for va el verbo con -ing.
L The keys are in the drawer. | The keys are on the door. | The key is in the drawer.
D Dos hermanos arreglan la cocina nueva.
> Beto: What is this for? | ¿Para qué es esto?
> Lina: It is for making juice. Put it on the shelf. | Es para hacer jugo. Ponlo en el estante.
> Beto: And the knives? | ¿Y los cuchillos?
> Lina: In the first drawer. | En el primer cajón.
? ¿Dónde van los cuchillos? | En el cajón | En el estante | En el horno
O This is for cleaning windows | Esto es para limpiar ventanas | clean
O Put the plates on the shelf | Pon los platos en el estante | at
Q Completa: It is for ___ clothes. | washing | wash | to wash
Q ¿Dónde haces una torta? | In the oven | In the drawer | In the curtain
Q Completa: I use it ___ cut paper. | to | for | for to
Q Sirve para limpiar alfombras. | vacuum cleaner | washing machine | heater

# a2-homefix | Algo se dañó | Pedir y ofrecer ayuda con daños de la casa.
light bulb | bombillo | We need a new light bulb. | Necesitamos un bombillo nuevo.
faucet | llave del agua | The faucet doesn’t close. | La llave del agua no cierra.
stuck | atascado | The window is stuck. | La ventana está atascada.
ladder | escalera (de mano) | He is on the ladder. | Él está en la escalera.
hammer | martillo | I can’t find the hammer. | No encuentro el martillo.
glue | pegante | I need some glue for this chair. | Necesito pegante para esta silla.
tape | cinta pegante | Use tape to close the box. | Usa cinta pegante para cerrar la caja.
nail | clavo, puntilla | There is a nail on the floor. | Hay una puntilla en el piso.
G Something, anything, nothing | Usa something para afirmar, anything para preguntar o negar, y nothing para “nada” con el verbo en afirmativo: There is nothing here.
E I heard something. | Oí algo.
E I didn’t buy anything. | No compré nada.
M I don’t have nothing. | I don’t have anything. | En inglés no se niega dos veces.
L There is something in the sink. | There is nothing in the sink. | There is something in the zinc.
D La puerta del baño no abre.
> Olga: Is anything wrong? | ¿Pasa algo malo?
> Dan: Yes, the door is stuck. | Sí, la puerta está atascada.
> Olga: Do you need anything? | ¿Necesitas algo?
> Dan: Yes, bring me the hammer, please. | Sí, tráeme el martillo, por favor.
? ¿Qué está atascado? | La puerta | La ventana | El cajón
O There is something behind the door | Hay algo detrás de la puerta | anything
O I didn’t buy anything expensive | No compré nada caro | nothing
Q Completa: It is dark. I can’t see ___. | anything | nothing | something
Q Completa: The box is empty. There is ___ in it. | nothing | anything | something
Q Para cambiar un bombillo alto necesitas una… | ladder | faucet | tape
Q Golpeas un clavo con un… | hammer | glue | nail

# a2-decorate | Decorar el cuarto | Elegir entre varias cosas parecidas.
poster | afiche | There is a poster on my wall. | Hay un afiche en mi pared.
frame | marco | I like the black frame. | Me gusta el marco negro.
cushion | cojín | The red cushion is soft. | El cojín rojo es suave.
vase | florero | Put the flowers in the vase. | Pon las flores en el florero.
decorate | decorar | We want to decorate the living room. | Queremos decorar la sala.
cozy | acogedor | This room is so cozy. | Este cuarto es muy acogedor.
old-fashioned | anticuado | That lamp is old-fashioned. | Esa lámpara es anticuada.
modern | moderno | Their kitchen is very modern. | Su cocina es muy moderna.
G One y ones para no repetir | Usa one en lugar de una cosa ya nombrada y ones para varias: I like the blue one. I prefer the small ones.
E This cup is dirty. I need a clean one. | Esta taza está sucia. Necesito una limpia.
E The red ones are cheap. | Los rojos son baratos.
M I like the blue. | I like the blue one. | El adjetivo no va solo: necesita one.
L I like the green one. | I like the green ones. | I like the gray one.
D En una tienda de decoración.
> Cata: Which lamp do you like? | ¿Cuál lámpara te gusta?
> Rob: The modern one. | La moderna.
> Cata: And the cushions? | ¿Y los cojines?
> Rob: The yellow ones. They are cozy. | Los amarillos. Son acogedores.
? ¿Qué cojines prefiere Rob? | Los amarillos | Los rojos | Los verdes
O I prefer the small one | Prefiero el pequeño | ones
O How much are the red ones | ¿Cuánto cuestan los rojos? | one
Q Completa: These shoes are old. I want new ___. | ones | one | them
Q Completa: This pen is bad. Do you have another ___? | one | ones | it
Q Lo contrario de modern es… | old-fashioned | cozy | clever
Q Las flores van en un… | vase | frame | poster

# a2-eatingout | Pedir en un restaurante | Ordenar una comida completa.
menu | carta, menú | Can I see the menu, please? | ¿Puedo ver la carta, por favor?
starter | entrada (plato) | For my starter, I’ll have soup. | De entrada, quiero sopa.
main course | plato principal | The main course is fish. | El plato principal es pescado.
side dish | acompañamiento | Rice is a good side dish. | El arroz es un buen acompañamiento.
napkin | servilleta | Could I have a napkin? | ¿Me das una servilleta?
tip | propina | We left a good tip. | Dejamos una buena propina.
takeout | comida para llevar | Let’s get takeout tonight. | Pidamos comida para llevar esta noche.
well done | bien asado | I like my meat well done. | Me gusta la carne bien asada.
G I’ll have… para pedir | Cuando decides en el momento, usa I’ll: I’ll have the soup. Es la forma natural de pedir. I want suena brusco con un mesero.
E I’ll have the chicken, please. | Quiero el pollo, por favor.
E I’ll take the salad. | Llevo la ensalada.
M I will to have the fish. | I’ll have the fish. | Después de will no va to.
L I’ll have the soup, please. | I’ll have the soap, please. | I had the soup, please.
D Una pareja pide la cena.
> Waiter: Are you ready to order? | ¿Listos para pedir?
> Sara: Yes. I’ll have the salad as a starter. | Sí. De entrada quiero la ensalada.
> Waiter: And for your main course? | ¿Y de plato principal?
> Sara: I’ll have the beef, well done. | Quiero la carne, bien asada.
? ¿Qué pide Sara de entrada? | Ensalada | Carne | Sopa
O I’ll have the fish with rice | Quiero el pescado con arroz | to
O Could I see the menu | ¿Puedo ver la carta? | can’t
Q El mesero pregunta qué quieres. Dices… | I’ll have the pasta. | I have the pasta. | I having the pasta.
Q El dinero extra para el mesero es la… | tip | napkin | starter
Q Primero llega el… | starter | main course | tip
Q Te limpias la boca con una… | napkin | menu | takeout

# a2-cooking2 | Paso a paso en la cocina | Dar y seguir instrucciones al cocinar.
bake | hornear | Bake it for thirty minutes. | Hornéalo durante treinta minutos.
fry | freír | Fry the eggs in butter. | Fríe los huevos en mantequilla.
mix | mezclar | Mix the milk and the eggs. | Mezcla la leche y los huevos.
peel | pelar | Peel the potatoes first. | Pela las papas primero.
stir | revolver | Stir the soup slowly. | Revuelve la sopa despacio.
pour | servir, verter | Pour the water into the glass. | Vierte el agua en el vaso.
pan | sartén | The pan is very hot. | La sartén está muy caliente.
grill | asar a la parrilla | We grill meat on Sundays. | Asamos carne los domingos.
G It y them para no repetir | Reemplaza una cosa por it y varias por them. Van después del verbo: Peel the potato and cut it. Peel the carrots and cut them.
E Wash the apples and cut them. | Lava las manzanas y córtalas.
E Take the pan and wash it. | Toma la sartén y lávala.
M Peel the potatoes and fry it. | Peel the potatoes and fry them. | Potatoes es plural: se reemplaza por them.
L Mix the eggs and stir them. | Mix the eggs and steer them. | Mix the egg and stir it.
D Un padre le enseña a cocinar a su hijo.
> Dad: First, peel the potatoes. | Primero, pela las papas.
> Teo: Do I cut them now? | ¿Las corto ahora?
> Dad: Yes. Then fry them in the big pan. | Sí. Luego fríelas en la sartén grande.
> Teo: This is fun! | ¡Esto es divertido!
? ¿Qué hace Teo después de cortar las papas? | Las fríe | Las hornea | Las pela
O Peel the carrots and cut them | Pela las zanahorias y córtalas | it
O Pour the milk into the cup | Vierte la leche en la taza | them
Q Completa: Take the eggs and mix ___. | them | it | they
Q Completa: The soup is ready. Try ___! | it | them | its
Q Una torta se hace en el horno. El verbo es… | bake | fry | peel
Q Le quitas la cáscara a una papa. El verbo es… | peel | pour | stir

# a2-ingredients | Ingredientes | Hablar de lo que hay y lo que falta.
flour | harina | We don’t have much flour. | No tenemos mucha harina.
vinegar | vinagre | Add some vinegar to the salad. | Agrega vinagre a la ensalada.
cream | crema de leche | I put cream in my coffee. | Le pongo crema al café.
shrimp | camarón | This soup has shrimp. | Esta sopa tiene camarón.
beef | carne de res | Beef is expensive here. | La carne de res es cara aquí.
pork | carne de cerdo | She doesn’t eat pork. | Ella no come carne de cerdo.
mushroom | champiñón | There is one mushroom left. | Queda un champiñón.
spinach | espinaca | Spinach is good for you. | La espinaca es buena para ti.
G Lo que se cuenta y lo que no | Eggs y mushrooms se cuentan: How many eggs? Flour, cream y beef no: How much flour? Los que no se cuentan van con is y sin plural.
E How much cream do we need? | ¿Cuánta crema necesitamos?
E How many mushrooms are there? | ¿Cuántos champiñones hay?
M How many flour do you need? | How much flour do you need? | La harina no se cuenta por unidades: va con much.
L We need some flour. | We need some flowers. | We need some more.
D Van a preparar una pasta.
> Vera: How much cream do we have? | ¿Cuánta crema tenemos?
> Max: Not much. But there are ten mushrooms. | No mucha. Pero hay diez champiñones.
> Vera: And shrimp? | ¿Y camarón?
> Max: No, we need to buy some. | No, tenemos que comprar.
? ¿Qué tienen que comprar? | Camarón | Champiñones | Harina
O How much flour do we need | ¿Cuánta harina necesitamos? | many
O There isn’t much cream | No hay mucha crema | many
Q Completa: How ___ mushrooms do you want? | many | much | any
Q Completa: The beef ___ in the fridge. | is | are | were
Q La harina en inglés suena casi igual que… | flower | floor | four
Q ¿Cuál es una verdura? | spinach | beef | pork

# a2-diet | Lo que comes y lo que no | Hablar de dietas y coincidir con otros.
vegetarian | vegetariano | My sister is vegetarian. | Mi hermana es vegetariana.
allergic | alérgico | I am allergic to shrimp. | Soy alérgico al camarón.
snack | merienda | I need a snack at four. | Necesito una merienda a las cuatro.
fresh | fresco | The bread is fresh. | El pan está fresco.
raw | crudo | I don’t eat raw fish. | No como pescado crudo.
frozen | congelado | Frozen vegetables are cheap. | Las verduras congeladas son baratas.
junk food | comida chatarra | Junk food is bad for you. | La comida chatarra te hace daño.
lose weight | bajar de peso | He wants to lose weight. | Él quiere bajar de peso.
G Too y either al final | Para decir “también”, pon too al final: I like it too. Para “tampoco”, usa either con un verbo negativo: I don’t like it either.
E She eats fish too. | Ella también come pescado.
E I don’t drink soda either. | Yo tampoco tomo gaseosa.
M I don’t eat meat too. | I don’t eat meat either. | En frases negativas se usa either.
L I don’t eat meat either. | I don’t eat meat at all. | I eat meat too.
D Planean la comida para unos invitados.
> Rita: Ana doesn’t eat meat. | Ana no come carne.
> Joel: Is she vegetarian? | ¿Es vegetariana?
> Rita: Yes, and Luis is allergic to milk. | Sí, y Luis es alérgico a la leche.
> Joel: I don’t drink milk either. Let’s make rice with vegetables! | Yo tampoco tomo leche. ¡Hagamos arroz con verduras!
? ¿Quién es alérgico a la leche? | Luis | Ana | Joel
O I don’t eat meat either | Yo tampoco como carne | too
O She likes fresh fruit too | A ella también le gusta la fruta fresca | either
Q Completa: He isn’t hungry. I’m not hungry ___. | either | too | also not
Q Completa: You like fish? I like it ___! | too | either | neither
Q Sushi muchas veces lleva pescado… | raw | allergic | vegetarian
Q Una persona que no come carne es… | vegetarian | frozen | allergic

# a2-money | En el banco | Manejar dinero y preguntar cuánto cuesta algo.
ATM | cajero automático | Where is the nearest ATM? | ¿Dónde está el cajero automático más cercano?
coin | moneda | I found a coin on the street. | Encontré una moneda en la calle.
account | cuenta (bancaria) | I want to open an account. | Quiero abrir una cuenta.
withdraw | retirar dinero | I need to withdraw fifty dollars. | Necesito retirar cincuenta dólares.
cashier | cajero (persona) | The cashier was very friendly. | El cajero fue muy amable.
for free | gratis | Kids can enter for free. | Los niños entran gratis.
exchange | cambiar (dinero) | Where can I exchange my money? | ¿Dónde puedo cambiar mi dinero?
debt | deuda | He paid his debt last month. | Él pagó su deuda el mes pasado.
G Preguntar con cost | Cost es un verbo: necesita does o did para preguntar. How much does it cost? How much did it cost? En pasado no cambia: It cost ten dollars.
E How much do the tickets cost? | ¿Cuánto cuestan los tiquetes?
E My phone cost a lot. | Mi celular costó mucho.
M How much costs this bag? | How much does this bag cost? | Falta does, y cost va al final.
L How much does it cost? | How much did it cost? | How much is the coat?
D Un turista habla con un empleado del banco.
> Pedro: Excuse me, can I exchange money here? | Disculpe, ¿puedo cambiar dinero aquí?
> Clerk: Yes. How much do you want to exchange? | Sí. ¿Cuánto quiere cambiar?
> Pedro: Two hundred dollars. How much does it cost? | Doscientos dólares. ¿Cuánto cuesta?
> Clerk: Nothing. It is for free today. | Nada. Hoy es gratis.
? ¿Cuánto cobra el banco? | Nada | Doscientos dólares | Dos dólares
O How much does this bag cost | ¿Cuánto cuesta este bolso? | costs
O I need to withdraw some money | Necesito retirar dinero | withdrew
Q Completa: How much ___ the shoes cost? | do | does | are
Q Completa: Last year it ___ ten dollars. | cost | costed | costs
Q Si no pagas nada, es… | for free | debt | coin
Q Sacas dinero de una máquina. ¿Cuál? | ATM | account | cashier

# a2-online | Comprar por internet | Hacer un pedido y contar cómo llegó.
online | en línea | I buy my books online. | Compro mis libros en línea.
delivery | entrega a domicilio | Delivery takes two days. | La entrega tarda dos días.
package | paquete | Your package is here. | Tu paquete está aquí.
review | reseña | I read a good review. | Leí una buena reseña.
click | hacer clic | Click on the photo. | Haz clic en la foto.
on sale | en oferta | These shoes are on sale. | Estos zapatos están en oferta.
search | hacer una búsqueda | You can search by color. | Puedes hacer una búsqueda por color.
out of stock | agotado | That size is out of stock. | Esa talla está agotada.
G Else: algo más, alguien más | Else va después de something, anything, someone, what o who: Anything else? What else do you need?
E Do you want something else? | ¿Quieres algo más?
E Who else is coming? | ¿Quién más viene?
M Do you want other thing? | Do you want something else? | “Otra cosa” se dice something else.
L Do you need anything else? | Do you need anything less? | Do you need something?
D Una madre y su hijo hacen un pedido.
> Mom: The jacket is on sale. Click on it. | La chaqueta está en oferta. Haz clic.
> Alex: Oh no, my size is out of stock. | Ay no, mi talla está agotada.
> Mom: Do you like anything else? | ¿Te gusta algo más?
> Alex: Yes, this one has good reviews. | Sí, esta tiene buenas reseñas.
? ¿Por qué no compran la primera chaqueta? | No hay su talla | Es muy cara | Tiene malas reseñas
O Do you need anything else | ¿Necesitas algo más? | other
O Your package is at the door | Tu paquete está en la puerta | are
Q En la tienda preguntan si quieres más. Oyes… | Anything else? | Other thing? | More else?
Q Completa: What ___ did you buy? | else | other | more thing
Q Si cuesta menos por unos días, está… | on sale | out of stock | online
Q Antes de comprar, lees una… | review | package | delivery

# a2-materials | De qué está hecho | Describir ropa y objetos con varios adjetivos.
cotton | algodón | I like cotton shirts. | Me gustan las camisas de algodón.
leather | cuero | He has a leather jacket. | Él tiene una chaqueta de cuero.
wool | lana | This wool sweater is warm. | Este saco de lana es abrigado.
silk | seda | She bought a silk scarf. | Ella compró una bufanda de seda.
silver | plata | It is a silver ring. | Es un anillo de plata.
striped | de rayas | He wears a striped shirt. | Él lleva una camisa de rayas.
plain | liso, sin diseño | I prefer a plain dress. | Prefiero un vestido liso.
paper | papel | We use paper bags. | Usamos bolsas de papel.
G El orden de los adjetivos | Van antes del sustantivo y en este orden: opinión, tamaño, color y material. A nice small black leather bag.
E a beautiful silk dress | un hermoso vestido de seda
E two big blue boxes | dos cajas azules grandes
M a leather black jacket | a black leather jacket | El color va antes del material.
L I want a black leather bag. | I want a black letter bag. | I want a blue leather bag.
D En una tienda, buscan un regalo.
> Clerk: Can I help you? | ¿Le puedo ayudar?
> Oscar: I am looking for a nice wool scarf. | Busco una bonita bufanda de lana.
> Clerk: Striped or plain? | ¿De rayas o lisa?
> Oscar: Plain, please. My wife loves simple things. | Lisa, por favor. A mi esposa le encantan las cosas sencillas.
? ¿Qué busca Oscar? | Una bufanda lisa | Una bufanda de rayas | Un saco de seda
O He has a black leather jacket | Él tiene una chaqueta negra de cuero | letter
O She bought a small silver ring | Ella compró un anillo pequeño de plata | silvers
Q ¿Cuál tiene el orden correcto? | a big red wool hat | a wool red big hat | a red wool big hat
Q La lana viene de… | a sheep | a tree | a fish
Q Una camisa sin diseño es… | plain | striped | silver
Q “Un reloj viejo de plata” se dice… | an old silver watch | a silver old watch | a watch old silver

# a2-clothes3 | Detalles de la ropa | Decir cómo te queda algo.
sleeve | manga | This shirt has one long sleeve. | Esta camisa tiene una manga larga.
button | botón | A button fell off my coat. | Se le cayó un botón a mi abrigo.
pocket | bolsillo | My keys are in my pocket. | Mis llaves están en mi bolsillo.
zipper | cremallera | The zipper is broken. | La cremallera está dañada.
tight | apretado | These jeans are too tight. | Estos jeans están muy apretados.
loose | suelto, flojo | I like loose clothes. | Me gusta la ropa suelta.
sneakers | tenis, zapatillas | My sneakers are white. | Mis tenis son blancos.
hoodie | saco con capucha | He wears a gray hoodie. | Él lleva un saco gris con capucha.
G Prendas que siempre son plural | Pants, jeans, shorts y glasses son plural aunque sea una sola prenda: These pants are nice. Para contar usa a pair of: a pair of jeans.
E These jeans are loose. | Este jean está suelto.
E I need a pair of glasses. | Necesito unas gafas.
M This pants is tight. | These pants are tight. | Pants es plural: these y are.
L These pants are too tight. | These pants are too light. | These pans are too tight.
D En el probador de una tienda.
> Kim: How do the jeans fit? | ¿Cómo te queda el jean?
> Andrés: They are too tight. | Está muy apretado.
> Kim: Try a bigger pair. | Prueba uno más grande.
> Andrés: These are perfect, and they have big pockets! | Este es perfecto, ¡y tiene bolsillos grandes!
? ¿Qué problema tenía el primer jean? | Estaba apretado | Estaba suelto | No tenía bolsillos
O These jeans are too tight | Este jean está muy apretado | is
O I bought a pair of sneakers | Compré un par de tenis | pairs
Q Completa: These pants ___ new. | are | is | was
Q Lo contrario de tight es… | loose | lose | long
Q Guardas las monedas en el… | pocket | sleeve | zipper
Q ¿Cuál es correcta? | a pair of shorts | a shorts | one short pants

# a2-signs | Letreros | Entender avisos y prohibiciones.
sign | letrero, señal | The sign says “closed”. | El letrero dice “cerrado”.
exit | salida | Where is the exit? | ¿Dónde está la salida?
entrance | entrada (puerta) | The entrance is on the left. | La entrada está a la izquierda.
danger | peligro | Danger! Don’t touch. | ¡Peligro! No tocar.
smoke | fumar | You can’t smoke here. | No puedes fumar aquí.
out of order | fuera de servicio | The elevator is out of order. | El ascensor está fuera de servicio.
litter | tirar basura | Please don’t litter. | Por favor no tires basura.
beware of | cuidado con | Beware of the dog. | Cuidado con el perro.
G No + -ing en los avisos | Los letreros prohíben con No y el verbo en -ing: No smoking, No parking. Hablando, usa Don’t: Don’t smoke here.
E No swimming. | Prohibido nadar.
E Don’t feed the animals. | No alimentes a los animales.
M No to park. | No parking. | En un aviso va No y el verbo con -ing.
L You can’t smoke here. | You can smoke here. | You can’t speak here.
D En la entrada de un parque natural.
> Ivy: What does that sign say? | ¿Qué dice ese letrero?
> Raúl: It says “No swimming”. | Dice “Prohibido nadar”.
> Ivy: Why? The water looks nice. | ¿Por qué? El agua se ve bien.
> Raúl: Look: “Danger, crocodiles”! | Mira: ¡“Peligro, cocodrilos”!
? ¿Por qué no se puede nadar? | Hay cocodrilos | Está cerrado | El agua está fría
O The elevator is out of order | El ascensor está fuera de servicio | an
O Don’t feed the animals | No alimentes a los animales | not
Q No parking significa que no puedes… | estacionar | entrar | hablar
Q El baño no funciona. El letrero dice… | Out of order | Beware of the dog | Entrance
Q Sales por la… | exit | entrance | danger
Q Completa: No ___ in the hospital. | smoking | smoke | to smoke

# a2-road | En la carretera | Preguntar distancias, tiempos y velocidad.
gas station | estación de gasolina | We stopped at a gas station. | Paramos en una estación de gasolina.
seat belt | cinturón de seguridad | Put on your seat belt. | Ponte el cinturón de seguridad.
speed | velocidad | The speed here is very low. | La velocidad aquí es muy baja.
parking lot | parqueadero | The parking lot is full. | El parqueadero está lleno.
license | licencia (de conducir) | Can I see your license? | ¿Puedo ver su licencia?
sidewalk | andén, acera | Walk on the sidewalk. | Camina por el andén.
highway | autopista | The highway is closed today. | La autopista está cerrada hoy.
brakes | frenos | The brakes are not working. | Los frenos no están funcionando.
G How + adjetivo | Junta how con otra palabra para medir: how far (qué tan lejos), how fast (qué tan rápido), how big (qué tan grande), how often (cada cuánto).
E How far is the beach? | ¿Qué tan lejos está la playa?
E How fast can it go? | ¿Qué tan rápido puede ir?
M What so far is it? | How far is it? | “Qué tan” se dice how.
L How far is the gas station? | How far is the bus station? | How was the gas station?
D Una familia va en carro a la playa.
> Tina: How far is the hotel? | ¿Qué tan lejos está el hotel?
> Dad: About one hundred kilometers. | Como cien kilómetros.
> Tina: Can we stop at a gas station? | ¿Podemos parar en una estación de gasolina?
> Dad: Sure. There is one after the bridge. | Claro. Hay una después del puente.
? ¿Dónde está la estación de gasolina? | Después del puente | Al lado del hotel | En la playa
O How far is the next town | ¿Qué tan lejos está el próximo pueblo? | much
O Put on your seat belt | Ponte el cinturón de seguridad | in
Q Completa: ___ far is your office? | How | What | Which
Q Para conducir legalmente necesitas una… | license | speed | sidewalk
Q Las personas caminan por el… | sidewalk | highway | seat belt
Q How big is it? pregunta por… | el tamaño | la distancia | el precio

# a2-sights | Lugares para conocer | Explicar qué es un lugar.
city hall | alcaldía | City hall is next to the park. | La alcaldía está al lado del parque.
stadium | estadio | The stadium was full. | El estadio estaba lleno.
fountain | fuente | Meet me at the fountain. | Nos vemos en la fuente.
statue | estatua | That statue is very old. | Esa estatua es muy antigua.
tower | torre | You can see the tower from here. | Puedes ver la torre desde aquí.
castle | castillo | They visited an old castle. | Visitaron un castillo antiguo.
harbor | puerto | There are many boats in the harbor. | Hay muchos barcos en el puerto.
cathedral | catedral | The cathedral opens at eight. | La catedral abre a las ocho.
G Where para describir un lugar | Une dos ideas con where cuando hablas de un sitio: This is the café where we met. No es una pregunta, así que no cambia el orden.
E That is the house where I grew up. | Esa es la casa donde crecí.
E A stadium is a place where teams play. | Un estadio es un lugar donde juegan los equipos.
M This is the park where do I run. | This is the park where I run. | No es pregunta: no lleva do.
L This is the place where we met. | This is the place where we eat. | This is the plate we meant.
D Una guía muestra la ciudad.
> Guide: This is the square where people dance on Sundays. | Esta es la plaza donde la gente baila los domingos.
> Hugo: And what is that tower? | ¿Y qué es esa torre?
> Guide: It is part of an old castle. | Es parte de un castillo antiguo.
> Hugo: Is that the place where the king lived? | ¿Ese es el lugar donde vivía el rey?
? ¿De qué hace parte la torre? | De un castillo | De una catedral | De la alcaldía
O This is the café where we met | Este es el café donde nos conocimos | what
O That is the house where she lives | Esa es la casa donde ella vive | does
Q Completa: This is the school ___ I studied. | where | who | what
Q El lugar donde juegan fútbol ante mucha gente es el… | stadium | harbor | fountain
Q El lugar donde están los barcos es el… | harbor | castle | tower
Q ¿Cuál está bien escrita? | the store where I work | the store where do I work | the store where work I

# a2-stores | Tiendas y servicios | Decir para qué vas a un lugar.
barbershop | barbería | He is at the barbershop. | Él está en la barbería.
laundromat | lavandería | I go to the laundromat on Mondays. | Voy a la lavandería los lunes.
pet store | tienda de mascotas | We bought fish at the pet store. | Compramos peces en la tienda de mascotas.
hardware store | ferretería | The hardware store sells nails. | La ferretería vende puntillas.
travel agency | agencia de viajes | She works at a travel agency. | Ella trabaja en una agencia de viajes.
flower shop | floristería | There is a flower shop near the church. | Hay una floristería cerca de la iglesia.
jewelry store | joyería | He bought the ring at a jewelry store. | Compró el anillo en una joyería.
toy store | juguetería | The kids love the toy store. | A los niños les encanta la juguetería.
G To para decir para qué | Para explicar la razón de una acción usa to + verbo: I went to the store to buy milk. No se usa for con un verbo.
E I came to see you. | Vine a verte.
E She called to say hello. | Llamó para saludar.
M I went for buy bread. | I went to buy bread. | “Para” + verbo se dice to.
L I went to the store to buy a toy. | I went to the store to buy a tie. | I went to the toy store.
D Dos vecinos se cruzan en la calle.
> Mrs. Ruiz: Where are you going? | ¿A dónde vas?
> Fabio: To the hardware store to buy a hammer. | A la ferretería a comprar un martillo.
> Mrs. Ruiz: I am going to the flower shop. | Yo voy a la floristería.
> Fabio: Great, it is on the same street. | Genial, queda en la misma calle.
? ¿Para qué sale Fabio? | Para comprar un martillo | Para comprar flores | Para cortarse el pelo
O She went out to buy flowers | Ella salió a comprar flores | for
O I called to ask a question | Llamé para hacer una pregunta | asking
Q Completa: He went to the bank ___ get cash. | to | for | for to
Q Un perro necesita comida. Vas a la… | pet store | jewelry store | flower shop
Q Completa: I study English ___ travel. | to | for | by
Q Compras un martillo en la… | hardware store | travel agency | laundromat

# a2-landscape | Paisajes | Comparar cosas que son iguales.
desert | desierto | The desert is cold at night. | El desierto es frío de noche.
jungle | selva | Many animals live in the jungle. | Muchos animales viven en la selva.
waterfall | cascada | We swam near the waterfall. | Nadamos cerca de la cascada.
valley | valle | The town is in a green valley. | El pueblo está en un valle verde.
coast | costa | They live on the coast. | Ellos viven en la costa.
cave | cueva | It is dark in the cave. | Está oscuro en la cueva.
sand | arena | The sand is very hot. | La arena está muy caliente.
rock | roca | He sat on a rock. | Se sentó en una roca.
G As… as para igualar | Usa as + adjetivo + as para “tan… como”: as big as a house. En negativo dice que algo es menos: It isn’t as big as mine.
E She is as tall as her mother. | Es tan alta como su mamá.
E Today isn’t as hot as yesterday. | Hoy no hace tanto calor como ayer.
M It is as big than a house. | It is as big as a house. | Con as va otro as, no than.
L The cave is as dark as night. | The cave is as dark as light. | The cave isn’t as dark as night.
D Dos viajeros comparan lugares.
> Eva: Did you like the desert? | ¿Te gustó el desierto?
> Jon: Yes, but it isn’t as beautiful as the coast. | Sí, pero no es tan hermoso como la costa.
> Eva: I love the jungle. | A mí me encanta la selva.
> Jon: The jungle is as hot as an oven! | ¡La selva es tan caliente como un horno!
? ¿Qué lugar prefiere Jon? | La costa | El desierto | La selva
O The jungle isn’t as dry as the desert | La selva no es tan seca como el desierto | than
O The sand is as white as snow | La arena es tan blanca como la nieve | so
Q Completa: My bag is as heavy ___ yours. | as | than | like
Q Un lugar seco y con mucha arena es un… | desert | valley | waterfall
Q Ana is 20. Leo is 20. Entonces… | Ana is as old as Leo. | Ana is older than Leo. | Ana isn’t as old as Leo.
Q El agua que cae desde lo alto es una… | waterfall | cave | rock

# a2-animals3 | Animales salvajes | Decir que algo es menos que otra cosa.
shark | tiburón | We saw a shark in the sea. | Vimos un tiburón en el mar.
whale | ballena | The whale is bigger than the boat. | La ballena es más grande que el barco.
dolphin | delfín | A dolphin is very clever. | Un delfín es muy ingenioso.
wolf | lobo | The wolf lives in the mountains. | El lobo vive en las montañas.
fox | zorro | A fox came into the garden. | Un zorro entró al jardín.
giraffe | jirafa | The giraffe has a long neck. | La jirafa tiene el cuello largo.
eagle | águila | The eagle can see very far. | El águila puede ver muy lejos.
crocodile | cocodrilo | There is a crocodile in the river. | Hay un cocodrilo en el río.
G Less… than | Less es lo contrario de more: less dangerous than, menos peligroso que. Con adjetivos cortos suena mejor not as… as: not as big as.
E Foxes are less dangerous than wolves. | Los zorros son menos peligrosos que los lobos.
E This book is less interesting. | Este libro es menos interesante.
M It is less dangerous that a shark. | It is less dangerous than a shark. | Al comparar se usa than, no that.
L Dolphins are less dangerous than sharks. | Dolphins are more dangerous than sharks. | Dolphins are as dangerous as sharks.
D Un niño pregunta en el acuario.
> Sam: Are whales dangerous? | ¿Las ballenas son peligrosas?
> Guide: They are less dangerous than sharks. | Son menos peligrosas que los tiburones.
> Sam: Which animal is the smartest here? | ¿Cuál animal es el más inteligente aquí?
> Guide: The dolphin. It can learn many games. | El delfín. Puede aprender muchos juegos.
? ¿Cuál es el más inteligente? | El delfín | La ballena | El tiburón
O A fox is less dangerous than a wolf | Un zorro es menos peligroso que un lobo | that
O There is an eagle in that tree | Hay un águila en ese árbol | are
Q Completa: Cats are ___ dangerous than lions. | less | fewer | as
Q El animal con el cuello más largo es… | the giraffe | the fox | the eagle
Q ¿Cuál puede volar? | an eagle | a crocodile | a wolf
Q Completa: This test is less difficult ___ that one. | than | that | as

# a2-insects | Insectos | Contar qué pasa cuando algo te pica.
bee | abeja | The bee is on the flower. | La abeja está en la flor.
butterfly | mariposa | A yellow butterfly came in. | Entró una mariposa amarilla.
ant | hormiga | There is an ant in the sugar. | Hay una hormiga en el azúcar.
spider | araña | I am afraid of that spider. | Le tengo miedo a esa araña.
fly | mosca | There is a fly in my soup! | ¡Hay una mosca en mi sopa!
bite | morder, picar | Do those spiders bite? | ¿Esas arañas pican?
itchy | con picazón | My arm is itchy. | Tengo picazón en el brazo.
sting | picadura (de abeja) | A bee sting hurts a lot. | Una picadura de abeja duele mucho.
G When + presente para lo que siempre pasa | Para algo que ocurre cada vez, usa presente en las dos partes: When it rains, the ants come in.
E When I see a spider, I shout. | Cuando veo una araña, grito.
E My skin gets red when I am hot. | La piel se me pone roja cuando tengo calor.
M When I will see a bee, I run. | When I see a bee, I run. | Después de when no va will.
L When I see a bee, I run. | When I see the beach, I run. | When I saw a bee, I ran.
D Una niña vuelve del jardín.
> Lili: Grandpa, my hand is itchy. | Abuelo, me pica la mano.
> Grandpa: Did a bee sting you? | ¿Te picó una abeja?
> Lili: No, it was an ant. | No, fue una hormiga.
> Grandpa: When that happens, I use cold water. | Cuando pasa eso, yo uso agua fría.
? ¿Qué le picó a Lili? | Una hormiga | Una abeja | Una araña
O What do you do when it rains | ¿Qué haces cuando llueve? | will
O There is a fly in my soup | Hay una mosca en mi sopa | are
Q Completa: When it ___, I take the bus. | rains | will rain | rained will
Q El insecto que hace miel es… | the bee | the ant | the fly
Q Tiene ocho patas. ¿Cuál es? | a spider | a butterfly | an ant
Q My leg is itchy. ¿Qué quieres hacer? | rascarte | dormir | comer

# a2-camping | De campamento | Recordarle a alguien lo que debe llevar.
tent | carpa | Our tent is small but dry. | Nuestra carpa es pequeña pero seca.
sleeping bag | bolsa de dormir | My sleeping bag is warm. | Mi bolsa de dormir es abrigada.
campfire | fogata | We cooked on the campfire. | Cocinamos en la fogata.
flashlight | linterna | Where is the flashlight? | ¿Dónde está la linterna?
rope | cuerda | We need a rope for the tent. | Necesitamos una cuerda para la carpa.
matches | fósforos | Did you bring the matches? | ¿Trajiste los fósforos?
trail | sendero | The trail goes up the hill. | El sendero sube por la colina.
compass | brújula | The compass shows the north. | La brújula muestra el norte.
G Remember to / don’t forget to | Para recordar una tarea pendiente usa remember to o don’t forget to y el verbo: Don’t forget to bring water.
E Remember to call me. | Acuérdate de llamarme.
E Don’t forget to close the tent. | No olvides cerrar la carpa.
M Don’t forget bring the matches. | Don’t forget to bring the matches. | Falta to entre los dos verbos.
L Don’t forget to bring the rope. | Don’t forget to bring the soap. | Did you forget to bring the rope?
D Preparan su primer campamento.
> Ben: Do we have the tent? | ¿Tenemos la carpa?
> Lola: Yes, and two sleeping bags. | Sí, y dos bolsas de dormir.
> Ben: Remember to bring the flashlight. | Acuérdate de traer la linterna.
> Lola: And don’t forget to buy matches! | ¡Y no olvides comprar fósforos!
? ¿Qué tiene que comprar Ben? | Fósforos | Una linterna | Una carpa
O Don’t forget to bring water | No olvides traer agua | bringing
O Remember to close the tent | Acuérdate de cerrar la carpa | closing
Q Completa: Remember ___ your jacket. | to take | take | took
Q Para ver de noche usas una… | flashlight | compass | rope
Q Duermes dentro de una… | tent | trail | campfire
Q Con qué enciendes una fogata… | matches | rope | sand

# a2-vacation | Vacaciones | Hablar de actividades de viaje.
vacation | vacaciones | We need a vacation. | Necesitamos unas vacaciones.
destination | destino | Paris is a popular destination. | París es un destino popular.
tourist | turista | The tourist asked for a map. | El turista pidió un mapa.
souvenir | recuerdo (objeto) | I bought a souvenir for you. | Te compré un recuerdo.
sightseeing | turismo, recorrer lugares | We went sightseeing on Monday. | Salimos a recorrer lugares el lunes.
guidebook | guía de viaje (libro) | The guidebook is in my bag. | La guía de viaje está en mi bolso.
postcard | tarjeta postal | She sent me a postcard. | Me envió una tarjeta postal.
journey | trayecto, recorrido | It was a long journey. | Fue un trayecto largo.
G Go + -ing para actividades | Muchas actividades de ocio usan go y el verbo con -ing: go swimming, go shopping, go sightseeing. En pasado: went shopping.
E Let’s go shopping. | Vamos de compras.
E They went dancing last night. | Anoche salieron a bailar.
M We went to sightseeing. | We went sightseeing. | Con go + -ing no va to.
L We went sightseeing today. | We went swimming today. | We want sightseeing today.
D Una pareja planea el último día del viaje.
> Iris: Do you want to go shopping? | ¿Quieres ir de compras?
> Noah: I prefer to go sightseeing. | Prefiero recorrer lugares.
> Iris: OK, but I need one more souvenir. | Bien, pero necesito un recuerdo más.
> Noah: There is a store next to the castle. | Hay una tienda al lado del castillo.
? ¿Qué quiere hacer Noah? | Recorrer lugares | Ir de compras | Descansar
O We went swimming in the lake | Fuimos a nadar en el lago | to
O I bought a souvenir for my mother | Compré un recuerdo para mi mamá | by
Q Completa: Let’s go ___! | dancing | to dancing | dance it
Q Completa: Yesterday we ___ shopping. | went | go | did go to
Q El lugar al que viajas es tu… | destination | souvenir | postcard
Q Una persona que viaja por placer es… | a tourist | a journey | a guidebook

# a2-plane2 | Durante el vuelo | Decir qué pasa antes y después.
take off | despegar | The plane will take off soon. | El avión va a despegar pronto.
land | aterrizar | We land at nine. | Aterrizamos a las nueve.
aisle | pasillo | I like to sit near the aisle. | Me gusta sentarme cerca del pasillo.
boarding pass | pase de abordar | Show me your boarding pass. | Muéstrame tu pase de abordar.
flight attendant | auxiliar de vuelo | The flight attendant gave me water. | El auxiliar de vuelo me dio agua.
fasten | abrocharse | Please fasten your seat belt. | Por favor abróchate el cinturón.
customs | aduana | We waited an hour at customs. | Esperamos una hora en la aduana.
turbulence | turbulencia | There was turbulence over the sea. | Hubo turbulencia sobre el mar.
G Before y after + -ing | Cuando la persona es la misma, usa before o after y el verbo con -ing: Before landing, fasten your seat belt.
E After eating, he slept. | Después de comer, durmió.
E Wash your hands before cooking. | Lávate las manos antes de cocinar.
M Before to land, sit down. | Before landing, sit down. | Después de before va -ing, no to.
L I read before sleeping. | I read before eating. | I eat before sleeping.
D A bordo de un avión.
> Attendant: Please fasten your seat belt before landing. | Por favor abróchese el cinturón antes de aterrizar.
> Gina: Of course. When do we land? | Claro. ¿Cuándo aterrizamos?
> Attendant: In twenty minutes. | En veinte minutos.
> Gina: Can I use the bathroom before that? | ¿Puedo usar el baño antes de eso?
? ¿Cuánto falta para aterrizar? | Veinte minutos | Dos horas | Doce minutos
O Fasten your seat belt before landing | Abróchate el cinturón antes de aterrizar | land
O Show me your boarding pass | Muéstrame tu pase de abordar | my
Q Completa: After ___, we got a taxi. | landing | land | to land
Q Lo contrario de take off es… | land | fasten | aisle
Q El camino entre las sillas del avión es el… | aisle | customs | gate
Q Completa: Before ___, turn off the lights. | leaving | leave to | to leave

# a2-hotel2 | Tu habitación | Dar énfasis a una queja o a un elogio.
check in | registrarse (al llegar) | We can check in at three. | Podemos registrarnos a las tres.
check out | entregar la habitación | We need to check out before noon. | Tenemos que entregar la habitación antes del mediodía.
lobby | vestíbulo | Wait for me in the lobby. | Espérame en el vestíbulo.
view | vista | The view is amazing. | La vista es increíble.
air conditioning | aire acondicionado | The air conditioning is very loud. | El aire acondicionado es muy ruidoso.
comfortable | cómodo | The bed was so comfortable. | La cama era muy cómoda.
included | incluido | Breakfast is included. | El desayuno está incluido.
noisy | ruidoso | It was a noisy street. | Era una calle ruidosa.
G So y such | Para “tan” o “qué” con énfasis: so + adjetivo (so noisy) y such a + adjetivo + cosa (such a noisy room).
E The room is so small! | ¡La habitación es tan pequeña!
E It is such a nice view. | Es una vista tan bonita.
M It is a so noisy room. | It is such a noisy room. | Si nombras la cosa, usa such a.
L It is such a noisy hotel. | It is such a nice hotel. | It isn’t such a noisy hotel.
D Una huésped habla con recepción.
> Lena: Good morning. My room is so noisy! | Buenos días. ¡Mi habitación es muy ruidosa!
> Clerk: I am sorry. We have another one with a sea view. | Lo siento. Tenemos otra con vista al mar.
> Lena: Is breakfast included? | ¿El desayuno está incluido?
> Clerk: Yes, and it is such a comfortable room. | Sí, y es una habitación muy cómoda.
? ¿Qué problema tenía Lena? | Mucho ruido | No había vista | La cama era incómoda
O It was such a comfortable bed | Era una cama tan cómoda | so
O The view was so beautiful | La vista era tan hermosa | such
Q Completa: This hotel is ___ expensive! | so | such | such a
Q Completa: It was ___ good trip. | such a | so | so a
Q El último día en el hotel haces el… | check out | check in | view
Q No pagas aparte el desayuno: está… | included | noisy | comfortable

# a2-travelproblems | Problemas en el viaje | Pedir ayuda cuando algo sale mal.
get lost | perderse | We get lost in every city. | Nos perdemos en todas las ciudades.
embassy | embajada | The embassy can help you. | La embajada te puede ayudar.
insurance | seguro (póliza) | Do you have travel insurance? | ¿Tienes seguro de viaje?
break down | dañarse, vararse | Old cars break down a lot. | Los carros viejos se dañan mucho.
thief | ladrón | The thief ran away. | El ladrón salió corriendo.
report | denunciar | I want to report a problem. | Quiero denunciar un problema.
lost and found | objetos perdidos | Ask at the lost and found. | Pregunta en objetos perdidos.
tow truck | grúa | We called a tow truck. | Llamamos una grúa.
G Someone, anyone, no one | Para personas: someone (alguien) al afirmar, anyone (alguien, nadie) al preguntar o negar, y no one (nadie) con el verbo afirmativo.
E Someone took my bag. | Alguien se llevó mi bolso.
E Is there anyone here? | ¿Hay alguien aquí?
M No one didn’t help me. | No one helped me. | No one ya es negativo.
L Someone took my suitcase. | Someone took my seat. | No one took my suitcase.
D En una estación de tren.
> Celia: Excuse me, someone took my bag! | Disculpe, ¡alguien se llevó mi bolso!
> Officer: Did anyone see the thief? | ¿Alguien vio al ladrón?
> Celia: No, no one saw him. | No, nadie lo vio.
> Officer: Come with me to report it. | Venga conmigo a denunciarlo.
? ¿Quién vio al ladrón? | Nadie | Celia | El oficial
O Someone took my suitcase | Alguien se llevó mi maleta | anyone
O No one speaks Spanish here | Nadie habla español aquí | don’t
Q Completa: I didn’t see ___. | anyone | no one | someone not
Q Completa: ___ is at the door. Can you open it? | Someone | Anyone | Any
Q Perdiste el pasaporte en otro país. Vas a la… | embassy | insurance | tow truck
Q Alguien que roba es un… | thief | tourist | driver

# a2-body2 | Más partes del cuerpo | Decir con precisión dónde te duele.
knee | rodilla | My knee hurts when I run. | Me duele la rodilla cuando corro.
elbow | codo | He hit his elbow on the door. | Se golpeó el codo con la puerta.
wrist | muñeca (de la mano) | She wears a watch on her wrist. | Ella lleva un reloj en la muñeca.
ankle | tobillo | My ankle is very big today. | Mi tobillo está muy grande hoy.
chest | pecho | My chest hurts. | Me duele el pecho.
skin | piel | The sun is bad for your skin. | El sol es malo para tu piel.
lip | labio | My lip is dry. | Tengo el labio seco.
eyebrow | ceja | He has a cut on his eyebrow. | Tiene una cortada en la ceja.
G Mi cuerpo, my body | Con partes del cuerpo el inglés usa my, your, his, her, no the: My knee hurts. Con una parte, hurts; con varias, hurt.
E Her ankles hurt. | Le duelen los tobillos.
E He washed his hands. | Se lavó las manos.
M Me hurts the knee. | My knee hurts. | Lo que duele va primero, con su dueño.
L My ankle hurts a lot. | My uncle hurts a lot. | My ankles hurt a lot.
D Una entrenadora habla con un jugador.
> Coach: Why did you stop? | ¿Por qué paraste?
> Leo: My ankle hurts. | Me duele el tobillo.
> Coach: And your knee? | ¿Y la rodilla?
> Leo: My knee is fine now. | La rodilla ya está bien.
? ¿Qué le duele a Leo? | El tobillo | La rodilla | El codo
O My left knee hurts a lot | Me duele mucho la rodilla izquierda | hurt
O She hit her elbow on the table | Ella se golpeó el codo con la mesa | me
Q Completa: My knees ___. | hurt | hurts | hurting
Q El reloj se lleva en la… | wrist | ankle | chest
Q La mitad del brazo se dobla en el… | elbow | knee | lip
Q ¿Cuál está bien escrita? | I broke my wrist. | I broke me the wrist. | I broke the my wrist.

# a2-injuries | Un accidente pequeño | Preguntar qué pasó y quién ayudó.
bandage | venda | Put a bandage on it. | Ponle una venda.
bleed | sangrar | Does it bleed a lot? | ¿Sangra mucho?
bruise | moretón | I have a bruise on my leg. | Tengo un moretón en la pierna.
sprain | torcedura, esguince | It is only a sprain. | Es solo una torcedura.
ambulance | ambulancia | Call an ambulance! | ¡Llama una ambulancia!
dizzy | mareado | I feel dizzy. | Me siento mareado.
stitches | puntos (de sutura) | He needed five stitches. | Necesitó cinco puntos.
crutches | muletas | She walks with crutches. | Ella camina con muletas.
G Who y what como sujeto | Si preguntas por quien hizo la acción, no uses did: Who called? What happened? Si preguntas por otra persona, sí: Who did you call?
E Who helped you? | ¿Quién te ayudó?
E What happened? | ¿Qué pasó?
M Who did help you? | Who helped you? | Who es el sujeto: no necesita did.
L Who called the ambulance? | Who calls the ambulance? | Who caused the accident?
D En la sala de urgencias.
> Nurse: What happened to you? | ¿Qué le pasó?
> Iván: I fell off my bike. | Me caí de la bicicleta.
> Nurse: Who brought you here? | ¿Quién lo trajo aquí?
> Iván: My brother. Do I need stitches? | Mi hermano. ¿Necesito puntos?
? ¿Quién llevó a Iván? | Su hermano | Una ambulancia | La enfermera
O Who called the ambulance | ¿Quién llamó la ambulancia? | did
O She has a bruise on her arm | Ella tiene un moretón en el brazo | have
Q Completa: Who ___ the window? | broke | did break | did broke
Q ¿Cómo preguntas “¿qué pasó?”? | What happened? | What did happen? | What was happen?
Q Todo te da vueltas. Estás… | dizzy | sleepy | hungry
Q Después de un golpe queda un… | bruise | stitch | bandage

# a2-sports2 | Deportes | Hablar de equipos, partidos y resultados.
basketball | baloncesto | We play basketball after class. | Jugamos baloncesto después de clase.
referee | árbitro | The referee stopped the game. | El árbitro detuvo el partido.
score | marcador | What is the score? | ¿Cómo va el marcador?
coach | entrenador | Our coach is very serious. | Nuestro entrenador es muy serio.
race | carrera (de velocidad) | She won the race. | Ella ganó la carrera.
beat | vencer, ganarle a | We can beat that team. | Podemos vencer a ese equipo.
tournament | torneo | The tournament starts on Monday. | El torneo empieza el lunes.
fan | aficionado | I am a big fan of that team. | Soy un gran aficionado de ese equipo.
G Play, go y do | Play va con juegos de pelota: play tennis. Go va con actividades en -ing: go running. Do va con las demás: do yoga, do exercise.
E They play basketball. | Juegan baloncesto.
E My aunt does yoga. | Mi tía hace yoga.
M I make yoga. | I do yoga. | Con yoga y ejercicio se usa do.
L We play basketball on Fridays. | We play baseball on Fridays. | We played basketball on Friday.
D Dos compañeros hablan después del partido.
> Nate: What was the score? | ¿Cómo quedó el marcador?
> Lía: Three to two. We beat them! | Tres a dos. ¡Les ganamos!
> Nate: Was the referee fair? | ¿El árbitro fue justo?
> Lía: Yes, and now we are in the tournament! | Sí, ¡y ahora estamos en el torneo!
? ¿Quién ganó? | El equipo de Lía | El otro equipo | Nadie
O Do you play basketball | ¿Juegas baloncesto? | make
O My mother does yoga at the gym | Mi mamá hace yoga en el gimnasio | makes
Q Completa: She ___ swimming on Sundays. | goes | plays | makes
Q Completa: We ___ tennis. | play | do | go
Q Quien entrena al equipo es el… | coach | referee | fan
Q La persona que corre más rápido gana la… | race | score | coach

# a2-fitness | Ponerse en forma | Decir cada cuánto haces ejercicio.
gym | gimnasio | I go to the gym at six. | Voy al gimnasio a las seis.
stretch | estirarse | Stretch before you run. | Estírate antes de correr.
sweat | sudar | I sweat a lot when I dance. | Sudo mucho cuando bailo.
lift weights | levantar pesas | They lift weights on Mondays. | Ellos levantan pesas los lunes.
warm up | calentar (antes del ejercicio) | We always warm up first. | Siempre calentamos primero.
breathe | respirar | Breathe slowly. | Respira despacio.
push-ups | flexiones | He can do forty push-ups. | Él puede hacer cuarenta flexiones.
jog | trotar | I jog in the park. | Yo troto en el parque.
G How often: cada cuánto | La respuesta va al final: once a week, twice a month, three times a day, every morning.
E How often do you exercise? | ¿Cada cuánto haces ejercicio?
E I jog three times a week. | Troto tres veces a la semana.
M I train two times in the week. | I train twice a week. | “A la semana” se dice a week.
L I jog three times a week. | I jog three times a day. | I jog these times a week.
D Primer día en el gimnasio.
> Trainer: How often do you exercise? | ¿Cada cuánto haces ejercicio?
> Gabi: Once a month, maybe. | Una vez al mes, quizá.
> Trainer: OK! Let’s warm up and then stretch. | ¡Bien! Calentemos y luego estirémonos.
> Gabi: I am sweating already! | ¡Ya estoy sudando!
? ¿Cada cuánto hace ejercicio Gabi? | Una vez al mes | Una vez a la semana | Todos los días
O Do you exercise twice a week | ¿Haces ejercicio dos veces a la semana? | the
O How often do you lift weights | ¿Cada cuánto levantas pesas? | much
Q Completa: She swims three times ___ week. | a | in | at
Q Para preguntar “cada cuánto” usas… | How often | How long | How many
Q Antes de correr es bueno… | warm up | sweat | lift
Q Correr despacio por salud es… | jog | breathe | stretch

# a2-university | En la universidad | Decir en qué eres bueno.
university | universidad | My sister is at university. | Mi hermana está en la universidad.
subject | materia | History is my favorite subject. | Historia es mi materia favorita.
geography | geografía | We have geography today. | Hoy tenemos geografía.
biology | biología | The biology exam was easy. | El examen de biología fue fácil.
pass | aprobar | Did you pass the exam? | ¿Aprobaste el examen?
take notes | tomar apuntes | I always take notes in class. | Siempre tomo apuntes en clase.
semester | semestre | This semester is difficult. | Este semestre es difícil.
principal | rector | The principal spoke to us. | El rector nos habló.
G Good at + -ing | Para decir en qué eres bueno usa good at; en qué eres malo, bad at; y qué te interesa, interested in. El verbo va con -ing.
E She is good at drawing. | Es buena para dibujar.
E I am interested in science. | Me interesa la ciencia.
M I am good for cook. | I am good at cooking. | Se dice good at y el verbo con -ing.
L He is good at drawing. | He is good at driving. | He isn’t good at drawing.
D Dos estudiantes en su primer día.
> Zoe: What are you interested in? | ¿Qué te interesa?
> Matt: Biology. I am good at science. | La biología. Soy bueno en ciencias.
> Zoe: I am bad at taking notes! | ¡Yo soy mala para tomar apuntes!
> Matt: Don’t worry, you can read mine. | No te preocupes, puedes leer los míos.
? ¿Qué le cuesta a Zoe? | Tomar apuntes | La biología | Llegar temprano
O I am not good at singing | No soy bueno para cantar | sing
O She is interested in history | A ella le interesa la historia | at
Q Completa: He is good ___ math. | at | in the | for
Q Completa: They are interested ___ music. | in | at | for
Q Completa: I am bad at ___. | dancing | dance | to dance
Q Biology es una… | materia | nota | beca

# a2-office2 | Útiles de oficina | Pedir permiso con cortesía.
folder | carpeta | The papers are in the folder. | Los papeles están en la carpeta.
envelope | sobre | I need a big envelope. | Necesito un sobre grande.
stapler | grapadora | Can I use your stapler? | ¿Puedo usar tu grapadora?
calculator | calculadora | There is a calculator on my desk. | Hay una calculadora en mi escritorio.
stamp | estampilla | Put a stamp on the letter. | Ponle una estampilla a la carta.
front desk | recepción | Leave the keys at the front desk. | Deja las llaves en recepción.
interview | entrevista | My interview is at ten. | Mi entrevista es a las diez.
part-time | de medio tiempo | She has a part-time job. | Ella tiene un trabajo de medio tiempo.
G May I, could I, can I | Las tres piden permiso. Can I es informal, could I es amable y may I es la más formal. El verbo va sin to.
E May I come in? | ¿Puedo pasar?
E Could I use your pen? | ¿Podría usar tu lapicero?
M May I to sit here? | May I sit here? | Después de may no va to.
L May I use your stapler? | May I use your stairs? | Did I use your stapler?
D Una mujer llega a una entrevista.
> Clara: Good morning. May I come in? | Buenos días. ¿Puedo pasar?
> Mr. Lee: Of course. Are you here for the interview? | Claro. ¿Viene a la entrevista?
> Clara: Yes. Could I leave my coat here? | Sí. ¿Podría dejar mi abrigo aquí?
> Mr. Lee: Yes, give it to the front desk. | Sí, entréguelo en recepción.
? ¿A qué va Clara? | A una entrevista | A enviar una carta | A una clase
O May I ask you a question | ¿Puedo hacerle una pregunta? | to
O The letters are in the folder | Las cartas están en la carpeta | is
Q Con el jefe, la forma más formal es… | May I leave early? | Can I leave early? | I leave early?
Q Completa: Could I ___ your phone? | use | to use | using
Q Una carta se envía en un… | envelope | stapler | calculator
Q Si trabajas pocas horas, tu trabajo es… | part-time | front desk | interview

# a2-jobs3 | Más profesiones | Explicar qué hace cada persona.
carpenter | carpintero | The carpenter made this table. | El carpintero hizo esta mesa.
baker | panadero | The baker starts work at four. | El panadero empieza a trabajar a las cuatro.
tailor | sastre | A tailor made my suit. | Un sastre hizo mi traje.
journalist | periodista | The journalist asked many questions. | El periodista hizo muchas preguntas.
scientist | científico | She wants to be a scientist. | Ella quiere ser científica.
soldier | soldado | Her father was a soldier. | Su papá fue soldado.
babysitter | niñera | The babysitter stays until nine. | La niñera se queda hasta las nueve.
judge | juez | The judge listened to everyone. | El juez escuchó a todos.
G Who y that para describir personas | Une dos ideas con who para personas y that para cosas: A baker is a person who makes bread. No repitas he o she.
E I know a man who speaks six languages. | Conozco a un hombre que habla seis idiomas.
E This is the bus that goes downtown. | Este es el bus que va al centro.
M a woman who she sings | a woman who sings | Who ya reemplaza a she.
L I have a friend who is a baker. | I have a friend who is a banker. | I had a friend who was a baker.
D Una niña habla de su futuro.
> Uncle: What do you want to be? | ¿Qué quieres ser?
> Mari: A person who helps animals. | Una persona que ayuda a los animales.
> Uncle: And your brother? | ¿Y tu hermano?
> Mari: He wants to be a journalist. | Él quiere ser periodista.
? ¿Qué quiere ser el hermano? | Periodista | Científico | Soldado
O I know a man who makes furniture | Conozco a un hombre que hace muebles | he
O She has a friend who writes books | Ella tiene un amigo que escribe libros | which
Q A person who makes bread is a… | baker | tailor | judge
Q Completa: This is the woman ___ lives next door. | who | what | where
Q Alguien que cuida niños es… | a babysitter | a soldier | a carpenter
Q ¿Cuál está bien escrita? | a boy who plays chess | a boy who he plays chess | a boy what plays chess

# a2-workday2 | Turnos y descansos | Contar lo que tuviste que hacer.
shift | turno | My shift starts at six. | Mi turno empieza a las seis.
day off | día libre | Tomorrow is my day off. | Mañana es mi día libre.
retire | jubilarse | He wants to retire next year. | Él quiere jubilarse el próximo año.
promotion | ascenso | She got a promotion. | Ella recibió un ascenso.
lunch break | descanso para almorzar | My lunch break is very short. | Mi descanso para almorzar es muy corto.
paycheck | pago, cheque del sueldo | The paycheck arrives on Friday. | El pago llega el viernes.
training | capacitación | The training takes two days. | La capacitación dura dos días.
resume | hoja de vida | Send us your resume. | Envíanos tu hoja de vida.
G Had to: tuve que | El pasado de have to es had to para todas las personas. Se niega con didn’t have to y se pregunta con did.
E I had to work on Sunday. | Tuve que trabajar el domingo.
E We didn’t have to pay. | No tuvimos que pagar.
M I must to work yesterday. | I had to work yesterday. | Must no tiene pasado; se usa had to.
L I had to work late. | I have to work late. | I had to walk late.
D Dos amigos se escriben después de una semana dura.
> Ruth: Why didn’t you come on Saturday? | ¿Por qué no viniste el sábado?
> Ian: I had to take an extra shift. | Tuve que hacer un turno extra.
> Ruth: Did you have to work on Sunday too? | ¿También tuviste que trabajar el domingo?
> Ian: No, that was my day off. | No, ese fue mi día libre.
? ¿Qué hizo Ian el sábado? | Trabajó | Descansó | Salió con Ruth
O I had to find a new job | Tuve que encontrar un trabajo nuevo | have
O Did you have to work yesterday | ¿Tuviste que trabajar ayer? | had
Q Completa: Yesterday she ___ to get up at five. | had | has | must
Q Completa: We didn’t ___ wait. | have to | had to | has to
Q El día que no trabajas es tu… | day off | shift | paycheck
Q Cuando subes a un cargo mejor, recibes… | a promotion | a shift | a training

# a2-movies | De película | Decir qué sientes y qué lo causa.
plot | trama | The plot is hard to follow. | La trama es difícil de seguir.
actress | actriz | The actress won a prize. | La actriz ganó un premio.
scene | escena | I love the last scene. | Me encanta la última escena.
comedy | comedia | Let’s watch a comedy. | Veamos una comedia.
horror movie | película de terror | I can’t watch a horror movie alone. | No puedo ver una película de terror solo.
subtitles | subtítulos | I need subtitles in English. | Necesito subtítulos en inglés.
ending | final (de una historia) | The ending was very sad. | El final fue muy triste.
soundtrack | banda sonora | The soundtrack is beautiful. | La banda sonora es hermosa.
G -ed para sentir, -ing para causar | Lo que sientes termina en -ed: I am bored. Lo que lo causa termina en -ing: The movie is boring.
E I was surprised. | Yo estaba sorprendido.
E The ending was surprising. | El final fue sorprendente.
M I am boring in this class. | I am bored in this class. | I am boring significa “soy aburrido”.
L The ending was surprising. | The evening was surprising. | I was surprised by the ending.
D Salen del cine.
> Vic: Did you like the movie? | ¿Te gustó la película?
> Ada: The plot was interesting, but I was tired. | La trama era interesante, pero yo estaba cansada.
> Vic: And the ending? | ¿Y el final?
> Ada: It was surprising! | ¡Fue sorprendente!
? ¿Cómo le pareció el final a Ada? | Sorprendente | Aburrido | Triste
O I was surprised by the ending | Me sorprendió el final | surprising
O The movie has a boring plot | La película tiene una trama aburrida | bored
Q Completa: This book is very ___. | interesting | interested | interest
Q Completa: I am ___. Let’s do something fun. | bored | boring | bore
Q Una película que da risa es… | a comedy | a horror movie | a scene
Q Lees lo que dicen los actores en los… | subtitles | soundtracks | plots

# a2-music2 | Instrumentos y conciertos | Decir “yo también” y “yo tampoco”.
drums | batería (instrumento) | He plays the drums in a band. | Él toca la batería en una banda.
violin | violín | The violin is hard to play. | El violín es difícil de tocar.
flute | flauta | She plays the flute at school. | Ella toca la flauta en el colegio.
trumpet | trompeta | The trumpet is very loud. | La trompeta suena muy fuerte.
lyrics | letra (de una canción) | I don’t know the lyrics. | No me sé la letra.
loud | fuerte, ruidoso (sonido) | The music is too loud. | La música está muy fuerte.
stage | escenario | The singer is on the stage. | El cantante está en el escenario.
rehearse | ensayar | We rehearse on Thursdays. | Ensayamos los jueves.
G Me too, me neither | Si alguien dice algo positivo y te pasa igual, responde me too. Si lo dice en negativo, responde me neither.
E I love jazz. Me too! | Me encanta el jazz. ¡A mí también!
E I can’t sing. Me neither. | No sé cantar. Yo tampoco.
M I don’t like it. Me too. | I don’t like it. Me neither. | A una frase negativa se responde me neither.
L The music is too loud. | The music isn’t too loud. | The music is too low.
D En el ensayo de una banda.
> Rex: I love this song! | ¡Me encanta esta canción!
> Yuli: Me too, but I don’t know the lyrics. | A mí también, pero no me sé la letra.
> Rex: Me neither. Let’s look for them. | Yo tampoco. Busquémosla.
> Yuli: OK, and the drums are too loud. | Bien, y la batería suena muy fuerte.
? ¿Qué no saben Rex y Yuli? | La letra | Tocar la batería | El nombre de la canción
O The drums are too loud | La batería suena muy fuerte | is
O She plays the violin very well | Ella toca el violín muy bien | good
Q “I like pizza.” Te pasa igual: | Me too. | Me neither. | I also not.
Q “I don’t like snakes.” Te pasa igual: | Me neither. | Me too. | Me yes.
Q ¿Cuál se toca soplando? | the flute | the violin | the drums
Q Las palabras de una canción son la… | lyrics | stage | trumpet

# a2-books | Libros | Decir quién escribió o hizo algo.
novel | novela | I read a novel last month. | Leí una novela el mes pasado.
author | autor | The author lives in Peru. | El autor vive en Perú.
chapter | capítulo | The first chapter is short. | El primer capítulo es corto.
poem | poema | She wrote a poem for him. | Ella le escribió un poema.
comic book | historieta | My son reads a comic book every night. | Mi hijo lee una historieta cada noche.
character | personaje | Who is your favorite character? | ¿Cuál es tu personaje favorito?
publish | publicar | They publish one book a year. | Publican un libro al año.
fairy tale | cuento de hadas | It is a fairy tale for kids. | Es un cuento de hadas para niños.
G Written by, made by | Para decir quién hizo algo usa was + participio + by: The book was written by a doctor.
E This song was written by my friend. | Esta canción fue escrita por mi amigo.
E The cake was made by Rosa. | La torta fue hecha por Rosa.
M It was wrote by her. | It was written by her. | Después de was va el participio: written.
L This novel was written by a nurse. | This novel was written for a nurse. | This novel was written by her niece.
D En una biblioteca.
> Hana: Who is the author of this novel? | ¿Quién es el autor de esta novela?
> Clerk: It was written by a Colombian teacher. | Fue escrita por una profesora colombiana.
> Hana: Is it long? | ¿Es larga?
> Clerk: No, it has only eight chapters. | No, tiene solo ocho capítulos.
? ¿Quién escribió la novela? | Una profesora | Una enfermera | Hana
O This poem was written by my grandmother | Este poema fue escrito por mi abuela | wrote
O The first chapter is very short | El primer capítulo es muy corto | are
Q Completa: The song was ___ by two friends. | written | wrote | write
Q Completa: The cake was made ___ my aunt. | by | for me | of
Q La persona que escribe un libro es… | the author | the character | the chapter
Q Un libro se divide en… | chapters | authors | stages

# a2-social | Redes sociales | Hablar de lo que empiezas, sigues o dejas de hacer.
post | publicar en redes | I post photos every day. | Publico fotos todos los días.
follow | seguir | Do you follow that singer? | ¿Sigues a ese cantante?
comment | comentario | He wrote a funny comment. | Escribió un comentario gracioso.
profile | perfil | Your profile picture is nice. | Tu foto de perfil es bonita.
username | nombre de usuario | What is your username? | ¿Cuál es tu nombre de usuario?
link | enlace | Send me the link, please. | Envíame el enlace, por favor.
block | bloquear | You can block that person. | Puedes bloquear a esa persona.
log in | iniciar sesión | I can’t log in today. | Hoy no puedo iniciar sesión.
G Stop, keep y finish + -ing | Después de estos verbos va -ing: stop talking (dejar de hablar), keep trying (seguir intentando), finish eating (terminar de comer).
E Keep practicing! | ¡Sigue practicando!
E She stopped smoking. | Dejó de fumar.
M Stop to talk, please. | Stop talking, please. | Para pedir que alguien deje de hacer algo: stop + -ing.
L I stopped following him. | I started following him. | I stopped for him.
D Dos amigas hablan de sus redes.
> Moni: Do you follow Laura? | ¿Sigues a Laura?
> Eli: I stopped following her. She posts too much. | Dejé de seguirla. Publica demasiado.
> Moni: She keeps writing comments on my photos. | Ella sigue escribiendo comentarios en mis fotos.
> Eli: You can block her. | Puedes bloquearla.
? ¿Por qué Eli ya no sigue a Laura? | Publica demasiado | No la conoce | Laura la bloqueó
O She keeps sending me messages | Ella sigue enviándome mensajes | send
O I stopped using that app | Dejé de usar esa aplicación | use
Q Completa: Keep ___! You can do it. | trying | try | to try
Q Completa: I finished ___ the book. | reading | read | to read
Q Para entrar a tu cuenta tienes que… | log in | block | post
Q Si no quieres ver más sus mensajes, lo puedes… | block | follow | link

# a2-family2 | La familia política | Explicar de quién es cada quien.
mother-in-law | suegra | My mother-in-law is a dentist. | Mi suegra es odontóloga.
brother-in-law | cuñado | His brother-in-law lives with them. | Su cuñado vive con ellos.
twin | gemelo | She has a twin brother. | Ella tiene un hermano gemelo.
only child | hijo único | I am an only child. | Soy hijo único.
single | soltero | My cousin is single. | Mi primo es soltero.
divorced | divorciado | His parents are divorced. | Sus papás están divorciados.
relative | pariente | I have a relative in Canada. | Tengo un pariente en Canadá.
engaged | comprometido (para casarse) | They got engaged in May. | Se comprometieron en mayo.
G ’s y s’ para el dueño | Con una persona agrega ’s: my sister’s car. Con un plural que termina en -s, solo el apóstrofo: my parents’ house.
E my brother’s wife | la esposa de mi hermano
E my friends’ school | el colegio de mis amigos
M the house of my parents | my parents’ house | Con personas se prefiere el apóstrofo.
L This is my parents’ house. | This is my parents’ horse. | These are my parents.
D Miran la foto de una boda.
> Omar: Who is that woman? | ¿Quién es esa mujer?
> Pilar: That is my husband’s mother, my mother-in-law. | Es la mamá de mi esposo, mi suegra.
> Omar: And the man next to her? | ¿Y el hombre al lado de ella?
> Pilar: My brother-in-law. He is single! | Mi cuñado. ¡Está soltero!
? ¿Quién está al lado de la suegra? | El cuñado de Pilar | El esposo de Pilar | El papá de Omar
O This is my parents’ house | Esta es la casa de mis papás | these
O My brother’s wife is a nurse | La esposa de mi hermano es enfermera | are
Q My husband’s mother is my… | mother-in-law | aunt | twin
Q El carro de mis hermanas (son dos): | my sisters’ car | my sister’s car | my sisters car
Q Alguien sin hermanos es… | an only child | a twin | a relative
Q Alguien que no tiene pareja es… | single | engaged | married

# a2-friends | Amistades | Hablar de lo que comparten dos personas.
make friends | hacer amigos | It is easy to make friends here. | Es fácil hacer amigos aquí.
fight | pelear | My sisters never fight. | Mis hermanas nunca pelean.
have in common | tener en común | We have in common our love for music. | Tenemos en común nuestro amor por la música.
support | apoyar | Good friends support you. | Los buenos amigos te apoyan.
teammate | compañero de equipo | He is my teammate. | Él es mi compañero de equipo.
honest | sincero, honesto | Be honest with me. | Sé sincero conmigo.
pen pal | amigo por carta | I have a pen pal in Japan. | Tengo un amigo por carta en Japón.
close friend | amigo cercano | Nadia is a close friend. | Nadia es una amiga cercana.
G Both y neither | Both of us es “los dos” y neither of us es “ninguno de los dos”. Neither ya es negativo: el verbo va en afirmativo.
E Both of them are honest. | Los dos son sinceros.
E Neither of us can drive. | Ninguno de los dos sabe manejar.
M Neither of us can’t cook. | Neither of us can cook. | Neither ya niega la frase.
L Both of us like chess. | Both of us like cheese. | Neither of us likes chess.
D Preguntan cómo se conocieron dos amigos.
> Host: How did you become friends? | ¿Cómo se hicieron amigos?
> Theo: We were teammates at school. | Éramos compañeros de equipo en el colegio.
> Host: What do you have in common? | ¿Qué tienen en común?
> Theo: Both of us love hiking, and neither of us can cook! | A los dos nos encanta el senderismo, ¡y ninguno sabe cocinar!
? ¿Qué no saben hacer? | Cocinar | Caminar | Nadar
O Both of them live in Lima | Los dos viven en Lima | neither
O We have a lot in common | Tenemos mucho en común | on
Q Completa: ___ of us are tall: you and me. | Both | Neither | Two
Q Neither of them came significa… | No vino ninguno de los dos | Vinieron los dos | Vino solo uno
Q Alguien que dice la verdad es… | honest | lazy | loud
Q Juega en tu mismo equipo. Es tu… | teammate | pen pal | roommate

# a2-festivals | Fiestas y tradiciones | Decir cuándo se celebra algo.
costume | disfraz | Her costume was very funny. | Su disfraz fue muy gracioso.
parade | desfile | The parade starts at noon. | El desfile empieza al mediodía.
mask | máscara, careta | He wore a black mask. | Él llevaba una máscara negra.
candy | dulces | The kids got a lot of candy. | Los niños recibieron muchos dulces.
Easter | Pascua, Semana Santa | We travel at Easter. | Viajamos en Semana Santa.
wrap | envolver | Can you wrap this gift? | ¿Puedes envolver este regalo?
turkey | pavo | We eat turkey at Christmas. | Comemos pavo en Navidad.
greeting card | tarjeta de felicitación | I sent her a greeting card. | Le envié una tarjeta de felicitación.
G At, on, in con fiestas | Usa at para una temporada: at Christmas, at Easter. Usa on si dices day o la fecha: on Christmas Day. Usa in con meses.
E We dance at Christmas. | Bailamos en Navidad.
E They got married on New Year’s Day. | Se casaron el día de Año Nuevo.
M We eat turkey in Christmas. | We eat turkey at Christmas. | Con el nombre de la temporada va at.
L We visit them at Easter. | We visited them at Easter. | We visit them in the east.
D Un extranjero pregunta por las fiestas.
> Erik: What do you do at Christmas? | ¿Qué hacen en Navidad?
> Dora: We eat, sing and dance with the family. | Comemos, cantamos y bailamos con la familia.
> Erik: And when is the big parade? | ¿Y cuándo es el gran desfile?
> Dora: In February. You need a costume! | En febrero. ¡Necesitas un disfraz!
? ¿Cuándo es el desfile? | En febrero | En Navidad | En Semana Santa
O What time does the parade start | ¿A qué hora empieza el desfile? | starts
O Do you eat turkey at Christmas | ¿Comes pavo en Navidad? | on
Q Completa: We travel ___ Easter. | at | in | to the
Q Completa: The party is ___ Christmas Day. | on | in | to
Q Antes de dar un regalo, lo puedes… | wrap | fight | follow
Q Te cubres la cara con una… | mask | parade | turkey

# a2-host | Recibir visitas | Ofrecer ayuda y atender invitados.
host | anfitrión | Our host cooked for everyone. | Nuestro anfitrión cocinó para todos.
pick up | recoger | I can pick up the kids. | Puedo recoger a los niños.
drop off | dejar (a alguien en un lugar) | I will drop off my son at school. | Voy a dejar a mi hijo en el colegio.
cheers | salud (al brindar) | Cheers! Happy New Year! | ¡Salud! ¡Feliz año!
help yourself | sírvete, sirve lo que quieras | Help yourself to some cake. | Sírvete un poco de torta.
bowl | tazón | Put the salad in a bowl. | Pon la ensalada en un tazón.
tray | bandeja | She brought coffee on a tray. | Ella trajo café en una bandeja.
surprise party | fiesta sorpresa | It is a surprise party for Dad. | Es una fiesta sorpresa para papá.
G Shall I, let me, I’ll | Para ofrecer ayuda: Shall I open the window? (¿Abro la ventana?), Let me help you (déjame ayudarte), I’ll do it (yo lo hago).
E Shall I bring some music? | ¿Llevo música?
E Let me carry that. | Déjame cargar eso.
M Let me to help you. | Let me help you. | Después de let me no va to.
L Shall I bring the glasses? | Shall I bring the grapes? | Did I bring the glasses?
D Organizan una fiesta en casa.
> Greta: Shall I bring dessert? | ¿Llevo el postre?
> Paul: Yes, please! And I’ll pick up the drinks. | ¡Sí, por favor! Y yo recojo las bebidas.
> Greta: Let me help you with the food too. | Déjame ayudarte también con la comida.
> Paul: Thank you! You are the best. | ¡Gracias! Eres la mejor.
? ¿Quién recoge las bebidas? | Paul | Greta | Los invitados
O Let me help you with that | Déjame ayudarte con eso | to
O Shall I open the window | ¿Abro la ventana? | do
Q Completa: Let me ___ the door. | open | to open | opening
Q La forma amable de ofrecer “¿Llevo hielo?” es… | Shall I bring ice? | Do I am bring ice? | Shall I to bring ice?
Q Al levantar los vasos dicen… | Cheers! | Help yourself! | Sorry!
Q El dueño de la fiesta es el… | host | guest | bowl

# a2-opinions | Dar tu opinión | Decir lo que piensas con cortesía.
true | verdadero, cierto | Is that story true? | ¿Esa historia es cierta?
false | falso | The news was false. | La noticia era falsa.
important | importante | Sleep is important. | Dormir es importante.
possible | posible | Is it possible to change the date? | ¿Es posible cambiar la fecha?
impossible | imposible | Nothing is impossible. | Nada es imposible.
sure | seguro (sin duda) | Are you sure about that? | ¿Estás seguro de eso?
strange | extraño | I heard a strange noise. | Oí un ruido extraño.
perfect | perfecto | The weather is perfect today. | El clima está perfecto hoy.
G I don’t think… | Para dar una opinión negativa, el inglés niega think: I don’t think it’s true. Suena mejor que I think it isn’t true.
E I think it is a good idea. | Creo que es una buena idea.
E I don’t think she is right. | No creo que ella tenga razón.
M I think that no. | I don’t think so. | “Creo que no” se dice I don’t think so.
L I don’t think it is true. | I think it is true. | I don’t think it is you.
D Leen algo raro en internet.
> Bea: Look! Cats can live a hundred years. | ¡Mira! Los gatos pueden vivir cien años.
> Aldo: I don’t think that is true. | No creo que eso sea cierto.
> Bea: Are you sure? | ¿Estás seguro?
> Aldo: Yes. It is impossible! | Sí. ¡Es imposible!
? ¿Qué piensa Aldo de la noticia? | Que es falsa | Que es importante | Que es perfecta
O I don’t think it is true | No creo que sea cierto | not
O Are you sure about the date | ¿Estás seguro de la fecha? | is
Q “Creo que no” se dice… | I don’t think so. | I think not it. | I no think.
Q Lo contrario de true es… | false | sure | strange
Q Completa: I ___ think he is at home. | don’t | not | doesn’t
Q Si algo no se puede hacer, es… | impossible | possible | important

# a2-space | El espacio | Imaginar cómo será el futuro.
space | espacio (exterior) | They travel in space for months. | Viajan por el espacio durante meses.
Earth | la Tierra | The Earth is mostly water. | La Tierra es casi toda agua.
planet | planeta | Mars is a red planet. | Marte es un planeta rojo.
rocket | cohete | The rocket is very tall. | El cohete es muy alto.
astronaut | astronauta | The astronaut can see our country. | El astronauta puede ver nuestro país.
alien | extraterrestre | The boy drew a green alien. | El niño dibujó un extraterrestre verde.
telescope | telescopio | You can see it with a telescope. | Puedes verlo con un telescopio.
spaceship | nave espacial | The spaceship landed on the moon. | La nave espacial aterrizó en la luna.
G There will be | “Habrá” se dice there will be, para una cosa o para muchas. La negación es there won’t be.
E There will be hotels on the moon. | Habrá hoteles en la luna.
E There won’t be any cars. | No habrá carros.
M There will have robots. | There will be robots. | “Haber” en futuro es there will be, no have.
L There will be a rocket tomorrow. | There won’t be a rocket tomorrow. | There was a rocket yesterday.
D Un papá y su hija miran las estrellas.
> Emi: Will people live in space one day? | ¿La gente vivirá en el espacio algún día?
> Dad: Maybe. There will be houses on Mars. | Quizá. Habrá casas en Marte.
> Emi: Will there be schools too? | ¿También habrá colegios?
> Dad: Of course! And homework! | ¡Claro! ¡Y tareas!
? ¿Dónde habrá casas, según el papá? | En Marte | En la luna | En un cohete
O There will be hotels on the moon | Habrá hoteles en la luna | have
O You can see it with a telescope | Puedes verlo con un telescopio | from
Q Completa: There ___ be a party tomorrow. | will | is | was
Q La negación es: | There won’t be time. | There doesn’t will time. | There will no be time.
Q Vivimos en un… | planet | rocket | telescope
Q La persona que viaja en un cohete es… | an astronaut | an alien | an author

# a2-measures | Números grandes y medidas | Dar cantidades, pesos y alturas.
thousand | mil | It costs two thousand dollars. | Cuesta dos mil dólares.
million | millón | Five million people live here. | Cinco millones de personas viven aquí.
quarter | cuarto, cuarta parte | A quarter of the class is sick. | La cuarta parte de la clase está enferma.
weigh | pesar | How much does it weigh? | ¿Cuánto pesa?
meter | metro (medida) | The table is one meter long. | La mesa mide un metro de largo.
height | altura, estatura | What is your height? | ¿Cuál es tu estatura?
percent | por ciento | Ten percent is a good discount. | El diez por ciento es un buen descuento.
depth | profundidad | The depth of the lake is a mystery. | La profundidad del lago es un misterio.
G Two thousand, sin -s | Con un número exacto, hundred, thousand y million no llevan -s: three thousand people. Llevan -s si no hay número: thousands of people.
E four hundred pages | cuatrocientas páginas
E millions of stars | millones de estrellas
M five thousands dollars | five thousand dollars | Con un número delante no va -s.
L It costs three thousand dollars. | It costs thirteen thousand dollars. | It costs three hundred dollars.
D Un guía da datos de una torre.
> Lisa: What is the height of this tower? | ¿Cuál es la altura de esta torre?
> Guide: Three hundred meters. | Trescientos metros.
> Lisa: How many people visit it? | ¿Cuántas personas la visitan?
> Guide: Six million people every year! | ¡Seis millones de personas cada año!
? ¿Cuánto mide la torre? | 300 metros | 600 metros | 30 metros
O This car costs ten thousand dollars | Este carro cuesta diez mil dólares | thousands
O How much does the box weigh | ¿Cuánto pesa la caja? | weighs
Q 5.000 en inglés es… | five thousand | five thousands | fifty hundred thousand
Q Completa: There were ___ of people. | thousands | thousand | a thousand
Q 25% es… | a quarter | a half | a million
Q Cuánto mide una persona de alto es su… | height | depth | percent

# a2-timewords | Palabras de tiempo | Situar lo que pasa y cuánto dura.
nowadays | hoy en día | Nowadays everyone has a phone. | Hoy en día todo el mundo tiene un celular.
later | más tarde | See you later! | ¡Nos vemos más tarde!
during | durante (un evento) | She slept during the movie. | Ella durmió durante la película.
forever | para siempre | I want to live here forever. | Quiero vivir aquí para siempre.
recently | recientemente | I saw her recently. | La vi recientemente.
at the same time | al mismo tiempo | They arrived at the same time. | Llegaron al mismo tiempo.
the day after tomorrow | pasado mañana | The exam is the day after tomorrow. | El examen es pasado mañana.
the day before yesterday | anteayer | He called me the day before yesterday. | Me llamó anteayer.
G During, for y while | During + evento: during the class. For + cantidad de tiempo: for two hours. While + persona y verbo: while I was sleeping.
E He called during lunch. | Llamó durante el almuerzo.
E We talked for an hour. | Hablamos una hora.
M I slept during two hours. | I slept for two hours. | Con una cantidad de tiempo se usa for.
L He slept during the class. | He slept before the class. | He sleeps during the class.
D Dos amigos intentan verse.
> Rosie: Are you free tomorrow? | ¿Estás libre mañana?
> Hugo: No, but I am free the day after tomorrow. | No, pero estoy libre pasado mañana.
> Rosie: Great. Can we talk later? I am in class. | Genial. ¿Hablamos más tarde? Estoy en clase.
> Hugo: You use your phone during class? | ¿Usas el celular durante la clase?
? ¿Cuándo está libre Hugo? | Pasado mañana | Mañana | Hoy
O They arrived at the same time | Llegaron al mismo tiempo | in
O Don’t talk during the movie | No hables durante la película | while
Q Completa: I waited ___ thirty minutes. | for | during | while
Q Completa: No phones ___ the exam. | during | while | for
Q Hoy es lunes. The day after tomorrow es… | Wednesday | Tuesday | Saturday
Q Completa: ___ I was cooking, he called. | While | During | For
`;

export const A2_EXTRA_LESSONS = parseLessons(TEXT);
