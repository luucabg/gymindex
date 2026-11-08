export type Locale = "es" | "en" | "pt";

export const copy = {
  es: {
    conversion: {
      noCard: "Sin tarjeta. Tú decides si continúas.", price: "Después, 49 €/mes por la primera sede.", viewPrices: "Ver precios", student: "Soy alumno", studentIntro: "¿Vienes a entrenar?", demoHint: "Prueba las pestañas y conoce tu próximo panel.", trialNote: "Prueba sin tarjeta. Elige tu plan solo si decides continuar.", availability: "Cobros automáticos con Square y reconocimiento facial: pendientes de activación.",
      faqs: [
        { q: "¿Necesito tarjeta para probarlo?", a: "No. Creas tu cuenta y los 7 días empiezan al crear tu equipo. No hay ningún cobro automático al terminar. Si decides continuar, contratas desde tu panel. Si no, conservas 30 días para descargar tus datos antes del borrado, con los avisos y límites de conservación aplicables." },
        { q: "¿Y si mis alumnos ya han pagado en otra plataforma?", a: "Puedes importar sus fichas por CSV y registrar hasta qué día están pagados. La cuota nueva empieza después de ese período. Antes, debes detener la renovación en la plataforma anterior; gymindex no la cancela por ti." },
        { q: "¿Se cobran automáticamente las cuotas de mis alumnos?", a: "Ya puedes gestionar cuotas, registrar pagos recibidos y localizar pendientes. La conexión de Square para cobros automáticos sigue pendiente de activación. Pagar la suscripción de gymindex con Stripe no activa los cobros de tus alumnos." },
      ],
    },
    metaTitle: "gymindex | Menos gestión. Más tatami.",
    metaDescription: "Gestiona alumnos, clases, asistencias, grados y cuotas de tu academia desde un solo lugar.",
    skip: "Saltar al contenido", nav: ["Producto", "Tu academia", "Precios", "Preguntas"], signIn: "Iniciar sesión", preview: "Explorar gymindex", menu: "Abrir menú", closeMenu: "Cerrar menú", language: "Cambiar idioma",
    labels: { navigation: "Navegación principal", footer: "Navegación del pie", inventory: "Ejemplo visual de inventario", academyType: "Tipo de academia", nextWeek: "Tu próxima semana", academy: "Tu academia", weekdays: ["L", "M", "X", "J", "V"], billing: "Periodo de facturación", demo: "Secciones de la demostración" },
    hero: ["Menos gestión.", "Más"], heroWords: ["tatami.", "equipo.", "progreso."], heroAccessible: "Menos gestión. Más tatami.",
    eyebrow: "Tu academia, organizada",
    intro: "Alumnos, clases, asistencias y cuotas de tu academia. En el móvil y en el ordenador.", trial: "7 días gratis",
    primary: "Probar 7 días gratis", secondary: "Ver la demo",
    photoAlt: "Dos practicantes de jiu-jitsu entrenando con kimono en el tatami", photoCaption: "La clase termina.", photoSub: "Su progreso continúa.",
    disciplines: ["Jiu-jitsu", "Judo", "Muay Thai", "MMA", "Grappling", "Karate", "Taekwondo", "Kickboxing", "Aikido", "Lucha", "Fitness"],
    productTitle: ["Cada clase cuenta.", "Cada alumno, también."],
    features: [
      { title: "Detecta quién deja de venir.", text: "Consulta el historial de asistencia y retoma el contacto antes de perder a un alumno de vista." },
      { title: "Un cinturón con historia.", text: "Revisa clases, constancia y grados. Tú decides cuándo está preparado para el siguiente paso." },
      { title: "Las cuotas, claras.", text: "Quién ha pagado, cuándo lo hizo y cuándo renueva. Localiza los pendientes sin repasar conversaciones." },
    ],
    demo: {
      badge: "DEMO", location: "Sede", locations: ["Mislata", "Cork"], tabs: ["Resumen", "Alumnos", "Clases", "Cobros"], greeting: "Tu academia, al día.", date: "Viernes, 16 de octubre",
      members: "Alumnos activos", today: "Clases de hoy", collected: "Cobrado este mes", schedule: "En el tatami hoy", allClasses: "Ver clases", level: "Todos los niveles", teacher: "Profesor", capacity: "plazas",
      memberTitle: "Conoce su recorrido.", search: "Buscar alumno", active: "Activo", paused: "En pausa", empty: "No hay alumnos con esa búsqueda.", reset: "Limpiar búsqueda", name: "Alumno", discipline: "Disciplina", status: "Estado", progress: "Asistencia", classes: "clases", grade: "Grado", belts: ["Blanco", "Azul", "Morado", "Amarillo"],
      paymentsTitle: "Cuotas y renovaciones.", paid: "Pagado", pending: "Pendiente", amount: "Importe", subscription: "Cuota de octubre", paidOn: "Pago", renewsOn: "Renueva", noPayment: "Sin abonar", checkin: "Marcar asistencia", roster: "Lista de clase", selected: "seleccionados", photo: "Pasar lista con una foto", photoHint: "Reconocimiento facial, revisión y asistencia.",
    },
    recognition: {
      eyebrow: "ASISTENCIA CON RECONOCIMIENTO FACIAL", title: ["Una foto de clase.", "Cada alumno cuenta."],
      body: "Ya puedes guardar fotos de clase y pasar lista manualmente. El reconocimiento automático aún no está disponible; aquí puedes ver cómo será el recorrido.",
      steps: ["Haz la foto y súbela", "Revisa los alumnos identificados", "Confirma la asistencia"],
      captions: ["Selecciona la clase, la fecha y la hora.", "Comprueba las coincidencias y añade a mano a quien falte.", "Consulta la asistencia en su historial y valora su próximo grado."],
      note: "Reconocimiento automático pendiente de habilitación. La asistencia manual está disponible.",
      badge: "De la foto a la lista", example: "Ejemplo de clase", action: "Tomar una foto", confirm: "Confirmar selección", reset: "Volver a probar", review: "Alumnos identificados", ready: "Asistencia de la clase", people: "alumnos presentes", present: "Presente", classDate: "16 oct 2026", dateLabel: "Fecha y hora", photoAlt: "Seis personas con kimono posan juntas en una academia", framing: "Encuadrando al equipo", scanning: "Identificando alumnos", captureHint: "Una foto. Asistencia y cuotas a la vista.", paid: "Cuota al día", unpaid: "Cuota pendiente", identified: "alumnos identificados", confirmed: "Lista confirmada", paymentAmount: "Importe pendiente",
    },
    academy: {
      title: ["Tu disciplina.", "Tu forma de enseñar."],
      items: [
        { name: "BJJ y grappling", title: "La constancia también se entrena.", body: "Consulta cuántas clases lleva cada alumno y su recorrido entre grados. Prepara la próxima graduación con su historial a mano.", details: ["Asistencia por clase y alumno", "Historial de cinturones y grados", "Grupos de gi, no-gi y competición"] },
        { name: "Judo y artes marciales", title: "Cada grado tiene su recorrido.", body: "Organiza grupos por edad y nivel. Revisa la participación de cada alumno antes de una evaluación o un cambio de cinturón.", details: ["Grupos infantiles y adultos", "Seguimiento de asistencia y grados", "Clases organizadas por profesor"] },
        { name: "Muay Thai, MMA y más", title: "Sigue el ritmo de tu equipo.", body: "Muay Thai, kickboxing, MMA o preparación física. Conoce quién entrena, con qué frecuencia y cómo mantiene su continuidad.", details: ["Varias disciplinas en una academia", "Historial de entrenamientos", "Cuotas y renovaciones a la vista"] },
      ],
    },
    inventory: { title: "Y ese kimono, ¿está pagado?", body: "Controla el stock de kimonos y equipación, los pagos y las entregas pendientes.", product: "Kimono de entrenamiento", variant: "Azul / A2", stock: "En stock", unit: "unidades disponibles", sale: "Venta de kimono", paid: "Pagada", delivery: "Pendiente de entrega" },
    pricing: {
      title: ["Un precio claro.", "Para tu academia."], body: "Empieza con una sede. Añade más cuando tu equipo crezca.", monthly: "Mensual", annual: "Anual", annualSaving: "Ahorra 2 meses con el pago anual", plan: "Tu academia", periodMonth: "/mes", periodYear: "/año", afterTrial: "Después de la prueba gratuita", sites: "Número de sedes", subtract: "Quitar una sede", add: "Añadir una sede", included: "Tu día a día, en un solo lugar", perSite: "Cada sede adicional", members: "alumnos activos incluidos", features: ["Alumnos, clases y seguimiento de grados", "Asistencia manual y fotos de clase", "Cuotas, pagos y renovaciones", "Inventario y gestión de varias sedes"], cta: "Empezar 7 días gratis", first: "Primera sede", additional: "Sedes adicionales", noAdditional: "Sin sedes adicionales", savings: "de ahorro al año", save: "Ahorras", savePotential: "Ahorra", discount: "menos", annualLabel: "Con el plan anual", compare: "frente al pago mensual", billed: "Facturación anual", annualTotal: "Total anual", note: "Las comisiones por cobrar a tus alumnos dependen de tu proveedor.",
    },
    faqTitle: "Resolvemos tus dudas.",
    faqs: [
      { q: "¿Cómo funciona la asistencia por reconocimiento facial?", a: "Actualmente puedes subir fotos y registrar la asistencia manualmente. El reconocimiento automático todavía no está habilitado. La demostración explica la identificación y la revisión previstas." },
      { q: "¿Y si alguien no aparece o no quiere usar su imagen?", a: "Puedes añadirlo manualmente a la lista. La asistencia por foto requiere la habilitación correspondiente y el consentimiento aplicable. Siempre hay una alternativa manual." },
      { q: "¿gymindex decide cuándo subir un cinturón?", a: "La decisión es del profesor. El historial de clases, asistencias y grados te da contexto para valorar la constancia del alumno junto a su nivel técnico." },
      { q: "¿Puedo ver quién ha pagado y cuándo renueva?", a: "La ficha de cada alumno reúne su cuota, los pagos registrados y la próxima renovación. Desde cobros puedes localizar las cuotas pendientes sin revisar alumno por alumno." },
      { q: "¿Sirve para varias disciplinas o sedes?", a: "Sí. Puedes organizar BJJ, judo, Muay Thai, MMA, karate y otras actividades dentro de la misma academia, y consultar cada sede por separado." },
      { q: "¿Cómo cambia el precio al añadir sedes?", a: "La primera sede cuesta 49 € al mes y cada sede adicional, 29 €. Con pago anual son 490 € y 290 €, respectivamente. Cada sede incluye 500 alumnos activos. Las comisiones por cobrar a tus alumnos dependen de tu proveedor." },
    ],
    final: ["Tu academia.", "A tu ritmo."], finalBody: "Prueba gymindex gratis durante 7 días.", finalCta: "Empezar 7 días gratis", copyright: "gymindex. Todos los derechos reservados.",
  },
  en: {
    conversion: {
      noCard: "No card. You decide whether to continue.", price: "Then €49/month for your first location.", viewPrices: "View pricing", student: "I am a student", studentIntro: "Here to train?", demoHint: "Try the tabs and explore your next dashboard.", trialNote: "Try without a card. Choose a plan only if you decide to continue.", availability: "Automatic Square payments and facial recognition are awaiting activation.",
      faqs: [
        { q: "Do I need a card to try it?", a: "No. Create your account; the 7 days start when you create your team. There is no automatic charge at the end. If you want to continue, subscribe from your dashboard. Otherwise, you have 30 days to download your data before deletion, subject to the applicable retention notices and safeguards." },
        { q: "What if students have already paid on another platform?", a: "Import their records by CSV and record the date they are paid through. Their new fee starts after that period. You must stop renewal on the previous platform first; gymindex does not cancel it for you." },
        { q: "Are my students charged automatically?", a: "You can already manage fees, record payments received and find outstanding amounts. The Square connection for automatic collection is still awaiting activation. Paying for gymindex through Stripe does not activate student payments." },
      ],
    },
    metaTitle: "gymindex | Less admin. More mat time.",
    metaDescription: "Manage your academy’s students, classes, attendance, grades and fees in one place.",
    skip: "Skip to content", nav: ["Product", "Your academy", "Pricing", "Questions"], signIn: "Sign in", preview: "Explore gymindex", menu: "Open menu", closeMenu: "Close menu", language: "Change language",
    labels: { navigation: "Main navigation", footer: "Footer navigation", inventory: "Inventory visual example", academyType: "Academy type", nextWeek: "Your next week", academy: "Your academy", weekdays: ["M", "T", "W", "T", "F"], billing: "Billing period", demo: "Demo sections" },
    hero: ["Less admin.", "More"], heroWords: ["mat time.", "progress.", "team time."], heroAccessible: "Less admin. More mat time.",
    eyebrow: "Your academy, organised",
    intro: "Your academy’s students, classes, attendance and fees. On your phone and computer.", trial: "7 days free", primary: "Try 7 days free", secondary: "Try the demo",
    photoAlt: "Two jiu-jitsu practitioners training in gis on the mats", photoCaption: "The class ends.", photoSub: "Their progress continues.",
    disciplines: ["Jiu-jitsu", "Judo", "Muay Thai", "MMA", "Grappling", "Karate", "Taekwondo", "Kickboxing", "Aikido", "Wrestling", "Fitness"],
    productTitle: ["Every class counts.", "So does every student."],
    features: [
      { title: "Notice when someone stops coming.", text: "Check attendance history and get back in touch before a student drifts away." },
      { title: "A story behind every belt.", text: "Review classes, consistency and grades. You decide when a student is ready for the next step." },
      { title: "Know where every fee stands.", text: "See who has paid, when they paid and when they renew. Find outstanding fees without searching through messages." },
    ],
    demo: {
      badge: "DEMO", location: "Location", locations: ["Mislata", "Cork"], tabs: ["Overview", "Students", "Classes", "Payments"], greeting: "Your academy at a glance.", date: "Friday, 16 October",
      members: "Active students", today: "Today's classes", collected: "Paid this month", schedule: "On the mats today", allClasses: "View classes", level: "All levels", teacher: "Coach", capacity: "places",
      memberTitle: "Know their journey.", search: "Search students", active: "Active", paused: "Paused", empty: "No students match your search.", reset: "Clear search", name: "Student", discipline: "Discipline", status: "Status", progress: "Attendance", classes: "classes", grade: "Grade", belts: ["White", "Blue", "Purple", "Yellow"],
      paymentsTitle: "Fees and renewals.", paid: "Paid", pending: "Pending", amount: "Amount", subscription: "October fee", paidOn: "Payment", renewsOn: "Renews", noPayment: "Unpaid", checkin: "Mark attendance", roster: "Class register", selected: "selected", photo: "Take attendance with a photo", photoHint: "Facial recognition, review and attendance.",
    },
    recognition: {
      eyebrow: "ATTENDANCE WITH FACIAL RECOGNITION", title: ["One class photo.", "Every student counts."], body: "You can already save class photos and record attendance manually. Automatic recognition is not available yet; this example shows the planned workflow.",
      steps: ["Take and upload a photo", "Review the identified students", "Confirm attendance"], captions: ["Select the class, date and time.", "Check the matches and manually add anyone missing.", "Review attendance history when assessing the next grade."],
      note: "Automatic recognition is not enabled yet. Manual attendance is available.", badge: "From photo to register", example: "Example class", action: "Take a photo", confirm: "Confirm selection", reset: "Try again", review: "Identified students", ready: "Class attendance", people: "students present", present: "Present", classDate: "16 Oct 2026", dateLabel: "Date and time", photoAlt: "Six people wearing gis pose together in a martial arts academy", framing: "Framing the team", scanning: "Identifying students", captureHint: "One photo. Attendance and fees at a glance.", paid: "Fees up to date", unpaid: "Fee outstanding", identified: "students identified", confirmed: "Register confirmed", paymentAmount: "Outstanding amount",
    },
    academy: {
      title: ["Your discipline.", "Your way of teaching."],
      items: [
        { name: "BJJ and grappling", title: "Consistency takes practice.", body: "See how many classes each student has attended and their progress through grades. Prepare for the next grading with their history at hand.", details: ["Attendance by class and student", "Belt and grade history", "Gi, no-gi and competition groups"] },
        { name: "Judo and martial arts", title: "Every grade has a journey.", body: "Organise groups by age and level. Review each student's participation before an assessment or belt promotion.", details: ["Children's and adults' groups", "Attendance and grade tracking", "Classes organised by coach"] },
        { name: "Muay Thai, MMA and more", title: "Keep pace with your team.", body: "Muay Thai, kickboxing, MMA or fitness. See who is training, how often they attend and how consistently they show up.", details: ["Multiple disciplines in one academy", "Training history", "Fees and renewals at a glance"] },
      ],
    },
    inventory: { title: "Has that gi been paid for?", body: "Track gi and equipment stock, payments and pending deliveries.", product: "Training gi", variant: "Blue / A2", stock: "In stock", unit: "units available", sale: "Gi sale", paid: "Paid", delivery: "Awaiting delivery" },
    pricing: {
      title: ["One clear price.", "Your whole academy."], body: "Start with one location. Add more as your team grows.", monthly: "Monthly", annual: "Annual", annualSaving: "Save 2 months with annual billing", plan: "Your academy", periodMonth: "/month", periodYear: "/year", afterTrial: "After your free trial", sites: "Number of locations", subtract: "Remove a location", add: "Add a location", included: "Your day to day, in one place", perSite: "Each additional location", members: "active students included", features: ["Students, classes and grade tracking", "Manual attendance and class photos", "Fees, payments and renewals", "Inventory and multiple locations"], cta: "Start 7 days free", first: "First location", additional: "Additional locations", noAdditional: "No additional locations", savings: "saved per year", save: "You save", savePotential: "Save", discount: "less", annualLabel: "With annual billing", compare: "compared with monthly billing", billed: "Billed annually", annualTotal: "Annual total", note: "Fees for collecting student payments depend on your provider.",
    },
    faqTitle: "Your questions, answered.",
    faqs: [
      { q: "How does facial recognition attendance work?", a: "You can currently upload photos and record attendance manually. Automatic recognition is not enabled yet. The demonstration shows the planned identification and review process." },
      { q: "What if someone is missing or prefers not to use their image?", a: "You can add them to the register manually. Photo attendance requires the relevant setup and applicable consent. A manual alternative is always available." },
      { q: "Does gymindex decide when to promote a student?", a: "The coach makes that decision. Class, attendance and grade history give you context to assess consistency alongside technical ability." },
      { q: "Can I see who has paid and when they renew?", a: "Each student's record brings together their fee, recorded payments and next renewal. The payments view helps you find outstanding fees without checking every student individually." },
      { q: "Does it support multiple disciplines or locations?", a: "Yes. You can organise BJJ, judo, Muay Thai, MMA, karate and other activities within the same academy, and view each location separately." },
      { q: "How does adding locations affect the price?", a: "The first location is €49 per month and each additional location is €29. Annual billing is €490 and €290 respectively. Each location includes 500 active students. Fees for collecting student payments depend on your provider." },
    ],
    final: ["Your academy.", "At your pace."], finalBody: "Try gymindex free for 7 days.", finalCta: "Start 7 days free", copyright: "gymindex. All rights reserved.",
  },
  pt: {
    conversion: {
      noCard: "Sem cartão. Tu decides se continuas.", price: "Depois, 49 €/mês pela primeira academia.", viewPrices: "Ver preços", student: "Sou aluno", studentIntro: "Vens treinar?", demoHint: "Experimenta os separadores e conhece o teu próximo painel.", trialNote: "Experimenta sem cartão. Escolhe um plano apenas se decidires continuar.", availability: "Cobranças automáticas com Square e reconhecimento facial: aguardam ativação.",
      faqs: [
        { q: "Preciso de cartão para experimentar?", a: "Não. Cria a tua conta; os 7 dias começam quando crias a tua equipa. Não há cobrança automática no fim. Se quiseres continuar, subscreve no teu painel. Caso contrário, tens 30 dias para descarregar os dados antes da eliminação, com os avisos e as salvaguardas de conservação aplicáveis." },
        { q: "E se os alunos já pagaram noutra plataforma?", a: "Podes importar as fichas por CSV e registar até que dia estão pagas. A nova mensalidade começa depois desse período. Antes, deves parar a renovação na plataforma anterior; o gymindex não a cancela por ti." },
        { q: "As mensalidades dos alunos são cobradas automaticamente?", a: "Já podes gerir mensalidades, registar pagamentos recebidos e encontrar valores em falta. A ligação ao Square para cobrança automática aguarda ativação. Pagar a subscrição do gymindex com Stripe não ativa as cobranças dos alunos." },
      ],
    },
    "metaTitle": "gymindex | Menos gestão. Mais tatami.",
    "metaDescription": "Gere alunos, aulas, presenças, graduações e quotas da tua academia num só lugar.",
    "skip": "Saltar para o conteúdo",
    "nav": [
      "Produto",
      "A tua academia",
      "Preços",
      "Perguntas"
    ],
    "signIn": "Iniciar sessão",
    "preview": "Explorar gymindex",
    "menu": "Abrir menu",
    "closeMenu": "Fechar menu",
    "language": "Mudar de idioma",
    "labels": {
      "navigation": "Navegação principal",
      "footer": "Navegação do rodapé",
      "inventory": "Exemplo visual de inventário",
      "academyType": "Tipo de academia",
      "nextWeek": "A tua próxima semana",
      "academy": "A tua academia",
      "weekdays": [
        "S",
        "T",
        "Q",
        "Q",
        "S"
      ],
      "billing": "Período de faturação",
      "demo": "Secções da demonstração"
    },
    "hero": [
      "Menos gestão.",
      "Mais"
    ],
    "heroWords": [
      "tatami.",
      "equipa.",
      "progresso."
    ],
    "heroAccessible": "Menos gestão. Mais tatami.",
    "eyebrow": "A tua academia, organizada",
    "intro": "Alunos, aulas, presenças e mensalidades da tua academia. No telemóvel e no computador.",
    "trial": "7 dias grátis",
    "primary": "Experimentar 7 dias grátis",
    "secondary": "Ver a demo",
    "photoAlt": "Dois praticantes de jiu-jitsu a treinar de quimono no tatami",
    "photoCaption": "A aula termina.",
    "photoSub": "O progresso continua.",
    "disciplines": [
      "Jiu-jitsu",
      "Judo",
      "Muay Thai",
      "MMA",
      "Grappling",
      "Karaté",
      "Taekwondo",
      "Kickboxing",
      "Aikido",
      "Luta",
      "Fitness"
    ],
    "productTitle": [
      "Cada aula conta.",
      "Cada aluno também."
    ],
    "features": [
      {
        "title": "Percebe quem deixou de vir.",
        "text": "Consulta o histórico de presenças e retoma o contacto antes de perderes um aluno de vista."
      },
      {
        "title": "Um cinto com história.",
        "text": "Revê aulas, assiduidade e graduações. Tu decides quando o aluno está preparado para o próximo passo."
      },
      {
        "title": "Mensalidades em dia.",
        "text": "Vê quem pagou, quando e quando renova. Encontra pagamentos em falta sem procurar em conversas."
      }
    ],
    "demo": {
      "badge": "DEMO",
      "location": "Academia",
      "locations": [
        "Mislata",
        "Cork"
      ],
      "tabs": [
        "Resumo",
        "Alunos",
        "Aulas",
        "Pagamentos"
      ],
      "greeting": "A tua academia em dia.",
      "date": "Sexta-feira, 16 de outubro",
      "members": "Alunos ativos",
      "today": "Aulas de hoje",
      "collected": "Recebido este mês",
      "schedule": "Hoje no tatami",
      "allClasses": "Ver aulas",
      "level": "Todos os níveis",
      "teacher": "Professor",
      "capacity": "vagas",
      "memberTitle": "Conhece o seu percurso.",
      "search": "Pesquisar aluno",
      "active": "Ativo",
      "paused": "Em pausa",
      "empty": "Nenhum aluno corresponde à pesquisa.",
      "reset": "Limpar pesquisa",
      "name": "Aluno",
      "discipline": "Modalidade",
      "status": "Estado",
      "progress": "Presenças",
      "classes": "aulas",
      "grade": "Graduação",
      "belts": [
        "Branco",
        "Azul",
        "Roxo",
        "Amarelo"
      ],
      "paymentsTitle": "Mensalidades e renovações.",
      "paid": "Pago",
      "pending": "Pendente",
      "amount": "Valor",
      "subscription": "Mensalidade de outubro",
      "paidOn": "Pagamento",
      "renewsOn": "Renova",
      "noPayment": "Por pagar",
      "checkin": "Marcar presença",
      "roster": "Lista da aula",
      "selected": "selecionados",
      "photo": "Registar presenças com uma foto",
      "photoHint": "Reconhecimento facial, revisão e presenças."
    },
    "recognition": {
      "eyebrow": "PRESENÇAS COM RECONHECIMENTO FACIAL",
      "title": [
        "Uma foto da aula.",
        "Cada aluno conta."
      ],
      "body": "Já podes guardar fotos de aulas e registar presenças manualmente. O reconhecimento automático ainda não está disponível; este exemplo mostra como será o processo.",
      "steps": [
        "Tira e carrega a foto",
        "Revê os alunos identificados",
        "Confirma as presenças"
      ],
      "captions": [
        "Seleciona a aula, a data e a hora.",
        "Verifica as correspondências e acrescenta manualmente quem faltar.",
        "Consulta o histórico de presenças ao avaliar a próxima graduação."
      ],
      "note": "Reconhecimento automático ainda não ativado. O registo manual está disponível.",
      "badge": "Da foto à lista",
      "example": "Exemplo de aula",
      "action": "Tirar uma foto",
      "confirm": "Confirmar seleção",
      "reset": "Experimentar de novo",
      "review": "Alunos identificados",
      "ready": "Presenças na aula",
      "people": "alunos presentes",
      "present": "Presente",
      "classDate": "16 out 2026",
      "dateLabel": "Data e hora",
      "photoAlt": "Seis pessoas com quimono posam juntas numa academia",
      "framing": "A enquadrar a equipa",
      "scanning": "A identificar alunos",
      "captureHint": "Uma foto. Presenças e pagamentos à vista.",
      "paid": "Mensalidade em dia",
      "unpaid": "Pagamento em falta",
      "identified": "alunos identificados",
      "confirmed": "Lista confirmada",
      "paymentAmount": "Valor em falta"
    },
    "academy": {
      "title": [
        "A tua modalidade.",
        "A tua forma de ensinar."
      ],
      "items": [
        {
          "name": "BJJ e grappling",
          "title": "A assiduidade também se treina.",
          "body": "Consulta quantas aulas cada aluno frequentou e o seu percurso entre graduações. Prepara a próxima graduação com o histórico à mão.",
          "details": [
            "Presenças por aula e aluno",
            "Histórico de cintos e graduações",
            "Grupos de gi, no-gi e competição"
          ]
        },
        {
          "name": "Judo e artes marciais",
          "title": "Cada graduação tem um percurso.",
          "body": "Organiza grupos por idade e nível. Revê a participação de cada aluno antes de uma avaliação ou mudança de cinto.",
          "details": [
            "Grupos de crianças e adultos",
            "Acompanhamento de presenças e graduações",
            "Aulas organizadas por professor"
          ]
        },
        {
          "name": "Muay Thai, MMA e mais",
          "title": "Acompanha o ritmo da equipa.",
          "body": "Muay Thai, kickboxing, MMA ou preparação física. Sabe quem treina, com que frequência e com que regularidade.",
          "details": [
            "Várias modalidades numa academia",
            "Histórico de treinos",
            "Mensalidades e renovações à vista"
          ]
        }
      ]
    },
    "inventory": {
      "title": "E aquele quimono, está pago?",
      "body": "Controla o stock de quimonos e equipamento, os pagamentos e as entregas pendentes.",
      "product": "Quimono de treino",
      "variant": "Azul / A2",
      "stock": "Em stock",
      "unit": "unidades disponíveis",
      "sale": "Venda de quimono",
      "paid": "Paga",
      "delivery": "Entrega pendente"
    },
    "pricing": {
      "title": [
        "Um preço claro.",
        "A tua academia."
      ],
      "body": "Começa com uma academia. Acrescenta mais quando a equipa crescer.",
      "monthly": "Mensal",
      "annual": "Anual",
      "annualSaving": "Poupa 2 meses com o pagamento anual",
      "plan": "A tua academia",
      "periodMonth": "/mês",
      "periodYear": "/ano",
      "afterTrial": "Após o período de teste gratuito",
      "sites": "Número de academias",
      "subtract": "Remover uma academia",
      "add": "Adicionar uma academia",
      "included": "O teu dia a dia, num só lugar",
      "perSite": "Cada academia adicional",
      "members": "alunos ativos incluídos",
      "features": [
        "Alunos, aulas e acompanhamento de graduações",
        "Presenças manuais e fotos de aulas",
        "Mensalidades, pagamentos e renovações",
        "Inventário e gestão de várias academias"
      ],
      "cta": "Começar 7 dias grátis",
      "first": "Primeira academia",
      "additional": "Academias adicionais",
      "noAdditional": "Sem academias adicionais",
      "savings": "de poupança por ano",
      "save": "Poupas",
      "savePotential": "Poupa",
      "discount": "menos",
      "annualLabel": "Com o plano anual",
      "compare": "face ao pagamento mensal",
      "billed": "Faturação anual",
      "annualTotal": "Total anual",
      "note": "As comissões do prestador de pagamentos são cobradas à parte."
    },
    "faqTitle": "Esclarece as tuas dúvidas.",
    "faqs": [
      {
        "q": "Como funciona o registo de presenças por reconhecimento facial?",
        "a": "Atualmente podes carregar fotos e registar presenças manualmente. O reconhecimento automático ainda não está ativado. A demonstração mostra a identificação e a revisão previstas."
      },
      {
        "q": "E se alguém não aparecer ou não quiser usar a sua imagem?",
        "a": "Podes acrescentar essa pessoa à lista manualmente. O registo por foto exige a configuração adequada e o consentimento aplicável. Existe sempre uma alternativa manual."
      },
      {
        "q": "O gymindex decide quando mudar de cinto?",
        "a": "A decisão é do professor. O histórico de aulas, presenças e graduações dá-te contexto para avaliar a assiduidade em conjunto com o nível técnico."
      },
      {
        "q": "Posso ver quem pagou e quando renova?",
        "a": "A ficha de cada aluno reúne a mensalidade, os pagamentos registados e a próxima renovação. Na área de pagamentos encontras os valores em falta sem consultar aluno a aluno."
      },
      {
        "q": "Posso gerir várias modalidades ou academias?",
        "a": "Sim. Podes organizar BJJ, judo, Muay Thai, MMA, karaté e outras atividades na mesma academia e consultar cada academia em separado."
      },
      {
        "q": "Como muda o preço ao adicionar academias?",
        "a": "A primeira academia custa 49 € por mês e cada academia adicional, 29 €. Com pagamento anual são 490 € e 290 €, respetivamente. Cada academia inclui 500 alunos ativos. As comissões por cobrar aos alunos dependem do seu fornecedor."
      }
    ],
    "final": [
      "A tua academia.",
      "Ao teu ritmo."
    ],
    "finalBody": "Experimenta o gymindex grátis durante 7 dias.",
    "finalCta": "Começar 7 dias grátis",
    "copyright": "gymindex. Todos os direitos reservados."
  },
};

export type SiteCopy = typeof copy.es;
export function isLocale(value: string): value is Locale { return value === "es" || value === "en" || value === "pt"; }
