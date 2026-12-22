/**
 * Más contenido de A1: 13 unidades de 4 lecciones.
 *
 * Formato de texto, una línea por dato (parseLessons lo convierte al formato de englishA1.js):
 *   # id | título | meta
 *   palabra | significado | ejemplo | traducción        (8 líneas)
 *   G título | explicación
 *   E ejemplo | traducción                              (2)
 *   M mal | bien | por qué
 *   L lo que suena | parecida | parecida
 *   D escena
 *   > Persona: inglés | español                         (4 o más)
 *   ? pregunta | correcta | falsa | falsa
 *   O frase | traducción | palabra sobrante             (2, con un solo orden posible)
 *   Q pregunta | correcta | falsa | falsa               (4; otras 2 salen del vocabulario)
 */
const TEXT = `
# a1-numbers2 | Más números | Contar cosas del 2 al 30.
two | dos | I have two sisters.| Tengo dos hermanas.
three | tres | We need three chairs. | Necesitamos tres sillas.
four | cuatro | The car has four doors. | El carro tiene cuatro puertas.
five | cinco | It is five dollars. | Son cinco dólares.
eleven | once | My son is eleven years old. | Mi hijo tiene once años.
twelve | doce | There are twelve eggs. | Hay doce huevos.
fifteen | quince | The bus comes in fifteen minutes. | El bus llega en quince minutos.
thirty | treinta | There are thirty students here. | Hay treinta estudiantes aquí.
G Plurales con -s | Para hablar de más de uno, agrega -s: one car, two cars. Si termina en -s, -x, -ch o -sh, agrega -es: two boxes, three buses.
E two cars | dos carros
E three buses | tres buses
M two car | two cars | Después de un número mayor que uno va el plural.
L I have thirteen books. | I have thirty books. | I have three books.
D Una madre cuenta las cosas para una fiesta.
> Rosa: How many chairs do we have? | ¿Cuántas sillas tenemos?
> Leo: We have eleven chairs. | Tenemos once sillas.
> Rosa: We need twelve. | Necesitamos doce.
> Leo: OK, one more chair. | Bien, una silla más.
? ¿Cuántas sillas necesitan? | Doce | Once | Una
O We need two more tables | Necesitamos dos mesas más | table
O The car has four doors | El carro tiene cuatro puertas | door
Q El plural de box es… | boxes | boxs | box
Q Five + six = … | eleven | twelve | fifteen
Q Completa: I have three ___. | cats | cat | a cat
Q Fifteen + fifteen = … | thirty | thirteen | fifty

# a1-months | Los meses | Decir en qué mes pasa algo.
January | enero | School starts in January. | El colegio empieza en enero.
March | marzo | My birthday is in March. | Mi cumpleaños es en marzo.
April | abril | It rains a lot in April. | Llueve mucho en abril.
June | junio | We travel in June. | Viajamos en junio.
July | julio | July is a hot month. | Julio es un mes caluroso.
August | agosto | The festival is in August. | El festival es en agosto.
October | octubre | My class ends in October. | Mi clase termina en octubre.
December | diciembre | December has thirty-one days. | Diciembre tiene treinta y un días.
G In con meses, on con días | Usa in para meses y años: in March, in 2027. Usa on para días y fechas: on Monday, on June 5th. Los meses siempre van con mayúscula.
E The party is in June. | La fiesta es en junio.
E The party is on June 5th. | La fiesta es el 5 de junio.
M My birthday is on May. | My birthday is in May. | Con el mes solo se usa in.
L My birthday is in June. | My birthday is in July. | My birthday is in January.
D Dos amigos hablan de cumpleaños.
> Nina: When is your birthday? | ¿Cuándo es tu cumpleaños?
> Paul: It is on March 10th. And yours? | Es el 10 de marzo. ¿Y el tuyo?
> Nina: My birthday is in August. | Mi cumpleaños es en agosto.
> Paul: Oh, that is my favorite month! | ¡Ah, ese es mi mes favorito!
? ¿En qué mes cumple Nina? | En agosto | En marzo | En mayo
O My birthday is in October | Mi cumpleaños es en octubre | on
O When is the party | ¿Cuándo es la fiesta? | who
Q Completa: The class starts ___ March. | in | on | at
Q El mes después de julio es… | August | June | October
Q ¿Cuál está bien escrita? | It is in December. | It is in december. | It is on December.
Q Completa: The party is ___ July 4th. | on | in | at

# a1-weekdays | Los días de la semana | Hablar de tu semana.
Tuesday | martes | I have class on Tuesday. | Tengo clase el martes.
Wednesday | miércoles | Wednesday is a busy day. | El miércoles es un día ocupado.
Thursday | jueves | We play soccer on Thursday. | Jugamos fútbol el jueves.
Friday | viernes | I am free on Friday. | Estoy libre el viernes.
Saturday | sábado | She works on Saturday. | Ella trabaja el sábado.
week | semana | I exercise three days a week. | Hago ejercicio tres días a la semana.
weekday | día entre semana | I get up early on a weekday. | Me levanto temprano un día entre semana.
calendar | calendario | Look at the calendar. | Mira el calendario.
G On + día con -s para algo que se repite | On Friday es el viernes. On Fridays es todos los viernes. Los días van con mayúscula.
E I work on Friday. | Trabajo el viernes.
E I dance on Fridays. | Bailo los viernes.
M I work the Friday. | I work on Friday. | En inglés el día lleva on, no the.
L I have class on Tuesday. | I have class on Thursday. | I have class today.
D Marta y Sam buscan un día para estudiar.
> Marta: Are you free on Wednesday? | ¿Estás libre el miércoles?
> Sam: No, I work on Wednesdays. | No, trabajo los miércoles.
> Marta: And on Friday? | ¿Y el viernes?
> Sam: Yes, Friday is perfect. | Sí, el viernes es perfecto.
? ¿Cuándo van a estudiar? | El viernes | El miércoles | El sábado
O We play soccer on Thursdays | Jugamos fútbol los jueves | in
O She works on Saturday | Ella trabaja el sábado | work
Q El día después de Tuesday es… | Wednesday | Thursday | Monday
Q Completa: I study ___ Fridays. | on | in | the
Q Every Saturday es igual a… | on Saturdays | in Saturday | the Saturday
Q ¿Cuál es un weekday? | Thursday | Saturday | Sunday

# a1-seasons | Las estaciones | Hablar del año y la naturaleza.
spring | primavera | Flowers grow in spring. | Las flores crecen en primavera.
summer | verano | We swim in summer. | Nadamos en verano.
autumn | otoño | It is windy in autumn. | Hace viento en otoño.
winter | invierno | It is very cold in winter. | Hace mucho frío en invierno.
season | estación del año | Summer is my favorite season. | El verano es mi estación favorita.
snow | nieve | The kids play in the snow. | Los niños juegan en la nieve.
flower | flor | This flower is yellow. | Esta flor es amarilla.
leaf | hoja (de árbol) | The leaf is red. | La hoja es roja.
G It is para hablar del clima | En español decimos “hace frío”. En inglés usa it is: it is cold, it is hot. En Estados Unidos autumn también se llama fall.
E It is cold in winter. | Hace frío en invierno.
E It is not hot today. | Hoy no hace calor.
M Makes cold in winter. | It is cold in winter. | El clima se dice con it is, no con make.
L It is cold in winter. | It is cold and windy. | It is gold in winter.
D Kim le explica las estaciones a Pablo.
> Pablo: Is it cold in your city? | ¿Hace frío en tu ciudad?
> Kim: Yes, in winter there is a lot of snow. | Sí, en invierno hay mucha nieve.
> Pablo: In my city it is always hot! | ¡En mi ciudad siempre hace calor!
> Kim: Then visit me in summer. | Entonces visítame en verano.
? ¿Cuándo debe visitarla Pablo? | En verano | En invierno | En otoño
O It is very cold in winter | Hace mucho frío en invierno | makes
O Summer is my favorite season | El verano es mi estación favorita | are
Q Completa: ___ hot in summer. | It is | Makes | There
Q La estación con nieve es… | winter | summer | spring
Q El plural de flower es… | flowers | floweres | flower
Q Fall es otra palabra para… | autumn | winter | leaf

# a1-classroom | Los útiles | Pedir y nombrar cosas de clase.
pen | bolígrafo | This pen is blue. | Este bolígrafo es azul.
pencil | lápiz | Can I use your pencil? | ¿Puedo usar tu lápiz?
desk | escritorio | My desk is near the window. | Mi escritorio está cerca de la ventana.
notebook | cuaderno | Open your notebook. | Abre tu cuaderno.
ruler | regla (de medir) | The ruler is on the desk. | La regla está en el escritorio.
eraser | borrador | I need an eraser. | Necesito un borrador.
backpack | morral | My backpack is heavy. | Mi morral es pesado.
scissors | tijeras | The scissors are here. | Las tijeras están aquí.
G A o an | Los dos significan un o una. Usa an antes de sonido de vocal: an eraser, an apple. Con los demás usa a: a pen, a desk.
E a notebook | un cuaderno
E an eraser | un borrador
M I need a eraser. | I need an eraser. | Eraser empieza con sonido de vocal.
L Can I use your pencil? | Can I use your pen? | Can I choose a pencil?
D Tomás olvidó sus útiles.
> Tomás: Excuse me, do you have a pen? | Disculpa, ¿tienes un bolígrafo?
> Julia: No, but I have a pencil. | No, pero tengo un lápiz.
> Tomás: Great! Do you have an eraser too? | ¡Genial! ¿También tienes un borrador?
> Julia: Yes, here you are. | Sí, aquí tienes.
? ¿Qué no tiene Julia? | Un bolígrafo | Un lápiz | Un borrador
O I need a new notebook | Necesito un cuaderno nuevo | an
O Can I use your pencil | ¿Puedo usar tu lápiz? | do
Q Completa: I have ___ eraser. | an | a | two
Q Completa: It is ___ ruler. | a | an | some
Q Para cortar papel usas… | scissors | a ruler | a pen
Q Te prestan algo y dicen… | Here you are | Nice to meet you | See you

# a1-instructions | Instrucciones de clase | Entender lo que pide el profesor.
write | escribir | Write your name here. | Escribe tu nombre aquí.
close | cerrar | Close the door, please. | Cierra la puerta, por favor.
sit down | sentarse | Sit down and listen. | Siéntate y escucha.
stand up | ponerse de pie | Stand up, please. | Ponte de pie, por favor.
repeat | repetir | Repeat the word. | Repite la palabra.
ask | preguntar | You can ask me. | Puedes preguntarme.
learn | aprender | We learn new words. | Aprendemos palabras nuevas.
teach | enseñar | I teach English. | Enseño inglés.
G Dar instrucciones | Usa el verbo solo, sin sujeto: Open the book. Para prohibir, empieza con don’t: Don’t run.
E Listen and repeat. | Escucha y repite.
E Don’t write on the desk. | No escribas en el escritorio.
M You close the door! | Close the door, please. | Las órdenes van sin you, y please las hace amables.
L Close the door, please. | Close the store, please. | Clean the floor, please.
D La profesora empieza la clase.
> Teacher: Good morning. Sit down, please. | Buenos días. Siéntense, por favor.
> Dan: Can I ask a question? | ¿Puedo hacer una pregunta?
> Teacher: Of course, Dan. | Claro, Dan.
> Dan: How do you say “perro” in English? | ¿Cómo se dice “perro” en inglés?
> Teacher: Dog. Repeat, please. | Dog. Repite, por favor.
? ¿Qué quiere saber Dan? | Una palabra en inglés | La hora | Dónde sentarse
O Write your name on the paper | Escribe tu nombre en el papel | writes
O Don’t close the window | No cierres la ventana | not
Q Completa: ___ run in class. | Don’t | No | Not
Q Stand up es lo contrario de… | sit down | wake up | listen
Q ¿Cuál es una instrucción amable? | Repeat, please. | You repeat. | Repeating.
Q Un profesor debe… | teach | sleep | drive

# a1-words | Palabras y preguntas | Pedir ayuda con el idioma.
word | palabra | This word is new. | Esta palabra es nueva.
sentence | oración | Read the sentence. | Lee la oración.
question | pregunta | I have a question. | Tengo una pregunta.
page | página | Open the book to page ten. | Abre el libro en la página diez.
letter | letra | My name has five letters and the first letter is A. | Mi nombre tiene cinco letras y la primera letra es A.
alphabet | alfabeto | The English alphabet has 26 letters. | El alfabeto inglés tiene 26 letras.
dictionary | diccionario | Use a dictionary. | Usa un diccionario.
example | ejemplo | Give me an example. | Dame un ejemplo.
G What does … mean? | Para pedir un significado: What does this word mean? Para pedir una traducción: How do you say “gato” in English?
E What does lamp mean? | ¿Qué significa lamp?
E How do you say “gato”? | ¿Cómo se dice “gato”?
M What means lamp? | What does lamp mean? | La pregunta necesita does antes de la palabra.
L What does this word mean? | What is this word? | Where is this word?
D Eva lee un libro en inglés.
> Eva: I have a question. | Tengo una pregunta.
> Mike: Sure, what is it? | Claro, ¿cuál es?
> Eva: What does turtle mean? | ¿Qué significa turtle?
> Mike: It is an animal. In Spanish it is “tortuga”. | Es un animal. En español es “tortuga”.
? ¿Qué no entiende Eva? | Una palabra | Una página | El alfabeto
O What does this word mean | ¿Qué significa esta palabra? | means
O The alphabet has many letters | El alfabeto tiene muchas letras | have
Q Completa: What ___ this mean? | does | do | is
Q ¿Cómo pides una traducción? | How do you say “mesa”? | How you say “mesa”? | What says “mesa”?
Q Muchas palabras forman una… | sentence | letter | page
Q Para buscar un significado usas… | a dictionary | a ruler | a backpack

# a1-subjects | Las materias | Hablar de lo que estudias.
math | matemáticas | Math is easy for me. | Las matemáticas son fáciles para mí.
science | ciencias | We have science today. | Hoy tenemos ciencias.
history | historia | I like history. | Me gusta la historia.
art | arte | Our art teacher is great. | Nuestra profesora de arte es genial.
grade | nota (de examen) | I have a good grade. | Tengo una buena nota.
exam | examen | The exam is on Friday. | El examen es el viernes.
homework | tarea | I do my homework at night. | Hago mi tarea por la noche.
classmate | compañero de clase | Luis is my classmate. | Luis es mi compañero de clase.
G Like + algo | I like history. Con he y she agrega -s: She likes math. Para negar: I don’t like, she doesn’t like. Las materias van sin the.
E She likes science. | A ella le gustan las ciencias.
E I don’t like math. | No me gustan las matemáticas.
M I like the math. | I like math. | Al hablar en general no se usa the.
L She likes science. | She likes silence. | He likes science.
D Dos compañeros hablan del colegio.
> Iván: What is your favorite subject? | ¿Cuál es tu materia favorita?
> Sofía: I love art. And you? | Me encanta el arte. ¿Y a ti?
> Iván: I like history, but the exam is difficult. | Me gusta la historia, pero el examen es difícil.
> Sofía: Let’s study together! | ¡Estudiemos juntos!
? ¿Qué propone Sofía? | Estudiar juntos | Cambiar de materia | Ir al arte
O I do my homework at night | Hago mi tarea por la noche | make
O She doesn’t like math | A ella no le gustan las matemáticas | don’t
Q Completa: He ___ history. | likes | like | liking
Q Completa: I ___ my homework. | do | make | am
Q Completa: She ___ like exams. | doesn’t | don’t | isn’t
Q Estudia contigo. Es tu… | classmate | grade | boss

# a1-face | La cara | Describir una cara.
face | cara | He has a round face. | Él tiene la cara redonda.
nose | nariz | The clown has a red nose. | El payaso tiene la nariz roja.
mouth | boca | Open your mouth, please. | Abre la boca, por favor.
ear | oreja | My left ear hurts. | Me duele la oreja izquierda.
tooth | diente | The baby has one tooth. | El bebé tiene un diente.
head | cabeza | Put the hat on your head. | Ponte el sombrero en la cabeza.
neck | cuello | A giraffe has a long neck. | La jirafa tiene el cuello largo.
smile | sonrisa | You have a nice smile. | Tienes una linda sonrisa.
G Plurales que cambian | Algunos plurales no llevan -s: tooth cambia a teeth, foot a feet, child a children, man a men, woman a women.
E one tooth, two teeth | un diente, dos dientes
E one foot, two feet | un pie, dos pies
M two tooths | two teeth | Tooth cambia por dentro, no agrega -s.
L Open your mouth, please. | Open your mouse, please. | Open your notebook, please.
D Un niño va al dentista.
> Dentist: Hello, Max. Open your mouth, please. | Hola, Max. Abre la boca, por favor.
> Max: Is it bad? | ¿Está mal?
> Dentist: No, your teeth are very clean. | No, tus dientes están muy limpios.
> Max: Thank you! I brush them every day. | ¡Gracias! Me los cepillo todos los días.
? ¿Cómo están los dientes de Max? | Limpios | Sucios | Rotos
O You have a nice smile | Tienes una linda sonrisa | are
O My left ear hurts | Me duele la oreja izquierda | hurt
Q El plural de tooth es… | teeth | tooths | toothes
Q Hueles con la… | nose | mouth | ear
Q El plural de man es… | men | mans | mens
Q Completa: She ___ a round face. | has | have | is

# a1-bodyparts | El cuerpo | Decir qué parte te duele.
hand | mano | Raise your hand. | Levanta la mano.
arm | brazo | My arm is long. | Mi brazo es largo.
leg | pierna | Her leg hurts. | Le duele la pierna.
foot | pie | My left foot is bigger. | Mi pie izquierdo es más grande.
finger | dedo | I have a ring on my finger. | Tengo un anillo en el dedo.
back | espalda | My back hurts today. | Hoy me duele la espalda.
shoulder | hombro | The bird is on his shoulder. | El pájaro está en su hombro.
body | cuerpo | Water is good for your body. | El agua es buena para tu cuerpo.
G My, your, his, her con el cuerpo | En español decimos “me duele la mano”. En inglés se dice de quién es: My hand hurts. His leg hurts.
E My back hurts. | Me duele la espalda.
E Her foot hurts. | Le duele el pie a ella.
M Me hurts the hand. | My hand hurts. | Primero va la parte del cuerpo con my, your, his o her.
L My back hurts. | My neck hurts. | My bag hurts.
D Laura habla con su entrenador.
> Coach: Are you OK, Laura? | ¿Estás bien, Laura?
> Laura: No, my leg hurts. | No, me duele la pierna.
> Coach: Sit down and rest. | Siéntate y descansa.
> Laura: Thank you, coach. | Gracias, entrenador.
? ¿Qué le duele a Laura? | La pierna | El brazo | La espalda
O My left foot hurts | Me duele el pie izquierdo | the
O Water is good for your body | El agua es buena para tu cuerpo | are
Q Completa: My arms ___. | hurt | hurts | is hurt
Q El plural de foot es… | feet | foots | feets
Q Completa: Paul is tired. ___ back hurts. | His | Her | He
Q Tienes cinco en cada mano. | fingers | shoulders | legs

# a1-feelings | Cómo te sientes | Decir y preguntar cómo te sientes.
happy | feliz | I am happy today. | Hoy estoy feliz.
sad | triste | Why are you sad? | ¿Por qué estás triste?
angry | enojado | My boss is angry. | Mi jefe está enojado.
hungry | con hambre | I am hungry. Let’s eat! | Tengo hambre. ¡Comamos!
thirsty | con sed | Are you thirsty? | ¿Tienes sed?
afraid | con miedo | She is afraid of snakes. | Ella les tiene miedo a las serpientes.
surprised | sorprendido | He is surprised by the gift. | Él está sorprendido por el regalo.
sleepy | con sueño | The baby is sleepy. | El bebé tiene sueño.
G Estar, no tener | En español tenemos hambre, sed, sueño y miedo. En inglés estamos: I am hungry, I am thirsty, I am sleepy, I am afraid.
E I am thirsty. | Tengo sed.
E They are hungry. | Ellos tienen hambre.
M I have hungry. | I am hungry. | Hungry va con to be, no con have.
L I am hungry. | I am angry. | I am Henry.
D Un padre y su hija van en el carro.
> Dad: Are you OK? You are very quiet. | ¿Estás bien? Estás muy callada.
> Lucy: I am hungry, Dad. | Tengo hambre, papá.
> Dad: Are you thirsty too? | ¿También tienes sed?
> Lucy: No, only hungry and a little sleepy. | No, solo hambre y un poco de sueño.
? ¿Qué no tiene Lucy? | Sed | Hambre | Sueño
O I am hungry and thirsty | Tengo hambre y sed | have
O Why are you sad | ¿Por qué estás triste? | is
Q Completa: I ___ thirsty. | am | have | has
Q Quieres dormir. Estás… | sleepy | surprised | angry
Q ¿Cuál está bien? | She is afraid. | She has afraid. | She afraid is.
Q Hungry y angry significan… | con hambre y enojado | enojado y con hambre | con sed y triste

# a1-describe | Cómo son las personas | Describir a alguien.
young | joven | My teacher is young. | Mi profesor es joven.
old | viejo | That is an old photo. | Esa es una foto vieja.
strong | fuerte | Your brother is strong. | Tu hermano es fuerte.
nice | agradable | Your friends are nice. | Tus amigos son agradables.
smart | inteligente | She is a smart girl. | Ella es una niña inteligente.
beautiful | hermoso | What a beautiful day! | ¡Qué día tan hermoso!
thin | delgado | The cat is very thin. | El gato está muy delgado.
kind | amable | The nurse is kind to me. | La enfermera es amable conmigo.
G El adjetivo va antes | En inglés la descripción va antes de la cosa: a smart girl, an old photo. Y no cambia en plural: nice friends.
E a strong man | un hombre fuerte
E kind people | gente amable
M friends nices | nice friends | El adjetivo va antes y nunca lleva -s.
L Your friends are nice. | Your friend is nice. | Your friends are mice.
D Clara muestra una foto.
> Ben: Who is the man in the photo? | ¿Quién es el hombre de la foto?
> Clara: He is my grandfather. | Es mi abuelo.
> Ben: He looks very young! | ¡Se ve muy joven!
> Clara: It is an old photo. | Es una foto vieja.
? ¿Por qué se ve joven? | La foto es vieja | Es su hermano | Hace deporte
O She is a smart girl | Ella es una niña inteligente | an
O They are very kind people | Son personas muy amables | kinds
Q ¿Cuál está bien? | an old car | a car old | an car old
Q Lo contrario de young es… | old | kind | thin
Q Completa: They are ___ friends. | nice | nices | niced
Q Puede cargar cosas pesadas. Es… | strong | thin | beautiful

# a1-relatives | La familia grande | Hablar de tus parientes.
uncle | tío | My uncle lives in Cali. | Mi tío vive en Cali.
aunt | tía | Her aunt is a doctor. | Su tía es doctora.
cousin | primo | My cousin is ten years old. | Mi primo tiene diez años.
nephew | sobrino | His nephew plays the piano. | Su sobrino toca el piano.
niece | sobrina | My niece loves cats. | Mi sobrina adora los gatos.
grandmother | abuela | My grandmother cooks very well. | Mi abuela cocina muy bien.
grandfather | abuelo | His grandfather is seventy. | Su abuelo tiene setenta.
baby | bebé | The baby is asleep. | El bebé está dormido.
G El ’s de posesión | Para decir de quién es algo, pon ’s después de la persona: my uncle’s car (el carro de mi tío), Ana’s house (la casa de Ana).
E my aunt’s house | la casa de mi tía
E David’s cousin | el primo de David
M the house of my aunt | my aunt’s house | Con personas es más natural ’s que of.
L This is my uncle’s car. | This is my aunt’s car. | This is my uncle’s card.
D Emma mira fotos con Diego.
> Emma: Is she your sister? | ¿Es tu hermana?
> Diego: No, she is my cousin, Valeria. | No, es mi prima, Valeria.
> Emma: And the baby? | ¿Y el bebé?
> Diego: That is Valeria’s son. | Ese es el hijo de Valeria.
? ¿Quién es la mamá del bebé? | Valeria | Emma | La hermana de Diego
O This is my uncle’s house | Esta es la casa de mi tío | of
O My cousin lives in Cali | Mi primo vive en Cali | live
Q El hermano de tu mamá es tu… | uncle | nephew | cousin
Q “El perro de Ana” se dice… | Ana’s dog | the dog’s Ana | Ana dog
Q La mamá de tu papá es tu… | grandmother | niece | aunt
Q El hijo de tu tía es tu… | cousin | nephew | uncle

# a1-pets | Las mascotas | Hablar de animales en casa.
dog | perro | My dog is black. | Mi perro es negro.
cat | gato | The cat sleeps all day. | El gato duerme todo el día.
bird | pájaro | The bird sings in the morning. | El pájaro canta por la mañana.
fish | pez | I have a small fish. | Tengo un pez pequeño.
rabbit | conejo | The rabbit eats carrots. | El conejo come zanahorias.
turtle | tortuga | The turtle walks slowly. | La tortuga camina despacio.
pet | mascota | Do you have a pet? | ¿Tienes una mascota?
feed | alimentar | I feed my cat every morning. | Alimento a mi gato cada mañana.
G Have y has | I have, you have, we have, they have. Con he, she e it: has. Para preguntar: Do you have…? Does she have…?
E She has a cat. | Ella tiene un gato.
E Do they have a dog? | ¿Ellos tienen un perro?
M She have a bird. | She has a bird. | Con he, she e it, have cambia a has.
L She has two cats. | She has two hats. | She has a cat.
D Dos vecinos hablan de sus mascotas.
> Nora: Do you have a pet? | ¿Tienes una mascota?
> Jim: Yes, I have a rabbit. His name is Snow. | Sí, tengo un conejo. Se llama Snow.
> Nora: What does he eat? | ¿Qué come?
> Jim: Carrots! I feed him every day. | ¡Zanahorias! Lo alimento todos los días.
? ¿Qué mascota tiene Jim? | Un conejo | Un gato | Un pájaro
O Do you have a pet | ¿Tienes una mascota? | has
O The turtle walks very slowly | La tortuga camina muy despacio | walk
Q Completa: He ___ a dog. | has | have | haves
Q Completa: ___ she have a cat? | Does | Do | Is
Q Camina despacio y tiene caparazón. | turtle | rabbit | bird
Q Dar comida a un animal es… | feed | sing | walk

# a1-farm | La granja | Nombrar animales de granja.
cow | vaca | The cow gives milk. | La vaca da leche.
horse | caballo | The horse runs fast. | El caballo corre rápido.
sheep | oveja | The sheep is white. | La oveja es blanca.
pig | cerdo | The pig is in the mud. | El cerdo está en el barro.
duck | pato | The duck swims in the lake. | El pato nada en el lago.
hen | gallina | The hen has six eggs. | La gallina tiene seis huevos.
farm | granja | They live on a farm. | Viven en una granja.
farmer | granjero | The farmer works early. | El granjero trabaja temprano.
G Presente con he, she, it | Con una persona, un animal o una cosa, el verbo lleva -s: the cow gives, the horse runs. Con varios va sin -s: the cows give.
E The duck swims. | El pato nada.
E The ducks swim. | Los patos nadan.
M The horse run fast. | The horse runs fast. | Un solo caballo es it: el verbo lleva -s.
L The sheep is white. | The ship is white. | The sheet is white.
D Una niña visita una granja.
> Mia: Look! What is that animal? | ¡Mira! ¿Qué animal es ese?
> Farmer: That is a cow. She gives milk. | Es una vaca. Da leche.
> Mia: And where are the hens? | ¿Y dónde están las gallinas?
> Farmer: They are behind the house. | Están detrás de la casa.
? ¿Dónde están las gallinas? | Detrás de la casa | En el lago | Con la vaca
O The cow gives us milk | La vaca nos da leche | give
O They live on a farm | Viven en una granja | lives
Q Completa: The pig ___ a lot. | eats | eat | eating
Q Completa: The horses ___ fast. | run | runs | running
Q Da huevos. | hen | cow | sheep
Q El plural de sheep es sheep. Dos ovejas son… | two sheep | two sheeps | two sheepes

# a1-wild | Animales salvajes | Decir qué pueden hacer.
lion | león | The lion sleeps under a tree. | El león duerme bajo un árbol.
monkey | mono | The monkey eats a banana. | El mono come un banano.
elephant | elefante | The elephant is very big. | El elefante es muy grande.
snake | serpiente | That snake is green. | Esa serpiente es verde.
bear | oso | The bear likes honey. | Al oso le gusta la miel.
tiger | tigre | The tiger can swim. | El tigre puede nadar.
zoo | zoológico | We go to the zoo on Sundays. | Vamos al zoológico los domingos.
wild | salvaje | A wild animal lives in nature. | Un animal salvaje vive en la naturaleza.
G Can y can’t con animales | Can no cambia nunca: it can swim, they can swim. Para negar, can’t. Después va el verbo solo, sin to y sin -s.
E A bear can climb. | Un oso puede trepar.
E Snakes can’t walk. | Las serpientes no pueden caminar.
M A tiger can swims. | A tiger can swim. | Después de can el verbo va sin -s.
L The monkey can climb. | The monkey can’t climb. | The donkey can climb.
D Una familia está en el zoológico.
> Tim: Mom, can elephants jump? | Mamá, ¿los elefantes pueden saltar?
> Mom: No, they can’t. They are too heavy. | No pueden. Son muy pesados.
> Tim: And monkeys? | ¿Y los monos?
> Mom: Yes! Monkeys can jump very high. | ¡Sí! Los monos pueden saltar muy alto.
? ¿Qué no puede hacer un elefante? | Saltar | Nadar | Comer
O A bear can climb trees | Un oso puede trepar árboles | climbs
O We go to the zoo on Sundays | Vamos al zoológico los domingos | goes
Q Completa: Lions can ___ fast. | run | runs | to run
Q Completa: Fish ___ walk. | can’t | don’t can | aren’t
Q El más grande de estos es… | elephant | monkey | snake
Q No tiene patas. | snake | tiger | bear

# a1-livingroom | La sala | Ubicar cosas en la sala.
living room | sala | The TV is in the living room. | El televisor está en la sala.
sofa | sofá | The cat is on the sofa. | El gato está en el sofá.
lamp | lámpara | The lamp is next to the bed. | La lámpara está junto a la cama.
television | televisor | My television is old. | Mi televisor es viejo.
picture | cuadro | There is a picture on the wall. | Hay un cuadro en la pared.
wall | pared | The wall is white. | La pared es blanca.
door | puerta | Please open the door. | Por favor, abre la puerta.
carpet | alfombra | The carpet is soft. | La alfombra es suave.
G There is / there are con preguntas | There is a lamp: hay una lámpara. There are two lamps: hay dos. Para preguntar, cambia el orden: Is there a lamp? Are there any lamps?
E Is there a sofa? | ¿Hay un sofá?
E There are two pictures. | Hay dos cuadros.
M Have a lamp in the room. | There is a lamp in the room. | “Hay” se dice there is o there are, no have.
L There is a picture on the wall. | There is a picture on the ball. | There are pictures on the wall.
D Andrea quiere arrendar un apartamento.
> Andrea: Is there a sofa in the living room? | ¿Hay un sofá en la sala?
> Owner: Yes, there is. It is new. | Sí, hay. Es nuevo.
> Andrea: Are there any lamps? | ¿Hay lámparas?
> Owner: No, there aren’t. | No, no hay.
? ¿Qué falta en la sala? | Las lámparas | El sofá | La puerta
O There are two pictures on the wall | Hay dos cuadros en la pared | is
O Is there a sofa | ¿Hay un sofá? | are
Q Completa: There ___ three doors. | are | is | have
Q Is there a carpet? Respondes… | Yes, there is. | Yes, it has. | Yes, there are.
Q Da luz. | lamp | carpet | wall
Q “Hay una puerta” se dice… | There is a door. | Have a door. | It has door.

# a1-tableware | Poner la mesa | Nombrar cosas de la cocina.
plate | plato | The plate is hot. | El plato está caliente.
cup | taza | I want a cup of coffee. | Quiero una taza de café.
glass | vaso | A glass of water, please. | Un vaso de agua, por favor.
spoon | cuchara | I need a spoon for the soup. | Necesito una cuchara para la sopa.
fork | tenedor | The fork is on the left. | El tenedor está a la izquierda.
knife | cuchillo | Be careful with the knife. | Ten cuidado con el cuchillo.
fridge | nevera | The milk is in the fridge. | La leche está en la nevera.
stove | estufa | The soup is on the stove. | La sopa está en la estufa.
G A cup of, a glass of | Para servir algo: a cup of tea, a glass of water, a plate of rice. En plural cambia el recipiente: two cups of tea.
E a glass of milk | un vaso de leche
E two plates of rice | dos platos de arroz
M two cup of coffees | two cups of coffee | El plural va en cup, no en coffee.
L A glass of water, please. | A class of water, please. | A glass of milk, please.
D Padre e hijo ponen la mesa.
> Dad: Can you put the forks on the table? | ¿Puedes poner los tenedores en la mesa?
> Nico: Sure. How many? | Claro. ¿Cuántos?
> Dad: Four. And four glasses, please. | Cuatro. Y cuatro vasos, por favor.
> Nico: The glasses are dirty! | ¡Los vasos están sucios!
? ¿Cuál es el problema? | Los vasos están sucios | Faltan tenedores | La mesa es pequeña
O I want a cup of coffee | Quiero una taza de café | cups
O The milk is in the fridge | La leche está en la nevera | are
Q Para tomar sopa usas… | a spoon | a fork | a knife
Q Completa: two ___ of tea | cups | cup | cupes
Q Mantiene fría la comida. | fridge | stove | plate
Q Completa: a glass ___ juice | of | the | with

# a1-bathroom2 | En el baño | Hablar de tu aseo.
soap | jabón | Wash your hands with soap. | Lávate las manos con jabón.
toothbrush | cepillo de dientes | My toothbrush is green. | Mi cepillo de dientes es verde.
toothpaste | crema dental | We need toothpaste. | Necesitamos crema dental.
mirror | espejo | Look in the mirror. | Mírate en el espejo.
toilet | inodoro | The toilet is clean. | El inodoro está limpio.
sink | lavamanos | The sink is white. | El lavamanos es blanco.
shampoo | champú | This shampoo smells good. | Este champú huele bien.
comb | peinilla | I need a comb for my hair. | Necesito una peinilla para mi cabello.
G Need y want | I need es necesito; I want es quiero. Antes de otro verbo agrega to: I need to wash my hands. I want to sleep.
E We need soap. | Necesitamos jabón.
E I want to take a shower. | Quiero ducharme.
M I need wash my hands. | I need to wash my hands. | Entre need y otro verbo va to.
L We need soap. | We need soup. | We need a spoon.
D Dos hermanos comparten el baño.
> Alex: Where is the toothpaste? | ¿Dónde está la crema dental?
> Sara: It is next to the sink. | Está al lado del lavamanos.
> Alex: There is no toothpaste here. | Aquí no hay crema dental.
> Sara: Then we need to buy some. | Entonces necesitamos comprar.
? ¿Qué van a comprar? | Crema dental | Jabón | Un espejo
O I need to wash my hands | Necesito lavarme las manos | washing
O We need soap and shampoo | Necesitamos jabón y champú | needs
Q Completa: I want ___ sleep. | to | for | —
Q Te ves en el… | mirror | sink | soap
Q Completa: She ___ a comb. | needs | need | to need
Q Para el cabello usas… | shampoo | toothpaste | toilet

# a1-outside | Fuera de la casa | Describir dónde vives.
garden | jardín | There are flowers in the garden. | Hay flores en el jardín.
garage | garaje | The car is in the garage. | El carro está en el garaje.
roof | techo | The cat is on the roof. | El gato está en el techo.
stairs | escaleras | The stairs are over there. | Las escaleras están allá.
balcony | balcón | We have a small balcony. | Tenemos un balcón pequeño.
yard | patio | The dog is in the yard. | El perro está en el patio.
fence | cerca (de madera) | The fence is white. | La cerca es blanca.
apartment | apartamento | I live in an apartment. | Vivo en un apartamento.
G Live in, live on, live with | Vives in una ciudad o casa, on una calle y with alguien: I live in Pasto, on Main Street, with my family.
E I live in a house. | Vivo en una casa.
E She lives with her parents. | Ella vive con sus padres.
M I live on an apartment. | I live in an apartment. | Dentro de un lugar se usa in.
L The car is in the garage. | The cat is in the garage. | The car is in the garden.
D Pedro habla de su casa nueva.
> Amy: Do you live in a house? | ¿Vives en una casa?
> Pedro: No, I live in an apartment. | No, vivo en un apartamento.
> Amy: Does it have a balcony? | ¿Tiene balcón?
> Pedro: Yes, with a view of the park! | ¡Sí, con vista al parque!
? ¿Qué tiene el apartamento? | Balcón | Jardín | Garaje
O I live in a small apartment | Vivo en un apartamento pequeño | an
O The dog is in the yard | El perro está en el patio | are
Q Completa: She lives ___ her sister. | with | in | on
Q El carro se guarda en el… | garage | roof | balcony
Q Completa: We live ___ Bogotá. | in | on | at the
Q Para subir a otro piso usas… | stairs | a fence | a garden

# a1-fruits | Las frutas | Decir qué frutas te gustan.
banana | banano | I eat a banana every day. | Como un banano todos los días.
orange | naranja | This orange is sweet. | Esta naranja es dulce.
strawberry | fresa | I want strawberry ice cream. | Quiero helado de fresa.
grape | uva | Can I eat a grape? | ¿Puedo comer una uva?
pineapple | piña | The pineapple is big. | La piña es grande.
lemon | limón | I drink tea with lemon. | Tomo té con limón.
watermelon | sandía | Watermelon is good in summer. | La sandía es rica en verano.
fruit | fruta | Fruit is good for you. | La fruta es buena para ti.
G Me gustan las frutas: plural | Al hablar en general usa el plural sin the: I like bananas, I love grapes. Con fruit no uses -s: I eat fruit.
E I love strawberries. | Me encantan las fresas.
E He doesn’t like lemons. | A él no le gustan los limones.
M I like the banana. | I like bananas. | Para hablar de todas, plural y sin the.
L I like grapes. | I like grades. | I like crepes.
D Van a hacer un jugo.
> Lina: What fruit do we have? | ¿Qué fruta tenemos?
> Oscar: We have bananas and a pineapple. | Tenemos bananos y una piña.
> Lina: I don’t like pineapple. | No me gusta la piña.
> Oscar: OK, banana juice for you! | Bien, ¡jugo de banano para ti!
? ¿Qué no le gusta a Lina? | La piña | El banano | El jugo
O I don’t like lemons | No me gustan los limones | doesn’t
O I eat fruit every day | Como fruta todos los días | fruits
Q El plural de strawberry es… | strawberries | strawberrys | strawberryes
Q Es amarilla y muy ácida. | lemon | grape | watermelon
Q Al mono le gusta mucho la… | banana | lemon | grape
Q Completa: She ___ grapes. | loves | love | loving

# a1-breakfast | El desayuno | Contar qué desayunas.
butter | mantequilla | I want bread with butter. | Quiero pan con mantequilla.
juice | jugo | Orange juice, please. | Jugo de naranja, por favor.
jam | mermelada | The jam is in the fridge. | La mermelada está en la nevera.
honey | miel | I put honey in my tea. | Le pongo miel a mi té.
pancake | panqueque | This pancake is delicious. | Este panqueque está delicioso.
tea | té | Do you want tea or coffee? | ¿Quieres té o café?
toast | tostada | I have toast for breakfast. | Desayuno tostada.
cookie | galleta | The baby has a cookie. | El bebé tiene una galleta.
G Or para elegir | Do you want tea or coffee? No se responde yes: se elige. Tea, please. For breakfast significa “al desayuno”.
E Juice or milk? | ¿Jugo o leche?
E I have eggs for breakfast. | Desayuno huevos.
M I take breakfast at 7. | I have breakfast at 7. | Las comidas van con have, no con take.
L Do you want tea or coffee? | Do you want tea and coffee? | Do you want toffee?
D Un cliente pide el desayuno en el hotel.
> Waiter: Good morning! Tea or coffee? | ¡Buenos días! ¿Té o café?
> Guest: Tea with honey, please. | Té con miel, por favor.
> Waiter: And to eat? | ¿Y para comer?
> Guest: Toast with butter and jam. | Tostada con mantequilla y mermelada.
? ¿Con qué toma el té? | Con miel | Con leche | Con limón
O I have eggs for breakfast | Desayuno huevos | take
O Do you want tea or coffee | ¿Quieres té o café? | does
Q Tea or coffee? Respondes… | Tea, please. | Yes, please. | Yes, I am.
Q La hacen las abejas. | honey | butter | jam
Q Completa: We ___ breakfast at eight. | have | take | are
Q Completa: bread ___ butter | with | of | or

# a1-vegetables2 | Verduras y granos | Comprar en el mercado.
potato | papa | The soup has potato. | La sopa tiene papa.
tomato | tomate | I need one tomato. | Necesito un tomate.
carrot | zanahoria | The carrot is orange. | La zanahoria es naranja.
lettuce | lechuga | I want lettuce in my salad. | Quiero lechuga en mi ensalada.
corn | maíz | Arepas are made with corn. | Las arepas se hacen con maíz.
beans | fríjoles | We eat rice and beans. | Comemos arroz y fríjoles.
garlic | ajo | I love garlic bread. | Me encanta el pan de ajo.
pepper | pimienta | Salt and pepper, please. | Sal y pimienta, por favor.
G How many y how much | How many se usa con lo que se cuenta: how many carrots? How much, con lo que no se cuenta: how much rice? También sirve para precios: How much is it?
E How many potatoes? | ¿Cuántas papas?
E How much garlic? | ¿Cuánto ajo?
M How much carrots? | How many carrots? | Las zanahorias se cuentan: how many.
L How much are the potatoes? | How much are the tomatoes? | How many potatoes?
D En la plaza de mercado.
> Seller: Hello! What do you need? | ¡Hola! ¿Qué necesita?
> Irma: How much are the carrots? | ¿Cuánto cuestan las zanahorias?
> Seller: Two dollars a kilo. | Dos dólares el kilo.
> Irma: One kilo, please, and some garlic. | Un kilo, por favor, y un poco de ajo.
? ¿Qué compra Irma? | Zanahorias y ajo | Papas y maíz | Solo tomates
O How many potatoes do you need | ¿Cuántas papas necesitas? | much
O We eat rice and beans | Comemos arroz y fríjoles | eats
Q Completa: How ___ tomatoes? | many | much | old
Q Completa: How ___ is the corn? | much | many | long
Q El plural de potato es… | potatoes | potatos | potaties
Q Es naranja y le gusta al conejo. | carrot | lettuce | garlic

# a1-meals | Platos y sabores | Decir cómo está la comida.
sandwich | sánduche | I have a cheese sandwich. | Tengo un sánduche de queso.
salad | ensalada | The salad is fresh. | La ensalada está fresca.
dessert | postre | What is for dessert? | ¿Qué hay de postre?
ice cream | helado | Ice cream is cold. | El helado es frío.
cake | torta | It is a chocolate cake. | Es una torta de chocolate.
meal | comida (del día) | Lunch is my favorite meal. | El almuerzo es mi comida favorita.
spicy | picante | This soup is too spicy. | Esta sopa está muy picante.
sweet | dulce | The juice is very sweet. | El jugo está muy dulce.
G Very y too | Very es muy. Too es demasiado, y suele ser un problema: The tea is very hot. The tea is too hot: I can’t drink it.
E It is very good. | Está muy bueno.
E It is too sweet. | Está demasiado dulce.
M It is too good! (para felicitar) | It is very good! | Too suena a queja; para algo bueno usa very.
L What is for dessert? | What is the desert? | Where is the dessert?
D Al final de la cena.
> Waiter: How is your meal? | ¿Cómo está su comida?
> Rita: It is very good, but too spicy for me. | Está muy buena, pero demasiado picante para mí.
> Waiter: Would you like some ice cream? | ¿Quiere un helado?
> Rita: Yes, please! | ¡Sí, por favor!
? ¿Cómo está la comida de Rita? | Buena pero picante | Fría y dulce | Muy mala
O This soup is too spicy | Esta sopa está demasiado picante | many
O Lunch is my favorite meal | El almuerzo es mi comida favorita | are
Q No puedes tomarlo, quema. Está… | too hot | very good | too sweet
Q Se come al final. | dessert | sandwich | salad
Q Para felicitar al chef dices… | It is very good! | It is too good for eat! | It is too spicy!
Q El azúcar es… | sweet | spicy | cold

# a1-morning2 | Tu mañana paso a paso | Contar tu mañana en orden.
get up | levantarse | I get up at six. | Me levanto a las seis.
get dressed | vestirse | I get dressed after my shower. | Me visto después de la ducha.
brush my teeth | cepillarme los dientes | I brush my teeth after breakfast. | Me cepillo los dientes después del desayuno.
wash my face | lavarme la cara | I wash my face with cold water. | Me lavo la cara con agua fría.
leave home | salir de casa | We leave home at seven. | Salimos de casa a las siete.
get home | llegar a casa | I get home at five. | Llego a casa a las cinco.
go to bed | acostarse | The kids go to bed at nine. | Los niños se acuestan a las nueve.
pack | empacar | I pack my lunch at night. | Empaco mi almuerzo por la noche.
G Before y after | After breakfast: después del desayuno. Before work: antes del trabajo. Con at dices la hora exacta: at six, at 7:30.
E I study after dinner. | Estudio después de la cena.
E I get up at 5:30. | Me levanto a las 5:30.
M I get up to the six. | I get up at six. | La hora va con at y sin the.
L I get up at six. | I get up at sixteen. | I get home at six.
D Una periodista entrevista a un panadero.
> Reporter: What time do you get up? | ¿A qué hora te levantas?
> Baker: I get up at three in the morning! | ¡Me levanto a las tres de la mañana!
> Reporter: Wow! And when do you go to bed? | ¡Vaya! ¿Y cuándo te acuestas?
> Baker: At eight at night. | A las ocho de la noche.
? ¿A qué hora se levanta el panadero? | A las tres | A las ocho | A las seis
O I brush my teeth after breakfast | Me cepillo los dientes después del desayuno | tooth
O We leave home at seven | Salimos de casa a las siete | to
Q Completa: I go to bed ___ ten. | at | in | on
Q Te pones la ropa. | get dressed | get up | get home
Q Completa: She ___ up early. | gets | get | getting
Q Lo contrario de leave home es… | get home | pack | get dressed

# a1-workday | En el trabajo | Hablar de tu jornada.
start | empezar | I start work at eight. | Empiezo a trabajar a las ocho.
stop | parar | We stop at noon. | Paramos al mediodía.
break | descanso (pausa) | I drink coffee on my break. | Tomo café en mi descanso.
phone | teléfono | The phone is on my desk. | El teléfono está en mi escritorio.
computer | computador | My computer is slow. | Mi computador es lento.
work late | trabajar hasta tarde | I work late on Mondays. | Trabajo hasta tarde los lunes.
uniform | uniforme | Nurses wear a uniform. | Las enfermeras usan uniforme.
coworker | compañero de trabajo | My coworker is very funny. | Mi compañero de trabajo es muy chistoso.
G Do y does en preguntas | Do you work here? Does he work here? Con does, el verbo pierde la -s: he works, pero does he work?
E Does she start at nine? | ¿Ella empieza a las nueve?
E Do they work late? | ¿Ellos trabajan hasta tarde?
M Does he works here? | Does he work here? | La -s ya está en does.
L Does he work here? | Does she work here? | Does he walk here?
D Primer día de trabajo.
> Karen: Hi! Do you work here? | ¡Hola! ¿Trabajas aquí?
> Luis: Yes, today is my first day. | Sí, hoy es mi primer día.
> Karen: Welcome! We have a break at ten. | ¡Bienvenido! Tenemos un descanso a las diez.
> Luis: Great, I need coffee! | ¡Genial, necesito café!
? ¿Qué pasa a las diez? | Hay un descanso | Empieza el trabajo | Llega Luis
O Does he work here | ¿Él trabaja aquí? | works
O My computer is very slow | Mi computador es muy lento | are
Q Completa: Does she ___ late? | work | works | working
Q Completa: ___ they start at eight? | Do | Does | Are
Q Lo contrario de start es… | stop | pack | get up
Q Trabaja contigo. | coworker | uniform | phone

# a1-freetime | Tiempo libre | Decir qué haces para divertirte.
sport | deporte | What sport do you play? | ¿Qué deporte practicas?
game | juego | This game is fun. | Este juego es divertido.
photo | foto | Can I take a photo? | ¿Puedo tomar una foto?
draw | dibujar | My son can draw animals. | Mi hijo sabe dibujar animales.
run | correr | I run in the park. | Corro en el parque.
song | canción | I love this song. | Me encanta esta canción.
ball | balón | Kick the ball! | ¡Patea el balón!
fun | divertido | The party is fun. | La fiesta está divertida.
G Go + -ing para actividades | Para muchas actividades se dice go + verbo con -ing: go running, go swimming, go shopping, go dancing.
E I go swimming on Sundays. | Voy a nadar los domingos.
E Let’s go shopping. | Vamos de compras.
M I go to swimming. | I go swimming. | Entre go y -ing no va to.
L Can I take a photo? | Can I take the phone? | Can I make a photo?
D Dos compañeros hablan del domingo.
> Jon: What do you do on Sundays? | ¿Qué haces los domingos?
> Vera: I go running in the park. | Salgo a correr al parque.
> Jon: Alone? | ¿Sola?
> Vera: No, with my sister. It is fun! | No, con mi hermana. ¡Es divertido!
? ¿Qué hace Vera los domingos? | Corre con su hermana | Nada sola | Va de compras
O Let’s go shopping | Vamos de compras | to
O My son can draw animals | Mi hijo sabe dibujar animales | draws
Q Completa: I go ___ on Fridays. | dancing | dance | to dancing
Q Completa: Can I ___ a photo? | take | make | do
Q El fútbol es un… | sport | song | photo
Q Haces un retrato con lápiz. | draw | run | kick

# a1-nighttime | De noche | Hablar de la noche y el descanso.
star | estrella | I can see a star. | Veo una estrella.
moon | luna | The moon is white. | La luna es blanca.
dark | oscuro | The street is dark. | La calle está oscura.
blanket | cobija | I need another blanket. | Necesito otra cobija.
pillow | almohada | This pillow is soft. | Esta almohada es suave.
alarm | alarma | The alarm is at six. | La alarma es a las seis.
nap | siesta | I take a nap after lunch. | Tomo una siesta después del almuerzo.
midnight | medianoche | The movie ends at midnight. | La película termina a medianoche.
G At night, in the morning | Se dice in the morning, in the afternoon, in the evening, pero at night, at noon, at midnight.
E I work at night. | Trabajo de noche.
E I study in the morning. | Estudio por la mañana.
M in the night I sleep | at night I sleep | Con night se usa at y sin the.
L I take a nap after lunch. | I take a map after lunch. | I take a cab after lunch.
D Un niño no puede dormir.
> Leo: Mom, it is very dark. | Mamá, está muy oscuro.
> Mom: Look at the window. Can you see the moon? | Mira la ventana. ¿Ves la luna?
> Leo: Yes! And a lot of stars. | ¡Sí! Y muchas estrellas.
> Mom: Good night, Leo. | Buenas noches, Leo.
? ¿Qué ve Leo? | La luna y estrellas | Una lámpara | Un perro
O I take a nap after lunch | Tomo una siesta después del almuerzo | make
O The movie ends at midnight | La película termina a medianoche | in
Q Completa: She works ___ night. | at | in | the
Q Completa: ___ the morning | in | at | on
Q Pones la cabeza en la… | pillow | blanket | alarm
Q Son las 12 de la noche. Es… | midnight | noon | afternoon

# a1-transport | Medios de transporte | Decir cómo te mueves.
bus | autobús | The bus is late. | El autobús está atrasado.
train | tren | I take the train to work. | Tomo el tren al trabajo.
plane | avión | The plane leaves at ten. | El avión sale a las diez.
truck | camión | My father drives a truck. | Mi padre maneja un camión.
boat | lancha | We go to the island by boat. | Vamos a la isla en lancha.
bicycle | bicicleta | My bicycle is red. | Mi bicicleta es roja.
motorcycle | moto | He has a new motorcycle. | Él tiene una moto nueva.
helmet | casco | Wear your helmet! | ¡Usa tu casco!
G By + transporte | Para decir en qué te mueves: by bus, by car, by plane, sin the ni a. A pie es on foot.
E I go to work by bus. | Voy al trabajo en bus.
E We go on foot. | Vamos a pie.
M I go in bus. | I go by bus. | El medio de transporte va con by.
L I go to work by bus. | I go to work by boat. | I walk by the bus.
D Dos compañeras hablan del viaje al trabajo.
> Olga: How do you get to work? | ¿Cómo llegas al trabajo?
> Tina: By bicycle. It is fast and free. | En bicicleta. Es rápido y gratis.
> Olga: Do you wear a helmet? | ¿Usas casco?
> Tina: Always! | ¡Siempre!
? ¿Cómo va Tina al trabajo? | En bicicleta | En moto | En bus
O I go to work by bus | Voy al trabajo en bus | in
O The plane leaves at ten | El avión sale a las diez | leave
Q Completa: We travel ___ plane. | by | in | with
Q “A pie” se dice… | on foot | by foot | in foot
Q Vuela. | plane | boat | truck
Q Protege la cabeza. | helmet | motorcycle | train

# a1-places2 | Más lugares | Decir a dónde vas.
church | iglesia | The church is very old. | La iglesia es muy antigua.
museum | museo | The museum opens at nine. | El museo abre a las nueve.
restaurant | restaurante | This restaurant is expensive. | Este restaurante es caro.
library | biblioteca | I study in the library. | Estudio en la biblioteca.
post office | oficina de correos | The post office is closed. | La oficina de correos está cerrada.
square | plaza (parque) | There is a church in the square. | Hay una iglesia en la plaza.
bridge | puente | The bridge is long. | El puente es largo.
pool | piscina | The hotel has a pool. | El hotel tiene piscina.
G Go to the… | Casi todos los lugares llevan the: go to the museum, go to the bank. Sin the: go to school, go to work, go home.
E I go to the library. | Voy a la biblioteca.
E She goes home at six. | Ella va a casa a las seis.
M I go to home. | I go home. | Con home no se usa to.
L The library is next to the bank. | The library is next to the park. | The bakery is next to the bank.
D Un turista pide información.
> Tourist: Excuse me, is there a museum near here? | Disculpe, ¿hay un museo cerca de aquí?
> Woman: Yes, across the bridge. | Sí, cruzando el puente.
> Tourist: Is it open today? | ¿Está abierto hoy?
> Woman: Yes, until five. | Sí, hasta las cinco.
? ¿Dónde está el museo? | Cruzando el puente | En la plaza | Junto al banco
O I study in the library | Estudio en la biblioteca | on
O She goes home at six | Ella va a casa a las seis | to
Q Completa: I go ___ after work. | home | to home | the home
Q Hay muchos libros gratis. | library | church | pool
Q Completa: We go to ___ museum. | the | — | an
Q Nadas en la… | pool | square | post office

# a1-prepositions | Dónde está | Ubicar cosas con precisión.
in | en, dentro de | The keys are in the box. | Las llaves están en la caja.
on | sobre | The book is on the table. | El libro está sobre la mesa.
under | debajo de | The dog is under the bed. | El perro está debajo de la cama.
above | encima, sin tocar | The lamp is above the table. | La lámpara está encima de la mesa.
inside | adentro | It is warm inside. | Hace calorcito adentro.
outside | afuera | The kids are outside. | Los niños están afuera.
in front of | delante de | The car is in front of the house. | El carro está delante de la casa.
around | alrededor de | We walk around the lake. | Caminamos alrededor del lago.
G In, on, under | In: dentro de algo. On: sobre una superficie, tocándola. Under: debajo. En español las dos primeras son “en”, por eso se confunden.
E in the bag | en el bolso, adentro
E on the wall | en la pared
M The book is in the table. | The book is on the table. | Sobre la mesa es on; in sería dentro de ella.
L The cat is on the box. | The cat is in the box. | The cat is under the box.
D Hugo busca sus llaves.
> Hugo: Where are my keys? | ¿Dónde están mis llaves?
> Ana: Are they on the table? | ¿Están sobre la mesa?
> Hugo: No, they aren’t. | No, no están.
> Ana: Look! They are under the sofa. | ¡Mira! Están debajo del sofá.
? ¿Dónde están las llaves? | Debajo del sofá | Sobre la mesa | En el bolso
O The dog is under the bed | El perro está debajo de la cama | between
O The kids are playing outside | Los niños están jugando afuera | is
Q La leche está ___ the fridge. | in | on | under
Q El cuadro está ___ the wall. | on | in | under
Q Lo contrario de inside es… | outside | above | around
Q Lo contrario de behind es… | in front of | under | inside

# a1-shops | Las tiendas | Saber dónde comprar cada cosa.
bakery | panadería | The bakery opens at six. | La panadería abre a las seis.
bookstore | librería | I buy pens at the bookstore. | Compro bolígrafos en la librería.
butcher shop | carnicería | The butcher shop is on the corner. | La carnicería está en la esquina.
market | plaza de mercado | Fruit is cheap at the market. | La fruta es barata en la plaza de mercado.
mall | centro comercial | We meet at the mall. | Nos vemos en el centro comercial.
line | fila | The line is very long. | La fila es muy larga.
seller | vendedor | The seller is friendly. | El vendedor es amigable.
shopping cart | carrito de compras | The shopping cart is full. | El carrito de compras está lleno.
G At con lugares de actividad | Usa at para el punto donde pasa algo: at the bakery, at the bus stop, at home, at work.
E I am at the mall. | Estoy en el centro comercial.
E She is at home. | Ella está en casa.
M I am in the home. | I am at home. | Se dice at home, sin the.
L We meet at the mall. | We meet at the wall. | We eat at the mall.
D Una pareja hace mandados.
> Gloria: We need bread and meat. | Necesitamos pan y carne.
> Raúl: I can go to the bakery. | Yo puedo ir a la panadería.
> Gloria: OK, I go to the butcher shop. | Bien, yo voy a la carnicería.
> Raúl: See you at home! | ¡Nos vemos en casa!
? ¿Qué va a comprar Gloria? | Carne | Pan | Libros
O The line is very long | La fila es muy larga | are
O I am at the bus stop | Estoy en el paradero | is
Q Compras pan en… | the bakery | the bookstore | the butcher shop
Q Completa: She is ___ work. | at | in the | to
Q Esperas tu turno en la… | line | mall | market
Q Atiende a los clientes. | seller | bakery | cart

# a1-clothes2 | Más ropa | Decir qué lleva puesto alguien.
skirt | falda | Her skirt is long. | Su falda es larga.
sweater | saco | This sweater is warm. | Este saco es abrigado.
socks | medias | My socks are wet. | Mis medias están mojadas.
boots | botas | I wear boots in the rain. | Uso botas en la lluvia.
sandals | sandalias | I wear sandals at the beach. | Uso sandalias en la playa.
belt | cinturón | He needs a belt. | Él necesita un cinturón.
tie | corbata | My father wears a tie. | Mi padre usa corbata.
coat | abrigo | Take your coat, it is cold. | Lleva tu abrigo, hace frío.
G Is wearing: lo que llevas ahora | Para decir qué lleva puesto alguien ahora, usa am, is o are + wearing: She is wearing a skirt.
E He is wearing a tie. | Él lleva corbata.
E I am wearing boots. | Llevo botas.
M She is wear a coat. | She is wearing a coat. | Con is, el verbo lleva -ing.
L She is wearing a skirt. | She is wearing a shirt. | She is sharing a skirt.
D Dos personas se buscan en la estación.
> Ivy: I am at the station. Where are you? | Estoy en la estación. ¿Dónde estás?
> Rob: Near the door. I am wearing a gray coat. | Cerca de la puerta. Llevo un abrigo gris.
> Ivy: And black boots? | ¿Y botas negras?
> Rob: Yes, that’s me! | ¡Sí, soy yo!
? ¿Qué lleva puesto Rob? | Un abrigo y botas | Una corbata | Sandalias
O She is wearing a long skirt | Ella lleva una falda larga | wear
O My socks are wet | Mis medias están mojadas | is
Q Completa: He is ___ a tie. | wearing | wear | wears
Q Completa: They ___ wearing uniforms. | are | is | do
Q En la playa usas… | sandals | a coat | boots
Q Van dentro de los zapatos. | socks | belts | ties

# a1-accessories | Accesorios | Decir de quién es algo.
ring | anillo | Her ring is gold. | Su anillo es de oro.
earrings | aretes | I like your earrings. | Me gustan tus aretes.
necklace | collar | The necklace is a gift. | El collar es un regalo.
watch | reloj de pulsera | His watch is new. | Su reloj de pulsera es nuevo.
sunglasses | gafas de sol | Where are my sunglasses? | ¿Dónde están mis gafas de sol?
purse | cartera | Her purse is on the chair. | Su cartera está en la silla.
scarf | bufanda | I wear a scarf in winter. | Uso bufanda en invierno.
gloves | guantes | These gloves are small. | Estos guantes son pequeños.
G His y her | “Su” cambia según el dueño: his si es de él, her si es de ella. No importa el objeto: Ana and her watch, Pedro and his watch.
E Ana loves her ring. | Ana adora su anillo.
E Pedro wears his gloves. | Pedro usa sus guantes.
M Ana and his purse | Ana and her purse | La dueña es Ana: her.
L I like your earrings. | I like your rings. | I hear your earrings.
D En objetos perdidos.
> Clerk: Is this your purse? | ¿Es esta su cartera?
> Lady: No, my purse is brown. | No, mi cartera es café.
> Clerk: And these sunglasses? | ¿Y estas gafas de sol?
> Lady: Yes! They are mine. Thank you! | ¡Sí! Son mías. ¡Gracias!
? ¿Qué recupera la señora? | Las gafas de sol | La cartera | El anillo
O Where are my sunglasses | ¿Dónde están mis gafas de sol? | is
O I like your new watch | Me gusta tu reloj nuevo | news
Q Completa: Laura loves ___ necklace. (de ella) | her | his | she
Q Completa: Juan and ___ watch | his | her | he
Q Completa: These gloves ___ warm. | are | is | be
Q Lo usas en el cuello cuando hace frío. | scarf | ring | purse

# a1-opposites | Contrarios | Describir objetos.
big | grande | We have a big house. | Tenemos una casa grande.
small | pequeño | My room is small. | Mi cuarto es pequeño.
long | largo | It is a long street. | Es una calle larga.
heavy | pesado | This box is heavy. | Esta caja es pesada.
light | liviano | My new bag is light. | Mi bolso nuevo es liviano.
soft | suave | The towel is soft. | La toalla es suave.
hard | duro | This bread is hard. | Este pan está duro.
full | lleno | The glass is full. | El vaso está lleno.
G Not very para suavizar | Para decir algo sin ofender, usa not very: It is not very big suena mejor que it is small. También isn’t: It isn’t heavy.
E It isn’t very long. | No es muy largo.
E The bed is not very soft. | La cama no es muy suave.
M It no is heavy. | It is not heavy. | Not va después de is.
L This box is light. | This box is white. | This box is right.
D Se pasan de casa.
> Fay: Can you take this box? | ¿Puedes llevar esta caja?
> Gus: Oh, it is very heavy! | ¡Uy, está muy pesada!
> Fay: It is full of books. Take the small box. | Está llena de libros. Lleva la caja pequeña.
> Gus: Much better. This one is light. | Mucho mejor. Esta es liviana.
? ¿Por qué pesa la primera caja? | Tiene libros | Es muy larga | Está mojada
O The bed is not very soft | La cama no es muy suave | no
O We have a big house | Tenemos una casa grande | an
Q Lo contrario de heavy es… | light | hard | long
Q Lo contrario de soft es… | hard | full | small
Q ¿Cuál está bien? | It isn’t big. | It no is big. | It not big.
Q No cabe más. Está… | full | light | soft

# a1-colors2 | Más colores | Describir con colores y tonos.
yellow | amarillo | The sun is yellow. | El sol es amarillo.
pink | rosado | She has a pink bicycle. | Ella tiene una bicicleta rosada.
purple | morado | Grapes are purple. | Las uvas son moradas.
brown | café (color) | The horse is brown. | El caballo es café.
gray | gris | The sky is gray today. | El cielo está gris hoy.
gold | dorado | The star is gold. | La estrella es dorada.
favorite | favorito | Blue is my favorite color. | El azul es mi color favorito.
bright | brillante | I like bright colors. | Me gustan los colores brillantes.
G Light y dark con colores | Light blue es azul claro; dark blue, azul oscuro. El orden es tamaño y luego color: a big brown dog.
E a dark green car | un carro verde oscuro
E a small yellow bird | un pájaro amarillo pequeño
M a brown big dog | a big brown dog | Primero el tamaño y después el color.
L The bird is yellow. | The bed is yellow. | The bird is mellow.
D Escogen pintura para el cuarto.
> Zoe: What color do you want? | ¿Qué color quieres?
> Kai: Light blue. It is my favorite color. | Azul claro. Es mi color favorito.
> Zoe: And the door? | ¿Y la puerta?
> Kai: White or gray. | Blanca o gris.
? ¿De qué color quiere Kai el cuarto? | Azul claro | Gris | Azul oscuro
O It is a big brown dog | Es un perro café grande | an
O What is your favorite color | ¿Cuál es tu color favorito? | are
Q “Verde oscuro” se dice… | dark green | green dark | light green
Q El banano maduro es… | yellow | purple | gray
Q ¿Cuál tiene el orden correcto? | a small red car | a red small car | a car small red
Q Red + white = … | pink | brown | gold

# a1-rightnow | Ahora mismo | Contar lo que está pasando.
jump | saltar | The kids jump on the bed. | Los niños saltan en la cama.
throw | lanzar | Throw the ball to me! | ¡Lánzame el balón!
catch | atrapar | I can catch the ball. | Puedo atrapar el balón.
push | empujar | Push the door. | Empuja la puerta.
pull | halar | Pull the door, don’t push it. | Hala la puerta, no la empujes.
kick | patear | He can kick very hard. | Él puede patear muy duro.
right now | ahora mismo | I am working right now. | Estoy trabajando ahora mismo.
look at | mirar | Look at that dog! | ¡Mira ese perro!
G Presente continuo | Para lo que pasa ahora: am, is o are + verbo con -ing. I am eating. She is running. Para rutinas sigue el presente simple: I eat every day.
E They are jumping. | Están saltando.
E What are you doing? | ¿Qué estás haciendo?
M She running now. | She is running now. | Falta is: siempre van los dos.
L What are you doing? | What do you do? | Where are you going?
D Una llamada durante el partido.
> Eli: Hi! What are you doing? | ¡Hola! ¿Qué haces?
> Teo: I am watching the game. | Estoy viendo el partido.
> Eli: Who is winning? | ¿Quién va ganando?
> Teo: Colombia! They are playing very well. | ¡Colombia! Están jugando muy bien.
? ¿Qué está haciendo Teo? | Viendo el partido | Jugando fútbol | Durmiendo
O What are you doing | ¿Qué estás haciendo? | do
O She is running in the park | Ella está corriendo en el parque | run
Q Completa: I am ___ now. | working | work | works
Q Completa: They ___ playing. | are | is | do
Q ¿Cuál pasa ahora mismo? | He is eating. | He eats every day. | He likes to eat.
Q En la puerta dice PULL. Tú… | halas | empujas | cierras

# a1-talking | Hablar y expresarse | Usar me, him, her, them.
talk | conversar | I talk to my mother every day. | Converso con mi mamá todos los días.
laugh | reír | We laugh a lot. | Nos reímos mucho.
cry | llorar | Please don’t cry. | Por favor, no llores.
shout | gritar | Don’t shout, I can hear you. | No grites, te oigo.
say | decir | What does she say? | ¿Qué dice ella?
hug | abrazar | I want to hug my dad. | Quiero abrazar a mi papá.
kiss | besar | They kiss their baby. | Ellos besan a su bebé.
hear | oír | Can you hear me? | ¿Me oyes?
G Me, you, him, her, us, them | Después del verbo cambia la palabra: I pasa a me, he a him, she a her, we a us, they a them. I love him.
E Call me tonight. | Llámame esta noche.
E I know them. | Los conozco.
M I love he. | I love him. | Después del verbo, he se vuelve him.
L Can you hear me? | Can you help me? | Can you hear her?
D Mala señal en una videollamada.
> Gina: Can you hear me? | ¿Me oyes?
> Fred: Yes, but I can’t see you. | Sí, pero no te veo.
> Gina: And now? | ¿Y ahora?
> Fred: Now I can see you. Don’t laugh! | Ahora te veo. ¡No te rías!
? ¿Cuál era el problema? | Fred no la veía | Fred no la oía | Gina lloraba
O Can you hear me | ¿Me oyes? | I
O I talk to them every day | Converso con ellos todos los días | they
Q Completa: I love ___. (a ella) | her | she | hers
Q Completa: Call ___. (a nosotros) | us | we | our
Q Algo muy chistoso te hace… | laugh | cry | shout
Q Completa: I see ___. (a ellos) | them | they | their

# a1-actions | Dar y pedir | Pedir cosas y ofrecer ayuda.
give | dar | Give me the book, please. | Dame el libro, por favor.
put | poner | Put the bag on the chair. | Pon el bolso en la silla.
hold | sostener | Hold my hand. | Sostén mi mano.
touch | tocar | Don’t touch the stove! | ¡No toques la estufa!
show | mostrar | Show me your photos. | Muéstrame tus fotos.
need | necesitar | I need your help. | Necesito tu ayuda.
want | querer | They want a dog. | Quieren un perro.
look for | buscar | I look for my keys every day. | Busco mis llaves todos los días.
G Give me, show me | Primero la persona y luego la cosa: Give me the book. Show her the photo. Si la cosa va primero, usa to: Give the book to me.
E Show me the photo. | Muéstrame la foto.
E Give it to him. | Dáselo a él.
M Give to me the book. | Give me the book. | Si la persona va primero, no lleva to.
L Show me your photos. | Show me your phones. | Throw me your photos.
D En una tienda de celulares.
> Client: Can you show me that phone? | ¿Me muestra ese teléfono?
> Seller: Sure. You can hold it. | Claro. Puede sostenerlo.
> Client: It is nice, but I want a big one. | Es bonito, pero quiero uno grande.
> Seller: Let me show you another one. | Déjeme mostrarle otro.
? ¿Qué quiere el cliente? | Un teléfono grande | Uno barato | Uno pequeño
O Give me the book | Dame el libro | to
O Show her your new photos | Muéstrale tus fotos nuevas | she
Q Completa: Give ___ the pen. (a él) | him | he | his
Q ¿Cuál está bien? | Show me the photo. | Show to me the photo. | Show I the photo.
Q Algo quema. Dices… | Don’t touch it! | Hold it! | Give me it!
Q Perdiste algo. Lo… | look for | hold | show

# a1-senses | Los sentidos | Decir qué percibes.
use | usar | Use your eyes. | Usa tus ojos.
see | ver | I see a bird in the tree. | Veo un pájaro en el árbol.
smell | oler | I can smell coffee. | Huelo café.
taste | probar (sabor) | Taste this soup. | Prueba esta sopa.
think | pensar | I think in Spanish. | Pienso en español.
feel | sentir | I feel good today. | Hoy me siento bien.
like | gustar | I like your idea. | Me gusta tu idea.
idea | idea (ocurrencia) | That is a great idea. | Esa es una gran idea.
G Verbos que no llevan -ing | Like, want, need, know y understand casi nunca van con -ing: I want water, no “I am wanting water”.
E I like this song. | Me gusta esta canción.
E She wants tea now. | Ella quiere té ahora.
M I am liking this. | I like this. | Con like se usa el presente simple.
L I feel good today. | I feel cold today. | I fill good today.
D En la cocina de la abuela.
> Sam: Mmm, I can smell cake! | Mmm, ¡huele a torta!
> Grandma: Yes! Do you want to taste it? | ¡Sí! ¿Quieres probarla?
> Sam: It is delicious! | ¡Está deliciosa!
> Grandma: Your mother likes it too. | A tu mamá también le gusta.
? ¿Qué hace la abuela? | Una torta | Café | Sopa
O I feel very good today | Hoy me siento muy bien | am
O She wants tea now | Ella quiere té ahora | wanting
Q ¿Cuál está bien? | I need help. | I am needing help. | I needing help.
Q Con la nariz puedes… | smell | see | think
Q Completa: He ___ music. | likes | is liking | like
Q How do you feel? Respondes… | I feel good. | I am feel good. | I see good.

# a1-quantity | Cantidades | Hablar de poco y mucho.
some | algunos | I have some apples. | Tengo algunas manzanas.
any | alguno (en preguntas) | Do you have any eggs? | ¿Tienes huevos?
many | muchos | There are many people here. | Hay muchas personas aquí.
much | mucho (no se cuenta) | I don’t have much time. | No tengo mucho tiempo.
a lot of | un montón de | She has a lot of books. | Ella tiene un montón de libros.
a few | unos pocos | I have a few friends here. | Tengo unos pocos amigos aquí.
a little | un poco | I speak a little English. | Hablo un poco de inglés.
people | gente | The people here are kind. | La gente aquí es amable.
G Some y any | Some va en frases afirmativas: I have some milk. Any, en preguntas y negaciones: Do you have any milk? I don’t have any milk.
E There is some bread. | Hay algo de pan.
E There aren’t any eggs. | No hay huevos.
M I don’t have some money. | I don’t have any money. | En negativo se usa any.
L I speak a little English. | I speak little English. | I speak a lot of English.
D Revisan la nevera.
> Ema: Do we have any milk? | ¿Tenemos leche?
> Lucas: Yes, we have some milk, but there aren’t any eggs. | Sí, tenemos leche, pero no hay huevos.
> Ema: How many do we need? | ¿Cuántos necesitamos?
> Lucas: Only a few. | Solo unos pocos.
? ¿Qué falta? | Huevos | Leche | Pan
O Do you have any questions | ¿Tienes alguna pregunta? | some
O She has a lot of books | Ella tiene un montón de libros | much
Q Completa: I don’t have ___ friends here. | any | some | much
Q Completa: There is ___ juice in the fridge. | some | any | many
Q Completa: How ___ people? | many | much | any
Q Do you speak English? Respondes… | A little | A few | Many

# a1-containers | Empaques y porciones | Pedir la cantidad justa.
bottle | botella | A bottle of water, please. | Una botella de agua, por favor.
box | caja | The box is empty. | La caja está vacía.
jar | frasco | I need a jar of honey. | Necesito un frasco de miel.
slice | tajada | I want a slice of cake. | Quiero una tajada de torta.
dozen | docena | A dozen eggs, please. | Una docena de huevos, por favor.
pair | par | I need a pair of shoes. | Necesito un par de zapatos.
half | mitad | Give me half of the apple. | Dame la mitad de la manzana.
empty | vacío | My glass is empty. | Mi vaso está vacío.
G Pedir con Can I have…? | Es amable y sirve en todas partes: Can I have a bottle of water, please? También I’d like…
E Can I have a box? | ¿Me da una caja?
E I’d like a slice of pizza. | Quisiera una tajada de pizza.
M Give me a bottle water. | Can I have a bottle of water, please? | Falta of, y con can I have suenas amable.
L Can I have a slice of cake? | Can I have a slice of cheese? | Can I have a piece of cake?
D En una tienda de barrio.
> Shopkeeper: Hello! How can I help you? | ¡Hola! ¿En qué le ayudo?
> Mario: Can I have a dozen eggs, please? | ¿Me da una docena de huevos, por favor?
> Shopkeeper: Here you are. Anything else? | Aquí tiene. ¿Algo más?
> Mario: Yes, a bottle of oil. | Sí, una botella de aceite.
? ¿Cuántos huevos compra? | Doce | Diez | Seis
O I need a pair of shoes | Necesito un par de zapatos | an
O Can I have a bottle of water | ¿Me da una botella de agua? | has
Q A dozen es… | 12 | 10 | 20
Q Lo contrario de full es… | empty | half | heavy
Q Completa: a ___ of socks | pair | jar | slice
Q La forma más amable es… | Can I have some water, please? | Give me water. | I want water now.

# a1-this | Esto y aquello | Señalar cosas cerca y lejos.
this | este | This is my house. | Esta es mi casa.
that | ese | That is my car. | Ese es mi carro.
these | estos | These are my keys. | Estas son mis llaves.
those | esos | Those birds are beautiful. | Esos pájaros son hermosos.
here | aquí | Come here, please. | Ven aquí, por favor.
there | allá | The bank is there. | El banco está allá.
thing | cosa | What is this thing? | ¿Qué es esta cosa?
other | otro | I want the other one. | Quiero el otro.
G This, that, these, those | Cerca: this (uno), these (varios). Lejos: that (uno), those (varios). El verbo sigue el número: this is, these are.
E These shoes are new. | Estos zapatos son nuevos.
E Who is that man? | ¿Quién es ese hombre?
M This shoes are nice. | These shoes are nice. | Shoes es plural: these.
L These are my keys. | This is my key. | Those are my kids.
D En una zapatería.
> Pam: How much are these shoes? | ¿Cuánto cuestan estos zapatos?
> Clerk: Forty dollars. | Cuarenta dólares.
> Pam: And those boots over there? | ¿Y esas botas de allá?
> Clerk: Those are sixty. | Esas cuestan sesenta.
? ¿Cuánto cuestan las botas? | Sesenta dólares | Cuarenta dólares | Dieciséis dólares
O How much are these shoes | ¿Cuánto cuestan estos zapatos? | this
O Those birds are beautiful | Esos pájaros son hermosos | is
Q Tienes un libro en la mano: ___ is my book. | This | Those | These
Q Completa: ___ are my friends. | These | This | That
Q El plural de that es… | those | these | thats
Q Lo contrario de here es… | there | this | other

# a1-whose | De quién es | Decir a quién pertenece algo.
my | mi | My name is Carla. | Mi nombre es Carla.
your | tu | Is this your phone? | ¿Es este tu teléfono?
his | su (de él) | His car is blue. | Su carro es azul.
her | su (de ella) | Her name is Ana. | Su nombre es Ana.
our | nuestro | Our house is small. | Nuestra casa es pequeña.
their | su (de ellos) | Their son is five. | Su hijo tiene cinco años.
mine | mío | That bag is mine. | Ese bolso es mío.
whose | de quién | Whose jacket is this? | ¿De quién es esta chaqueta?
G My y mine | My va antes de la cosa: my bag. Mine va solo: It is mine. Igual pasa con your y yours, her y hers, our y ours.
E This is my pen. | Este es mi bolígrafo.
E This pen is mine. | Este bolígrafo es mío.
M This is mine bag. | This is my bag. | Antes de la cosa va my.
L Their house is big. | There is a big house. | Her house is big.
D Después de una reunión.
> Host: Whose jacket is this? | ¿De quién es esta chaqueta?
> Bea: It is not mine. Mine is green. | No es mía. La mía es verde.
> Host: Is it Tom’s? | ¿Es de Tom?
> Bea: Yes, it is his. | Sí, es de él.
? ¿De quién es la chaqueta? | De Tom | De Bea | Del anfitrión
O Whose jacket is this | ¿De quién es esta chaqueta? | who
O That blue bag is mine | Ese bolso azul es mío | my
Q Completa: It is ___ house. (de ellos) | their | they | them
Q Completa: The book is ___. (mío) | mine | my | me
Q Preguntas por el dueño: ___ is it? | Whose | Who | What
Q Completa: We love ___ dog. | our | we | us

# a1-nature | La naturaleza | Describir un paisaje.
tree | árbol | The tree is very tall. | El árbol es muy alto.
lake | lago | We swim in the lake. | Nadamos en el lago.
sea | mar | The sea is blue. | El mar es azul.
sky | cielo | The sky is clear today. | El cielo está despejado hoy.
sun | sol | The sun is hot. | El sol calienta.
cloud | nube | That cloud looks like a dog. | Esa nube parece un perro.
hill | colina | Their house is on a hill. | Su casa está en una colina.
grass | pasto | The cow eats grass. | La vaca come pasto.
G The con lo único | Lo que es único lleva the: the sun, the moon, the sky, the sea. La primera vez que hablas de algo usa a, y después the.
E I see a tree. The tree is old. | Veo un árbol. El árbol es viejo.
E Look at the sky! | ¡Mira el cielo!
M Sun is hot. | The sun is hot. | Solo hay un sol: the sun.
L The sea is blue. | The sky is blue. | The seat is blue.
D Una caminata por el campo.
> Dora: What a beautiful place! | ¡Qué lugar tan hermoso!
> Ned: Yes. Can you see the lake? | Sí. ¿Ves el lago?
> Dora: Where? | ¿Dónde?
> Ned: Behind those trees. | Detrás de esos árboles.
? ¿Dónde está el lago? | Detrás de los árboles | En la colina | Junto a la casa
O Look at the blue sky | Mira el cielo azul | a
O The cow is eating grass | La vaca está comiendo pasto | eats
Q Completa: ___ moon is white. | The | A | An
Q Sale de día y calienta. | sun | cloud | lake
Q Completa: I have a dog. ___ dog is old. | The | A | An
Q Es verde y está en el suelo. | grass | sky | sea

# a1-world | Países y banderas | Hablar de otros países.
Brazil | Brasil | Brazil is a big country. | Brasil es un país grande.
France | Francia | Paris is in France. | París está en Francia.
Germany | Alemania | My cousin lives in Germany. | Mi primo vive en Alemania.
Japan | Japón | Japan is very far. | Japón queda muy lejos.
England | Inglaterra | London is in England. | Londres está en Inglaterra.
language | idioma | English is a useful language. | El inglés es un idioma útil.
flag | bandera | Our flag is yellow, blue and red. | Nuestra bandera es amarilla, azul y roja.
map | mapa | Find Colombia on the map. | Encuentra Colombia en el mapa.
G País, nacionalidad e idioma | No son iguales y siempre van con mayúscula: Brazil, Brazilian; France, French; Japan, Japanese; Germany, German.
E She is from Japan. She is Japanese. | Es de Japón. Es japonesa.
E They speak French. | Ellos hablan francés.
M He is from French. | He is from France. | From va con el país, no con la nacionalidad.
L She is from Japan. | She is from Germany. | He is from Japan.
D En un hostal internacional.
> Hans: Hi, I am from Germany. | Hola, soy de Alemania.
> Lucía: Nice to meet you! Do you speak Spanish? | ¡Mucho gusto! ¿Hablas español?
> Hans: A little. I speak German and English. | Un poco. Hablo alemán e inglés.
> Lucía: Great, I need to practice my English. | Genial, necesito practicar mi inglés.
? ¿Qué quiere practicar Lucía? | Inglés | Alemán | Español
O My cousin lives in Germany | Mi primo vive en Alemania | live
O What languages do you speak | ¿Qué idiomas hablas? | does
Q En Francia hablan… | French | France | Frenchs
Q Una persona de Brasil es… | Brazilian | Brazil | Brasilish
Q Completa: He is ___ England. | from | of | the
Q Completa: She speaks ___. | Japanese | Japan | Japanish

# a1-weather2 | Más clima | Conversar sobre el tiempo.
storm | tormenta | There is a big storm. | Hay una gran tormenta.
fog | niebla | I can’t see, there is fog. | No veo, hay niebla.
warm | cálido | It is warm today. | Hoy está cálido.
cool | fresco | The nights are cool here. | Las noches son frescas aquí.
wet | mojado | My shoes are wet. | Mis zapatos están mojados.
dry | seco | The grass is dry. | El pasto está seco.
thunder | trueno | The dog is afraid of thunder. | El perro le teme al trueno.
rainbow | arcoíris | Look, a rainbow! | ¡Mira, un arcoíris!
G What’s the weather like? | Así se pregunta por el clima. Para lo que pasa ahora: It is raining. Para lo habitual: It rains a lot here.
E It is raining now. | Está lloviendo ahora.
E It rains in April. | Llueve en abril.
M How is the weather like? | What’s the weather like? | Con like se pregunta what, no how.
L What’s the weather like? | What’s the water like? | Where’s the leather?
D Llamada entre ciudades.
> Joy: What’s the weather like in Medellín? | ¿Cómo está el clima en Medellín?
> Iván: It is warm and sunny. And there? | Está cálido y soleado. ¿Y allá?
> Joy: Terrible! There is a storm. | ¡Terrible! Hay una tormenta.
> Iván: Stay home today! | ¡Quédate en casa hoy!
? ¿Cómo está el clima donde Joy? | Hay tormenta | Hace sol | Hay arcoíris
O It is raining right now | Está lloviendo ahora mismo | rains
O My shoes are wet | Mis zapatos están mojados | is
Q Completa: ___ the weather like? | What’s | How’s | Who’s
Q Lo contrario de wet es… | dry | warm | cool
Q Sale después de la lluvia, con sol. | rainbow | fog | thunder
Q Ves gotas en la ventana: It ___. | is raining | rain | raining

# a1-jobs2 | Más profesiones | Preguntar a qué se dedica alguien.
firefighter | bombero | A firefighter is very brave. | Un bombero es muy valiente.
chef | cocinero profesional | The chef makes great soup. | El cocinero hace una sopa genial.
lawyer | abogado | My sister is a lawyer. | Mi hermana es abogada.
singer | cantante | Shakira is a famous singer. | Shakira es una cantante famosa.
artist | artista | The artist paints flowers. | El artista pinta flores.
dentist | dentista | I go to the dentist twice a year. | Voy al dentista dos veces al año.
pilot | piloto | The pilot is on the plane. | El piloto está en el avión.
police officer | policía | Ask the police officer. | Pregúntale al policía.
G What do you do? | Es la forma normal de preguntar en qué trabaja alguien. Se responde con a o an: I’m a pilot. She’s an artist.
E What does he do? | ¿A qué se dedica él?
E He is a chef. | Es cocinero.
M She is lawyer. | She is a lawyer. | La profesión siempre lleva a o an.
L What do you do? | What are you doing? | How do you do it?
D En una fiesta.
> Nat: What do you do? | ¿A qué te dedicas?
> Omar: I am a chef. And you? | Soy cocinero. ¿Y tú?
> Nat: I am a lawyer, but I love cooking. | Soy abogada, pero me encanta cocinar.
> Omar: Then visit my restaurant! | ¡Entonces visita mi restaurante!
? ¿A qué se dedica Nat? | Es abogada | Es cocinera | Es cantante
O What does your sister do | ¿A qué se dedica tu hermana? | is
O My brother is a pilot | Mi hermano es piloto | an
Q What do you do? Respondes… | I am a dentist. | I am fine. | I am eating.
Q Completa: She is ___ artist. | an | a | the
Q Apaga incendios. | firefighter | lawyer | singer
Q Completa: What ___ he do? | does | do | is

# a1-devices | Celular y computador | Pedir el wifi y usar tu celular.
cell phone | celular | My cell phone is new. | Mi celular es nuevo.
app | aplicación | This app is free. | Esta aplicación es gratis.
charger | cargador | Do you have a charger? | ¿Tienes un cargador?
text message | mensaje de texto | Send me a text message. | Envíame un mensaje de texto.
website | página web | The website is in English. | La página web está en inglés.
keyboard | teclado | My keyboard is broken. | Mi teclado está dañado.
printer | impresora | The printer has no paper. | La impresora no tiene papel.
camera | cámara | This camera takes good photos. | Esta cámara toma buenas fotos.
G Can y could para pedir | Can I use your charger? es correcto. Could I use your charger? suena más amable, útil con desconocidos.
E Could I use your phone? | ¿Podría usar tu teléfono?
E Could you help me? | ¿Podría ayudarme?
M Could I to use your phone? | Could I use your phone? | Después de could el verbo va sin to.
L Do you have a charger? | Do you have a chair? | Do you have a church?
D En una cafetería.
> Gabi: Excuse me, what is the wifi password? | Disculpe, ¿cuál es la clave del wifi?
> Barista: It is on the wall. | Está en la pared.
> Gabi: Thanks. Could I use a charger? | Gracias. ¿Podría usar un cargador?
> Barista: Sure, here is one. | Claro, aquí hay uno.
? ¿Dónde está la clave? | En la pared | En la mesa | En el celular
O Could I use your phone | ¿Podría usar tu teléfono? | to
O The printer has no paper | La impresora no tiene papel | have
Q Completa: Could you ___ me? | help | to help | helping
Q No tienes batería. Necesitas… | a charger | a camera | a printer
Q Escribes en el computador con el… | keyboard | charger | website
Q La más amable es… | Could I use it? | I use it. | Give me it.

# a1-media | Noticias y entretenimiento | Decir qué ves y qué lees.
newspaper | periódico | My father reads the newspaper. | Mi padre lee el periódico.
magazine | revista | This magazine is about cars. | Esta revista es de carros.
channel | canal | Change the channel, please. | Cambia el canal, por favor.
cartoon | dibujos animados | My son watches a cartoon after school. | Mi hijo ve dibujos animados después del colegio.
concert | concierto | The concert is on Saturday. | El concierto es el sábado.
band | banda (de música) | This band is from Bogotá. | Esta banda es de Bogotá.
theater | teatro | We go to the theater. | Vamos al teatro.
interesting | interesante | The book is interesting. | El libro es interesante.
G How often…? | How often do you read? Se responde con frecuencia: every day, once a week, twice a month, never.
E How often do you watch TV? | ¿Cada cuánto ves televisión?
E Three times a week. | Tres veces a la semana.
M Three times to the week. | Three times a week. | Se dice a week, a month, a year.
L How often do you read? | How long do you read? | How often do you run?
D Una encuesta en la calle.
> Pollster: How often do you read the newspaper? | ¿Cada cuánto lee el periódico?
> Man: Never. I read the news on my phone. | Nunca. Leo las noticias en mi celular.
> Pollster: And magazines? | ¿Y revistas?
> Man: Once a month. | Una vez al mes.
? ¿Dónde lee las noticias? | En el celular | En el periódico | En una revista
O How often do you watch TV | ¿Cada cuánto ves televisión? | does
O This book is very interesting | Este libro es muy interesante | are
Q How often? Respondes… | Twice a week. | At seven. | In March.
Q Completa: once ___ month | a | the | to
Q Música en vivo: vas a un… | concert | cartoon | channel
Q Completa: How ___ do you cook? | often | many | old

# a1-celebrations | Fiestas y tradiciones | Felicitar y contar cómo celebras.
Christmas | Navidad | We eat together at Christmas. | Comemos juntos en Navidad.
New Year | Año Nuevo | Happy New Year! | ¡Feliz Año Nuevo!
holiday | festivo | Monday is a holiday. | El lunes es festivo.
candle | vela | Light the candle, please. | Enciende la vela, por favor.
balloon | globo | The balloon is red. | El globo es rojo.
fireworks | fuegos artificiales | The fireworks are at midnight. | Los fuegos artificiales son a medianoche.
celebrate | celebrar | We celebrate with music. | Celebramos con música.
tradition | tradición | It is a family tradition. | Es una tradición familiar.
G Felicitar | Happy se usa con casi todo: Happy birthday! Happy New Year! Con Navidad se dice Merry Christmas! Y para responder: Thank you, you too!
E Merry Christmas! | ¡Feliz Navidad!
E Happy birthday, Dad! | ¡Feliz cumpleaños, papá!
M Happy birthdays to you! | Happy birthday to you! | Birthday va en singular.
L Merry Christmas! | Mary, Chris is here! | Marry Chris, miss!
D Una amiga extranjera pregunta por diciembre.
> Holly: How do you celebrate Christmas in Colombia? | ¿Cómo celebran la Navidad en Colombia?
> Juan: On December 7th we light candles. | El 7 de diciembre encendemos velas.
> Holly: That is beautiful! | ¡Qué hermoso!
> Juan: Yes, and the family sings together. | Sí, y la familia canta junta.
? ¿Qué hacen el 7 de diciembre? | Encienden velas | Lanzan globos | Van al teatro
O We celebrate with our family | Celebramos con nuestra familia | celebrates
O The fireworks are at midnight | Los fuegos artificiales son a medianoche | is
Q El 25 de diciembre dices… | Merry Christmas! | Happy birthday! | Good night!
Q Happy New Year! Respondes… | Thank you, you too! | Yes, I am. | I am fine.
Q No se trabaja. Es… | a holiday | a weekday | a candle
Q Soplas velas en tu… | birthday | tradition | exam

# a1-hobbies | Pasatiempos | Hablar de lo que disfrutas.
hobby | pasatiempo | My hobby is painting. | Mi pasatiempo es pintar.
chess | ajedrez | My uncle plays chess. | Mi tío juega ajedrez.
gardening | jardinería | Gardening is relaxing. | La jardinería es relajante.
fishing | pesca | They go fishing on Sundays. | Van de pesca los domingos.
hiking | senderismo | We go hiking in the mountains. | Hacemos senderismo en las montañas.
painting | pintura | Painting is my passion. | La pintura es mi pasión.
collect | coleccionar | I collect old coins. | Colecciono monedas antiguas.
enjoy | disfrutar | I enjoy my free time. | Disfruto mi tiempo libre.
G Like y enjoy + -ing | Para actividades: I like cooking, I enjoy reading. Después de enjoy siempre va -ing. Con like también sirve to: I like to cook.
E She enjoys hiking. | Ella disfruta el senderismo.
E I like reading. | Me gusta leer.
M I enjoy to read. | I enjoy reading. | Enjoy siempre va con -ing.
L I enjoy fishing. | I enjoy finishing. | I enjoy fish.
D Se conocen en un club.
> Lara: What are your hobbies? | ¿Cuáles son tus pasatiempos?
> Dean: I enjoy hiking and I play chess. | Disfruto el senderismo y juego ajedrez.
> Lara: I love chess! Let’s play. | ¡Me encanta el ajedrez! Juguemos.
> Dean: Be careful, I am very good! | ¡Cuidado, soy muy bueno!
? ¿Qué van a hacer? | Jugar ajedrez | Ir a caminar | Pescar
O She enjoys reading at night | Ella disfruta leer por la noche | read
O What are your hobbies | ¿Cuáles son tus pasatiempos? | is
Q Completa: I enjoy ___. | dancing | dance | to dance
Q Se juega con un tablero. | chess | fishing | gardening
Q Completa: We go ___ in the mountains. | hiking | hike | to hiking
Q El plural de hobby es… | hobbies | hobbys | hobbyes
`;

const cells = (line) => line.split('|').map((cell) => cell.trim());

/** Convierte el texto de arriba en lecciones con el formato de englishA1.js. */
export function parseLessons(text) {
  const lessons = [];
  for (const line of text.split('\n').map((item) => item.trim()).filter(Boolean)) {
    const mark = /^(#|G|E|M|L|D|>|\?|O|Q) (.*)$/.exec(line);
    const lesson = lessons[lessons.length - 1];
    if (!mark) {
      lesson.vocab.push(cells(line));
      continue;
    }
    const data = cells(mark[2]);
    switch (mark[1]) {
      case '#': lessons.push({ id: data[0], title: data[1], goal: data[2], minutes: 8, vocab: [], order: [], quiz: [] }); break;
      case 'G': lesson.grammar = { title: data[0], body: data[1], examples: [] }; break;
      case 'E': lesson.grammar.examples.push(data); break;
      case 'M': lesson.grammar.mistake = data; break;
      case 'L': lesson.listen = data; break;
      case 'D': lesson.dialogue = { scene: mark[2], lines: [] }; break;
      case '>': {
        const cut = data[0].indexOf(':');
        lesson.dialogue.lines.push([data[0].slice(0, cut), data[0].slice(cut + 1).trim(), data[1]]);
        break;
      }
      case '?': lesson.dialogue.ask = data; break;
      case 'O': lesson.order.push(data); break;
      default: lesson.quiz.push(data);
    }
  }
  return lessons.map((lesson) => {
    const { vocab } = lesson;
    return {
      ...lesson,
      speak: lesson.listen[0],
      // Dos preguntas de vocabulario entre las escritas a mano.
      quiz: [
        lesson.quiz[0], lesson.quiz[1],
        [`¿Qué significa “${vocab[6][0]}”?`, vocab[6][1], vocab[2][1], vocab[4][1]],
        lesson.quiz[2],
        [`¿Cómo se dice “${vocab[3][1]}”?`, vocab[3][0], vocab[1][0], vocab[7][0]],
        lesson.quiz[3],
      ],
    };
  });
}

export const A1_EXTRA_LESSONS = parseLessons(TEXT);
