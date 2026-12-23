/**
 * Mini historias. Formato de texto:
 *   # id | nivel | título | título en español | portada | color
 *   dibujos (ver Art.jsx) | texto en inglés con [palabra=significado] | traducción      (una línea por página)
 *   ? pregunta | correcta | falsa | falsa                                (3 por historia)
 */
const TEXT = `
# lost-cat | A1 | The Lost Cat | El gato perdido | black-cat | sun
house black-cat | Ana has a small black cat. Its name is Moon. Moon [sleeps=duerme] on Ana’s bed every night. | Ana tiene un gato negro y pequeño. Se llama Moon. Moon duerme en la cama de Ana todas las noches.
bed i-ask | One morning, Ana wakes up. Moon is not on the bed. “Where are you, Moon?” she [asks=pregunta]. | Una mañana, Ana se despierta. Moon no está en la cama. “¿Dónde estás, Moon?”, pregunta.
sofa magnifier | Ana [looks=mira] under the sofa. She looks behind the door. She looks in the garden. No cat! | Ana mira debajo del sofá. Mira detrás de la puerta. Mira en el jardín. ¡No hay gato!
grandma cookie | Ana is sad. Her [neighbor=vecina], Mrs. Green, opens her window. “Ana, come here, please!” | Ana está triste. Su vecina, la señora Green, abre la ventana. “¡Ana, ven aquí, por favor!”
box black-cat cat | In Mrs. Green’s kitchen there is a box. In the box, there is Moon… and three [baby cats=gatitos]! | En la cocina de la señora Green hay una caja. En la caja está Moon… ¡y tres gatitos!
heart cat | “Moon is a [mother=mamá]!” says Ana. Now Ana has four cats, and she is very happy. | “¡Moon es mamá!”, dice Ana. Ahora Ana tiene cuatro gatos y está muy feliz.
? ¿Dónde está Moon? | En la casa de la vecina | Debajo del sofá | En el jardín
? ¿Por qué Moon no volvió a la cama? | Tuvo gatitos | Estaba enferma | Tenía miedo
? How many cats does Ana have now? | Four | Three | One

# big-umbrella | A1 | The Big Umbrella | La sombrilla grande | umbrella | brand
rain bus | It is Monday. It is raining. Leo is at the [bus stop=paradero]. He doesn’t have an umbrella. | Es lunes. Está lloviendo. Leo está en el paradero. No tiene sombrilla.
umbrella girl | A girl comes. She has a very big umbrella. “Do you want to [share=compartir]?” she asks. | Llega una niña. Tiene una sombrilla muy grande. “¿Quieres compartir?”, pregunta.
boy i-talk girl | “Thank you! I am Leo.” “I am Sara. I am [new=nueva] here.” They talk and laugh. | “¡Gracias! Soy Leo.” “Soy Sara. Soy nueva aquí.” Conversan y se ríen.
bus wave | The bus comes. Sara [runs=corre] to the bus. “Goodbye, Leo!” | Llega el bus. Sara corre al bus. “¡Adiós, Leo!”
umbrella hand | Leo looks at his hand. He has the umbrella! Sara [forgot=olvidó] it. | Leo mira su mano. ¡Tiene la sombrilla! Sara la olvidó.
sun umbrella boy | On Tuesday it is sunny, but Leo is at the bus stop with a big umbrella. Sara [smiles=sonríe]. Now they are friends. | El martes hace sol, pero Leo está en el paradero con una sombrilla grande. Sara sonríe. Ahora son amigos.
? ¿Cómo está el clima el lunes? | Lluvioso | Soleado | Con nieve
? ¿Quién olvida la sombrilla? | Sara | Leo | El conductor
? Why does Leo take the umbrella on Tuesday? | To give it to Sara | Because it is raining | To sell it

# grandpas-soup | A1 | Grandpa’s Soup | La sopa del abuelo | soup | ok
grandpa soup | Every Sunday, Grandpa cooks soup. It is the [best=mejor] soup in the world. | Todos los domingos, el abuelo hace sopa. Es la mejor sopa del mundo.
carrot potato corn | He puts carrots, potatoes and corn in a big [pot=olla]. “And a [secret=secreto],” he says. | Pone zanahorias, papas y maíz en una olla grande. “Y un secreto”, dice.
boy i-ask | “What is the secret, Grandpa?” asks Tomás. Grandpa smiles. “You need to [guess=adivinar].” | “¿Cuál es el secreto, abuelo?”, pregunta Tomás. El abuelo sonríe. “Tienes que adivinar.”
garlic salt honey | “Is it garlic?” “No.” “Is it salt?” “No.” “Is it honey?” “No!” Grandpa [laughs=ríe]. | “¿Es ajo?” “No.” “¿Es sal?” “No.” “¿Es miel?” “¡No!” El abuelo se ríe.
family table | The family sits at the table. Everybody eats, talks and laughs [together=juntos]. | La familia se sienta a la mesa. Todos comen, conversan y ríen juntos.
heart grandpa | “Now I know!” says Tomás. “The secret is the family.” Grandpa gives him a big [hug=abrazo]. | “¡Ya sé!”, dice Tomás. “El secreto es la familia.” El abuelo le da un gran abrazo.
? ¿Cuándo hace sopa el abuelo? | Los domingos | Todos los días | Los lunes
? ¿Qué lleva la sopa? | Papas y maíz | Pollo y arroz | Miel
? What is the secret? | The family | The garlic | The salt

# monkey-phone | A1 | The Monkey and the Phone | El mono y el celular | monkey | sky
tree phone | Julia is at the zoo. She wants to take a photo of a monkey. The monkey [looks at=mira] her phone. | Julia está en el zoológico. Quiere tomarle una foto a un mono. El mono mira su celular.
monkey wind | One, two, three… The monkey takes the phone and [climbs=trepa] a tree! | Uno, dos, tres… ¡El mono toma el celular y trepa a un árbol!
tree phone monkey | “My phone!” shouts Julia. The monkey is very high. It [plays=juega] with the phone. | “¡Mi celular!”, grita Julia. El mono está muy alto. Juega con el celular.
farmer banana | A zoo worker comes with a banana. “Monkeys like to [trade=intercambiar],” she says. | Llega una empleada del zoológico con un banano. “A los monos les gusta intercambiar”, dice.
banana i-swap phone | She shows the banana. The monkey comes down, takes the banana and [gives=da] the phone to Julia. | Muestra el banano. El mono baja, toma el banano y le da el celular a Julia.
selfie monkey | Julia opens her photos. There are twenty photos… of the monkey’s [face=cara]! | Julia abre sus fotos. Hay veinte fotos… ¡de la cara del mono!
? ¿Qué toma el mono? | El celular | El bolso | La cámara
? ¿Cómo recuperan el celular? | Con un banano | Trepando el árbol | Gritando
? What is in the phone? | Photos of the monkey | Photos of Julia | Nothing

# wrong-suitcase | A2 | The Wrong Suitcase | La maleta equivocada | suitcase | brand
plane suitcase | Last summer, Mark flew to Cartagena. He was tired, so he took the first black suitcase he saw and [left=salió de] the airport. | El verano pasado, Mark voló a Cartagena. Estaba cansado, así que tomó la primera maleta negra que vio y salió del aeropuerto.
hotel dress | At the hotel, he opened the suitcase. There were dresses, red shoes and a [wedding=boda] cake box! It wasn’t his suitcase. | En el hotel abrió la maleta. ¡Había vestidos, zapatos rojos y una caja de torta de boda! No era su maleta.
telephone i-talk | He found a phone number and called. A woman answered. She was [crying=llorando]. “My sister’s wedding is in two hours!” | Encontró un número y llamó. Contestó una mujer. Estaba llorando. “¡La boda de mi hermana es en dos horas!”
taxi wind | Mark took a taxi across the city. The traffic was terrible, so he got out and [ran=corrió] the last five streets. | Mark tomó un taxi por la ciudad. El tráfico era terrible, así que se bajó y corrió las últimas cinco calles.
church bride | He arrived just [on time=a tiempo]. The bride hugged him, and everybody clapped. | Llegó justo a tiempo. La novia lo abrazó y todos aplaudieron.
dancer party | They invited him to the party. He danced all night, in his old [travel=viaje] clothes. It was the best day of his trip. | Lo invitaron a la fiesta. Bailó toda la noche con su ropa vieja de viaje. Fue el mejor día del viaje.
? ¿Por qué tomó la maleta equivocada? | Estaba cansado | Quería robarla | Era roja
? ¿Qué hizo cuando había tráfico? | Corrió | Volvió al hotel | Llamó a la policía
? How did the day end for Mark? | At a party | At the airport | At the hospital

# night-guard | A2 | The Night Guard | El vigilante nocturno | flashlight | sky
moon museum | Hugo worked at night in a small museum. Nothing ever [happened=pasaba]. He drank coffee and read the newspaper. | Hugo trabajaba de noche en un museo pequeño. Nunca pasaba nada. Tomaba café y leía el periódico.
footprints i-sound | One night, he heard [footsteps=pasos] on the second floor. He took his flashlight and went up slowly. | Una noche oyó pasos en el segundo piso. Tomó su linterna y subió despacio.
picture i-ask | A painting was on the floor. “Who is there?” he shouted. [Nobody=nadie] answered. | Había un cuadro en el piso. “¿Quién está ahí?”, gritó. Nadie respondió.
window wind | A window was open. The wind moved the curtains like a [ghost=fantasma]. Hugo’s hands were cold. | Una ventana estaba abierta. El viento movía las cortinas como un fantasma. Hugo tenía las manos frías.
owl wind | Then something flew over his head. It was an owl! It was more [scared=asustado] than Hugo. | Entonces algo voló sobre su cabeza. ¡Era un búho! Estaba más asustado que Hugo.
owl coffee | Hugo opened the window and waited. Now, every night, the owl [comes back=vuelve], and Hugo is not alone anymore. | Hugo abrió la ventana y esperó. Ahora, todas las noches, el búho vuelve, y Hugo ya no está solo.
? ¿Dónde trabajaba Hugo? | En un museo | En un banco | En un hotel
? ¿Qué hacía ruido? | Un búho | Un ladrón | Un fantasma
? Why is Hugo happy now? | He has company | He has a new job | He sleeps at night

# first-marathon | A2 | The Last Runner | El último corredor | runner | ok
runner shoe | Marta started running because her doctor told her to do more exercise. At first, she couldn’t run for one [minute=minuto]. | Marta empezó a correr porque su médico le dijo que hiciera más ejercicio. Al principio no podía correr ni un minuto.
calendar arm | She ran every morning for a year. It was [harder=más difícil] in winter, but she never stopped. | Corrió todas las mañanas durante un año. Era más difícil en invierno, pero nunca paró.
finish man | Finally, the day of the [race=carrera] came. There were thousands of people, and all of them looked faster than her. | Por fin llegó el día de la carrera. Había miles de personas, y todas parecían más rápidas que ella.
rain leg | After two hours, it started to rain and her leg hurt. She wanted to [give up=rendirse]. | Después de dos horas empezó a llover y le dolía la pierna. Quería rendirse.
grandpa runner | Then she saw an old man next to her. “I am eighty,” he said. “Let’s [finish=terminar] together.” | Entonces vio a un señor mayor a su lado. “Tengo ochenta”, dijo. “Terminemos juntos.”
medal heart | They were the last two runners. Nobody was at the finish line, [except=excepto] their families. For Marta, that was enough. | Fueron los últimos dos corredores. No había nadie en la meta, excepto sus familias. Para Marta, eso bastaba.
? ¿Por qué empezó a correr? | Por consejo médico | Para ganar dinero | Por su hijo
? ¿Qué pasó tras dos horas? | Llovió y le dolía la pierna | Se perdió | Ganó la carrera
? Who helped Marta finish? | An old man | Her doctor | Her sister

# job-interview | B1 | The Interview | La entrevista | briefcase | sun
shirt alarm | Daniela had been looking for a job for months. The night before the interview, she couldn’t sleep, so she [prepared=preparó] an answer for every possible question. | Daniela llevaba meses buscando trabajo. La noche antes de la entrevista no podía dormir, así que preparó una respuesta para cada pregunta posible.
elevator i-ask | In the morning, the elevator got [stuck=atascado] between two floors. A man in old jeans was in there with her, holding a toolbox. | Por la mañana, el ascensor se atascó entre dos pisos. Con ella había un hombre de jeans viejos con una caja de herramientas.
wrench i-talk | “If I miss this interview, I’ll never get another [chance=oportunidad],” she said. He gave her some water and asked about her life. | “Si pierdo esta entrevista, nunca tendré otra oportunidad”, dijo. Él le dio agua y le preguntó por su vida.
woman i-talk | She told him about her mistakes, her family and the project she was most [proud of=orgullosa de]. She forgot to be nervous. | Ella le habló de sus errores, de su familia y del proyecto del que estaba más orgullosa. Se le olvidaron los nervios.
door man | Forty minutes later, the doors opened. A secretary ran toward them. “Mr. Ortiz! Everyone has been waiting for you, [sir=señor]!” | Cuarenta minutos después se abrieron las puertas. Una secretaria corrió hacia ellos. “¡Señor Ortiz! ¡Todos lo están esperando, señor!”
handshake elevator | The man smiled at Daniela. “I own the company, and I also fix the elevator. By the way, that was your interview. You start [on Monday=el lunes].” | El hombre le sonrió a Daniela. “Soy el dueño de la empresa y también arreglo el ascensor. Por cierto, esa fue tu entrevista. Empiezas el lunes.”
? ¿Qué pasó en el ascensor? | Se atascó | Se cayó | Olvidaron un piso
? ¿Quién era el hombre? | El dueño | Un ladrón | Otro candidato
? Why did Daniela do well? | She was herself | She remembered her answers | She fixed the elevator

# letter-attic | B1 | The Letter in the Attic | La carta en el ático | envelope | brand
attic box | While Andrés was cleaning his grandmother’s attic, he found a letter that had never been [opened=abierta]. It was dated 1962. | Mientras Andrés limpiaba el ático de su abuela, encontró una carta que nunca se había abierto. Tenía fecha de 1962.
envelope candle | He knew he shouldn’t read it, but he was too [curious=curioso]. “Dear Elena,” it began, “if you still love me, meet me at the station on Friday.” | Sabía que no debía leerla, pero tenía mucha curiosidad. “Querida Elena”, empezaba, “si todavía me amas, nos vemos en la estación el viernes.”
grandma heart | When he showed it to his grandmother, she [went quiet=se quedó callada]. “I thought he had left without saying goodbye,” she whispered. | Cuando se la mostró a su abuela, ella se quedó callada. “Pensé que se había ido sin despedirse”, susurró.
laptop magnifier | That night Andrés searched the name online. The man was alive, he was a [widower=viudo], and he lived only two hours away. | Esa noche Andrés buscó el nombre en internet. El hombre estaba vivo, era viudo y vivía a solo dos horas.
station rose | On Friday, an old man was waiting at the station with a flower. “You’re [late=tarde],” he said. “Sixty-four years.” | El viernes, un anciano esperaba en la estación con una flor. “Llegas tarde”, dijo. “Sesenta y cuatro años.”
coffee heart | Elena laughed for the first time in months. “The mail,” she said, “used to be very [slow=lento].” | Elena se rió por primera vez en meses. “El correo”, dijo, “era muy lento.”
? ¿Qué decía la carta? | Que se vieran en la estación | Que él se casaba | Que necesitaba dinero
? ¿Qué creía la abuela? | Que él se fue sin despedirse | Que él había muerto | Que la carta era falsa
? What did Andrés do? | He searched for the man | He burned the letter | He kept it secret

# island-power | B1 | The Island Without Power | La isla sin luz | island | ok
island storm | When the storm hit the island, the power went out. “It will be back in an hour,” said the hotel [manager=gerente]. It wasn’t. | Cuando la tormenta golpeó la isla, se fue la luz. “Volverá en una hora”, dijo el gerente del hotel. No fue así.
no-phone i-talk | The guests complained about everything: no wifi, no air conditioning, no cold [drinks=bebidas]. A businessman wanted his money back. | Los huéspedes se quejaban de todo: sin wifi, sin aire acondicionado, sin bebidas frías. Un empresario quería su dinero de vuelta.
fishing fire | On the second day, the cook asked for help. If nobody went fishing, there would be no dinner. The businessman [offered=se ofreció] to go. | El segundo día, el cocinero pidió ayuda. Si nadie iba a pescar, no habría cena. El empresario se ofreció a ir.
fish party | He came back wet, tired and with one tiny fish, but everyone [cheered=aplaudió con gritos]. They cooked together on the beach. | Volvió mojado, cansado y con un pescado diminuto, pero todos lo celebraron. Cocinaron juntos en la playa.
night-sky guitar | That night there were more stars than anyone had ever seen. Someone played the guitar, and [strangers=desconocidos] became friends. | Esa noche había más estrellas de las que nadie había visto. Alguien tocó la guitarra y los desconocidos se hicieron amigos.
bulb moon | On the third night, the lights came back. There was a long silence. Then the businessman [stood up=se levantó] and turned them off. | La tercera noche volvió la luz. Hubo un largo silencio. Entonces el empresario se levantó y la apagó.
? ¿Por qué se fue la luz? | Por una tormenta | Por no pagar | Por un incendio
? ¿Qué hizo el empresario el segundo día? | Fue a pescar | Se fue de la isla | Arregló la luz
? Why did he turn the lights off? | He enjoyed the nights without them | They were too expensive | He was going to sleep

# second-violin | B2 | The Second Violin | El segundo violín | violin | sky
violin score | For nineteen years, Irene had played second violin. Nobody in the audience knew her name, and she had [convinced herself=se había convencido de] that it didn’t matter. | Durante diecinueve años, Irene había tocado el segundo violín. Nadie en el público sabía su nombre, y ella se había convencido de que no importaba.
microphone phone | An hour before the final concert, the soloist lost her voice and, strangely enough, her [nerve=valor]. “I can’t go out there,” she admitted. | Una hora antes del concierto final, la solista perdió la voz y, curiosamente, también el valor. “No puedo salir”, admitió.
score i-ask | The conductor scanned the room in silence. What he needed was someone who knew every single note [by heart=de memoria]. His eyes stopped on Irene. | El director recorrió la sala en silencio. Lo que necesitaba era alguien que se supiera cada nota de memoria. Sus ojos se detuvieron en Irene.
star violin | No sooner had she stepped into the light than her hands began to [shake=temblar]. She closed her eyes and imagined her kitchen, where she had practiced the piece for years. | Apenas dio un paso hacia la luz, sus manos empezaron a temblar. Cerró los ojos e imaginó su cocina, donde había practicado la pieza durante años.
clap bouquet | When the last note [faded=se desvaneció], there was no sound at all. Then the entire theater rose to its feet. | Cuando la última nota se desvaneció, no hubo ningún sonido. Luego todo el teatro se puso de pie.
violin heart | They offered her the soloist’s position. To everyone’s surprise, she [turned it down=lo rechazó]. “Someone,” she said, “has to hold the music together.” | Le ofrecieron el puesto de solista. Para sorpresa de todos, lo rechazó. “Alguien”, dijo, “tiene que sostener la música.”
? ¿Por qué Irene pudo reemplazar a la solista? | Se sabía la pieza de memoria | Era amiga del director | Era la única violinista
? ¿Qué imaginó para calmarse? | Su cocina | El mar | A su madre
? Why did she turn down the position? | She valued her own role | She was afraid of the audience | She wanted more money

# honest-machine | B2 | The Honest Machine | La máquina honesta | robot | sun
city robot | The city installed a machine that could detect lies. Politicians praised it, [as long as=siempre que] it was used on someone else. | La ciudad instaló una máquina que detectaba mentiras. Los políticos la elogiaban, siempre que se usara con otros.
chart i-talk | Within a week, three marriages, two contracts and an entire [campaign=campaña] had collapsed. People stopped talking near it altogether. | En una semana se derrumbaron tres matrimonios, dos contratos y una campaña entera. La gente dejó por completo de hablar cerca de ella.
girl palette | One afternoon, a little girl held up a drawing for her father. “It’s wonderful,” he said. The machine [beeped=pitó]. | Una tarde, una niña le mostró un dibujo a su papá. “Es maravilloso”, dijo él. La máquina pitó.
picture i-ask | The square went silent. The girl looked at the drawing, then at him. “So you were being [kind=amable],” she concluded. The machine did not beep. | La plaza quedó en silencio. La niña miró el dibujo y luego a él. “Entonces estabas siendo amable”, concluyó. La máquina no pitó.
wrench city | The engineer who had built it was [among=entre] the crowd. She had spent ten years teaching it the difference between true and false. | La ingeniera que la había construido estaba entre la gente. Había pasado diez años enseñándole la diferencia entre verdadero y falso.
moon plug | That night she unplugged it. Had anyone asked, she would have said it was [broken=dañada]. It would have been her first lie in years. | Esa noche la desconectó. Si alguien hubiera preguntado, habría dicho que estaba dañada. Habría sido su primera mentira en años.
? ¿Qué pasó en la primera semana? | Se rompieron relaciones y contratos | Nadie la usó | Bajaron los impuestos
? ¿Qué entendió la niña? | Que su papá quiso ser amable | Que dibujaba muy bien | Que la máquina fallaba
? Why did the engineer unplug it? | Truth without kindness did harm | It was too expensive | It had stopped working
`;

const COLORS = ['sun', 'brand', 'ok', 'sky'];

function parse(text) {
  const stories = [];
  for (const line of text.split('\n').map((item) => item.trim()).filter(Boolean)) {
    const story = stories[stories.length - 1];
    if (line.startsWith('# ')) {
      const [id, level, title, titleEs, cover, color] = line.slice(2).split('|').map((cell) => cell.trim());
      stories.push({ id, level, title, titleEs, cover, color: COLORS.includes(color) ? color : 'sun', pages: [], quiz: [] });
    } else if (line.startsWith('? ')) {
      const [q, answer, ...wrong] = line.slice(2).split('|').map((cell) => cell.trim());
      // La correcta cambia de lugar según la pregunta.
      const options = [answer, ...wrong];
      const shift = (story.id.length + story.quiz.length) % 3;
      story.quiz.push({ q, answer, options: [...options.slice(shift), ...options.slice(0, shift)] });
    } else {
      const [art, en, es] = line.split('|').map((cell) => cell.trim());
      const parts = en.split(/(\[[^\]]+\])/).filter(Boolean).map((part) => {
        const word = /^\[(.+)=(.+)\]$/.exec(part);
        return word ? { text: word[1], es: word[2] } : { text: part };
      });
      story.pages.push({ art, parts, en: parts.map((part) => part.text).join(''), es });
    }
  }
  return stories;
}

export const STORIES = parse(TEXT);
export const storyById = (id) => STORIES.find((story) => story.id === id) || null;
export const storyWords = (story) => story.pages.flatMap((page) => page.parts.filter((part) => part.es));
