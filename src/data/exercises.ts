import { Exercise } from '../types/workout';

export const INITIAL_EXERCISES: Exercise[] = [
  {
    id: 'ex-goblet-squat',
    name: 'Sentadilla Goblet',
    category: 'Piernas',
    primaryMuscles: ['Cuádriceps', 'Glúteo mayor'],
    secondaryMuscles: ['Core', 'Aductores', 'Erectores espinales'],
    equipment: ['Mancuerna única'],
    illustration: 'squat',
    description: 'Sentadilla frontal sujetando una mancuerna pegada al pecho. Favorece una postura erguida ideal para corredores.',
    startingPosition: 'De pie, pies ligeramente más anchos que los hombros, puntas 15° hacia fuera. Sujeta una mancuerna verticalmente contra el esternón con ambas manos.',
    executionSteps: [
      'Inhala, activa el abdomen y lleva la cadera ligeramente hacia atrás.',
      'Flexiona rodillas y cadera bajando de forma controlada hasta que los muslos queden paralelos al suelo.',
      'Mantén los codos apuntando hacia abajo por dentro de las rodillas.',
      'Empuja el suelo con toda la planta del pie para subir exhalando.'
    ],
    commonErrors: [
      'Levantar los talones del suelo al bajar.',
      'Dejar que las rodillas colapsen hacia adentro (valgo).',
      'Separar la mancuerna del pecho sobrecargando los hombros.'
    ],
    safetyTips: [
      'Si notas tirantez en los tobillos, coloca un disco fino bajo los talones.',
      'No fuerces una profundidad en la que la zona lumbar se redondee.'
    ],
    defaultSets: 3,
    defaultReps: '10-12',
    difficulty: 'Principiante',
    alternativeIds: ['ex-reverse-lunge']
  },
  {
    id: 'ex-rdl',
    name: 'Peso muerto rumano',
    category: 'Glúteos',
    primaryMuscles: ['Isquiotibiales', 'Glúteo mayor'],
    secondaryMuscles: ['Erectores espinales', 'Core', 'Antebrazos'],
    equipment: ['Barra larga (unión)', 'Mancuernas'],
    illustration: 'rdl',
    description: 'Bisagra de cadera fundamental para fortalecer la cadena posterior y proteger los isquiotibiales durante la zancada.',
    startingPosition: 'De pie, pies al ancho de caderas, rodillas ligeramente desbloqueadas (semiflexionadas). Sujeta la barra larga o ambas mancuernas frente a los muslos.',
    executionSteps: [
      'Saca pecho, junta ligeramente las escápulas y activa el abdomen.',
      'Empuja la cadera hacia atrás manteniendo las pesas pegadas a las piernas.',
      'Baja el torso hasta sentir un estiramiento firme en los isquiotibiales (aprox. mitad de espinilla).',
      'Contrae los glúteos para devolver la cadera hacia adelante sin hiperextender la lumbar.'
    ],
    commonErrors: [
      'Redondear la espalda baja por querer bajar demasiado.',
      'Doblar excesivamente las rodillas convirtiéndolo en una sentadilla.',
      'Alejar la barra o mancuernas del cuerpo.'
    ],
    safetyTips: [
      'El movimiento termina cuando tu cadera deja de ir hacia atrás, no cuando los discos tocan el suelo.',
      'Recuerda registrar solo el peso de los discos, la barra de unión no suma peso.'
    ],
    defaultSets: 3,
    defaultReps: '10',
    difficulty: 'Principiante',
    alternativeIds: ['ex-single-leg-rdl', 'ex-glute-bridge']
  },
  {
    id: 'ex-single-leg-rdl',
    name: 'Peso muerto rumano unilateral (B-Stance)',
    category: 'Glúteos',
    primaryMuscles: ['Isquiotibiales', 'Glúteo medio', 'Glúteo mayor'],
    secondaryMuscles: ['Core', 'Estabilizadores de tobillo'],
    equipment: ['Mancuernas', 'Mancuerna única'],
    isUnilateral: true,
    illustration: 'single_leg_rdl',
    description: 'Variante a una pierna con apoyo trasero ligero. Ideal cuando los 20 kg se quedan cortos en el peso muerto tradicional.',
    startingPosition: 'Un pie adelantado soportando el 85% del peso y el otro retrasado apoyado solo sobre la punta del pie como estabilizador.',
    executionSteps: [
      'Mantén la cadera cuadrada mirando al frente.',
      'Desliza las mancuernas pegadas a la pierna delantera llevando la cadera atrás.',
      'Siente el trabajo profundo en el isquiotibial de la pierna delantera.',
      'Sube empujando el talón delantero contra el suelo.'
    ],
    commonErrors: [
      'Rotar la pelvis hacia el lado de la pierna atrasada.',
      'Cargar demasiado peso en el pie de atrás.'
    ],
    safetyTips: [
      'Excelente ejercicio preventivo contra tendinopatías de isquios en corredores.'
    ],
    defaultSets: 3,
    defaultReps: '8-10',
    difficulty: 'Intermedio',
    alternativeIds: ['ex-rdl']
  },
  {
    id: 'ex-reverse-lunge',
    name: 'Zancada hacia atrás',
    category: 'Piernas',
    primaryMuscles: ['Cuádriceps', 'Glúteo mayor'],
    secondaryMuscles: ['Glúteo medio', 'Core', 'Isquiotibiales'],
    equipment: ['Mancuernas', 'Esterilla / Peso corporal'],
    isUnilateral: true,
    illustration: 'lunge',
    description: 'Zancada regresiva que reduce el estrés patelar respecto a la zancada frontal y mejora la estabilidad pélvica al correr.',
    startingPosition: 'De pie con una mancuerna en cada mano a los lados del cuerpo, mirada al frente y abdomen firme.',
    executionSteps: [
      'Da un paso controlado hacia atrás apoyando primero el metatarso.',
      'Desciende verticalmente hasta que ambas rodillas formen aproximadamente 90°.',
      'La rodilla trasera queda cerca del suelo sin golpearlo.',
      'Impúlsate con la pierna delantera para volver a la posición inicial.'
    ],
    commonErrors: [
      'Cruzar el pie trasero detrás del delantero perdiendo equilibrio (caminar sobre cuerda floja).',
      'Inclinar demasiado el tronco hacia adelante.'
    ],
    safetyTips: [
      'Mantén el ancho de caderas al dar el paso atrás para tener una base estable.'
    ],
    defaultSets: 2,
    defaultReps: '8',
    difficulty: 'Principiante',
    alternativeIds: ['ex-goblet-squat']
  },
  {
    id: 'ex-glute-bridge',
    name: 'Puente de glúteos con peso',
    category: 'Glúteos',
    primaryMuscles: ['Glúteo mayor'],
    secondaryMuscles: ['Isquiotibiales', 'Core'],
    equipment: ['Barra larga (unión)', 'Mancuerna única'],
    illustration: 'glute_bridge',
    description: 'Extensión de cadera en suelo. Potencia el empuje horizontal en carrera sin fatigar la zona lumbar.',
    startingPosition: 'Tumbado boca arriba en la esterilla, rodillas flexionadas, pies apoyados al ancho de caderas. Coloca la barra o mancuerna sobre la pelvis (usa una toalla o doblez de esterilla para comodidad).',
    executionSteps: [
      'Sujeta la barra/mancuerna con ambas manos para que no ruede.',
      'Empuja con los talones y eleva la cadera hasta alinear rodillas, cadera y hombros.',
      'Aprieta glúteos 1-2 segundos arriba sin arquear la espalda baja.',
      'Desciende de forma controlada sin relajar por completo en el suelo.'
    ],
    commonErrors: [
      'Arquear en exceso las costillas y la zona lumbar arriba.',
      'Empujar con las puntas de los pies en lugar de los talones.'
    ],
    safetyTips: [
      'Realiza una ligera retroversión pélvica (meter ombligo) antes de subir.'
    ],
    defaultSets: 2,
    defaultReps: '12-15',
    difficulty: 'Principiante',
    alternativeIds: ['ex-rdl']
  },
  {
    id: 'ex-calf-raise',
    name: 'Elevación de gemelos',
    category: 'Piernas',
    primaryMuscles: ['Gastrocnemio', 'Sóleo'],
    secondaryMuscles: ['Estabilizadores del tobillo'],
    equipment: ['Mancuernas', 'Esterilla / Peso corporal'],
    illustration: 'calf_raise',
    description: 'Fortalece el complejo tríceps sural y tendón de Aquiles, clave para absorber impactos al correr.',
    startingPosition: 'De pie con los pies al ancho de caderas, sujetando las mancuernas a los lados.',
    executionSteps: [
      'Eleva los talones todo lo posible apoyándote sobre la base de los dedos.',
      'Haz una pausa isométrica de 1 segundo en el punto más alto.',
      'Baja los talones lentamente en 2-3 segundos hasta tocar el suelo.'
    ],
    commonErrors: [
      'Rebotar rápido aprovechando la elasticidad del tendón.',
      'Volcar el peso hacia el borde exterior del pie.'
    ],
    safetyTips: [
      'Cuando 20 kg sean fáciles a dos piernas, hazlo a una sola pierna sujetando una mancuerna.'
    ],
    defaultSets: 3,
    defaultReps: '15',
    difficulty: 'Principiante',
    alternativeIds: []
  },
  {
    id: 'ex-plank',
    name: 'Plancha abdominal',
    category: 'Core',
    primaryMuscles: ['Transverso abdominal', 'Recto abdominal'],
    secondaryMuscles: ['Glúteos', 'Serrato anterior', 'Deltoides'],
    equipment: ['Esterilla / Peso corporal'],
    isTimed: true,
    illustration: 'plank',
    description: 'Ejercicio isométrico anti-extensión que estabiliza la pelvis y evita pérdidas de energía durante el running.',
    startingPosition: 'Apoya los antebrazos en la esterilla con los codos justo debajo de los hombros y las piernas extendidas.',
    executionSteps: [
      'Empuja el suelo con los antebrazos separando ligeramente las escápulas.',
      'Contrae glúteos y abdomen como si quisieras acercar costillas y pubis.',
      'Mantén una línea recta desde la cabeza hasta los talones respirando de forma fluida.'
    ],
    commonErrors: [
      'Dejar caer la cadera hundiendo la zona lumbar.',
      'Elevar demasiado los glúteos formando una V invertida.'
    ],
    safetyTips: [
      'Detén la serie si notas tensión lumbar antes de cumplir el tiempo.'
    ],
    defaultSets: 2,
    defaultReps: '30-40s',
    difficulty: 'Principiante',
    alternativeIds: ['ex-bird-dog']
  },
  {
    id: 'ex-dumbbell-row',
    name: 'Remo con mancuernas',
    category: 'Espalda',
    primaryMuscles: ['Dorsal ancho', 'Romboides'],
    secondaryMuscles: ['Trapecio medio', 'Bíceps', 'Deltoides posterior'],
    equipment: ['Mancuernas', 'Barra larga (unión)'],
    illustration: 'row',
    description: 'Fortalece la musculatura postural de la espalda para evitar encorvarse en los kilómetros finales.',
    startingPosition: 'De pie, inclina el torso hacia adelante unos 45° con la espalda completamente recta y rodillas semiflexionadas, sujetando las mancuernas.',
    executionSteps: [
      'Inicia el movimiento retrayendo las escápulas hacia la columna.',
      'Tira de las mancuernas hacia la cadera/cintura manteniendo los codos cerca del cuerpo.',
      'Aprieta la espalda 1 segundo arriba y baja controladamente.'
    ],
    commonErrors: [
      'Encoger los hombros hacia las orejas (uso excesivo del trapecio superior).',
      'Dar tirones con la zona lumbar.'
    ],
    safetyTips: [
      'Mantén el cuello neutro mirando un punto en el suelo 1 metro por delante.'
    ],
    defaultSets: 3,
    defaultReps: '12',
    difficulty: 'Principiante',
    alternativeIds: []
  },
  {
    id: 'ex-shoulder-press',
    name: 'Press de hombros con mancuernas',
    category: 'Hombros',
    primaryMuscles: ['Deltoides anterior', 'Deltoides medio'],
    secondaryMuscles: ['Tríceps', 'Trapecio superior', 'Core'],
    equipment: ['Mancuernas', 'Barra larga (unión)'],
    illustration: 'shoulder_press',
    description: 'Empuje vertical de pie que desarrolla fuerza en hombros y exige estabilidad del tronco.',
    startingPosition: 'De pie, pies al ancho de hombros, abdomen y glúteos contraídos. Mancuernas a la altura de los hombros con palmas al frente o neutras.',
    executionSteps: [
      'Empuja las mancuernas verticalmente hasta extender los codos sin bloquearlos bruscamente.',
      'Mantén las costillas abajo evitando arquear la espalda.',
      'Desciende las mancuernas de forma controlada hasta la altura de la barbilla/hombros.'
    ],
    commonErrors: [
      'Hiperextender la zona lumbar al subir el peso.',
      'Impulsarse con las piernas (convertirlo en push press).'
    ],
    safetyTips: [
      'Si tienes poca movilidad de hombro, usa agarre neutro (palmas mirándose entre sí).'
    ],
    defaultSets: 3,
    defaultReps: '10',
    difficulty: 'Principiante',
    alternativeIds: []
  },
  {
    id: 'ex-floor-press',
    name: 'Press de pecho con mancuernas en el suelo',
    category: 'Pecho',
    primaryMuscles: ['Pectoral mayor'],
    secondaryMuscles: ['Tríceps', 'Deltoides anterior'],
    equipment: ['Mancuernas', 'Barra larga (unión)'],
    illustration: 'floor_press',
    description: 'Variante segura sin banco donde el suelo protege la articulación del hombro evitando sobreestiramientos.',
    startingPosition: 'Tumbado boca arriba en la esterilla con rodillas flexionadas y pies apoyados. Codos apoyados en el suelo en un ángulo de 45° respecto al torso.',
    executionSteps: [
      'Empuja las mancuernas hacia el techo juntándolas ligeramente arriba sin chocarlas.',
      'Baja de forma controlada hasta que la parte posterior de los brazos toque suavemente el suelo.',
      'Haz una micro-pausa de medio segundo en el suelo para eliminar el rebote y vuelve a empujar.'
    ],
    commonErrors: [
      'Abrir los codos a 90° en forma de cruz (estresante para el hombro).',
      'Golpear los codos contra el suelo al bajar rápido.'
    ],
    safetyTips: [
      'Excelente opción para entrenar empuje horizontal en casa sin banco.'
    ],
    defaultSets: 3,
    defaultReps: '10-12',
    difficulty: 'Principiante',
    alternativeIds: []
  },
  {
    id: 'ex-bicep-curl',
    name: 'Curl de bíceps',
    category: 'Bíceps',
    primaryMuscles: ['Bíceps braquial', 'Braquial'],
    secondaryMuscles: ['Braquiorradial'],
    equipment: ['Mancuernas', 'Barra larga (unión)'],
    illustration: 'bicep_curl',
    description: 'Flexión de codo controlada para equilibrar la musculatura del brazo y sostener el braceo en carrera.',
    startingPosition: 'De pie, brazos extendidos a los lados con las mancuernas, codos pegados al costado.',
    executionSteps: [
      'Flexiona los codos elevando las mancuernas sin adelantar los codos ni balancear el torso.',
      'Gira las palmas hacia arriba durante la subida.',
      'Baja lentamente en 2-3 segundos hasta extender casi por completo el brazo.'
    ],
    commonErrors: [
      'Balancear la espalda para subir el peso.',
      'Adelantar demasiado los codos.'
    ],
    safetyTips: [
      'Mantén los hombros bajos y atrás durante todo el recorrido.'
    ],
    defaultSets: 2,
    defaultReps: '12',
    difficulty: 'Principiante',
    alternativeIds: []
  },
  {
    id: 'ex-tricep-ext',
    name: 'Extensión de tríceps',
    category: 'Tríceps',
    primaryMuscles: ['Tríceps braquial'],
    secondaryMuscles: ['Ancóneo'],
    equipment: ['Mancuerna única', 'Mancuernas'],
    illustration: 'tricep_ext',
    description: 'Extensión por encima de la cabeza o tumbado en esterilla para trabajar la cabeza larga del tríceps.',
    startingPosition: 'De pie o tumbado en la esterilla, sujeta una mancuerna con ambas manos por uno de sus extremos por encima de la cabeza.',
    executionSteps: [
      'Mantén los codos apuntando hacia arriba y relativamente cerrados.',
      'Flexiona únicamente los codos bajando la mancuerna por detrás de la cabeza.',
      'Extiende los codos volviendo a la posición inicial contrayendo los tríceps.'
    ],
    commonErrors: [
      'Abrir excesivamente los codos hacia los lados.',
      'Arquear la zona lumbar si se realiza de pie.'
    ],
    safetyTips: [
      'Si notas molestia en el cuello, realízalo tumbado boca arriba en la esterilla (rompecráneos con mancuernas).'
    ],
    defaultSets: 2,
    defaultReps: '12',
    difficulty: 'Principiante',
    alternativeIds: []
  },
  {
    id: 'ex-bird-dog',
    name: 'Bird Dog (Estabilidad cruzada)',
    category: 'Estabilidad',
    primaryMuscles: ['Multífidos', 'Glúteo mayor', 'Core profundo'],
    secondaryMuscles: ['Deltoides', 'Estabilizadores escapulares'],
    equipment: ['Esterilla / Peso corporal'],
    isUnilateral: true,
    illustration: 'bird_dog',
    description: 'Coordinación contralateral que replica el patrón cruzado de brazo y pierna al correr.',
    startingPosition: 'En cuadrupedia sobre la esterilla: manos bajo los hombros, rodillas bajo las caderas y columna neutra.',
    executionSteps: [
      'Activa el abdomen suavemente como si estabilizaras un vaso de agua en tu espalda baja.',
      'Extiende simultáneamente el brazo derecho hacia adelante y la pierna izquierda hacia atrás sin elevarla por encima de la cadera.',
      'Mantén 2 segundos la extensión completa, vuelve al centro y cambia de lado.'
    ],
    commonErrors: [
      'Rotar la cadera o arquear la zona lumbar al subir demasiado la pierna.',
      'Hacerlo con prisa sin control motor.'
    ],
    safetyTips: [
      'Piensa en alargar el cuerpo horizontalmente, no en subir alto.'
    ],
    defaultSets: 2,
    defaultReps: '10',
    difficulty: 'Principiante',
    alternativeIds: ['ex-plank']
  },
  {
    id: 'ex-side-plank',
    name: 'Plancha lateral',
    category: 'Core',
    primaryMuscles: ['Oblicuos', 'Cuadrado lumbar', 'Glúteo medio'],
    secondaryMuscles: ['Transverso abdominal', 'Estabilizadores del hombro'],
    equipment: ['Esterilla / Peso corporal'],
    isUnilateral: true,
    isTimed: true,
    illustration: 'side_plank',
    description: 'Fortalece el glúteo medio y los oblicuos, esenciales para evitar que la cadera caiga en cada apoyo al correr.',
    startingPosition: 'Tumbado de lado sobre la esterilla, apoya el antebrazo justo debajo del hombro y apila un pie sobre otro (o rodillas flexionadas para menor intensidad).',
    executionSteps: [
      'Eleva la cadera del suelo formando una línea recta de cabeza a pies.',
      'Mantén el hombro lejos de la oreja empujando el suelo con el antebrazo.',
      'Sostén la posición respirando sin que la cadera rote hacia adelante o atrás.'
    ],
    commonErrors: [
      'Dejar caer la cadera hacia el suelo.',
      'Hundir el hombro de apoyo.'
    ],
    safetyTips: [
      'Si sientes demasiada carga en el hombro, apoya la rodilla inferior flexionada.'
    ],
    defaultSets: 2,
    defaultReps: '25-30s',
    difficulty: 'Principiante',
    alternativeIds: ['ex-plank']
  }
];