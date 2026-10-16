export type Locale = "es" | "en" | "pt";

export const copy = {
  es: {
    metaTitle: "gymindex | Menos gestión. Más tatami.",
    metaDescription: "Pasa lista con una foto. Sigue la asistencia, los grados, las cuotas y las renovaciones de tu academia desde un solo lugar.",
    skip: "Saltar al contenido", nav: ["Producto", "Tu academia", "Precios", "Preguntas"], signIn: "Iniciar sesión", preview: "Explorar gymindex", menu: "Abrir menú", closeMenu: "Cerrar menú", language: "Cambiar idioma",
    labels: { navigation: "Navegación principal", footer: "Navegación del pie", inventory: "Ejemplo visual de inventario", academyType: "Tipo de academia", nextWeek: "Tu próxima semana", academy: "Tu academia", weekdays: ["L", "M", "X", "J", "V"], billing: "Periodo de facturación", demo: "Secciones de la demostración" },
    hero: ["Menos gestión.", "Más"], heroWords: ["tatami.", "equipo.", "progreso."], heroAccessible: "Menos gestión. Más tatami.",
    eyebrow: "Reconocimiento facial para tu academia",
    intro: "Pasa lista con una foto. Sigue sus grados, detecta ausencias y controla cuotas y renovaciones.", trial: "7 días gratis",
    primary: "Ver cómo funciona", secondary: "Explorar la plataforma",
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
      body: "Haz una foto del grupo y súbela a la clase. gymindex identifica a los alumnos para registrar quién ha venido, qué día y a qué hora.",
      steps: ["Haz la foto y súbela", "Revisa los alumnos identificados", "Confirma la asistencia"],
      captions: ["Selecciona la clase, la fecha y la hora.", "Comprueba las coincidencias y añade a mano a quien falte.", "Consulta la asistencia en su historial y valora su próximo grado."],
      note: "También puedes pasar lista manualmente.",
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
      title: ["Una academia en orden.", "Un precio claro."], body: "Empieza con una sede. Añade más cuando tu equipo crezca.", monthly: "Mensual", annual: "Anual", annualSaving: "Ahorra 2 meses con el pago anual", plan: "Tu academia", periodMonth: "/mes", periodYear: "/año", tax: "Impuestos no incluidos", afterTrial: "Después de la prueba gratuita", sites: "Número de sedes", subtract: "Quitar una sede", add: "Añadir una sede", included: "Tu día a día, en un solo lugar", perSite: "Cada sede adicional", members: "alumnos activos incluidos", features: ["Alumnos, clases y seguimiento de grados", "Reconocimiento facial y asistencia manual", "Cuotas, pagos y renovaciones", "Inventario y gestión de varias sedes"], cta: "Explorar gymindex", first: "Primera sede", additional: "Sedes adicionales", noAdditional: "Sin sedes adicionales", savings: "de ahorro al año", save: "Ahorras", savePotential: "Ahorra", discount: "menos", annualLabel: "Con el plan anual", compare: "frente al pago mensual", billed: "Facturación anual", annualTotal: "Total anual", note: "Las comisiones del proveedor de pagos se cobran aparte.",
    },
    faqTitle: "Resolvemos tus dudas.",
    faqs: [
      { q: "¿Cómo funciona la asistencia por reconocimiento facial?", a: "Selecciona la clase y sube una foto del grupo. El reconocimiento facial propone los alumnos identificados. Revisas la lista, corriges lo necesario y confirmas. La asistencia queda vinculada al alumno, a la clase y a su fecha y hora." },
      { q: "¿Y si alguien no aparece o no quiere usar su imagen?", a: "Puedes añadirlo manualmente a la lista. La asistencia por foto requiere la habilitación correspondiente y el consentimiento aplicable. Siempre hay una alternativa manual." },
      { q: "¿gymindex decide cuándo subir un cinturón?", a: "La decisión es del profesor. El historial de clases, asistencias y grados te da contexto para valorar la constancia del alumno junto a su nivel técnico." },
      { q: "¿Puedo ver quién ha pagado y cuándo renueva?", a: "La ficha de cada alumno reúne su cuota, los pagos registrados y la próxima renovación. Desde cobros puedes localizar las cuotas pendientes sin revisar alumno por alumno." },
      { q: "¿Sirve para varias disciplinas o sedes?", a: "Sí. Puedes organizar BJJ, judo, Muay Thai, MMA, karate y otras actividades dentro de la misma academia, y consultar cada sede por separado." },
      { q: "¿Cómo cambia el precio al añadir sedes?", a: "La primera sede cuesta 49 € al mes y cada sede adicional, 29 €. Con pago anual son 490 € y 290 €, respectivamente. Cada sede incluye 500 alumnos activos. Impuestos y comisiones de pago aparte." },
    ],
    final: ["La próxima clase", "merece toda tu atención."], finalBody: "Prueba gymindex gratis durante 7 días.", finalCta: "Ver la asistencia por foto", copyright: "gymindex. Todos los derechos reservados.",
  },
  en: {
    metaTitle: "gymindex | Less admin. More mat time.",
    metaDescription: "Take attendance with a photo. Track each student's classes, grades, payments and renewals in one place.",
    skip: "Skip to content", nav: ["Product", "Your academy", "Pricing", "Questions"], signIn: "Sign in", preview: "Explore gymindex", menu: "Open menu", closeMenu: "Close menu", language: "Change language",
    labels: { navigation: "Main navigation", footer: "Footer navigation", inventory: "Inventory visual example", academyType: "Academy type", nextWeek: "Your next week", academy: "Your academy", weekdays: ["M", "T", "W", "T", "F"], billing: "Billing period", demo: "Demo sections" },
    hero: ["Less admin.", "More"], heroWords: ["mat time.", "progress.", "team time."], heroAccessible: "Less admin. More mat time.",
    eyebrow: "Facial recognition for your academy",
    intro: "Take attendance with a photo. Track grades, spot absences and stay on top of fees and renewals.", trial: "7 days free", primary: "See how it works", secondary: "Explore the platform",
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
      eyebrow: "ATTENDANCE WITH FACIAL RECOGNITION", title: ["One class photo.", "Every student counts."], body: "Take a group photo and upload it to the class. gymindex identifies students to record who attended, on which day and at what time.",
      steps: ["Take and upload a photo", "Review the identified students", "Confirm attendance"], captions: ["Select the class, date and time.", "Check the matches and manually add anyone missing.", "Review attendance history when assessing the next grade."],
      note: "You can also take attendance manually.", badge: "From photo to register", example: "Example class", action: "Take a photo", confirm: "Confirm selection", reset: "Try again", review: "Identified students", ready: "Class attendance", people: "students present", present: "Present", classDate: "16 Oct 2026", dateLabel: "Date and time", photoAlt: "Six people wearing gis pose together in a martial arts academy", framing: "Framing the team", scanning: "Identifying students", captureHint: "One photo. Attendance and fees at a glance.", paid: "Fees up to date", unpaid: "Fee outstanding", identified: "students identified", confirmed: "Register confirmed", paymentAmount: "Outstanding amount",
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
      title: ["An organised academy.", "A clear price."], body: "Start with one location. Add more as your team grows.", monthly: "Monthly", annual: "Annual", annualSaving: "Save 2 months with annual billing", plan: "Your academy", periodMonth: "/month", periodYear: "/year", tax: "Taxes not included", afterTrial: "After your free trial", sites: "Number of locations", subtract: "Remove a location", add: "Add a location", included: "Your day to day, in one place", perSite: "Each additional location", members: "active students included", features: ["Students, classes and grade tracking", "Facial recognition and manual attendance", "Fees, payments and renewals", "Inventory and multiple locations"], cta: "Explore gymindex", first: "First location", additional: "Additional locations", noAdditional: "No additional locations", savings: "saved per year", save: "You save", savePotential: "Save", discount: "less", annualLabel: "With annual billing", compare: "compared with monthly billing", billed: "Billed annually", annualTotal: "Annual total", note: "Payment provider fees are charged separately.",
    },
    faqTitle: "Your questions, answered.",
    faqs: [
      { q: "How does facial recognition attendance work?", a: "Select the class and upload a group photo. Facial recognition suggests identified students. Review the register, make any corrections and confirm. Attendance is linked to the student, the class and its date and time." },
      { q: "What if someone is missing or prefers not to use their image?", a: "You can add them to the register manually. Photo attendance requires the relevant setup and applicable consent. A manual alternative is always available." },
      { q: "Does gymindex decide when to promote a student?", a: "The coach makes that decision. Class, attendance and grade history give you context to assess consistency alongside technical ability." },
      { q: "Can I see who has paid and when they renew?", a: "Each student's record brings together their fee, recorded payments and next renewal. The payments view helps you find outstanding fees without checking every student individually." },
      { q: "Does it support multiple disciplines or locations?", a: "Yes. You can organise BJJ, judo, Muay Thai, MMA, karate and other activities within the same academy, and view each location separately." },
      { q: "How does adding locations affect the price?", a: "The first location is €49 per month and each additional location is €29. Annual billing is €490 and €290 respectively. Each location includes 500 active students. Taxes and payment fees are separate." },
    ],
    final: ["Your next class", "deserves your full attention."], finalBody: "Try gymindex free for 7 days.", finalCta: "See photo attendance", copyright: "gymindex. All rights reserved.",
  },
  pt: {
    "metaTitle": "gymindex | Menos gestão. Mais tatami.",
    "metaDescription": "Regista presenças com uma foto. Acompanha aulas, graduações, pagamentos e renovações da tua academia num só lugar.",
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
    "eyebrow": "Reconhecimento facial para a tua academia",
    "intro": "Regista presenças com uma foto. Acompanha graduações, faltas, pagamentos e renovações.",
    "trial": "7 dias grátis",
    "primary": "Ver como funciona",
    "secondary": "Explorar a plataforma",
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
      "body": "Tira uma foto do grupo e carrega-a na aula. O gymindex identifica os alunos para registar quem esteve presente, em que dia e a que horas.",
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
      "note": "Também podes registar presenças manualmente.",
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
        "Uma academia organizada.",
        "Um preço claro."
      ],
      "body": "Começa com uma academia. Acrescenta mais quando a equipa crescer.",
      "monthly": "Mensal",
      "annual": "Anual",
      "annualSaving": "Poupa 2 meses com o pagamento anual",
      "plan": "A tua academia",
      "periodMonth": "/mês",
      "periodYear": "/ano",
      "tax": "Impostos não incluídos",
      "afterTrial": "Após o período de teste gratuito",
      "sites": "Número de academias",
      "subtract": "Remover uma academia",
      "add": "Adicionar uma academia",
      "included": "O teu dia a dia, num só lugar",
      "perSite": "Cada academia adicional",
      "members": "alunos ativos incluídos",
      "features": [
        "Alunos, aulas e acompanhamento de graduações",
        "Reconhecimento facial e presenças manuais",
        "Mensalidades, pagamentos e renovações",
        "Inventário e gestão de várias academias"
      ],
      "cta": "Explorar gymindex",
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
        "a": "Seleciona a aula e carrega uma foto do grupo. O reconhecimento facial sugere os alunos identificados. Revê a lista, faz as correções necessárias e confirma. A presença fica associada ao aluno, à aula e à respetiva data e hora."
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
        "a": "A primeira academia custa 49 € por mês e cada academia adicional, 29 €. Com pagamento anual são 490 € e 290 €, respetivamente. Cada academia inclui 500 alunos ativos. Impostos e comissões de pagamento à parte."
      }
    ],
    "final": [
      "A próxima aula",
      "merece toda a tua atenção."
    ],
    "finalBody": "Experimenta o gymindex grátis durante 7 dias.",
    "finalCta": "Ver presenças por foto",
    "copyright": "gymindex. Todos os direitos reservados."
  },
};

export type SiteCopy = typeof copy.es;
export function isLocale(value: string): value is Locale { return value === "es" || value === "en" || value === "pt"; }
