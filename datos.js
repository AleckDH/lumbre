'use strict';
// Contenido de Lumbre: textos, misiones sugeridas, rutinas y desbloqueos.
// Textos en español neutro, con "tú" y sin marcar género.

const ATRIBUTOS = {
  fuerza: { nombre: 'Fuerza', que: 'Mover el cuerpo', color: '--fuerza' },
  cuidado: { nombre: 'Cuidado', que: 'Tratarte bien', color: '--cuidado' },
  calma: { nombre: 'Calma', que: 'Descansar y respirar', color: '--calma' },
  chispa: { nombre: 'Chispa', que: 'Curiosidad, orden y gente', color: '--chispa' },
};

const ESFUERZO = { 1: { nombre: 'Ligera', xp: 10 }, 2: { nombre: 'Media', xp: 15 }, 3: { nombre: 'Grande', xp: 25 } };

const COMPANIA = {
  zorro: { nombre: 'Brasa', especie: 'Zorro' },
  gato: { nombre: 'Hollín', especie: 'Gato' },
  buho: { nombre: 'Pavesa', especie: 'Búho' },
};

const TODOS = [0, 1, 2, 3, 4, 5, 6];
// on: viene marcada al empezar. guia: abre una rutina guiada de ese tipo.
const SUGERIDAS = [
  { name: 'Lavarme los dientes (mañana)', mini: 'Cepillarlos 30 segundos', attr: 'cuidado', eff: 1, time: '08:30', on: 1 },
  { name: 'Beber agua', mini: 'Tres sorbos', attr: 'cuidado', eff: 1, time: '11:00', on: 1 },
  { name: 'Mover el cuerpo', mini: 'Estirar los brazos un minuto', attr: 'fuerza', eff: 3, time: '18:00', guia: 'mover', on: 1 },
  { name: 'Ducharme', mini: 'Lavarme la cara', attr: 'cuidado', eff: 2, time: '20:00', on: 1 },
  { name: 'Lavarme los dientes (noche)', mini: 'Cepillarlos 30 segundos', attr: 'cuidado', eff: 1, time: '22:00', on: 1 },
  { name: 'Comer algo que me haga bien', mini: 'Una fruta o lo que haya', attr: 'cuidado', eff: 2, time: '14:00' },
  { name: 'Cuidar mi piel', mini: 'Solo la crema', attr: 'cuidado', eff: 1, time: '21:30' },
  { name: 'Caminar 15 minutos', mini: 'Caminar 3 minutos', attr: 'fuerza', eff: 2, time: '17:00' },
  { name: 'Respirar con calma', mini: 'Tres respiraciones lentas', attr: 'calma', eff: 1, time: '16:00', guia: 'calma' },
  { name: 'Acostarme a mi hora', mini: 'Dejar el teléfono 10 minutos antes', attr: 'calma', eff: 2, time: '23:00' },
  { name: 'Ordenar un rincón', mini: 'Guardar tres cosas', attr: 'chispa', eff: 2, time: '12:00' },
  { name: 'Leer unas páginas', mini: 'Una sola página', attr: 'chispa', eff: 1, time: '21:00' },
  { name: 'Hablar con alguien que quiero', mini: 'Mandar un mensaje', attr: 'chispa', eff: 1, time: '19:00' },
];

const RUTINAS = [
  { id: 'despertar', tipo: 'mover', nombre: 'Despertar suave', nota: 'De pie, sin saltos', pasos: [
    ['Marcha en el sitio', 40, 'Levanta las rodillas a un ritmo cómodo.'],
    ['Círculos de hombros', 30, 'Grandes y lentos, hacia atrás.'],
    ['Brazos al cielo', 30, 'Estírate como si acabaras de despertar.'],
    ['Inclinación lateral', 40, 'Una mano arriba, cambia de lado a la mitad.'],
    ['Talones arriba', 40, 'Sube a las puntas y baja despacio.'],
    ['Sacude todo', 30, 'Brazos, piernas, hombros. Suelta.'] ] },
  { id: 'cuerpo', tipo: 'mover', nombre: 'Cuerpo completo', nota: 'Sin equipo', pasos: [
    ['Marcha en el sitio', 45, 'Para entrar en calor.'],
    ['Sentadillas', 40, 'Baja hasta donde te resulte cómodo. Una silla detrás ayuda.'],
    ['Descanso', 20, 'Respira y toma agua.'],
    ['Flexiones en la pared', 40, 'Manos a la altura del pecho, cuerpo recto.'],
    ['Descanso', 20, 'Afloja los hombros.'],
    ['Puente de cadera', 40, 'Boca arriba, sube la cadera y aprieta un segundo.'],
    ['Descanso', 20, 'Ya pasaste la mitad.'],
    ['Plancha', 25, 'Con las rodillas apoyadas también vale.'],
    ['Descanso', 20, 'Suelta el abdomen.'],
    ['Zancadas hacia atrás', 40, 'Alterna las piernas. Apóyate si lo necesitas.'],
    ['Marcha lenta', 40, 'Baja el ritmo poco a poco.'],
    ['Estira y respira', 40, 'Brazos arriba al tomar aire, abajo al soltarlo.'] ] },
  { id: 'silla', tipo: 'mover', nombre: 'Desde la silla', nota: 'Sin levantarte', pasos: [
    ['Marcha sentada', 40, 'Levanta un pie y luego el otro.'],
    ['Extiende las piernas', 40, 'Una cada vez, sostén un segundo arriba.'],
    ['Puños al frente', 40, 'Golpea el aire, suave o fuerte.'],
    ['Giro de torso', 40, 'Mira hacia un lado, vuelve y cambia.'],
    ['Abre el pecho', 30, 'Manos atrás, hombros lejos de las orejas.'],
    ['Cuello largo', 30, 'Oreja al hombro. Cambia a la mitad.'] ] },
  { id: 'baile', tipo: 'mover', nombre: 'Una canción', nota: 'Pon la que quieras', pasos: [
    ['Solo los hombros', 40, 'Empieza pequeño.'],
    ['Suma la cadera', 50, 'Nadie está mirando.'],
    ['Todo el cuerpo', 70, 'Como te salga. No hay pasos correctos.'],
    ['Final dramático', 20, 'Elige tu pose.'] ] },
  { id: 'estirar', tipo: 'mover', nombre: 'Estirar', nota: 'Para soltar tensión', pasos: [
    ['Cuello', 40, 'Oreja al hombro, cambia a la mitad.'],
    ['Espalda de gato', 45, 'A cuatro apoyos, arquea y redondea.'],
    ['Postura del niño', 45, 'Cadera a los talones, brazos al frente.'],
    ['Piernas', 60, 'En el suelo o en una silla, inclínate hacia un pie. Cambia a la mitad.'],
    ['Suelta', 40, 'Boca arriba, sin hacer nada.'] ] },
  { id: 'respirar', tipo: 'calma', nombre: 'Respirar junto al fuego', nota: 'Toma aire en 4, suelta en 6', respirar: true, pasos: [
    ['Respira', 120, 'Sigue el círculo. Si te distraes, vuelve sin más.'] ] },
];

// Lo que aparece en el claro del bosque al subir de nivel.
const DESBLOQUEOS = [
  [2, 'bufanda', 'Una bufanda para tu compañía'],
  [3, 'tienda', 'Una tienda para dormir'],
  [4, 'flores', 'Flores alrededor del fuego'],
  [6, 'faroles', 'Faroles entre los árboles'],
  [8, 'gorro', 'Un gorro para tu compañía'],
  [10, 'cabana', 'Una cabaña con luz en la ventana'],
  [13, 'barca', 'Una barca en el lago'],
  [16, 'corona', 'Una corona de flores'],
  [20, 'globo', 'Un globo aerostático'],
  [25, 'aurora', 'Una aurora sobre el bosque'],
];

const CRIATURAS = [
  ['La Niebla del Sillón', 'Te susurra que ya te levantarás luego.'],
  ['El Duende Cinco Minutos Más', 'Colecciona alarmas pospuestas.'],
  ['La Sombra Todo o Nada', 'No soporta las cosas hechas a medias. Por eso las versiones mini le duelen.'],
  ['El Gruñón del Mañana', 'Todo lo deja para un día que nunca llega.'],
  ['La Nube Pesada', 'Se sienta encima. Se va con pasos pequeños.'],
  ['El Pulpo de la Pantalla', 'Ocho brazos y todos sostienen un teléfono.'],
];

const FRASES = {
  primera: ['El fuego está encendido, {n}. Lo encendiste tú.', 'Aquí empieza el claro, {n}. Elige una misión, la que sea.'],
  manana: ['Buenos días, {n}. ¿Con cuál empezamos?', 'Ya hay luz, {n}. Una cosa pequeña y el día arranca.', 'Guardé calor de anoche para ti. Vamos con la primera.', 'No hace falta tener ganas para empezar, {n}. Solo empezar.'],
  tarde: ['Buenas tardes, {n}. Todavía queda mucho día.', '¿Una misión corta antes de seguir con lo tuyo?', 'Me alegra verte, {n}. ¿Qué te haría bien ahora?', 'Si la mañana no salió como querías, la tarde no se enteró.'],
  noche: ['Buenas noches, {n}. Lo que hayas hecho hoy cuenta.', 'Una última cosa por ti y a descansar.', 'El fuego está tranquilo. ¿Cerramos el día con algo pequeño?', 'Aunque hoy fuera solo una misión, sería una más.'],
  vuelta: ['¡Volviste, {n}! Dejé las brasas encendidas.', 'Qué bueno verte, {n}. No perdiste nada: todo sigue aquí.', 'Te guardé el sitio junto al fuego. Empecemos con una sola.'],
  baja: ['Hoy vamos con las versiones mini. Valen lo mismo.', 'Con poquita energía también se cuida un fuego. Una ramita basta.', 'Hoy no hay que rendir, {n}. Elige la más fácil y ya.', 'Gracias por venir aun así. Eso ya fue algo.'],
  alta: ['¡Se nota! Aprovechemos ese viento.', 'Con esa energía este bosque se queda corto.', '¿Empezamos por la grande?'],
  normal: ['Un día normal es un buen día para cuidarte.', 'Perfecto. Paso a paso.'],
  cuidado: ['Eso fue cariño del bueno.', 'Tu cuerpo te lo agradece. Yo también.', 'Cuidarte también es una hazaña, {n}.', 'Hecho. Una cosa menos en la cabeza.'],
  fuerza: ['¡Eso! ¿Sentiste cómo subió la llama?', 'Te moviste. Eso ya nadie te lo quita.', '¡Bien ahí, {n}! El bosque tembló un poquito.', 'Hoy tu cuerpo ganó un punto. Tú también.'],
  calma: ['Así. Sin prisa.', 'Hasta los grillos bajaron la voz.', 'Descansar también es avanzar, {n}.'],
  chispa: ['Mira cómo saltan las chispas.', 'Una cosa más en su sitio.', 'Me gusta cuando haces eso, {n}.'],
  mini: ['Mini, pero hecha.', 'Eso cuenta. De verdad que cuenta.', 'Lo pequeño hecho le gana a lo grande pendiente.'],
  todo: ['¡Todas, {n}! Hoy el fuego se ve desde la montaña.', 'No queda ni una. Siéntate conmigo, te lo ganaste.', 'Día completo. Estoy dando vueltas de la emoción.'],
  toque: ['¡Ey! Eso hace cosquillas.', 'Estoy aquí, {n}.', '¿Ya tomaste agua? Yo ya.', 'Me gusta este sitio. Lo hiciste tú.', 'No tienes que hacerlo perfecto. Yo una vez me tropecé con mi propia cola.', 'Confío en ti, incluso los martes.'],
  dificil: ['Llevas varios días con poquita energía, {n}. ¿Se lo contaste a alguien de confianza? Si sigue así, hablar con un profesional también es cuidarte.'],
  recordatorio: ['Es un buen momento para: {m}', 'El fuego te recuerda: {m}', 'Una pausa para ti: {m}'],
};
