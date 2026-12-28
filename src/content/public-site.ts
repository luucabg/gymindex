import {formatMoney,publicSaasOffer,saasLimits} from '../lib/pricing.ts';

export type Locale = "es" | "en" | "pt";

export const copy = {
  es: {
    conversion: {
      noCard: "Sin tarjeta.", price: `Si continúas, ${formatMoney(publicSaasOffer.month.base,'es')}/mes por la primera sede.`, student: "Soy alumno", trialNote: "Prueba sin tarjeta. Elige tu plan solo si decides continuar.",
      faqs: [
        { q: "¿Necesito tarjeta para probarlo?", a: "No. Creas tu cuenta y los 7 días empiezan al crear tu equipo. No hay ningún cobro automático al terminar. Si decides continuar, contratas desde tu panel. Si no, conservas 30 días para descargar tus datos antes del borrado, con los avisos y límites de conservación aplicables." },
        { q: "¿Y si mis alumnos ya han pagado en otra plataforma?", a: "Puedes importar sus fichas por CSV y registrar hasta qué día están pagados. La cuota nueva empieza después de ese período. Antes, debes detener la renovación en la plataforma anterior; gymindex no la cancela por ti." },
        { q: "¿Cómo registro los cobros de mis alumnos?", a: "En Cuotas y cobros puedes registrar los pagos que has recibido y ver las cuotas pendientes. Stripe gestiona el pago de tu suscripción a gymindex." },
      ],
    },
    metaTitle: "Software para academias de artes marciales | gymindex",
    metaDescription: "Pasa lista, revisa cinturones y controla las cuotas de tu academia de artes marciales. Explora la demo sin registro o prueba gymindex 7 días sin tarjeta.",
    skip: "Saltar al contenido", nav: ["Producto", "Tu academia", "Precios", "Preguntas"], signIn: "Iniciar sesión", preview: "Así se ve tu academia", menu: "Abrir menú", closeMenu: "Cerrar menú", language: "Cambiar idioma",
    labels: { navigation: "Navegación principal", footer: "Navegación del pie", inventory: "Ejemplo visual de inventario", academyType: "Tipo de academia", disciplines: "Disciplinas", nextWeek: "Tu próxima semana", academy: "Tu academia", weekdays: ["L", "M", "X", "J", "V"], billing: "Periodo de facturación", demo: "Secciones de la demostración" },
    hero: ["Tu academia,", "en un solo lugar."],
    eyebrow: "Software para academias de artes marciales", explore: "Explorar el panel",
    sportMotion: { pause: "Pausar animación", play: "Reproducir animación" },
    intro: "Organiza las clases, pasa lista y controla las cuotas de tus alumnos.", trial: "7 días gratis",
    primary: "Probar 7 días gratis", secondary: "Ver presentación",
    photoAlt: "Dos practicantes de jiu-jitsu entrenando con kimono en el tatami", photoCaption: "La clase termina.", photoSub: "Su progreso continúa.",
    disciplines: ["Jiu-jitsu", "Judo", "Muay Thai", "MMA", "Grappling", "Karate", "Taekwondo", "Kickboxing", "Aikido", "Lucha", "Fitness"],
    productTitle: ["Cada clase cuenta.", "Cada alumno, también."],
    features: [
      { title: "Detecta quién deja de venir", text: "Consulta cuándo fue su última clase." },
      { title: "Un cinturón con historia", text: "Consulta las clases, los grados y los ascensos de cada alumno." },
      { title: "Cuotas al día", text: "Revisa lo cobrado, los pagos pendientes y las próximas renovaciones." },
    ],
    demo: {
      badge: "DEMO", location: "Sede", locations: ["Mislata", "Cork"], tabs: ["Resumen", "Alumnos", "Clases", "Cobros"], greeting: "Tu academia, al día.", date: "Viernes, 16 de octubre",
      members: "Alumnos activos", today: "Clases de hoy", collected: "Cobrado este mes", schedule: "En el tatami hoy", allClasses: "Ver clases", level: "Todos los niveles", teacher: "Profesor", capacity: "plazas",
      memberTitle: "Conoce su recorrido.", search: "Buscar alumno", active: "Activo", paused: "En pausa", empty: "No hay alumnos con esa búsqueda.", reset: "Limpiar búsqueda", name: "Alumno", discipline: "Disciplina", status: "Estado", progress: "Asistencia", classes: "clases", grade: "Grado", belts: ["Blanco", "Azul", "Morado", "Amarillo"],
      paymentsTitle: "Cuotas y renovaciones.", paid: "Pagado", pending: "Pendiente", amount: "Importe", subscription: "Cuota de octubre", paidOn: "Pago", renewsOn: "Renueva", noPayment: "Sin abonar", checkin: "Marcar asistencia", roster: "Lista de clase", selected: "seleccionados", photo: "Pasar lista con una foto", photoHint: "Reconocimiento facial, revisión y asistencia.",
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
      title: ["Un precio claro.", "Para tu academia."], body: "Empieza con una sede. Añade más cuando tu equipo crezca.", monthly: "Mensual", annual: "Anual", annualSaving: "Ahorra 2 meses con el pago anual", plan: "Tu academia", periodMonth: "/mes", periodYear: "/año", afterTrial: "Después de la prueba gratuita", sites: "Número de sedes", subtract: "Quitar una sede", add: "Añadir una sede", included: "Tu día a día, en un solo lugar", perSite: "Cada sede adicional", members: "alumnos activos incluidos", features: ["Cuentas de alumno, clases y grados", "Asistencia manual y fotos de clase", "Cuotas y registro de pagos", "Inventario y gestión de varias sedes"], cta: "Empezar 7 días gratis", first: "Primera sede", additional: "Sedes adicionales", noAdditional: "Sin sedes adicionales", savings: "de ahorro al año", save: "Ahorras", savePotential: "Ahorra", discount: "menos", annualLabel: "Con el plan anual", compare: "frente al pago mensual", billed: "Facturación anual", annualTotal: "Total anual",
    },
    faqTitle: "Resolvemos tus dudas.",
    faqs: [
      { q: "¿Qué incluye la asistencia?", a: "Puedes pasar lista manualmente y subir fotos de clase. La demo simula la revisión de coincidencias de reconocimiento facial." },
      { q: "¿gymindex decide cuándo subir un cinturón?", a: "La decisión es del profesor. El historial de clases, asistencias y grados te da contexto para valorar la constancia del alumno junto a su nivel técnico." },
      { q: "¿Puedo ver quién ha pagado y cuándo renueva?", a: "La ficha de cada alumno reúne su cuota, los pagos registrados y la próxima renovación. Desde cobros puedes localizar las cuotas pendientes sin revisar alumno por alumno." },
      { q: "¿Sirve para varias disciplinas o sedes?", a: "Sí. Puedes organizar BJJ, judo, Muay Thai, MMA, karate y otras actividades dentro de la misma academia, y consultar cada sede por separado." },
      { q: "¿Cómo cambia el precio al añadir sedes?", a: `La primera sede cuesta ${formatMoney(publicSaasOffer.month.base,'es')} al mes y cada sede adicional, ${formatMoney(publicSaasOffer.month.additional,'es')}. Con pago anual son ${formatMoney(publicSaasOffer.year.base,'es')} y ${formatMoney(publicSaasOffer.year.additional,'es')}, respectivamente. Cada sede incluye ${saasLimits.studentsPerLocation} alumnos activos.` },
    ],
    final: ["Tu academia.", "A tu ritmo."], finalBody: "Prueba gymindex gratis durante 7 días.", finalCta: "Empezar 7 días gratis", copyright: "gymindex. Todos los derechos reservados.",
  },
  en: {
    conversion: {
      noCard: "No card needed.", price: `${formatMoney(publicSaasOffer.month.base,'en')}/month for your first location if you continue.`, student: "I am a student", trialNote: "Try without a card. Choose a plan only if you decide to continue.",
      faqs: [
        { q: "Do I need a card to try it?", a: "No. Create your account; the 7 days start when you create your team. There is no automatic charge at the end. If you want to continue, subscribe from your dashboard. Otherwise, you have 30 days to download your data before deletion, subject to the applicable retention notices and safeguards." },
        { q: "What if students have already paid on another platform?", a: "Import their records by CSV and record the date they are paid through. Their new fee starts after that period. You must stop renewal on the previous platform first; gymindex does not cancel it for you." },
        { q: "How do I record student payments?", a: "Use Fees and payments to record payments received and see outstanding fees. Stripe handles your gymindex subscription." },
      ],
    },
    metaTitle: "Martial arts school management software | gymindex",
    metaDescription: "Take attendance, track belt ranks and manage membership fees for your martial arts school. Explore the demo or try gymindex free for 7 days without a card.",
    skip: "Skip to content", nav: ["Product", "Your academy", "Pricing", "Questions"], signIn: "Sign in", preview: "See your academy in action", menu: "Open menu", closeMenu: "Close menu", language: "Change language",
    labels: { navigation: "Main navigation", footer: "Footer navigation", inventory: "Inventory visual example", academyType: "Academy type", disciplines: "Disciplines", nextWeek: "Your next week", academy: "Your academy", weekdays: ["M", "T", "W", "T", "F"], billing: "Billing period", demo: "Demo sections" },
    hero: ["Your academy,", "all in one place."],
    eyebrow: "Martial arts school software", explore: "Explore the dashboard",
    sportMotion: { pause: "Pause animation", play: "Play animation" },
    intro: "Schedule classes, take attendance and keep track of fees.", trial: "7 days free", primary: "Try 7 days free", secondary: "Watch presentation",
    photoAlt: "Two jiu-jitsu practitioners training in gis on the mats", photoCaption: "The class ends.", photoSub: "Their progress continues.",
    disciplines: ["Jiu-jitsu", "Judo", "Muay Thai", "MMA", "Grappling", "Karate", "Taekwondo", "Kickboxing", "Aikido", "Wrestling", "Fitness"],
    productTitle: ["Every class counts.", "So does every student."],
    features: [
      { title: "Notice when someone stops coming", text: "See when they last attended a class." },
      { title: "A story behind every belt", text: "See every student’s classes, grades and promotions." },
      { title: "Keep track of fees", text: "See payments received, outstanding fees and upcoming renewals." },
    ],
    demo: {
      badge: "DEMO", location: "Location", locations: ["Mislata", "Cork"], tabs: ["Overview", "Students", "Classes", "Payments"], greeting: "Your academy at a glance.", date: "Friday, 16 October",
      members: "Active students", today: "Today's classes", collected: "Paid this month", schedule: "On the mats today", allClasses: "View classes", level: "All levels", teacher: "Coach", capacity: "places",
      memberTitle: "Know their journey.", search: "Search students", active: "Active", paused: "Paused", empty: "No students match your search.", reset: "Clear search", name: "Student", discipline: "Discipline", status: "Status", progress: "Attendance", classes: "classes", grade: "Grade", belts: ["White", "Blue", "Purple", "Yellow"],
      paymentsTitle: "Fees and renewals.", paid: "Paid", pending: "Pending", amount: "Amount", subscription: "October fee", paidOn: "Payment", renewsOn: "Renews", noPayment: "Unpaid", checkin: "Mark attendance", roster: "Class register", selected: "selected", photo: "Take attendance with a photo", photoHint: "Facial recognition, review and attendance.",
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
      title: ["One clear price.", "Your whole academy."], body: "Start with one location. Add more as your team grows.", monthly: "Monthly", annual: "Annual", annualSaving: "Save 2 months with annual billing", plan: "Your academy", periodMonth: "/month", periodYear: "/year", afterTrial: "After your free trial", sites: "Number of locations", subtract: "Remove a location", add: "Add a location", included: "Your day to day, in one place", perSite: "Each additional location", members: "active students included", features: ["Student accounts, classes and grades", "Manual attendance and class photos", "Fees and payment records", "Inventory and multiple locations"], cta: "Start 7 days free", first: "First location", additional: "Additional locations", noAdditional: "No additional locations", savings: "saved per year", save: "You save", savePotential: "Save", discount: "less", annualLabel: "With annual billing", compare: "compared with monthly billing", billed: "Billed annually", annualTotal: "Annual total",
    },
    faqTitle: "Your questions, answered.",
    faqs: [
      { q: "What attendance features are included?", a: "You can take attendance manually and upload class photos. The demo simulates the review of facial recognition matches." },
      { q: "Does gymindex decide when to promote a student?", a: "The coach makes that decision. Class, attendance and grade history give you context to assess consistency alongside technical ability." },
      { q: "Can I see who has paid and when they renew?", a: "Each student's record brings together their fee, recorded payments and next renewal. The payments view helps you find outstanding fees without checking every student individually." },
      { q: "Does it support multiple disciplines or locations?", a: "Yes. You can organise BJJ, judo, Muay Thai, MMA, karate and other activities within the same academy, and view each location separately." },
      { q: "How does adding locations affect the price?", a: `The first location is ${formatMoney(publicSaasOffer.month.base,'en')} per month and each additional location is ${formatMoney(publicSaasOffer.month.additional,'en')}. Annual billing is ${formatMoney(publicSaasOffer.year.base,'en')} and ${formatMoney(publicSaasOffer.year.additional,'en')} respectively. Each location includes ${saasLimits.studentsPerLocation} active students.` },
    ],
    final: ["Your academy.", "At your pace."], finalBody: "Try gymindex free for 7 days.", finalCta: "Start 7 days free", copyright: "gymindex. All rights reserved.",
  },
  pt: {
    conversion: {
      noCard: "Sem cartão.", price: `Se continuares, ${formatMoney(publicSaasOffer.month.base,'pt')}/mês pela primeira sede.`, student: "Sou aluno", trialNote: "Experimenta sem cartão. Escolhe um plano apenas se decidires continuar.",
      faqs: [
        { q: "Preciso de cartão para experimentar?", a: "Não. Cria a tua conta; os 7 dias começam quando crias a tua equipa. Não há cobrança automática no fim. Se quiseres continuar, subscreve no teu painel. Caso contrário, tens 30 dias para descarregar os dados antes da eliminação, com os avisos e as salvaguardas de conservação aplicáveis." },
        { q: "E se os alunos já pagaram noutra plataforma?", a: "Podes importar as fichas por CSV e registar até que dia estão pagas. A nova mensalidade começa depois desse período. Antes, deves parar a renovação na plataforma anterior; o gymindex não a cancela por ti." },
        { q: "Como registo os pagamentos dos alunos?", a: "Em Mensalidades e pagamentos podes registar o que recebeste e ver os valores em falta. O Stripe trata do pagamento da tua subscrição do gymindex." },
      ],
    },
    "metaTitle": "Sistema para academias de artes marciais | gymindex",
    "metaDescription": "Controle as presenças, as faixas e as mensalidades da sua academia de artes marciais. Explore a demonstração ou teste o gymindex por 7 dias sem cartão.",
    "skip": "Saltar para o conteúdo",
    "nav": [
      "Produto",
      "A tua academia",
      "Preços",
      "Perguntas"
    ],
    "signIn": "Iniciar sessão",
    "preview": "Vê a tua academia em ação",
    "menu": "Abrir menu",
    "closeMenu": "Fechar menu",
    "language": "Mudar de idioma",
    "labels": {
      "navigation": "Navegação principal",
      "footer": "Navegação do rodapé",
      "inventory": "Exemplo visual de inventário",
      "academyType": "Tipo de academia",
      "disciplines": "Modalidades",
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
      "A tua academia,",
      "num só lugar."
    ],
    "eyebrow": "Sistema para academias de artes marciais", "explore": "Explorar o painel",
    "sportMotion": { "pause": "Pausar animação", "play": "Reproduzir animação" },
    "intro": "Organiza as aulas, regista presenças e acompanha as mensalidades.",
    "trial": "7 dias grátis",
    "primary": "Experimentar 7 dias grátis",
    "secondary": "Ver apresentação",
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
        "title": "Percebe quem deixou de vir",
        "text": "Vê quando esteve na última aula."
      },
      {
        "title": "Um cinto com história",
        "text": "Consulta as aulas, os graus e as promoções de cada aluno."
      },
      {
        "title": "Mensalidades em dia",
        "text": "Vê o que recebeste, os pagamentos em falta e as próximas renovações."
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
        "Contas de aluno, aulas e graduações",
        "Presenças manuais e fotos de aulas",
        "Mensalidades e registo de pagamentos",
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
      "annualTotal": "Total anual"
    },
    "faqTitle": "Esclarece as tuas dúvidas.",
    "faqs": [
      {
        "q": "O que está incluído no registo de presenças?",
        "a": "Podes registar presenças manualmente e carregar fotos de aulas. A demo simula a revisão de correspondências de reconhecimento facial."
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
        "a": `A primeira academia custa ${formatMoney(publicSaasOffer.month.base,'pt')} por mês e cada academia adicional, ${formatMoney(publicSaasOffer.month.additional,'pt')}. Com pagamento anual são ${formatMoney(publicSaasOffer.year.base,'pt')} e ${formatMoney(publicSaasOffer.year.additional,'pt')}, respetivamente. Cada academia inclui ${saasLimits.studentsPerLocation} alunos ativos.`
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
