/** Más contenido de B1: 13 unidades de 4 lecciones. El formato está explicado en englishA1Extra.js. */
import { parseLessons } from './englishA1Extra.js';

const TEXT = `
# b1-lifestages | Etapas de la vida | Contar costumbres de otra época.
birth | nacimiento | They celebrated the birth of their son. | Celebraron el nacimiento de su hijo.
teenager | adolescente | As a teenager, she would read all night. | De adolescente, ella leía toda la noche.
adulthood | edad adulta | Adulthood brings new problems. | La edad adulta trae problemas nuevos.
elderly | anciano, de edad avanzada | My elderly neighbor lives alone. | Mi vecina anciana vive sola.
raise | criar | My aunt helped to raise me. | Mi tía ayudó a criarme.
inherit | heredar | He will inherit the family farm. | Él va a heredar la finca de la familia.
ancestor | antepasado | My ancestor came here by boat. | Mi antepasado llegó aquí en barco.
generation | generación | Every generation has its own music. | Cada generación tiene su propia música.
G Would para costumbres del pasado | Además de used to, puedes usar would para acciones que se repetían: We would visit her every Sunday. No sirve para estados: di I used to live there, no I would live there.
E My grandfather would tell us stories. | Mi abuelo nos contaba historias.
E She used to be shy. | Ella era tímida antes.
M I would have a dog as a child. | I used to have a dog as a child. | Tener es un estado: se usa used to.
L We would visit her every Sunday. | We will visit her every Sunday. | We wouldn’t visit her on Sunday.
D Una nieta entrevista a su abuela para una tarea.
> Emma: What was life like when you were a teenager? | ¿Cómo era la vida cuando eras adolescente?
> Grandma: Simple. We would play in the street until dark. | Sencilla. Jugábamos en la calle hasta que oscurecía.
> Emma: Didn’t you have a television? | ¿No tenían televisor?
> Grandma: No, so my father would read to us. | No, así que mi papá nos leía.
? ¿Qué hacía el papá de la abuela? | Les leía | Jugaba en la calle | Veía televisión
O He would tell us long stories | Él nos contaba historias largas | told
O She used to have curly hair | Ella antes tenía el pelo crespo | would
Q ¿Cuál es correcta? | I used to live in Cali. | I would live in Cali as a child. | I use to lived in Cali.
Q Completa: Every summer we ___ swim in the river. | would | are | have
Q Recibir algo de un familiar que murió es… | to inherit | to raise | to behave
Q Una persona de quince años es… | a teenager | an ancestor | an orphan

# b1-milestones | Momentos importantes | Distinguir lo que hiciste de lo que has vivido.
move out | irse de la casa | She wants to move out at eighteen. | Ella quiere irse de la casa a los dieciocho.
fall in love | enamorarse | Some people fall in love slowly. | Algunas personas se enamoran despacio.
break up | terminar (una relación) | They decided to break up. | Decidieron terminar.
give birth | dar a luz | She is going to give birth in May. | Ella va a dar a luz en mayo.
pass away | fallecer | Nobody wants a pet to pass away. | Nadie quiere que una mascota fallezca.
propose | proponer matrimonio | He wants to propose tonight. | Él quiere proponerle matrimonio esta noche.
anniversary | aniversario | Today is our tenth anniversary. | Hoy es nuestro décimo aniversario.
honeymoon | luna de miel | Their honeymoon was in Greece. | Su luna de miel fue en Grecia.
G ¿Presente perfecto o pasado simple? | Con una fecha o momento terminado va el pasado: We met in 2015. Sin fecha, o si sigue siendo cierto, va have + participio: We have known each other for years.
E I have been in love twice. | Me he enamorado dos veces.
E They got married last June. | Se casaron en junio pasado.
M I have met her in 2015. | I met her in 2015. | Con una fecha terminada no va el perfecto.
L We have been married for ten years. | We were married for ten years. | We have been married for two years.
D Dos amigas se encuentran después de mucho tiempo.
> Carla: Have you seen Peter lately? | ¿Has visto a Peter últimamente?
> Judy: Yes, I saw him last week. He proposed to Ana! | Sí, lo vi la semana pasada. ¡Le propuso matrimonio a Ana!
> Carla: Wow! How long have they been together? | ¡Vaya! ¿Cuánto llevan juntos?
> Judy: Six years. They met at my wedding. | Seis años. Se conocieron en mi boda.
? ¿Dónde se conocieron Peter y Ana? | En una boda | En el trabajo | En Grecia
O I have never been in love | Nunca he estado enamorado | was
O He proposed to her in Paris | Él le propuso matrimonio en París | has
Q Completa: I ___ him yesterday. | saw | have seen | have saw
Q Completa: She ___ here since 2019. | has lived | lived | is living
Q Eran novios, pero la relación terminó. They… | broke up | gave birth | proposed
Q El viaje después de la boda es… | the honeymoon | the anniversary | the birth

# b1-moods | Estados de ánimo | Decir cómo parece estar alguien.
nervous | nervioso | You look nervous. | Te ves nervioso.
furious | furioso | My boss sounded furious. | Mi jefe sonaba furioso.
delighted | encantado, muy contento | She was delighted with the gift. | Ella quedó encantada con el regalo.
exhausted | agotado | He looks exhausted after the trip. | Él se ve agotado después del viaje.
lonely | solitario, que se siente solo | It is easy to feel lonely in a big city. | Es fácil sentirse solo en una ciudad grande.
cheer up | animar, animarse | I tried to cheer up my sister. | Intenté animar a mi hermana.
mood | estado de ánimo | He is in a good mood today. | Hoy está de buen ánimo.
upset | alterado, dolido | Why are you so upset? | ¿Por qué estás tan alterado?
G Look, seem, sound | Van con un adjetivo solo: He looks tired, she sounds happy. Si sigue un sustantivo, agrega like: He looks like a teacher.
E You seem worried. | Pareces preocupado.
E That sounds like a good plan. | Eso suena como un buen plan.
M She looks like tired. | She looks tired. | Antes de un adjetivo no va like.
L He sounds really upset. | He sounded really upset. | He is really upset.
D Dos compañeros comentan el humor del jefe.
> Nico: The boss seems furious today. | El jefe parece furioso hoy.
> Vera: He isn’t furious, he is exhausted. | No está furioso, está agotado.
> Nico: Really? He sounded angry on the phone. | ¿En serio? Sonaba enojado por teléfono.
> Vera: He has a new baby. He hasn’t slept in days! | Tiene un bebé recién nacido. ¡No duerme hace días!
? ¿Qué le pasa al jefe? | Está cansado | Está furioso con Nico | Está enfermo
O Your brother looks really tired | Tu hermano se ve muy cansado | like
O That sounds like a great idea | Eso suena como una gran idea | as
Q Completa: You ___ exhausted. | look | look like | looks
Q Completa: He looks ___ his father. | like | as | such
Q Furious es más fuerte que… | angry | delighted | exhausted
Q Un amigo está triste. Tú intentas… | cheer him up | break him up | put him off

# b1-quirks | Manías | Quejarte de lo que alguien hace todo el tiempo.
snore | roncar | My husband snores and I snore too. | Mi esposo ronca y yo también ronco.
bite my nails | comerme las uñas | I bite my nails when I study. | Me como las uñas cuando estudio.
put off | aplazar | Don’t put off the difficult things. | No aplaces las cosas difíciles.
neat | ordenado, pulcro | Her desk is always neat. | Su escritorio siempre está ordenado.
punctual | puntual, que llega a tiempo | Be punctual, please. | Sé puntual, por favor.
chew | masticar | Don’t chew with your mouth open. | No mastiques con la boca abierta.
impatient | impaciente | He gets impatient in lines. | Él se pone impaciente en las filas.
annoy | molestar, fastidiar | Loud music can annoy the neighbors. | La música fuerte puede molestar a los vecinos.
G Always + -ing para quejarse | El presente simple describe un hábito: He always loses his keys. Con be always + -ing muestras fastidio: He is always losing his keys!
E She is always leaving the lights on! | ¡Siempre deja las luces prendidas!
E They are always complaining. | Se la pasan quejándose.
M He is always lose his keys. | He is always losing his keys. | Después de is always va -ing.
L You are always losing your keys! | You always use your keys. | You are always using my keys!
D Dos compañeras de apartamento hablan de otra.
> Tess: Marta is always putting off the cleaning. | Marta siempre anda aplazando la limpieza.
> Ingrid: I know, and she is never punctual. | Lo sé, y nunca es puntual.
> Tess: To be fair, she cooks for us every day. | Para ser justos, nos cocina todos los días.
> Ingrid: True. And at least she doesn’t snore! | Cierto. ¡Y al menos no ronca!
? ¿Qué hace bien Marta? | Cocina para todas | Limpia a tiempo | Llega puntual
O He is always losing his keys | Él siempre anda perdiendo sus llaves | loses
O She is always complaining about work | Ella se la pasa quejándose del trabajo | complain
Q Para mostrar fastidio dices… | You are always interrupting! | You always interrupted. | You will always interrupt.
Q Completa: They are always ___ late. | arriving | arrive | arrived
Q Dejar algo para después es… | to put it off | to chew it | to annoy it
Q Alguien que no sabe esperar es… | impatient | punctual | neat

# b1-commute | Ir y volver del trabajo | Decir cuánto tarda algo.
commute | ir y venir del trabajo | I commute by train. | Voy y vengo del trabajo en tren.
rush hour | hora pico | Avoid the subway at rush hour. | Evita el metro en la hora pico.
remotely | a distancia | Half of the team works remotely. | La mitad del equipo trabaja a distancia.
workplace | lugar de trabajo | Our workplace is very quiet. | Nuestro lugar de trabajo es muy tranquilo.
self-employed | independiente (que trabaja por su cuenta) | My sister is self-employed. | Mi hermana es trabajadora independiente.
overtime | horas extra | He works overtime every month. | Él trabaja horas extra todos los meses.
get stuck | quedarse atascado | You will get stuck in traffic. | Te vas a quedar atascado en el tráfico.
carpool | compartir el carro | We carpool to save money. | Compartimos el carro para ahorrar dinero.
G It takes me… to… | Para decir cuánto tardas: It takes me an hour to get to work. En pasado, it took me. Para preguntar: How long does it take you?
E It took us two hours to get home. | Tardamos dos horas en llegar a casa.
E How long does it take to cook this? | ¿Cuánto se demora cocinar esto?
M I take an hour to arrive. | It takes me an hour to arrive. | El sujeto es it, y la persona va después.
L It takes me an hour to get there. | It takes me half an hour to get there. | It took me an hour to get there.
D Dos colegas comparan su viaje diario.
> Felipe: How long does it take you to get here? | ¿Cuánto tardas en llegar aquí?
> Amy: Forty minutes, but at rush hour it takes me ninety. | Cuarenta minutos, pero en hora pico tardo noventa.
> Felipe: Why don’t we carpool? We live nearby. | ¿Por qué no compartimos el carro? Vivimos cerca.
> Amy: Good idea! And on Fridays I work remotely. | ¡Buena idea! Y los viernes trabajo a distancia.
? ¿Qué propone Felipe? | Compartir el carro | Trabajar desde casa | Salir más tarde
O It takes me an hour to get home | Tardo una hora en llegar a casa | take
O How long does it take you | ¿Cuánto tardas? | much
Q Completa: It ___ me ten minutes to walk there. | takes | needs | lasts to
Q En pasado: It ___ us three days to finish. | took | taked | takes
Q La hora con más tráfico es… | rush hour | overtime | workplace
Q Alguien que no tiene jefe es… | self-employed | punctual | unemployed

# b1-teamwork | Trabajar en equipo | Decir lo que se espera que hagas.
brainstorm | hacer una lluvia de ideas | Let’s brainstorm for ten minutes. | Hagamos una lluvia de ideas por diez minutos.
get in touch | ponerse en contacto | Get in touch if you need help. | Ponte en contacto si necesitas ayuda.
reply | responder (un mensaje) | Please reply before noon. | Por favor responde antes del mediodía.
take turns | turnarse | We take turns to clean the kitchen. | Nos turnamos para limpiar la cocina.
cooperate | cooperar | The two companies want to cooperate. | Las dos empresas quieren cooperar.
misunderstanding | malentendido | Sorry, it was a misunderstanding. | Perdón, fue un malentendido.
supposed to | se supone que debe | You are supposed to knock first. | Se supone que debes tocar antes.
at short notice | con poca anticipación | They changed the plan at short notice. | Cambiaron el plan con poca anticipación.
G Be supposed to | Dice lo que se espera o se acordó: You are supposed to be here at eight. En pasado suele indicar que no pasó: She was supposed to call.
E We are supposed to wear a uniform. | Se supone que debemos usar uniforme.
E He was supposed to help us. | Se suponía que él nos iba a ayudar.
M I suppose to finish today. | I am supposed to finish today. | Falta el verbo be y la -d final.
L You were supposed to call me. | You are supposed to call me. | You weren’t supposed to call me.
D Nadie preparó la presentación.
> Rachel: Where are the slides? You were supposed to make them. | ¿Dónde están las diapositivas? Se suponía que tú las hacías.
> Ken: Me? I thought it was your turn! | ¿Yo? ¡Pensé que era tu turno!
> Rachel: OK, it is a misunderstanding. The meeting is in an hour. | Bien, es un malentendido. La reunión es en una hora.
> Ken: Then let’s brainstorm and make them together. | Entonces hagamos una lluvia de ideas y las hacemos juntos.
? ¿Por qué no hay diapositivas? | Hubo un malentendido | Se borraron | La reunión se canceló
O You are supposed to help me | Se supone que debes ayudarme | suppose
O She was supposed to call me | Se suponía que ella me iba a llamar | did
Q Completa: We are ___ to be quiet here. | supposed | suppose | supposing
Q He was supposed to come significa que… | se esperaba que viniera | vino a tiempo | nadie lo invitó
Q Primero tú, luego yo, luego tú: we… | take turns | brainstorm | get stuck
Q Te avisan una hora antes. Es… | at short notice | on purpose | by chance

# b1-jobchange | Perder y cambiar de trabajo | Contar lo que te hicieron o te pasó.
get fired | ser despedido | You can get fired for that. | Te pueden despedir por eso.
unemployed | desempleado | He was unemployed for a year. | Estuvo desempleado un año.
employer | empleador | My employer pays for the course. | Mi empleador paga el curso.
employee | empleado | Every employee has a card. | Cada empleado tiene una tarjeta.
recruit | reclutar, contratar | We need to recruit five people. | Necesitamos reclutar cinco personas.
resign | renunciar (a un cargo) | She decided to resign in June. | Ella decidió renunciar en junio.
strike | huelga, paro | The drivers are on strike. | Los conductores están en huelga.
pension | pensión, jubilación | He lives on a small pension. | Él vive de una pensión pequeña.
G Get + participio | En el habla diaria, get + participio cuenta algo que le pasa a alguien: get fired, get paid, get hurt. En pasado: She got fired.
E I get paid on Fridays. | Me pagan los viernes.
E Nobody got hurt. | Nadie salió herido.
M He got fire last week. | He got fired last week. | Después de get va el participio.
L He got fired in March. | He got tired in March. | He got hired in March.
D Un amigo da una mala noticia.
> Gus: I got fired yesterday. | Ayer me despidieron.
> Lena: Oh no! What happened? | ¡Ay no! ¿Qué pasó?
> Gus: The company lost money, and ten people got the same news. | La empresa perdió dinero y diez personas recibieron la misma noticia.
> Lena: My employer is recruiting. Send me your resume! | Mi empleador está contratando. ¡Envíame tu hoja de vida!
? ¿Por qué despidieron a Gus? | La empresa perdió dinero | Llegaba tarde | Se fue a otra empresa
O Nobody got hurt in the accident | Nadie salió herido en el accidente | hurting
O How often do you get paid | ¿Cada cuánto te pagan? | pay
Q Completa: She got ___ in the accident. | hurt | hurting | to hurt
Q Quien da el trabajo es… | the employer | the employee | the candidate
Q Tú decides irte de la empresa. You… | resign | get fired | recruit
Q Completa: I get ___ every two weeks. | paid | pay | paying

# b1-volunteer | Ayudar a otros | Contar lo que alguien te pidió o te enseñó.
volunteer | trabajar como voluntario | I volunteer at a school. | Trabajo como voluntario en un colegio.
donate | donar | You can donate old clothes. | Puedes donar ropa vieja.
charity | organización benéfica | The money goes to charity. | El dinero va a una organización benéfica.
shelter | refugio | The shelter is full tonight. | El refugio está lleno esta noche.
orphan | huérfano | He was an orphan at six. | Él era huérfano a los seis años.
fundraise | recaudar fondos | We fundraise for the hospital. | Recaudamos fondos para el hospital.
community | comunidad | The whole community came to help. | Toda la comunidad vino a ayudar.
willing | dispuesto | Are you willing to help? | ¿Estás dispuesto a ayudar?
G Want, ask, teach + persona + to | Para decir “quiero que vengas”, el inglés no usa that: I want you to come. Igual con ask, tell, teach, help: She asked me to help.
E They want us to donate books. | Quieren que donemos libros.
E He taught me to cook. | Me enseñó a cocinar.
M I want that you come. | I want you to come. | Want lleva persona + to + verbo.
L She wants us to help on Sunday. | She wants to help us on Sunday. | She wanted us to help on Sunday.
D Invitan a un vecino a ayudar.
> Ruth: We want you to join our group. | Queremos que te unas a nuestro grupo.
> Pablo: What do you need me to do? | ¿Qué necesitan que haga?
> Ruth: Teach kids to read at the shelter. | Enseñar a leer a los niños en el refugio.
> Pablo: I would love to. When do we start? | Me encantaría. ¿Cuándo empezamos?
? ¿Qué va a hacer Pablo? | Enseñar a leer | Donar ropa | Recaudar fondos
O I want you to meet my family | Quiero que conozcas a mi familia | that
O She asked me to donate some books | Ella me pidió que donara unos libros | said
Q “Quiero que ella venga” se dice… | I want her to come. | I want that she comes. | I want she come.
Q Completa: He told us ___ wait. | to | that | for
Q Dar dinero o cosas a quien lo necesita es… | to donate | to inherit | to resign
Q Si dices sí a ayudar, estás… | willing | unemployed | lonely

# b1-politics | Elecciones | Decir qué se hará, sin decir quién.
vote | votar | I will vote on Sunday. | Voy a votar el domingo.
election | elección (de votos) | The election is next month. | La elección es el próximo mes.
government | gobierno | The government changed the law. | El gobierno cambió la ley.
citizen | ciudadano | Every citizen can vote. | Todo ciudadano puede votar.
candidate | candidato | The candidate promised new schools. | El candidato prometió colegios nuevos.
mayor | alcalde | The mayor opened the new bridge. | El alcalde inauguró el puente nuevo.
tax | impuesto | This tax is very high. | Este impuesto es muy alto.
campaign | campaña | Her campaign was very expensive. | Su campaña fue muy cara.
G Pasiva en futuro: will be + participio | Se usa cuando importa la acción y no quién la hace: The results will be announced tonight. La negación es won’t be.
E A new hospital will be built here. | Aquí se construirá un hospital nuevo.
E The tax won’t be increased. | El impuesto no se subirá.
M The results will announced today. | The results will be announced today. | Falta be antes del participio.
L A new school will be built here. | A new school was built here. | A new pool will be built here.
D Un reportero habla con una candidata.
> Reporter: What will change if you win? | ¿Qué cambiará si usted gana?
> Ms. Vega: Two hospitals will be built in the first year. | Se construirán dos hospitales en el primer año.
> Reporter: Will taxes be raised? | ¿Se subirán los impuestos?
> Ms. Vega: No, they won’t. That is a promise. | No. Es una promesa.
? ¿Qué promete la candidata? | Construir hospitales | Subir los impuestos | Cerrar colegios
O The winner will be chosen by the public | El ganador será elegido por el público | been
O The old bridge won’t be repaired | El puente viejo no será reparado | repair
Q Completa: The winner will ___ chosen on Sunday. | be | is | been
Q Quien dirige una ciudad es… | the mayor | the candidate | the citizen
Q La negación es: | It won’t be finished. | It will not finished. | It doesn’t will be finished.
Q El dinero que pagas al Estado es… | a tax | a tip | a vote

# b1-crime | Un delito | Contar lo que se hizo, sin nombrar al culpable.
crime | delito | The crime happened at night. | El delito ocurrió de noche.
prison | cárcel | He spent two years in prison. | Pasó dos años en la cárcel.
victim | víctima | The victim called the police. | La víctima llamó a la policía.
arrest | arrestar | They can’t arrest him without proof. | No pueden arrestarlo sin pruebas.
court | tribunal | She has to go to court. | Ella tiene que ir al tribunal.
burglar | ladrón de casas | The burglar came in through the window. | El ladrón entró por la ventana.
weapon | arma | The police found the weapon. | La policía encontró el arma.
fine | multa | I paid a fine for parking there. | Pagué una multa por estacionar ahí.
G Pasiva en pasado: was / were + participio | Se usa si no se sabe quién lo hizo o si no importa: The car was stolen. Con plural, were: Two men were arrested.
E The window was broken. | La ventana fue rota.
E Three phones were stolen. | Robaron tres celulares.
M My bike was stole. | My bike was stolen. | Va el participio stolen, no el pasado stole.
L Two men were arrested last night. | Two men were arrested last month. | A man was arrested last night.
D Una vecina habla con un policía.
> Officer: What was taken from the house? | ¿Qué se llevaron de la casa?
> Mrs. Hill: A laptop and some jewelry. | Un portátil y unas joyas.
> Officer: Was the door locked? | ¿La puerta estaba con seguro?
> Mrs. Hill: Yes, but the kitchen window was broken. | Sí, pero rompieron la ventana de la cocina.
? ¿Por dónde entraron? | Por la ventana | Por la puerta | Por el techo
O The money was found under the bed | Encontraron el dinero debajo de la cama | find
O Two men were arrested at the airport | Arrestaron a dos hombres en el aeropuerto | was
Q Completa: The money was ___ in his car. | found | find | founded
Q Completa: Three people ___ arrested. | were | was | did
Q Quien sufre el delito es… | the victim | the burglar | the judge
Q Manejaste muy rápido y tienes que pagar… | a fine | a weapon | a court

# b1-rights | Derechos y reglas | Decir qué está permitido.
equality | igualdad | They fight for equality. | Luchan por la igualdad.
freedom | libertad | Freedom has a price. | La libertad tiene un precio.
ban | prohibir | The city wants to ban old cars. | La ciudad quiere prohibir los carros viejos.
illegal | ilegal | It is illegal to park here. | Es ilegal estacionar aquí.
protest | protestar | Thousands came to protest. | Miles vinieron a protestar.
respect | respetar | You must respect the rules. | Debes respetar las reglas.
be allowed to | tener permiso de | Kids should be allowed to play here. | Los niños deberían tener permiso de jugar aquí.
minority | minoría | Only a minority agreed. | Solo una minoría estuvo de acuerdo.
G Be allowed to y let | Be allowed to dice que hay permiso: We are allowed to leave early. Let dice quién lo da y va sin to: My boss lets me leave early.
E You aren’t allowed to smoke here. | No está permitido fumar aquí.
E They let us use the kitchen. | Nos dejan usar la cocina.
M She lets me to drive her car. | She lets me drive her car. | Después de let + persona no va to.
L We aren’t allowed to park here. | We are allowed to park here. | We weren’t allowed to park here.
D El primer día en un apartamento compartido.
> Alba: Are we allowed to have pets? | ¿Se permite tener mascotas?
> Owner: No, but I let people have plants. | No, pero dejo que tengan plantas.
> Alba: And visitors? | ¿Y visitas?
> Owner: They are allowed to stay until ten. | Pueden quedarse hasta las diez.
? ¿Qué no se permite? | Tener mascotas | Tener plantas | Recibir visitas
O Are we allowed to take photos | ¿Se permite tomar fotos? | let
O They let us use the pool | Nos dejan usar la piscina | allowed
Q Completa: You aren’t allowed ___ here. | to eat | eat | eating
Q Completa: My parents let me ___ late. | stay up | to stay up | staying up
Q Cuando algo va contra la ley es… | illegal | equal | willing
Q Lo contrario de “permitir” es… | to ban | to let | to respect

# b1-breakingnews | Noticias de última hora | Informar lo que acaba de ocurrir.
breaking news | noticia de última hora | We have breaking news from Chile. | Tenemos una noticia de última hora desde Chile.
event | acontecimiento, evento | It was the event of the year. | Fue el acontecimiento del año.
broadcast | transmitir | They will broadcast the game. | Van a transmitir el partido.
the press | la prensa | She doesn’t talk to the press. | Ella no habla con la prensa.
take place | tener lugar | The concert will take place outside. | El concierto tendrá lugar al aire libre.
cause | causar | Rain can cause accidents. | La lluvia puede causar accidentes.
injured | herido | Nobody was injured. | Nadie resultó herido.
announce | anunciar | They will announce the winner soon. | Pronto anunciarán al ganador.
G Pasiva para noticias: has been + participio | Para algo reciente cuyo resultado importa ahora: A child has been found. Con plural: Two roads have been closed.
E The match has been canceled. | El partido ha sido cancelado.
E Ten people have been injured. | Diez personas han resultado heridas.
M The road has closed by the police. | The road has been closed by the police. | En la pasiva no puede faltar been.
L The road has been closed. | The road has been cleaned. | The road hasn’t been closed.
D En un noticiero de la mañana.
> Anchor: We have breaking news. What has happened, Luis? | Tenemos una noticia de última hora. ¿Qué ha pasado, Luis?
> Luis: The main bridge has been closed. | Cerraron el puente principal.
> Anchor: Has anyone been injured? | ¿Hay algún herido?
> Luis: No, but all the buses have been canceled. | No, pero cancelaron todos los buses.
? ¿Qué cerraron? | El puente | El aeropuerto | La estación
O The concert has been canceled | El concierto ha sido cancelado | be
O Two roads have been closed | Han cerrado dos vías | has
Q Completa: The winner has ___ announced. | been | be | being
Q Completa: Three houses ___ been sold. | have | has | are
Q El concierto es en el parque: it will ___ in the park. | take place | take turns | take off
Q Los periódicos y noticieros son… | the press | the event | the crime

# b1-disasters | Desastres naturales | Contar qué llevaba tiempo pasando.
earthquake | terremoto | The earthquake lasted a minute. | El terremoto duró un minuto.
flood | inundación | The flood reached the second floor. | La inundación llegó al segundo piso.
drought | sequía | The drought killed the plants. | La sequía mató las plantas.
hurricane | huracán | The hurricane is near the coast. | El huracán está cerca de la costa.
volcano | volcán | You can see the volcano from here. | Puedes ver el volcán desde aquí.
landslide | derrumbe | A landslide closed the highway. | Un derrumbe cerró la autopista.
collapse | derrumbarse, colapsar | The old bridge may collapse. | El puente viejo se puede derrumbar.
survivor | sobreviviente | They found a survivor this morning. | Encontraron un sobreviviente esta mañana.
G Had been + -ing | Muestra una acción que llevaba tiempo ocurriendo antes de otra del pasado: It had been raining for days when the river flooded.
E We had been waiting for an hour. | Llevábamos una hora esperando.
E She was tired because she had been working. | Estaba cansada porque había estado trabajando.
M It had raining for days. | It had been raining for days. | Falta been entre had y el verbo con -ing.
L It had been raining for days. | It has been raining for days. | It had been raining all day.
D Un periodista entrevista a un sobreviviente.
> Reporter: What were you doing before the landslide? | ¿Qué hacía antes del derrumbe?
> Jaime: I had been sleeping for an hour. | Llevaba una hora durmiendo.
> Reporter: Did you hear anything? | ¿Oyó algo?
> Jaime: Yes, a very loud noise. It had been raining for a week. | Sí, un ruido muy fuerte. Llevaba una semana lloviendo.
? ¿Qué hacía Jaime antes del derrumbe? | Dormía | Trabajaba | Manejaba
O She had been working too much | Ella había estado trabajando demasiado | has
O They had been looking for survivors | Habían estado buscando sobrevivientes | looked
Q Completa: We had ___ walking for hours. | been | be | being
Q Meses sin lluvia producen… | a drought | a flood | an earthquake
Q Cuando la tierra tiembla hay… | an earthquake | a hurricane | a landslide
Q Completa: He was wet because he had been ___ in the rain. | running | run | ran

# b1-wildlife | Animales en peligro | Explicar con qué propósito se hace algo.
endangered | en peligro de extinción | This bird is endangered. | Esta ave está en peligro de extinción.
species | especie | A new species was found. | Se encontró una especie nueva.
extinct | extinto | The dodo is extinct. | El dodo está extinto.
hunt | cazar | Wolves hunt in groups. | Los lobos cazan en grupo.
protect | proteger | We must protect the forest. | Debemos proteger el bosque.
predator | depredador | The shark is a famous predator. | El tiburón es un depredador famoso.
breed | reproducirse | These animals only breed in winter. | Estos animales solo se reproducen en invierno.
cage | jaula | Open the cage slowly. | Abre la jaula despacio.
G So that: para que | Explica el propósito con otra persona o verbo: They built a fence so that the animals can live in peace. En pasado usa could.
E Speak slowly so that I can understand. | Habla despacio para que yo pueda entender.
E He left early so that he could rest. | Salió temprano para poder descansar.
M I called for that you know. | I called so that you know. | “Para que” se dice so that.
L Close the cage so that it can’t escape. | Open the cage so that it can escape. | Close the cage so that you can’t escape.
D Una visita a un centro de rescate.
> Guide: This turtle is endangered. | Esta tortuga está en peligro de extinción.
> Kira: Why is it in a separate pool? | ¿Por qué está en una piscina aparte?
> Guide: So that it can breed without predators. | Para que pueda reproducirse sin depredadores.
> Kira: And then you set it free? | ¿Y luego la liberan?
? ¿Para qué está aparte la tortuga? | Para que se reproduzca | Para que duerma | Para que la vean mejor
O Speak slowly so that I can understand | Habla despacio para que yo pueda entender | for
O This species is almost extinct | Esta especie está casi extinta | extinction
Q Completa: Write it down so that you ___ forget. | don’t | not | didn’t to
Q Si ya no queda ningún animal, la especie es… | extinct | endangered | wild
Q Un animal que caza a otros es… | a predator | a cage | a pet
Q Completa: I sat near the door so that I ___ leave early. | could | can to | was

# b1-energy | Energía | Hablar de lo que quizá pase.
solar panel | panel solar | There is a solar panel on every roof. | Hay un panel solar en cada techo.
renewable | renovable | Wind is a renewable source. | El viento es una fuente renovable.
wind turbine | turbina de viento | The wind turbine is very tall. | La turbina de viento es muy alta.
coal | carbón | This factory still burns coal. | Esta fábrica todavía quema carbón.
fuel | combustible | The price of fuel went up. | Subió el precio del combustible.
electricity | electricidad | We lived without electricity. | Vivíamos sin electricidad.
run out of | quedarse sin | We may run out of water. | Tal vez nos quedemos sin agua.
shortage | escasez | There is a shortage of doctors. | Hay escasez de médicos.
G May y might para el futuro | Expresan posibilidad, sin seguridad: It may rain. Might suena un poco menos probable. No llevan to ni -s, y se niegan con not.
E Prices might go up. | Los precios podrían subir.
E We may not have enough fuel. | Tal vez no tengamos suficiente combustible.
M It may to be expensive. | It may be expensive. | Después de may no va to.
L We might run out of fuel. | We won’t run out of fuel. | We might run out of food.
D Dos vecinos hablan de paneles solares.
> Hugo: Are you going to buy solar panels? | ¿Vas a comprar paneles solares?
> Nadia: I might. Electricity is getting expensive. | Tal vez. La electricidad se está poniendo cara.
> Hugo: They may be expensive too. | Puede que ellos también sean caros.
> Nadia: Yes, but the government may help us pay. | Sí, pero puede que el gobierno nos ayude a pagar.
? ¿Qué va a hacer Nadia? | Aún no lo decide | Comprar paneles hoy | Mudarse
O We might run out of water | Tal vez nos quedemos sin agua | to
O The price may not go up | Puede que el precio no suba | doesn’t
Q Completa: She might ___ late. | be | to be | is
Q La negación de “It may work” es… | It may not work. | It doesn’t may work. | It mayn’t to work.
Q El sol y el viento son energías… | renewable | extinct | illegal
Q Ya no queda leche. We ran ___ milk. | out of | off | away from

# b1-farming | Del campo a la mesa | Decir de qué manera se hace algo.
harvest | cosecha | The harvest was good this year. | La cosecha fue buena este año.
crop | cultivo | Coffee is the main crop here. | El café es el cultivo principal aquí.
soil | tierra, suelo | The soil is rich and dark. | La tierra es rica y oscura.
seed | semilla | Plant the seed in the garden. | Siembra la semilla en el jardín.
cattle | ganado | They raise cattle and sheep. | Crían ganado y ovejas.
greenhouse | invernadero | It is warm in the greenhouse. | Hace calor en el invernadero.
ripe | maduro (fruta) | The bananas are not ripe yet. | Los bananos todavía no están maduros.
organic | orgánico | Organic food costs more. | La comida orgánica cuesta más.
G By, without, instead of + -ing | By dice el método: You save water by using less. Without es “sin” e instead of es “en vez de”. Las tres van con -ing.
E He left without saying goodbye. | Se fue sin despedirse.
E Walk instead of driving. | Camina en vez de manejar.
M You learn by to practice. | You learn by practicing. | Después de by va -ing.
L They grow it without using chemicals. | They grow it by using chemicals. | They grew it without using chemicals.
D En un mercado campesino.
> Lola: How do you grow such big tomatoes? | ¿Cómo cultivan tomates tan grandes?
> Farmer: By taking care of the soil. | Cuidando la tierra.
> Lola: Without using chemicals? | ¿Sin usar químicos?
> Farmer: Yes, everything is organic. | Sí, todo es orgánico.
? ¿Cuál es el secreto del campesino? | Cuidar la tierra | Usar químicos | Comprar semillas caras
O He left without saying goodbye | Se fue sin despedirse | say
O You can save water by using less | Puedes ahorrar agua usando menos | use
Q Completa: Thanks for coming instead of ___. | calling | call | to call
Q Completa: You can’t make bread ___ using flour. | without | by | instead
Q Una fruta lista para comer está… | ripe | sour | raw
Q Vacas y toros son… | cattle | crops | seeds

# b1-nutrition | Comer balanceado | Hablar de excesos y de lo que alcanza.
bitter | amargo | This coffee is too bitter. | Este café está demasiado amargo.
sour | ácido, agrio | The milk tastes sour. | La leche sabe agria.
leftovers | sobras | We ate the leftovers for lunch. | Almorzamos con las sobras.
serving | porción | One serving is enough for me. | Una porción me basta.
nutritious | nutritivo | Beans are cheap and nutritious. | Los frijoles son baratos y nutritivos.
fiber | fibra | Fruit has a lot of fiber. | La fruta tiene mucha fibra.
balanced | balanceado | Try to eat a balanced lunch. | Intenta comer un almuerzo balanceado.
starve | morirse de hambre | Without rain, the animals will starve. | Sin lluvia, los animales se morirán de hambre.
G Too much, too many, enough | Too much va con lo que no se cuenta: too much sugar. Too many, con lo que se cuenta: too many cookies. Enough va antes del sustantivo: enough water.
E There is too much salt in this soup. | Hay demasiada sal en esta sopa.
E We don’t have enough eggs. | No tenemos suficientes huevos.
M I eat too much cookies. | I eat too many cookies. | Cookies se cuentan: van con many.
L You eat too much sugar. | You eat too many sweets. | You eat so much sugar.
D Una nutricionista revisa la dieta de un paciente.
> Doctor: Do you eat enough vegetables? | ¿Come suficientes verduras?
> Raúl: Not really. And I drink too much soda. | La verdad no. Y tomo demasiada gaseosa.
> Doctor: How many coffees do you have a day? | ¿Cuántos cafés toma al día?
> Raúl: Six. Too many, right? | Seis. Demasiados, ¿no?
? ¿Qué le falta a Raúl en su dieta? | Verduras | Café | Azúcar
O There is too much salt in this soup | Hay demasiada sal en esta sopa | many
O We don’t have enough chairs | No tenemos suficientes sillas | too
Q Completa: There are too ___ people here. | many | much | enough
Q Completa: I don’t have ___ time. | enough | too many | too
Q El limón sabe… | sour | bitter | spicy
Q La comida que quedó de ayer son… | leftovers | servings | crops

# b1-mentalhealth | Cuidar la mente | Aconsejar poniéndote en el lugar del otro.
stress | estrés | Exercise reduces stress. | El ejercicio reduce el estrés.
insomnia | insomnio | I had insomnia last year. | Tuve insomnio el año pasado.
therapist | terapeuta | My therapist is very kind. | Mi terapeuta es muy amable.
meditate | meditar | I meditate for ten minutes. | Medito durante diez minutos.
cope with | sobrellevar | How do you cope with pressure? | ¿Cómo sobrellevas la presión?
addicted | adicto | He is addicted to his phone. | Él es adicto a su celular.
overthink | pensar demasiado | Don’t overthink it. | No lo pienses demasiado.
feel down | estar decaído | I sometimes feel down on Sundays. | A veces estoy decaído los domingos.
G If I were you, I would… | Es la forma más común de dar un consejo personal: If I were you, I would talk to her. Se usa were con I, porque es imaginario.
E If I were you, I’d rest. | Yo en tu lugar descansaría.
E I wouldn’t worry if I were you. | Yo en tu lugar no me preocuparía.
M If I was you, I will rest. | If I were you, I would rest. | En este consejo van were y would.
L If I were you, I would call him. | If I were you, I wouldn’t call him. | If I knew you, I would call him.
D Una amiga da un consejo.
> Mel: I can’t sleep. I think about work all night. | No puedo dormir. Pienso en el trabajo toda la noche.
> Isa: If I were you, I would talk to a therapist. | Yo en tu lugar hablaría con un terapeuta.
> Mel: Do you think it helps? | ¿Crees que ayuda?
> Isa: It helped me a lot when I had insomnia. | A mí me ayudó mucho cuando tuve insomnio.
? ¿Qué le aconseja Isa? | Hablar con un terapeuta | Cambiar de trabajo | Tomar café
O I wouldn’t worry about that | Yo no me preocuparía por eso | don’t
O She is addicted to her phone | Ella es adicta a su celular | with
Q Completa: If I ___ you, I would say yes. | were | am | be
Q Completa: If I were you, I ___ buy it. | wouldn’t | won’t | didn’t
Q Alguien que no puede dormir tiene… | insomnia | a rash | an infection
Q Darle demasiadas vueltas a algo es… | to overthink | to meditate | to cope

# b1-medical | En la consulta | Contar lo que te preguntaron.
surgery | cirugía | The surgery took three hours. | La cirugía duró tres horas.
vaccine | vacuna | The vaccine is free. | La vacuna es gratis.
infection | infección | He has an ear infection. | Tiene una infección de oído.
symptom | síntoma | Fever is a common symptom. | La fiebre es un síntoma común.
prescription | fórmula médica | You need a prescription for this. | Necesitas una fórmula médica para esto.
side effect | efecto secundario | Sleepiness is a side effect. | La somnolencia es un efecto secundario.
blood pressure | presión arterial | My blood pressure is high. | Mi presión arterial está alta.
recover | recuperarse | She needs a week to recover. | Ella necesita una semana para recuperarse.
G Contar una pregunta: asked if… | Una pregunta de sí o no se cuenta con if y orden normal: She asked if I smoked. Con palabra interrogativa: He asked where it hurt.
E He asked if I was allergic. | Me preguntó si era alérgico.
E She asked when it started. | Preguntó cuándo empezó.
M He asked me did I smoke. | He asked me if I smoked. | Al contarla ya no es pregunta: no lleva did.
L The doctor asked if I smoked. | The doctor asked if I spoke. | The doctor asked why I smoked.
D Un hombre vuelve del médico.
> Wife: What did the doctor ask you? | ¿Qué te preguntó el médico?
> Joel: She asked if I had any other symptoms. | Me preguntó si tenía otros síntomas.
> Wife: And did you get a prescription? | ¿Y te dio una fórmula médica?
> Joel: Yes. She said I would recover in a week. | Sí. Dijo que me recuperaría en una semana.
? ¿Cuánto tardará Joel en recuperarse? | Una semana | Un mes | Tres horas
O She asked if I was allergic | Ella preguntó si yo era alérgico | did
O He asked me where it hurt | Me preguntó dónde me dolía | does
Q “Do you smoke?” → He asked ___ I smoked. | if | that | do
Q “Where do you live?” → She asked where I ___. | lived | do live | did live
Q Para comprar ese medicamento necesitas… | a prescription | a symptom | a surgery
Q Evita que te enfermes: | a vaccine | an infection | a side effect

# b1-firstaid | Primeros auxilios | Decir “siempre que” y “dondequiera que”.
swallow | tragar | It hurts when I swallow. | Me duele cuando trago.
faint | desmayarse | I faint when I see blood. | Me desmayo cuando veo sangre.
choke | atragantarse | Small toys can make a baby choke. | Los juguetes pequeños pueden hacer que un bebé se atragante.
sneeze | estornudar | Cats make me sneeze. | Los gatos me hacen estornudar.
rash | sarpullido | I have a rash on my neck. | Tengo un sarpullido en el cuello.
swollen | hinchado | Her ankle is swollen. | Ella tiene el tobillo hinchado.
heal | sanar | The cut will heal in a few days. | La cortada sanará en unos días.
painkiller | analgésico | Take a painkiller and rest. | Tómate un analgésico y descansa.
G Whenever, wherever, whatever | Agregan la idea de “cualquiera”: whenever (cada vez que, cuando sea), wherever (dondequiera que), whatever (lo que sea que).
E Whenever I eat nuts, I get a rash. | Cada vez que como nueces, me sale sarpullido.
E Call me whenever you want. | Llámame cuando quieras.
M Call me when you want ever. | Call me whenever you want. | Whenever es una sola palabra.
L I sneeze whenever I see a cat. | I sneeze wherever I see a cat. | I sneezed when I saw a cat.
D Una emergencia en el restaurante.
> Waiter: Is she OK? Her face is swollen! | ¿Está bien? ¡Tiene la cara hinchada!
> Milo: This happens whenever she eats shrimp. | Esto pasa cada vez que come camarón.
> Waiter: Shall I call an ambulance? | ¿Llamo una ambulancia?
> Milo: Yes, please. Whatever you do, don’t give her water. | Sí, por favor. Haga lo que haga, no le dé agua.
? ¿Por qué está hinchada la mujer? | Comió camarón | Se golpeó | Se atragantó
O You can sit wherever you want | Puedes sentarte donde quieras | ever
O Her left foot is very swollen | Ella tiene el pie izquierdo muy hinchado | swell
Q Completa: Sit ___ you like. There are many chairs. | wherever | whenever | whatever
Q Completa: ___ you say, I won’t believe you. | whatever | wherever | whenever
Q Para el dolor te tomas… | a painkiller | a rash | a vaccine
Q ¡Achís! You… | sneeze | faint | swallow

# b1-gadgets | Aparatos | Explicar la consecuencia de algo extremo.
headphones | audífonos | I can’t find my headphones. | No encuentro mis audífonos.
wireless | inalámbrico | I bought a wireless mouse. | Compré un ratón inalámbrico.
search engine | buscador | It is the most popular search engine. | Es el buscador más popular.
upload | subir (un archivo) | It takes an hour to upload the video. | Subir el video tarda una hora.
charge | cargar (la batería) | I need to charge my phone. | Necesito cargar mi celular.
crash | bloquearse (un programa) | Old computers crash a lot. | Los computadores viejos se bloquean mucho.
settings | configuración | Check the settings first. | Revisa primero la configuración.
storage | almacenamiento | My phone has no storage left. | A mi celular no le queda almacenamiento.
G So… that: tan… que | Une algo extremo con su resultado: The file is so big that I can’t send it. Con sustantivo usa such: It was such a slow computer that I sold it.
E I was so tired that I fell asleep. | Estaba tan cansado que me dormí.
E It is so easy that a child can use it. | Es tan fácil que un niño puede usarlo.
M It is very slow that I hate it. | It is so slow that I hate it. | “Tan… que” se dice so… that, no very.
L It is so old that it crashes every day. | It is so cold that it crashes every day. | It is so old that it crashed yesterday.
D En una tienda de tecnología.
> Clerk: What is wrong with your phone? | ¿Qué le pasa a su celular?
> Bruno: It is so slow that I can’t upload photos. | Está tan lento que no puedo subir fotos.
> Clerk: You have no storage left. | No le queda almacenamiento.
> Bruno: Can I fix it in the settings? | ¿Lo puedo arreglar en la configuración?
? ¿Cuál es la causa del problema? | No tiene espacio | Está mojado | No tiene batería
O It is so slow that I hate it | Es tan lento que lo odio | very
O I need to charge my headphones | Necesito cargar mis audífonos | upload
Q Completa: The bag was ___ heavy that I dropped it. | so | very | such
Q Completa: It was ___ a good app that I paid for it. | such | so | very
Q Sin cables es… | wireless | crashed | swollen
Q Pasar una foto del celular a internet es… | to upload it | to charge it | to crash it

# b1-onlinesafety | Seguridad en internet | Recordar a alguien que revise algo.
scam | estafa | That email is a scam. | Ese correo es una estafa.
fake | falso (imitación) | He sold me a fake watch. | Me vendió un reloj falso.
log out | cerrar sesión | Always log out on a public computer. | Siempre cierra sesión en un computador público.
suspicious | sospechoso | I got a suspicious message. | Recibí un mensaje sospechoso.
delete | borrar | Delete that message now. | Borra ese mensaje ya.
back up | hacer copia de seguridad | You should back up your photos. | Deberías hacer copia de seguridad de tus fotos.
attachment | archivo adjunto | Don’t open the attachment. | No abras el archivo adjunto.
trick | engañar | They trick people by phone. | Engañan a la gente por teléfono.
G Make sure + presente | Make sure (that) es “asegúrate de que”. Aunque hables del futuro, el verbo va en presente: Make sure you lock the door tonight.
E Make sure you log out. | Asegúrate de cerrar sesión.
E Make sure the site is real. | Asegúrate de que el sitio sea real.
M Make sure that you will save it. | Make sure that you save it. | Después de make sure va el presente.
L Make sure you delete the file. | Make sure you don’t delete the file. | Make sure you repeat the file.
D Un hijo ayuda a su mamá con un correo.
> Mom: The bank says I won a prize! | ¡El banco dice que gané un premio!
> Alan: That is suspicious. Don’t click on anything. | Eso es sospechoso. No hagas clic en nada.
> Mom: But it has their logo. | Pero tiene su logo.
> Alan: It is fake. Make sure you delete it. | Es falso. Asegúrate de borrarlo.
? ¿Qué debe hacer la mamá? | Borrar el correo | Abrir el adjunto | Llamar al banco
O Make sure you lock the door | Asegúrate de cerrar la puerta con seguro | that’s
O That website looks really suspicious | Ese sitio web se ve muy sospechoso | like
Q Completa: Make sure you ___ your password. | change | will change | changing
Q Guardar otra copia de tus archivos es… | to back them up | to log them out | to trick them
Q Un engaño para quitarte dinero es… | a scam | an attachment | a refund
Q Al terminar en un computador ajeno, debes… | log out | plug in | upload

# b1-streaming | Series y documentales | Recomendar lo mejor que has visto.
stream | ver por internet | We stream movies on Fridays. | Vemos películas por internet los viernes.
episode | capítulo (de una serie) | The last episode made me cry. | El último capítulo me hizo llorar.
spoiler | adelanto que arruina la historia | Stop! No spoiler, please. | ¡Para! Sin adelantos, por favor.
documentary | documental | It is a documentary about whales. | Es un documental sobre ballenas.
trailer | avance (de película) | The trailer looks exciting. | El avance se ve emocionante.
critic | crítico | One critic hated the movie. | Un crítico odió la película.
release | estrenar, lanzar | They will release it in July. | Lo van a estrenar en julio.
rating | calificación (del público) | The show has a high rating. | El programa tiene una calificación alta.
G Lo mejor que he visto | Superlativo + have ever + participio: It is the best movie I have ever seen. En español va “que he visto”, pero en inglés agrega ever.
E It’s the funniest book I’ve ever read. | Es el libro más gracioso que he leído.
E She is the kindest person I have ever met. | Es la persona más amable que he conocido.
M It’s the best movie I never saw. | It’s the best movie I’ve ever seen. | Con “que he visto” va ever, no never.
L It is the best show I have ever seen. | It is the worst show I have ever seen. | It is the best show I have never seen.
D Dos amigos hablan de una serie.
> Tara: Have you finished the series? | ¿Ya terminaste la serie?
> Lou: Yes! It is the best one I have ever watched. | ¡Sí! Es la mejor que he visto.
> Tara: Don’t tell me the ending. I have two episodes left. | No me cuentes el final. Me faltan dos capítulos.
> Lou: No spoilers, I promise. | Sin adelantos, lo prometo.
? ¿Cuántos capítulos le faltan a Tara? | Dos | Uno | Diez
O It is the saddest film I have ever seen | Es la película más triste que he visto | never
O They want to release the trailer | Quieren lanzar el avance | releasing
Q Completa: It’s the best meal I’ve ___ had. | ever | never | already
Q Completa: She is the smartest person I have ever ___. | met | meet | meeted
Q Te cuentan el final sin querer. Es… | a spoiler | a rating | a trailer
Q Un programa sobre hechos reales es… | a documentary | a comedy | an episode

# b1-science | Ciencia e inventos | Presentar dos opciones o descartar ambas.
experiment | experimento | The experiment didn’t work. | El experimento no funcionó.
discover | descubrir | Did they discover a new planet? | ¿Descubrieron un planeta nuevo?
invent | inventar | Who will invent the next phone? | ¿Quién inventará el próximo teléfono?
research | investigación | Her research is about sleep. | Su investigación es sobre el sueño.
laboratory | laboratorio | They work in a laboratory. | Trabajan en un laboratorio.
theory | teoría | It is only a theory. | Es solo una teoría.
prove | demostrar | Can you prove it? | ¿Puedes demostrarlo?
chemical | sustancia química | This chemical is dangerous. | Esta sustancia química es peligrosa.
G Either… or, neither… nor | Either… or es “o… o”: Either you help or you leave. Neither… nor es “ni… ni” y el verbo va en afirmativo.
E It is either blue or green. | O es azul o es verde.
E Neither the doctor nor the nurse knew. | Ni el médico ni la enfermera sabían.
M Neither he nor she don’t know. | Neither he nor she knows. | Neither ya niega: el verbo va en afirmativo.
L You can either call or write. | You can neither call nor write. | You can either call or ride.
D En el laboratorio de una universidad.
> Dr. Kim: The experiment gave us neither heat nor light. | El experimento no nos dio ni calor ni luz.
> Paul: Then either the theory is wrong or we made a mistake. | Entonces o la teoría está mal o cometimos un error.
> Dr. Kim: How can we prove it? | ¿Cómo lo demostramos?
> Paul: Let’s repeat it with a different chemical. | Repitámoslo con otra sustancia.
? ¿Qué van a hacer? | Repetir el experimento | Cambiar de teoría | Irse a casa
O Neither my brother nor I can swim | Ni mi hermano ni yo sabemos nadar | or
O You can either walk or drive | Puedes caminar o manejar | nor
Q Completa: Either you apologize ___ I leave. | or | nor | and
Q Completa: He speaks neither English ___ French. | nor | or | not
Q Encontrar algo que nadie conocía es… | to discover it | to prove it | to invent it
Q Los científicos trabajan en… | a laboratory | a theory | a court

# b1-art | En el museo | Describir la impresión que da algo.
sculpture | escultura | The sculpture is made of ice. | La escultura está hecha de hielo.
exhibition | exposición | The exhibition ends on Sunday. | La exposición termina el domingo.
gallery | galería | They met in an art gallery. | Se conocieron en una galería de arte.
masterpiece | obra maestra | This painting is a masterpiece. | Esta pintura es una obra maestra.
portrait | retrato | She painted a portrait of her son. | Ella pintó un retrato de su hijo.
landscape | paisaje | The landscape changes in autumn. | El paisaje cambia en otoño.
craft | artesanía | Each craft is made by hand. | Cada artesanía se hace a mano.
paintbrush | pincel | I need a thin paintbrush. | Necesito un pincel delgado.
G As if y as though | Significan “como si” y van con una frase completa: He looks as if he is lost. Hablando también se oye like: It looks like it is going to rain.
E She talks as if she knew everything. | Habla como si lo supiera todo.
E It looks as though it is finished. | Parece que está terminado.
M He looks as he is sad. | He looks as if he is sad. | “Como si” necesita las dos palabras: as if.
L It looks as if it is moving. | It looks as if it is morning. | It looked as if it was moving.
D Dos visitantes miran un cuadro.
> Irene: Look at her eyes. | Mira sus ojos.
> Sergio: It looks as if she is watching us! | ¡Parece que nos estuviera mirando!
> Irene: The guide says this portrait is a masterpiece. | La guía dice que este retrato es una obra maestra.
> Sergio: To me, it looks as though a child painted it. | A mí me parece como si lo hubiera pintado un niño.
? ¿Qué piensa Sergio del retrato? | Que parece hecho por un niño | Que es una obra maestra | Que es una copia
O He talks as if he were rich | Él habla como si fuera rico | so
O The portrait looks as if it is alive | El retrato parece estar vivo | that
Q Completa: She walks ___ she is tired. | as if | as | so that
Q Completa: It looks as ___ it is going to snow. | though | although | through
Q La pintura de una persona es… | a portrait | a landscape | a sculpture
Q La mejor obra de un artista es su… | masterpiece | paintbrush | exhibition

# b1-performance | Sobre el escenario | Contar planes que no se cumplieron.
orchestra | orquesta | The orchestra has sixty musicians. | La orquesta tiene sesenta músicos.
audition | audición, prueba | My audition is on Monday. | Mi audición es el lunes.
performance | presentación, función | The performance was amazing. | La función fue increíble.
cast | elenco | The whole cast came to the party. | Todo el elenco vino a la fiesta.
backstage | detrás del escenario | We met the singer backstage. | Conocimos al cantante detrás del escenario.
sold out | con boletería agotada | The show is sold out. | El show tiene la boletería agotada.
tune | melodía | I can’t remember the tune. | No recuerdo la melodía.
script | guion | He forgot the script. | Él olvidó el guion.
G Was going to: iba a | Cuenta un plan que normalmente no se cumplió: I was going to call you, but I forgot. Con plural, were going to.
E We were going to buy tickets. | Íbamos a comprar boletas.
E She was going to sing, but she got sick. | Ella iba a cantar, pero se enfermó.
M I went to call you, but I forgot. | I was going to call you, but I forgot. | “Iba a llamarte” es un plan: was going to.
L I was going to buy the tickets. | I am going to buy the tickets. | I was going to try the tickets.
D Una pareja se queda sin plan para la noche.
> Mira: Did you get the tickets? | ¿Conseguiste las boletas?
> Otto: I was going to buy them, but they were sold out. | Iba a comprarlas, pero estaban agotadas.
> Mira: Oh no! My cousin is in the cast. | ¡Ay no! Mi prima está en el elenco.
> Otto: Call her! Maybe we can watch from backstage. | ¡Llámala! Quizá podamos ver desde detrás del escenario.
? ¿Por qué no tienen boletas? | Se agotaron | Eran muy caras | Las perdieron
O I was going to call you | Yo te iba a llamar | went
O We were going to buy a house | Íbamos a comprar una casa | was
Q Completa: They ___ going to travel, but it rained. | were | was | did
Q I was going to tell her significa que… | probablemente no se lo dije | se lo dije dos veces | se lo voy a decir
Q El texto que aprende un actor es… | the script | the tune | the cast
Q Ya no hay boletas: el show está… | sold out | backstage | released

# b1-writing | Escribir mejor | Agregar un comentario a una frase.
draft | borrador | This is only a draft. | Esto es solo un borrador.
rhyme | rimar | These two words rhyme. | Estas dos palabras riman.
paragraph | párrafo | Read the first paragraph. | Lee el primer párrafo.
spelling | ortografía | My spelling is terrible. | Mi ortografía es terrible.
diary | diario (personal) | She writes in her diary at night. | Ella escribe en su diario por la noche.
summary | resumen | Write a short summary. | Escribe un resumen corto.
inspire | inspirar | Her books inspire me. | Sus libros me inspiran.
edit | corregir, editar | I need to edit my article. | Necesito corregir mi artículo.
G , which para comentar | Con coma y which agregas un comentario sobre todo lo anterior: He called me, which was nice. Aquí no se puede usar that.
E She won, which surprised everyone. | Ganó, lo cual sorprendió a todos.
E It rained, which was a pity. | Llovió, lo cual fue una lástima.
M He helped me, that was kind. | He helped me, which was kind. | “Lo cual” se dice which.
L He forgot my name, which was funny. | He forgot my name, which was fine. | He forgot my game, which was funny.
D Un profesor devuelve un texto.
> Mr. Fox: Your story made me laugh, which is not easy. | Tu cuento me hizo reír, lo cual no es fácil.
> Dani: Thank you! Is the spelling OK? | ¡Gracias! ¿La ortografía está bien?
> Mr. Fox: Almost. But the last paragraph is too long. | Casi. Pero el último párrafo es muy largo.
> Dani: It is only a draft. I will edit it. | Es solo un borrador. Lo voy a corregir.
? ¿Qué debe mejorar Dani? | El último párrafo | El título | El primer capítulo
O She said yes which surprised me | Ella dijo que sí, lo cual me sorprendió | that
O Your summary is too long | Tu resumen es demasiado largo | much
Q Completa: He was late, ___ was strange. | which | that | what
Q “Lo cual fue una lástima” se dice… | which was a pity | that was which pity | what was a pity
Q La primera versión de un texto es… | a draft | a diary | a rhyme
Q Contar un libro en pocas frases es hacer… | a summary | a spelling | a paragraph

# b1-fashion | Moda | Decir qué le hace falta a una prenda.
trend | tendencia | Big hats are a new trend. | Los sombreros grandes son una tendencia nueva.
brand | marca | Which brand do you prefer? | ¿Qué marca prefieres?
second-hand | de segunda mano | I love second-hand clothes. | Me encanta la ropa de segunda mano.
match | combinar | Your shoes match your bag. | Tus zapatos combinan con tu bolso.
go out of style | pasar de moda | Jeans never go out of style. | Los jeans nunca pasan de moda.
sew | coser | My grandmother taught me to sew. | Mi abuela me enseñó a coser.
fabric | tela | This fabric is very soft. | Esta tela es muy suave.
outfit | conjunto, pinta | I need an outfit for the party. | Necesito una pinta para la fiesta.
G Need + -ing: necesita que lo… | Con cosas, need + -ing tiene sentido pasivo: The shirt needs washing (hay que lavarla). Significa lo mismo que needs to be washed.
E My shoes need cleaning. | Hay que limpiar mis zapatos.
E Does it need ironing? | ¿Hay que plancharlo?
M The dress needs to wash. | The dress needs washing. | El vestido no se lava solo: needs washing.
L These pants need washing. | These pants need watching. | These plants need washing.
D Una clienta lleva un vestido viejo a una modista.
> Paz: This was my mother’s dress. What does it need? | Este era el vestido de mi mamá. ¿Qué le hace falta?
> Tailor: The sleeves need shortening. | Hay que acortar las mangas.
> Paz: Is it out of style? | ¿Está pasado de moda?
> Tailor: No! Second-hand clothes are a big trend now. | ¡No! La ropa de segunda mano es una gran tendencia ahora.
? ¿Qué hay que arreglar? | Las mangas | El color | El bolsillo
O These shoes need cleaning | Hay que limpiar estos zapatos | clean
O Your scarf matches your eyes | Tu bufanda combina con tus ojos | match
Q Completa: My car needs ___. | washing | wash | to washing
Q Ropa que ya tuvo otro dueño es… | second-hand | striped | sold out
Q Unir telas con hilo es… | to sew | to match | to edit
Q Algo que muchos llevan este año es… | a trend | a fabric | a scam

# b1-adventure | De mochila al hombro | Poner condiciones a un plan.
backpacking | viajar de mochilero | We went backpacking in Peru. | Viajamos de mochileros por Perú.
hostel | hostal | The hostel has shared bathrooms. | El hostal tiene baños compartidos.
hitchhike | echar dedo | It can be dangerous to hitchhike. | Puede ser peligroso echar dedo.
jet lag | desfase horario | I still have jet lag. | Todavía tengo desfase horario.
itinerary | itinerario | The itinerary includes four cities. | El itinerario incluye cuatro ciudades.
cruise | crucero | They went on a cruise. | Se fueron en un crucero.
set off | emprender el viaje | We set off before sunrise. | Emprendimos el viaje antes del amanecer.
explore | explorar | I want to explore the old town. | Quiero explorar el centro histórico.
G As long as y even if | As long as es “siempre y cuando”: You can come as long as you pay. Even if es “aunque, incluso si”: I’ll go even if it rains. Las dos van en presente.
E We can stay as long as we are quiet. | Podemos quedarnos siempre y cuando no hagamos ruido.
E I’ll swim even if it is cold. | Voy a nadar aunque haga frío.
M I’ll go even if it will rain. | I’ll go even if it rains. | Después de even if va el presente.
L I will go even if it rains. | I won’t go if it rains. | I will go when it rains.
D Dos amigas organizan un viaje barato.
> Noa: Let’s go backpacking this summer! | ¡Viajemos de mochileras este verano!
> Beth: OK, as long as we don’t hitchhike. | Bien, siempre y cuando no echemos dedo.
> Noa: Deal. We can sleep in hostels. | Trato hecho. Podemos dormir en hostales.
> Beth: Great, even if the bathrooms are shared. | Genial, aunque los baños sean compartidos.
? ¿Qué condición pone Beth? | No echar dedo | No dormir en hostales | Tener baño privado
O We can go as long as you drive | Podemos ir siempre y cuando tú manejes | until
O You can borrow it as long as you return it | Puedes tomarlo prestado siempre y cuando lo devuelvas | until
Q Completa: You can use my car as ___ as you drive slowly. | long | far | soon
Q Completa: I’ll do it even ___ it is difficult. | if | so | as
Q Tienes sueño de día porque cambiaste de país. Es… | jet lag | a cruise | a hostel
Q El plan de un viaje, día por día, es… | the itinerary | the trailer | the fare

# b1-localculture | Costumbres de otros lugares | Decir qué es bien visto y qué no.
custom | costumbre | It is an old custom here. | Es una costumbre antigua aquí.
greet | saludar | They greet people with a kiss. | Saludan a la gente con un beso.
gesture | gesto | That gesture is rude in Japan. | Ese gesto es grosero en Japón.
native | nativo | She is a native speaker of French. | Ella es hablante nativa de francés.
host family | familia anfitriona | My host family was wonderful. | Mi familia anfitriona fue maravillosa.
hospitality | hospitalidad | Thank you for your hospitality. | Gracias por su hospitalidad.
language barrier | barrera del idioma | The language barrier was hard at first. | La barrera del idioma fue difícil al principio.
bow | hacer una reverencia | In Japan people bow to say hello. | En Japón la gente hace una reverencia para saludar.
G It is + adjetivo + to | Para opinar sobre una acción, empieza con it: It is polite to say thank you. Si quieres decir para quién, usa for: It is hard for me to sleep here.
E It is rude to point at people. | Es grosero señalar a la gente.
E It was easy for her to make friends. | Le fue fácil hacer amigos.
M Is important to arrive early. | It is important to arrive early. | En inglés no puede faltar el sujeto it.
L It is polite to greet everyone. | It is polite to greet anyone. | It isn’t polite to greet everyone.
D Una estudiante habla con su familia anfitriona.
> Yara: Is it rude to eat with my hands? | ¿Es grosero comer con las manos?
> Mrs. Sato: No, it is normal to eat sushi like that. | No, es normal comer sushi así.
> Yara: And is it important to take off my shoes? | ¿Y es importante quitarme los zapatos?
> Mrs. Sato: Yes, always! It is our custom. | ¡Sí, siempre! Es nuestra costumbre.
? ¿Qué debe hacer siempre Yara? | Quitarse los zapatos | Comer con palillos | Hacer silencio
O It is rude to point at people | Es grosero señalar a la gente | pointing
O It was hard for me to understand him | Me costó entenderlo | understood
Q Completa: ___ is dangerous to swim here. | It | Is | There
Q Completa: It is difficult ___ him to speak in public. | for | to | that
Q Mover la mano para decir adiós es… | a gesture | a custom | an accent
Q Si no hablas el idioma local, hay… | a language barrier | jet lag | hospitality

# b1-transport2 | Moverse como local | Confirmar algo con una preguntita final.
passenger | pasajero | Every passenger needs a ticket. | Todo pasajero necesita un tiquete.
platform | andén (de estación) | The train leaves from platform two. | El tren sale del andén dos.
fare | tarifa (de transporte) | The bus fare went up. | Subió la tarifa del bus.
lane | carril | Stay in the right lane. | Quédate en el carril derecho.
pedestrian | peatón | A pedestrian was crossing the street. | Un peatón estaba cruzando la calle.
crossroads | cruce de caminos | Turn left at the crossroads. | Gira a la izquierda en el cruce.
one-way | de un solo sentido | This is a one-way street. | Esta es una calle de un solo sentido.
roundabout | glorieta, rotonda | Take the second exit at the roundabout. | Toma la segunda salida en la glorieta.
G ¿Verdad?: isn’t it?, do you? | La pregunta final usa el mismo auxiliar al contrario: It’s late, isn’t it? You don’t drive, do you? Si no hay auxiliar, usa don’t, doesn’t o didn’t.
E You live here, don’t you? | Vives aquí, ¿verdad?
E She can’t swim, can she? | Ella no sabe nadar, ¿verdad?
M You are tired, no? | You are tired, aren’t you? | En inglés se repite el auxiliar al contrario.
L This is the right platform, isn’t it? | This isn’t the right platform, is it? | This is a bright platform, isn’t it?
D En una estación de tren.
> Ulises: This train goes downtown, doesn’t it? | Este tren va al centro, ¿verdad?
> Woman: No, that one leaves from platform three. | No, ese sale del andén tres.
> Ulises: It hasn’t left yet, has it? | Todavía no ha salido, ¿verdad?
> Woman: No, you have five minutes. Run! | No, tiene cinco minutos. ¡Corra!
? ¿De dónde sale el tren al centro? | Del andén tres | Del andén cinco | De otra estación
O You don’t live here do you | No vives aquí, ¿verdad? | does
O This is a one-way street isn’t it | Esta calle es de un solo sentido, ¿verdad? | wasn’t
Q Completa: You are Colombian, ___? | aren’t you | are you not it | don’t you
Q Completa: He works here, ___? | doesn’t he | isn’t he | does he
Q Quien camina por la calle es… | a pedestrian | a passenger | a driver
Q Lo que pagas por el bus es… | the fare | the lane | the tax

# b1-tripgonewrong | Un viaje para olvidar | Contar que algo se logró con esfuerzo.
manage to | lograr, arreglárselas para | How did you manage to do it? | ¿Cómo lograste hacerlo?
overbooked | sobrevendido | Our flight was overbooked. | Nuestro vuelo estaba sobrevendido.
stranded | varado | We were stranded for two days. | Estuvimos varados dos días.
seasick | mareado (en barco) | I always get seasick. | Siempre me mareo en los barcos.
sunburn | quemadura de sol | He has a terrible sunburn. | Tiene una quemadura de sol terrible.
nightmare | pesadilla | The trip was a nightmare. | El viaje fue una pesadilla.
upgrade | mejora de categoría | They gave us a free upgrade. | Nos dieron una mejora de categoría gratis.
compensation | indemnización | We asked for compensation. | Pedimos una indemnización.
G Was able to y managed to | Could habla de una habilidad general del pasado. Para algo que se logró una vez, usa was able to o managed to: The bus was late, but we managed to arrive.
E I was able to change my flight. | Pude cambiar mi vuelo.
E They managed to find a hotel. | Lograron encontrar un hotel.
M I could find my keys yesterday. | I was able to find my keys yesterday. | Un logro puntual va con was able to.
L We managed to catch the last train. | We managed to catch the fast train. | We manage to catch the last train.
D Una viajera vuelve a casa por fin.
> Friend: How was the trip? | ¿Cómo estuvo el viaje?
> Inés: A nightmare! The flight was overbooked. | ¡Una pesadilla! El vuelo estaba sobrevendido.
> Friend: Were you able to get another one? | ¿Pudiste conseguir otro?
> Inés: Yes, and I managed to get an upgrade too! | Sí, ¡y además logré una mejora de categoría!
? ¿Qué consiguió Inés al final? | Una mejor silla | Un hotel gratis | Un reembolso
O We managed to find a cheap hotel | Logramos encontrar un hotel barato | could
O She was able to change her flight | Ella pudo cambiar su vuelo | can
Q Completa: The door was stuck, but I ___ to open it. | managed | could | can
Q Completa: Were you ___ to call him? | able | could | manage
Q Demasiado sol sin protección causa… | sunburn | jet lag | seasick
Q No puedes irte ni quedarte bien: estás… | stranded | delighted | sold out

# b1-renovate | Renovar la casa | Convertir una acción en el tema de la frase.
renovate | renovar | They want to renovate the kitchen. | Quieren renovar la cocina.
tile | baldosa | One tile is broken. | Una baldosa está rota.
brick | ladrillo | It is a brick house. | Es una casa de ladrillo.
ceiling | techo (interior) | The ceiling is very high. | El techo es muy alto.
drill | taladro | Can I borrow your drill? | ¿Me prestas tu taladro?
measure | medir | Measure the wall first. | Mide primero la pared.
wallpaper | papel de colgadura | The wallpaper is from the seventies. | El papel de colgadura es de los setenta.
spacious | espacioso | The new living room is spacious. | La nueva sala es espaciosa.
G El verbo con -ing como sujeto | Cuando una acción es el tema de la frase, va con -ing y el verbo en singular: Painting walls is relaxing.
E Moving is stressful. | Mudarse es estresante.
E Living alone has advantages. | Vivir solo tiene ventajas.
M Paint the house is expensive. | Painting the house is expensive. | Una acción como sujeto va con -ing.
L Painting the ceiling is hard. | Painting the ceiling isn’t hard. | Printing the ceiling is hard.
D Una pareja renueva su apartamento.
> Leah: Hiring someone is too expensive. | Contratar a alguien es muy caro.
> Omar: But doing it ourselves takes months. | Pero hacerlo nosotros toma meses.
> Leah: Painting isn’t difficult. Let’s start there. | Pintar no es difícil. Empecemos por ahí.
> Omar: OK. First we have to measure the walls. | Bien. Primero tenemos que medir las paredes.
? ¿Qué van a hacer primero? | Medir las paredes | Contratar a alguien | Cambiar las baldosas
O Living in a big city is expensive | Vivir en una ciudad grande es caro | live
O Learning a language takes time | Aprender un idioma toma tiempo | learn
Q Completa: ___ furniture is not easy. | Moving | Move | To moving
Q Completa: Cooking for ten people ___ hard. | is | are | be
Q Miras hacia arriba dentro de la sala y ves… | the ceiling | the tile | the brick
Q Una casa con mucho espacio es… | spacious | overbooked | tight

# b1-householdchores | El que ensucia, limpia | Contar una orden que te dieron.
chore | tarea doméstica | Ironing is my least favorite chore. | Planchar es la tarea doméstica que menos me gusta.
spill | derramar | Be careful, don’t spill the juice. | Cuidado, no derrames el jugo.
stain | mancha | This stain won’t come out. | Esta mancha no sale.
wipe | limpiar con un trapo | Please wipe the table. | Por favor limpia la mesa con un trapo.
tidy up | ordenar, recoger | Tidy up your room now! | ¡Ordena tu cuarto ya!
mess | desorden | The kitchen is a mess. | La cocina es un desorden.
dust | polvo | There is dust on the shelves. | Hay polvo en los estantes.
bleach | blanqueador | Don’t use bleach on this shirt. | No uses blanqueador en esta camisa.
G Contar órdenes: told me to | “Clean it!” se cuenta con tell + persona + to: She told me to clean it. Si la orden es negativa, pon not antes de to: He told me not to touch it.
E She told us to be quiet. | Nos dijo que hiciéramos silencio.
E He told me not to worry. | Me dijo que no me preocupara.
M She said me to clean. | She told me to clean. | Say no lleva persona directa; usa tell.
L He told me not to touch it. | He told me to touch it. | He told me not to catch it.
D Dos hermanos y una alfombra manchada.
> Lina: What happened to the carpet? | ¿Qué le pasó a la alfombra?
> Tito: I spilled coffee. Mom told me to clean it before dinner. | Derramé café. Mamá me dijo que la limpiara antes de la cena.
> Lina: Are you using bleach? She told us not to use it! | ¿Estás usando blanqueador? ¡Nos dijo que no lo usáramos!
> Tito: Oh no. Now it is a white stain. | Ay no. Ahora es una mancha blanca.
? ¿Qué error cometió Tito? | Usó blanqueador | Escondió la mancha | Rompió la alfombra
O She told me to tidy up | Ella me dijo que ordenara | said
O He told us not to spill anything | Nos dijo que no derramáramos nada | don’t
Q “Wait here!” → He told me ___ there. | to wait | wait | that wait
Q “Don’t run!” → She told them ___. | not to run | to not run it | don’t run
Q Cuando nada está en su lugar, hay… | a mess | a chore | a bleach
Q Derramas vino en la camisa y queda… | a stain | a tile | a rash

# b1-recipes2 | Cocinar como experto | Decir qué hacer cuando algo esté listo.
chop | picar | Chop the onion into small pieces. | Pica la cebolla en trozos pequeños.
melt | derretir | Melt the butter slowly. | Derrite la mantequilla despacio.
grate | rallar | Grate some cheese on top. | Ralla un poco de queso encima.
dough | masa | Leave the dough for an hour. | Deja la masa una hora.
simmer | cocinar a fuego lento | Let the sauce simmer. | Deja que la salsa se cocine a fuego lento.
tender | tierno, blando | Cook the meat until it is tender. | Cocina la carne hasta que esté tierna.
seasoning | condimento | It needs more seasoning. | Le falta más condimento.
flavor | sabor | I love the flavor of garlic. | Me encanta el sabor del ajo.
G Once + presente perfecto | Once es “una vez que”: Once the butter has melted, add the flour. Aunque hables del futuro, no lleva will.
E Once you have finished, wash the pan. | Una vez que termines, lava la sartén.
E I’ll call you once it has arrived. | Te llamo una vez que haya llegado.
M Once it will be ready, turn it off. | Once it is ready, turn it off. | Después de once no va will.
L Once it has melted, add the sugar. | Once it is melted, eat the sugar. | Once it has melted, add the salt.
D Una abuela enseña su receta secreta.
> Nana: Chop the garlic and melt the butter. | Pica el ajo y derrite la mantequilla.
> Zack: And once the butter has melted? | ¿Y una vez que se derrita la mantequilla?
> Nana: Add the meat and let it simmer. | Agrega la carne y déjala a fuego lento.
> Zack: Until it is tender, right? | Hasta que esté tierna, ¿verdad?
? ¿Cuándo se agrega la carne? | Cuando se derrite la mantequilla | Antes de picar el ajo | Al final
O Cook the meat until it is tender | Cocina la carne hasta que esté tierna | will
O Add the flour once it has melted | Agrega la harina una vez que se haya derretido | will
Q Completa: Once you ___ finished, tell me. | have | will | are have
Q Cortar en trozos pequeños es… | to chop | to melt | to simmer
Q Con harina y agua haces… | dough | seasoning | cream
Q El hielo al sol se va a… | melt | grate | chop

# b1-realestate | Alquilar un apartamento | Expresar una duda entre dos opciones.
mortgage | hipoteca | They pay a mortgage every month. | Pagan una hipoteca cada mes.
tenant | inquilino | The last tenant had two dogs. | El último inquilino tenía dos perros.
landlord | arrendador, casero | My landlord lives upstairs. | Mi casero vive en el piso de arriba.
lease | contrato de arriendo | We signed the lease yesterday. | Ayer firmamos el contrato de arriendo.
utilities | servicios públicos | Are utilities included in the price? | ¿Los servicios públicos están incluidos en el precio?
real estate agent | agente inmobiliario | The real estate agent showed us three houses. | El agente inmobiliario nos mostró tres casas.
located | ubicado | The apartment is located near a park. | El apartamento está ubicado cerca de un parque.
attic | ático | There is an old piano in the attic. | Hay un piano viejo en el ático.
G Whether… or | Presenta dos opciones dentro de una frase: I don’t know whether to rent or buy. Antes de to siempre va whether, nunca if.
E I’m not sure whether it is big enough. | No estoy seguro de si es lo bastante grande.
E She can’t decide whether to stay or go. | No puede decidir si quedarse o irse.
M I don’t know if to buy it. | I don’t know whether to buy it. | Antes de to se usa whether.
L I don’t know whether to stay or go. | I don’t know when to stay or go. | I don’t know whether to stay or grow.
D Visitan un apartamento.
> Agent: The apartment is located near the subway. | El apartamento está ubicado cerca del metro.
> Sonia: I don’t know whether to choose this one or the other. | No sé si elegir este o el otro.
> Agent: This landlord includes utilities. | Este casero incluye los servicios públicos.
> Sonia: That helps! When could I sign the lease? | ¡Eso ayuda! ¿Cuándo podría firmar el contrato?
? ¿Qué incluye este apartamento? | Los servicios públicos | Los muebles | El parqueadero
O I don’t know whether to stay or go | No sé si quedarme o irme | if
O The house is located near a school | La casa está ubicada cerca de un colegio | locate
Q Completa: He can’t decide ___ to call her. | whether | if | that
Q Quien paga arriendo es… | the tenant | the landlord | the agent
Q La deuda para comprar una casa es… | a mortgage | a lease | a fare
Q Agua, luz y gas son… | utilities | leases | bargains

# b1-advertising | Publicidad | Comparar usando “el doble” y “tres veces”.
advertisement | anuncio | I saw the advertisement online. | Vi el anuncio en internet.
bargain | ganga | This coat was a bargain. | Este abrigo fue una ganga.
label | etiqueta | Read the label before you buy. | Lee la etiqueta antes de comprar.
attract | atraer | The colors attract children. | Los colores atraen a los niños.
misleading | engañoso | The photo is misleading. | La foto es engañosa.
sample | muestra | Would you like a free sample? | ¿Quiere una muestra gratis?
consumer | consumidor | The law protects the consumer. | La ley protege al consumidor.
billboard | valla publicitaria | There is a billboard on the highway. | Hay una valla publicitaria en la autopista.
G Twice as… as | Para decir “el doble de”, usa twice as + adjetivo + as. Desde tres, three times as… as. Con cantidades: twice as much money, twice as many people.
E It is twice as big as the old one. | Es el doble de grande que el viejo.
E It costs three times as much. | Cuesta tres veces más.
M It is the double of expensive. | It is twice as expensive. | “El doble de caro” se dice twice as expensive.
L This one is twice as big as that one. | This one is nice, as big as that one. | This one is twice as thick as that one.
D En el supermercado, frente a dos jabones.
> Ivo: This soap is twice as expensive! | ¡Este jabón es el doble de caro!
> Carol: The advertisement says it is three times as strong. | El anuncio dice que es tres veces más fuerte.
> Ivo: That sounds misleading. Read the label. | Eso suena engañoso. Lee la etiqueta.
> Carol: You are right. They are exactly the same. | Tienes razón. Son exactamente iguales.
? ¿Qué descubren al leer la etiqueta? | Que son iguales | Que uno es más fuerte | Que uno es gratis
O It is twice as big as mine | Es el doble de grande que el mío | than
O She earns three times as much as me | Ella gana tres veces más que yo | many
Q Completa: It is ___ as heavy as yours. | twice | double | two
Q Completa: There were three times as ___ people. | many | much | more
Q Algo muy bueno a bajo precio es… | a bargain | a billboard | a label
Q Un anuncio que no dice toda la verdad es… | misleading | organic | balanced

# b1-smallbusiness | Tu propio negocio | Hablar de planes cercanos e intenciones.
run a business | manejar un negocio | It isn’t easy to run a business. | No es fácil manejar un negocio.
supplier | proveedor | Our supplier is always on time. | Nuestro proveedor siempre es puntual.
invoice | factura | Send me the invoice, please. | Envíame la factura, por favor.
income | ingresos | Her income changes every month. | Sus ingresos cambian cada mes.
expense | gasto | Rent is our biggest expense. | El arriendo es nuestro mayor gasto.
partner | socio | My partner handles the money. | Mi socio maneja el dinero.
demand | demanda (de un producto) | The demand for masks is low now. | La demanda de mascarillas es baja ahora.
wholesale | al por mayor | We buy fruit wholesale. | Compramos fruta al por mayor.
G Plan to, thinking of, about to | Be thinking of + -ing es una idea; plan to es una decisión; be about to es algo que pasa ya mismo: The store is about to open.
E I am thinking of opening a café. | Estoy pensando en abrir un café.
E We plan to hire two people. | Pensamos contratar a dos personas.
M I am thinking to open a store. | I am thinking of opening a store. | Thinking lleva of + -ing.
L The store is about to close. | The store is about to open. | The story is about to close.
D Dos amigas hablan de emprender.
> Rosa: I am thinking of opening a bakery. | Estoy pensando en abrir una panadería.
> Nell: Really? Do you have a partner? | ¿En serio? ¿Tienes un socio?
> Rosa: My cousin. We are about to sign the lease! | Mi prima. ¡Estamos a punto de firmar el contrato de arriendo!
> Nell: I can help. I know a good flour supplier. | Yo ayudo. Conozco un buen proveedor de harina.
? ¿Qué están a punto de firmar? | El contrato de arriendo | Una factura | Un préstamo
O I am thinking of opening a café | Estoy pensando en abrir un café | open
O The store is about to close | La tienda está a punto de cerrar | closing
Q Completa: Hurry! The bus is ___ to leave. | about | plan | thinking
Q Completa: We plan ___ sell online. | to | of | for
Q El dinero que entra es… | the income | the expense | the invoice
Q La empresa que te vende los materiales es tu… | supplier | consumer | tenant

# b1-personalfinance | Que alcance la plata | Comparar cantidades más pequeñas.
interest | interés (del banco) | The bank charges high interest. | El banco cobra un interés alto.
savings | ahorros | He spent all his savings. | Se gastó todos sus ahorros.
currency | moneda (de un país) | What is the currency in Peru? | ¿Cuál es la moneda de Perú?
bankrupt | en bancarrota | The company went bankrupt. | La empresa quedó en bancarrota.
cut down on | reducir (el consumo de) | I need to cut down on coffee. | Necesito reducir el café.
wage | salario por hora | The wage is ten dollars an hour. | El salario es de diez dólares la hora.
make ends meet | llegar a fin de mes | Many families can’t make ends meet. | Muchas familias no llegan a fin de mes.
luxury | lujo | A car is a luxury for us. | Un carro es un lujo para nosotros.
G Less, fewer, the least | Less va con lo que no se cuenta: less money. Fewer, con lo que se cuenta: fewer expenses. El superlativo es the least o the fewest.
E We spend less money at home. | Gastamos menos dinero en casa.
E I buy fewer clothes now. | Ahora compro menos ropa.
M I have less problems now. | I have fewer problems now. | Problems se cuentan: van con fewer.
L We need to spend less money. | We need to spend less on honey. | We need to lend less money.
D Una pareja revisa sus gastos.
> Abby: We can’t make ends meet this month. | Este mes no llegamos a fin de mes.
> Rico: We should eat out fewer times. | Deberíamos salir a comer menos veces.
> Abby: And cut down on clothes. | Y reducir la ropa.
> Rico: If we spend less, we can save for the trip. | Si gastamos menos, podemos ahorrar para el viaje.
? ¿Para qué quieren ahorrar? | Para un viaje | Para un carro | Para una casa
O We should spend less money | Deberíamos gastar menos dinero | fewer
O I need to cut down on sugar | Necesito reducir el azúcar | off
Q Completa: There are ___ cars today. | fewer | less | least
Q Completa: Drink ___ coffee. | less | fewer | few
Q El dinero que guardas es… | your savings | your wage | your debt
Q El dólar y el euro son… | currencies | luxuries | invoices

# b1-customerservice | Servicio al cliente | Pedir algo por teléfono con mucha cortesía.
helpline | línea de atención | Call the helpline for more information. | Llama a la línea de atención para más información.
put through | comunicar (por teléfono) | I will put through your call now. | Voy a comunicar su llamada ahora.
extension | extensión | What is your extension? | ¿Cuál es su extensión?
look into | averiguar, investigar | We will look into the problem. | Vamos a averiguar el problema.
apology | disculpa | I want an apology. | Quiero una disculpa.
satisfied | satisfecho | Are you satisfied with the service? | ¿Está satisfecho con el servicio?
queue | fila, cola de espera | You are number three in the queue. | Usted es el número tres en la fila.
hang up | colgar | Please don’t hang up. | Por favor no cuelgue.
G Would you mind + -ing? | Es “¿le molestaría…?”: Would you mind repeating that? Para aceptar se responde no: No, not at all (no, para nada).
E Would you mind waiting a moment? | ¿Le molestaría esperar un momento?
E Would you mind closing the door? Not at all. | ¿Le molestaría cerrar la puerta? Para nada.
M Would you mind to repeat? | Would you mind repeating? | Después de mind va -ing.
L Would you mind holding for a minute? | Would you mind folding it for a minute? | Did you mind holding for a minute?
D Una clienta llama por un pedido perdido.
> Agent: Good morning. How can I help you? | Buenos días. ¿En qué le puedo ayudar?
> Celia: My package never arrived. | Mi paquete nunca llegó.
> Agent: I am sorry. Would you mind giving me your order number? | Lo siento. ¿Le molestaría darme su número de pedido?
> Celia: Not at all. It is five, five, two, zero. | Para nada. Es cinco, cinco, dos, cero.
? ¿Qué pide el agente? | El número de pedido | La dirección | Una disculpa
O Would you mind repeating your name | ¿Le molestaría repetir su nombre? | repeat
O We will look into the problem | Vamos a averiguar el problema | at
Q Completa: Would you mind ___ the window? | opening | open | to open
Q “Would you mind waiting?” Aceptas con… | No, not at all. | Yes, I mind. | Yes, of course I do.
Q Terminar la llamada es… | to hang up | to look into | to put through
Q Quien recibió un buen servicio queda… | satisfied | upset | stranded

# b1-character | Virtudes y defectos | Formar el contrario de un adjetivo.
ambitious | ambicioso | She is young and ambitious. | Ella es joven y ambiciosa.
moody | de humor cambiante | Teenagers can be moody. | Los adolescentes pueden ser de humor cambiante.
brave | valiente | The firefighter was very brave. | El bombero fue muy valiente.
considerate | considerado | He is considerate with everyone. | Él es considerado con todos.
bossy | mandón | My older sister is bossy. | Mi hermana mayor es mandona.
optimistic | optimista | I am optimistic about the future. | Soy optimista sobre el futuro.
modest | modesto | He is too modest to say it. | Es demasiado modesto para decirlo.
spoiled | consentido | Their son is really spoiled. | Su hijo es muy consentido.
G Un-, dis-, im-, in- | Estos prefijos crean el contrario: happy, unhappy; honest, dishonest; polite, impolite; correct, incorrect. No hay una regla fija: aprende la pareja.
E That was unfair. | Eso fue injusto.
E He is a dishonest man. | Es un hombre deshonesto.
M She is inhappy. | She is unhappy. | Happy forma su contrario con un-.
L He is honest and considerate. | He is dishonest and inconsiderate. | He is honest but inconsiderate.
D Hablan de un nuevo jefe.
> Jade: Is the new boss as bossy as the last one? | ¿El nuevo jefe es tan mandón como el anterior?
> Marcos: No, he is considerate, but a bit disorganized. | No, es considerado, pero un poco desorganizado.
> Jade: That is not so bad. The last one was unfair. | Eso no es tan malo. El anterior era injusto.
> Marcos: And impatient! I am optimistic this time. | ¡E impaciente! Esta vez soy optimista.
? ¿Qué defecto tiene el nuevo jefe? | Es desorganizado | Es mandón | Es injusto
O My older sister is really bossy | Mi hermana mayor es muy mandona | boss
O He is too modest to say it | Es demasiado modesto para decirlo | for
Q El contrario de polite es… | impolite | unpolite | dispolite
Q El contrario de lucky es… | unlucky | dislucky | inlucky
Q Quien da órdenes todo el tiempo es… | bossy | brave | modest
Q Quien espera que todo salga bien es… | optimistic | moody | spoiled

# b1-love | Amor y desamor | Usar verbos de dos palabras con pronombres.
flirt | coquetear | They always flirt at work. | Siempre coquetean en el trabajo.
crush | amor platónico, enamoramiento | I had a crush on my teacher. | Tuve un amor platónico con mi profesor.
get over | superar | It took him a year to get over her. | Le tomó un año superarla.
commitment | compromiso (seriedad) | He is afraid of commitment. | Le tiene miedo al compromiso.
faithful | fiel | She was always faithful. | Ella siempre fue fiel.
cheat | ser infiel, hacer trampa | If you cheat, I will leave. | Si eres infiel, me voy.
affection | cariño | They show a lot of affection. | Demuestran mucho cariño.
ask out | invitar a salir | I want to ask out my neighbor. | Quiero invitar a salir a mi vecina.
G ¿Dónde va el pronombre? | En muchos verbos de dos palabras, el pronombre va en medio: ask her out, turn it off, pick him up. En otros va al final: get over it, look after them.
E He finally asked her out. | Por fin la invitó a salir.
E I can’t get over it. | No lo puedo superar.
M I want to ask out her. | I want to ask her out. | El pronombre va en medio de ask out.
L He finally asked her out. | He finally let her out. | He finally asked her now.
D Un amigo pide consejo.
> Rory: I have a crush on Sam. | Me gusta mucho Sam.
> Pia: Then ask her out! | ¡Entonces invítala a salir!
> Rory: I asked her out last month, and she said no. | La invité a salir el mes pasado y dijo que no.
> Pia: I’m sorry. You will get over it. | Lo siento. Lo vas a superar.
? ¿Qué pasó el mes pasado? | Sam lo rechazó | Rory viajó | Sam lo invitó
O I want to ask her out | Quiero invitarla a salir | she
O He can’t get over the divorce | Él no puede superar el divorcio | under
Q ¿Cuál es correcta? | Turn it off. | Turn off it. | Off turn it.
Q ¿Cuál es correcta? “No lo superé” | I didn’t get over it. | I didn’t get it over. | I didn’t over get it.
Q Quien no engaña a su pareja es… | faithful | moody | bossy
Q Abrazos y palabras lindas muestran… | affection | jet lag | demand

# b1-parenting | Criar hijos | Dar la razón antes de la consecuencia.
strict | estricto | My parents were very strict. | Mis papás eran muy estrictos.
punish | castigar | They never punish their children. | Nunca castigan a sus hijos.
obey | obedecer | The dog doesn’t obey me. | El perro no me obedece.
reward | recompensa | You deserve a reward. | Te mereces una recompensa.
set an example | dar ejemplo | Parents must set an example. | Los papás deben dar ejemplo.
tell off | regañar | The teacher had to tell off two boys. | El profesor tuvo que regañar a dos niños.
tantrum | pataleta, berrinche | He had a tantrum in the store. | Hizo una pataleta en la tienda.
childcare | cuidado infantil | Childcare is expensive here. | El cuidado infantil es caro aquí.
G Since y as para dar razones | Significan “como” o “ya que” y suelen abrir la frase: Since it was late, we went home. Suenan un poco más formales que because.
E Since you are here, help me. | Ya que estás aquí, ayúdame.
E As he was tired, he stayed home. | Como estaba cansado, se quedó en casa.
M How it was raining, we stayed. | Since it was raining, we stayed. | “Como” de razón es since o as, no how.
L Since it was late, we went home. | Since it was late, we went alone. | It was so late that we went home.
D Dos papás hablan en el parque.
> Will: My son had a tantrum again today. | Mi hijo hizo otra pataleta hoy.
> Yolanda: Did you punish him? | ¿Lo castigaste?
> Will: No. Since he was tired, I just waited. | No. Como estaba cansado, solo esperé.
> Yolanda: Good idea. Being too strict doesn’t work with mine. | Buena idea. Ser muy estricta no funciona con los míos.
? ¿Por qué Will no castigó a su hijo? | Estaba cansado | Pidió perdón | Era su cumpleaños
O Parents must set an example | Los papás deben dar ejemplo | to
O My dog never obeys me | Mi perro nunca me obedece | obey
Q Completa: ___ you know the city, you choose. | Since | How | So
Q As it was cold, we left significa… | Como hacía frío, nos fuimos | Aunque hacía frío, nos fuimos | Hacía tanto frío como antes
Q Un niño que grita y patea hace… | a tantrum | a reward | an example
Q Hacer lo que te mandan es… | to obey | to punish | to tell off

# b1-arguments | Peleas y reconciliación | Agradecer, disculparse y culpar con la preposición correcta.
ignore | ignorar | Don’t ignore my messages. | No ignores mis mensajes.
insult | insultar | He didn’t want to insult you. | Él no te quería insultar.
overreact | reaccionar exageradamente | I think you overreact sometimes. | Creo que a veces exageras.
hold a grudge | guardar rencor | She doesn’t hold a grudge. | Ella no guarda rencor.
make peace | hacer las paces | They want to make peace. | Quieren hacer las paces.
take sides | tomar partido | I don’t want to take sides. | No quiero tomar partido.
tone | tono | I don’t like your tone. | No me gusta tu tono.
hurtful | hiriente | That comment was hurtful. | Ese comentario fue hiriente.
G Verbo + preposición + -ing | Cada verbo pide la suya: apologize for, thank you for, worry about, insist on, succeed in. El verbo que sigue va con -ing.
E Thank you for listening. | Gracias por escuchar.
E He apologized for shouting. | Se disculpó por gritar.
M Sorry for to be late. | Sorry for being late. | Después de for va -ing.
L He apologized for being late. | He apologized for being loud. | He apologized for feeling hate.
D Dos hermanas hablan después de pelear.
> Gina: I’m sorry for shouting at you. | Perdón por gritarte.
> Tere: And I’m sorry for ignoring your calls. | Y perdón por ignorar tus llamadas.
> Gina: I think we both overreacted. | Creo que las dos exageramos.
> Tere: Yes. Let’s make peace. | Sí. Hagamos las paces.
? ¿Qué hizo mal Tere? | Ignoró las llamadas | Gritó | Contó un secreto
O Thank you for helping my mother | Gracias por ayudar a mi mamá | help
O He apologized for being so late | Él se disculpó por llegar tan tarde | be
Q Completa: Thanks for ___. | coming | come | to come
Q Completa: Don’t worry ___ me. | about | for | of
Q No perdonar por mucho tiempo es… | to hold a grudge | to make peace | to take turns
Q Apoyar a uno solo en una pelea es… | to take sides | to set off | to look into

# b1-learning | Aprender idiomas | Distinguir verbos que cambian con to o -ing.
accent | acento | I love your accent. | Me encanta tu acento.
look up | buscar (en un diccionario) | I had to look up that word. | Tuve que buscar esa palabra.
memorize | memorizar | Don’t memorize lists; use the words. | No memorices listas; usa las palabras.
mother tongue | lengua materna | Spanish is my mother tongue. | El español es mi lengua materna.
bilingual | bilingüe | Their daughter is bilingual. | Su hija es bilingüe.
translate | traducir | Can you translate this for me? | ¿Me puedes traducir esto?
practice | practicar | I practice for ten minutes a day. | Practico diez minutos al día.
meaning | significado | What is the meaning of this word? | ¿Cuál es el significado de esta palabra?
G Try to / try -ing, remember to / remember -ing | Try to es esforzarse; try -ing es hacer la prueba. Remember to es acordarse de una tarea; remember -ing es recordar algo que ya pasó.
E Try drinking warm water. | Prueba a tomar agua tibia.
E I remember meeting you. | Recuerdo haberte conocido.
M I remember to see him last year. | I remember seeing him last year. | Un recuerdo del pasado va con -ing.
L I remember learning this song. | I remember to learn this song. | I remember leaving this song.
D Un estudiante pide consejos.
> Hal: I try to speak, but I forget the words. | Intento hablar, pero se me olvidan las palabras.
> Ms. Roy: Try listening to songs. | Prueba a escuchar canciones.
> Hal: Should I look up every word? | ¿Debo buscar cada palabra?
> Ms. Roy: No. Try to guess the meaning first. | No. Intenta adivinar primero el significado.
? ¿Qué debe hacer Hal con una palabra nueva? | Adivinar el significado | Traducirla de inmediato | Memorizarla
O I remember meeting your parents | Recuerdo haber conocido a tus papás | meet
O Try to guess the meaning first | Intenta adivinar primero el significado | guessing
Q No funciona la app. Una idea: “___ restarting it.” | Try | Try to | Trying to
Q I remember locking the door significa… | Recuerdo que la cerré | Tengo que acordarme de cerrarla | Olvidé cerrarla
Q El primer idioma que aprendes es tu… | mother tongue | accent | meaning
Q Quien habla dos idiomas es… | bilingual | punctual | faithful

# b1-school3 | Historias de colegio | Hablar de reglas sin decir quién las cumple.
skip class | saltarse la clase, capar | He used to skip class a lot. | Él capaba clase muy seguido.
bully | matonear, acosar | Nobody should bully others. | Nadie debería matonear a los demás.
hand in | entregar (un trabajo) | You must hand in the project today. | Debes entregar el proyecto hoy.
field trip | salida pedagógica | We have a field trip on Friday. | Tenemos una salida pedagógica el viernes.
attend | asistir a | Two hundred students attend this school. | Doscientos estudiantes asisten a este colegio.
revise | repasar | I need to revise for the exam. | Necesito repasar para el examen.
essay | ensayo (texto) | The essay is five pages long. | El ensayo tiene cinco páginas.
absent | ausente | Three students are absent today. | Tres estudiantes están ausentes hoy.
G Pasiva con must, should, can | El orden es modal + be + participio: Phones must be turned off. La negación va en el modal: They can’t be used here.
E The essay should be finished today. | El ensayo debería terminarse hoy.
E Homework can be sent by email. | La tarea se puede enviar por correo.
M The form must signed. | The form must be signed. | Falta be entre el modal y el participio.
L Phones must be turned off. | Phones must be turned on. | Phones must be returned.
D El primer día con una profesora exigente.
> Teacher: Essays must be handed in on Mondays. | Los ensayos deben entregarse los lunes.
> Rui: Can they be sent by email? | ¿Se pueden enviar por correo?
> Teacher: Yes, but phones can’t be used in class. | Sí, pero en clase no se pueden usar celulares.
> Rui: And what if I am absent? | ¿Y si estoy ausente?
? ¿Qué no se puede usar en clase? | El celular | El correo | El diccionario
O Phones must be turned off | Los celulares deben apagarse | are
O The form must be signed by your parents | El formulario debe ser firmado por tus papás | is
Q Completa: The work must ___ done by Friday. | be | is | to be
Q ¿Cuál es correcta? | It can be repaired. | It can repaired. | It can to be repaired.
Q No ir a clase a propósito es… | to skip class | to attend | to revise
Q Dar tu trabajo al profesor es… | to hand it in | to look it up | to put it off

# b1-memory | Memoria y atención | Contar cambios de estado.
forgetful | olvidadizo | My uncle is very forgetful. | Mi tío es muy olvidadizo.
concentrate | concentrarse | I can’t concentrate with this noise. | No me puedo concentrar con este ruido.
distraction | distracción | My phone is a big distraction. | Mi celular es una gran distracción.
recognize | reconocer | I didn’t recognize you! | ¡No te reconocí!
brain | cerebro | The brain needs sleep. | El cerebro necesita dormir.
daydream | soñar despierto | I often daydream in class. | A menudo sueño despierto en clase.
recall | recordar (hacer memoria) | I can’t recall her name. | No logro recordar su nombre.
blank | en blanco | My mind went blank. | Se me quedó la mente en blanco.
G Get y go + adjetivo | Muestran un cambio: get tired (cansarse), get old (envejecer), get better (mejorar). Go suele usarse con cambios negativos: go crazy, go blind, go bad.
E It is getting dark. | Se está haciendo de noche.
E The milk went bad. | La leche se dañó.
M I am becoming tired me. | I am getting tired. | “Cansarse” se dice get tired, sin me.
L I am getting really tired. | I am getting really tight. | I was getting really tired.
D Una actriz olvida su texto.
> Director: What happened out there? | ¿Qué pasó allá afuera?
> Nadia: I got nervous and my mind went blank. | Me puse nerviosa y se me quedó la mente en blanco.
> Director: It happens. Did you get enough sleep? | Pasa. ¿Dormiste lo suficiente?
> Nadia: No, and I can’t concentrate when I am tired. | No, y no me puedo concentrar cuando estoy cansada.
? ¿Qué le pasó a Nadia en el escenario? | Olvidó su texto | Se cayó | Se durmió
O My mind went completely blank | Se me quedó la mente totalmente en blanco | goes
O The noise is getting louder | El ruido se está haciendo más fuerte | gets
Q Completa: It is ___ cold. Close the window. | getting | going to | doing
Q La comida que ya no sirve “went ___”. | bad | badly | worst
Q A quien se le olvida todo es… | forgetful | faithful | hurtful
Q Pensar en otras cosas con los ojos abiertos es… | to daydream | to recall | to concentrate

# b1-productivity | Organizar tu tiempo | Diferenciar “para” y “hasta” con fechas.
to-do list | lista de pendientes | My to-do list is endless. | Mi lista de pendientes es interminable.
multitask | hacer varias cosas a la vez | Few people can multitask well. | Pocas personas pueden hacer bien varias cosas a la vez.
habit | hábito | Reading is a good habit. | Leer es un buen hábito.
motivated | motivado | The team is very motivated. | El equipo está muy motivado.
keep track of | llevar la cuenta de | I keep track of my expenses. | Llevo la cuenta de mis gastos.
step by step | paso a paso | Do it step by step. | Hazlo paso a paso.
willpower | fuerza de voluntad | It takes a lot of willpower. | Requiere mucha fuerza de voluntad.
shortcut | atajo | I know a shortcut. | Conozco un atajo.
G By no es until | By marca el límite para terminar algo: Finish it by Friday (a más tardar el viernes). Until dice hasta cuándo sigue algo: I’ll wait until Friday.
E I need it by noon. | Lo necesito a más tardar al mediodía.
E We worked until midnight. | Trabajamos hasta la medianoche.
M Send it until Monday. | Send it by Monday. | Para una fecha límite se usa by.
L I need the report by Monday. | I need the report on Monday. | I read the report by Monday.
D Una compañera está llena de trabajo.
> Tania: I have to finish this by five. | Tengo que terminar esto a más tardar a las cinco.
> Luca: Your to-do list is huge! | ¡Tu lista de pendientes es enorme!
> Tania: I know. I worked until midnight yesterday. | Lo sé. Ayer trabajé hasta la medianoche.
> Luca: Don’t multitask. Go step by step. | No hagas todo a la vez. Ve paso a paso.
? ¿Qué le aconseja Luca? | Ir paso a paso | Renunciar | Trabajar hasta tarde
O The report must be ready by Monday | El informe debe estar listo a más tardar el lunes | until
O I keep track of my expenses | Llevo la cuenta de mis gastos | keeping
Q Completa: Pay it ___ June 5th or you will get a fine. | by | until | since
Q Completa: I slept ___ ten o’clock. | until | by | from
Q Un camino más corto es… | a shortcut | a habit | a lane
Q Hacer varias cosas a la vez es… | to multitask | to daydream | to recall

# b1-mysteries | Leyendas y supersticiones | Contrastar dos ideas.
ghost | fantasma | She says she saw a ghost. | Ella dice que vio un fantasma.
haunted | embrujado | People say the house is haunted. | La gente dice que la casa está embrujada.
superstition | superstición | It is only a superstition. | Es solo una superstición.
coincidence | coincidencia | What a coincidence! | ¡Qué coincidencia!
curse | maldición | The story is about a curse. | La historia es sobre una maldición.
fate | destino (lo que está escrito) | Do you believe in fate? | ¿Crees en el destino?
legend | leyenda | The legend is very old. | La leyenda es muy antigua.
witch | bruja | The witch lives in the forest. | La bruja vive en el bosque.
G Although y despite | Las dos son “aunque, a pesar de”. Although va con una frase: Although it was dark, I went in. Despite va con un sustantivo o -ing: Despite the dark, I went in.
E Although he was afraid, he stayed. | Aunque tenía miedo, se quedó.
E Despite being tired, she danced. | A pesar de estar cansada, bailó.
M Despite it was raining, we went. | Although it was raining, we went. | Con sujeto y verbo se usa although.
L Although it was dark, I went in. | Although it was dark, I went on. | Because it was dark, I went in.
D Unos amigos frente a una casa vieja.
> Mateo: They say this house is haunted. | Dicen que esta casa está embrujada.
> Claire: It is only a legend. | Es solo una leyenda.
> Mateo: Although nobody lives there, the lights turn on at night. | Aunque nadie vive ahí, las luces se prenden de noche.
> Claire: OK, despite what I said, let’s go home! | Bien, a pesar de lo que dije, ¡vámonos a casa!
? ¿Qué decide Claire al final? | Irse a casa | Entrar a la casa | Llamar a la policía
O She smiled despite the bad news | Ella sonrió a pesar de la mala noticia | although
O People say the hotel is haunted | La gente dice que el hotel está embrujado | haunts
Q Completa: ___ the rain, we had fun. | Despite | Although | Because
Q Completa: ___ it was late, nobody was tired. | Although | Despite | Despite of
Q No abrir una sombrilla dentro de la casa es… | a superstition | a curse word | a medal
Q Dos cosas pasan a la vez sin razón. Es… | a coincidence | a witch | a legend

# b1-humor | Humor | Exclamar lo que algo te parece.
prank | broma pesada | It was just a prank. | Fue solo una broma pesada.
hilarious | graciosísimo | That video is hilarious. | Ese video es graciosísimo.
make fun of | burlarse de | Don’t make fun of him. | No te burles de él.
tickle | hacer cosquillas | Stop! Don’t tickle me! | ¡Para! ¡No me hagas cosquillas!
giggle | reírse bajito | The girls giggle all the time. | Las niñas se ríen bajito todo el tiempo.
blush | sonrojarse | You always blush. | Siempre te sonrojas.
get the joke | entender el chiste | I didn’t get the joke. | No entendí el chiste.
clown | payaso | The clown made everyone laugh. | El payaso hizo reír a todos.
G What a…! y How…! | Con un sustantivo: What a day! (¡qué día!). Con plural o algo que no se cuenta, sin a: What nice people! Con un adjetivo solo: How funny!
E What a great idea! | ¡Qué gran idea!
E How strange! | ¡Qué extraño!
M What funny! | How funny! | Con un adjetivo solo se usa how.
L What a funny story! | What a sunny story! | What funny stories!
D Una broma en la oficina.
> Bill: Why is my chair covered in paper? | ¿Por qué mi silla está cubierta de papel?
> Alicia: It is a prank! Happy birthday! | ¡Es una broma! ¡Feliz cumpleaños!
> Bill: What a surprise! How funny! | ¡Qué sorpresa! ¡Qué gracioso!
> Alicia: Look, you are blushing! | ¡Mira, te estás sonrojando!
? ¿Por qué le hicieron una broma a Bill? | Es su cumpleaños | Se va de la empresa | Llegó tarde
O What a great idea | ¡Qué gran idea! | how
O Nobody got the joke | Nadie entendió el chiste | what
Q Completa: ___ a beautiful day! | What | How | Which
Q Completa: ___ interesting! | How | What | What an
Q Cuando te da pena, la cara se pone roja: you… | blush | tickle | giggle
Q Algo muy, muy chistoso es… | hilarious | hurtful | haunted

# b1-champions | La gran final | Hablar de lo que no puedes evitar o soportar.
defeat | derrota | It was their first defeat. | Fue su primera derrota.
opponent | rival | Her opponent was stronger. | Su rival era más fuerte.
champion | campeón | He is the new world champion. | Él es el nuevo campeón del mundo.
captain | capitán | The captain spoke to the team. | El capitán le habló al equipo.
medal | medalla | She won a gold medal. | Ella ganó una medalla de oro.
cheer on | animar (a un equipo) | We came to cheer on our friends. | Vinimos a animar a nuestros amigos.
comeback | remontada, regreso | What a comeback! | ¡Qué remontada!
underdog | el que tiene las de perder | I always support the underdog. | Siempre apoyo al que tiene las de perder.
G Can’t help, can’t stand + -ing | Can’t help es no poder evitar algo: I can’t help laughing. Can’t stand es no soportar: I can’t stand losing. Las dos van con -ing.
E I couldn’t help crying. | No pude evitar llorar.
E She can’t stand waiting. | Ella no soporta esperar.
M I can’t help to laugh. | I can’t help laughing. | Can’t help va con -ing.
L I can’t stand losing. | I can’t stand closing. | I can’t understand losing.
D Dos aficionadas después de la final.
> Oli: We were losing three to zero! | ¡Íbamos perdiendo tres a cero!
> Fran: What a comeback! I couldn’t help shouting. | ¡Qué remontada! No pude evitar gritar.
> Oli: Did you see the captain with the medal? | ¿Viste al capitán con la medalla?
> Fran: Yes, I couldn’t stop crying. | Sí, no podía dejar de llorar.
? ¿Cómo terminó el partido? | Ganaron después de ir perdiendo | Perdieron tres a cero | Fue cancelado
O I can’t help laughing at him | No puedo evitar reírme de él | laugh
O She can’t stand losing | Ella no soporta perder | lose
Q Completa: I can’t stand ___ in line. | waiting | wait | to waiting
Q Completa: He couldn’t help ___ at the baby. | smiling | smile | to smile
Q Nadie cree que gane. Es… | the underdog | the captain | the champion
Q Lo contrario de victory es… | defeat | medal | comeback

# b1-futureworld | El mundo que viene | Predecir lo que podremos y tendremos que hacer.
prediction | predicción | My prediction was wrong. | Mi predicción estaba equivocada.
self-driving | autónomo (vehículo) | They tested a self-driving bus. | Probaron un bus autónomo.
cure | cura | There is no cure yet. | Todavía no hay cura.
lifespan | esperanza de vida, duración | The lifespan of a dog is short. | La duración de la vida de un perro es corta.
come true | hacerse realidad | I hope your dreams come true. | Espero que tus sueños se hagan realidad.
overpopulated | superpoblado | Some cities are overpopulated. | Algunas ciudades están superpobladas.
drone | dron | The drone took this photo. | El dron tomó esta foto.
unlimited | ilimitado | Nothing on Earth is unlimited. | Nada en la Tierra es ilimitado.
G Will be able to, will have to | Can y must no se combinan con will. Para “podré” usa will be able to; para “tendré que”, will have to.
E We will be able to live longer. | Podremos vivir más.
E You will have to study more. | Tendrás que estudiar más.
M We will can fly there. | We will be able to fly there. | Después de will no va can.
L We will be able to live on Mars. | We won’t be able to live on Mars. | We will be able to leave on Mars.
D Una entrevista a un científico.
> Host: Will we be able to live on Mars? | ¿Podremos vivir en Marte?
> Dr. Paz: Maybe, but we will have to grow food there. | Quizá, pero tendremos que cultivar comida allá.
> Host: And what about self-driving cars? | ¿Y los carros autónomos?
> Dr. Paz: That prediction is already coming true. | Esa predicción ya se está haciendo realidad.
? ¿Qué predicción ya se cumple? | Los carros autónomos | La vida en Marte | La cura de todo
O We will have to use less water | Tendremos que usar menos agua | must
O They won’t be able to come | Ellos no podrán venir | can
Q Completa: You will ___ able to see it. | be | can | have
Q Completa: Tomorrow I will ___ to get up early. | have | must | be
Q Una ciudad con demasiada gente está… | overpopulated | unlimited | haunted
Q Un sueño que se cumple… | comes true | goes blank | breaks up
`;

export const B1_EXTRA_LESSONS = parseLessons(TEXT);
