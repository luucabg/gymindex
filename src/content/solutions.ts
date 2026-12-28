import type { Locale } from "./public-site.ts";

export type SolutionKey = "students" | "classes" | "payments" | "team" | "training" | "inventory";

type Guide = {
  slug: string;
  label: string;
  title: string;
  heading: string;
  summary: string;
  invitation: string;
  exercise: string;
  howTo: string;
  steps: readonly (readonly [string, string])[];
};

export type Solution = { key: SolutionKey } & Record<Locale, Guide>;

export const solutions: readonly Solution[] = [
  {
    key: "students",
    es: {
      slug: "software-academias-bjj",
      label: "Academias de jiu-jitsu",
      title: "Software de gestión para academias de BJJ",
      heading: "Gestiona tu academia de jiu-jitsu",
      summary: "Consulta cinturones, clases y asistencia de cada alumno de BJJ antes de una graduación.",
      invitation: "Abre una ficha de ejemplo sin registrarte.",
      exercise: "Compara el cinturón y las clases de Lucas con los de Hugo. Vuelve a Alumnos para cambiar de ficha.",
      howTo: "Cómo preparar la próxima graduación",
      steps: [
        ["Selecciona la disciplina", "Un alumno puede entrenar en varios grupos. Revisa su inscripción de BJJ antes de consultar el grado."],
        ["Comprueba la continuidad", "Lucas lleva 46 clases. Abre su historial para distinguir una falta puntual de un periodo sin entrenar."],
        ["Decide en el tatami", "La asistencia aporta contexto. El profesor valora la técnica y decide cuándo corresponde el siguiente cinturón."],
      ],
    },
    en: {
      slug: "bjj-academy-software",
      label: "Jiu-jitsu academies",
      title: "BJJ gym management software for jiu-jitsu academies",
      heading: "Manage your BJJ academy",
      summary: "Review belt ranks, classes and attendance before your next grading.",
      invitation: "Try a jiu-jitsu student profile in the interactive demo without signing up.",
      exercise: "Compare the belts and class counts for Lucas and Hugo. Choose Back to students to switch profiles.",
      howTo: "How to prepare for belt promotions",
      steps: [
        ["Choose the discipline", "A student may train in several groups. Start with their BJJ enrolment so you review the right rank."],
        ["Look at consistency", "Lucas has attended 46 classes. Check the dates to distinguish one absence from a longer break in training."],
        ["Decide on the mat", "Attendance adds context. The coach assesses technique and decides when the student is ready for the next belt."],
      ],
    },
    pt: {
      slug: "sistema-academia-jiu-jitsu",
      label: "Academias de jiu-jitsu",
      title: "Sistema de gestão para academias de jiu-jitsu",
      heading: "Gestão da academia de jiu-jitsu",
      summary: "Confira faixas, aulas e presenças antes da próxima graduação de jiu-jitsu.",
      invitation: "Explore a ficha de um aluno na demonstração sem criar conta.",
      exercise: "Compare a faixa e o número de aulas de Lucas e Hugo. Volte à lista de alunos para mudar de ficha.",
      howTo: "Como preparar a próxima graduação",
      steps: [
        ["Escolha a modalidade", "Um aluno pode treinar em vários grupos. Confirme a inscrição no jiu-jitsu para consultar a faixa certa."],
        ["Verifique a regularidade", "Lucas já fez 46 aulas. As datas do histórico ajudam a distinguir uma falta isolada de uma pausa mais longa."],
        ["Decida no tatame", "As presenças ajudam na avaliação. O professor observa a técnica e decide o momento de mudar de faixa."],
      ],
    },
  },
  {
    key: "classes",
    es: {
      slug: "control-asistencia-academias",
      label: "Asistencia a clase",
      title: "Control de asistencia para academias y gimnasios",
      heading: "Pasa lista desde el móvil",
      summary: "Registra la asistencia de tus alumnos en clase y consulta las listas guardadas sin pasar los datos del papel al ordenador.",
      invitation: "Prueba la demo sin cuenta.",
      exercise: "Marca a dos alumnos en la clase de las 17:30, guarda la asistencia y consulta el recuento en Resumen.",
      howTo: "Cómo pasar lista en una academia",
      steps: [
        ["Abre la clase correcta", "Comprueba la sede, el profesor y la hora. Dos grupos de la misma disciplina pueden entrenar el mismo día."],
        ["Marca las presencias", "Toca el nombre de quien ha venido. Si has marcado a alguien por error, vuelve a pulsar el botón antes de guardar."],
        ["Revisa el recuento", "Guarda la lista una vez y vuelve a la clase si necesitas corregirla. En la demo puedes comprobar el cambio desde Resumen."],
      ],
    },
    en: {
      slug: "gym-attendance-tracking",
      label: "Class attendance",
      title: "Class attendance tracking for gyms and academies",
      heading: "Take attendance on your phone",
      summary: "Mark students present in class and review saved registers without copying names from a paper sheet.",
      invitation: "Try the attendance tracker without an account.",
      exercise: "Mark two students present in the 17:30 class, save attendance and check the total in Overview.",
      howTo: "How to take a class register",
      steps: [
        ["Check the class", "Confirm the location, coach and start time. Two groups may practise the same discipline on the same day."],
        ["Mark students present", "Use the button beside each student. Tap it again to correct a name before saving the register."],
        ["Review the count", "Save the register once. Reopen the class to correct a mark. In the demo, switch to Overview to check the total."],
      ],
    },
    pt: {
      slug: "controle-presenca-academia",
      label: "Chamada e presenças",
      title: "Controle de presença para academias e escolas de luta",
      heading: "Faça a chamada pelo celular",
      summary: "Marque as presenças durante a aula e confira a lista salva sem passar os nomes do papel para o computador.",
      invitation: "Teste a chamada sem criar conta.",
      exercise: "Marque dois alunos na aula das 17h30, guarde as presenças e confira a contagem em Resumo.",
      howTo: "Como fazer a chamada na academia",
      steps: [
        ["Confira a aula", "Veja a unidade, o professor e o horário. Duas turmas da mesma modalidade podem treinar no mesmo dia."],
        ["Marque as presenças", "Use o botão ao lado do nome de cada aluno. Se precisar corrigir uma marcação, toque de novo antes de salvar."],
        ["Revise a contagem", "Salve a lista uma vez. Abra a turma de novo para corrigir uma presença. Na demonstração, confira o total em Resumo."],
      ],
    },
  },
  {
    key: "payments",
    es: {
      slug: "control-cuotas-academias",
      label: "Cuotas y cobros",
      title: "Control de cuotas y pagos de alumnos para academias",
      heading: "Controla las cuotas pendientes",
      summary: "Consulta qué alumnos están al día, cuánto queda por cobrar y cuándo renovar cada cuota.",
      invitation: "Prueba el filtro de pendientes sin crear una cuenta.",
      exercise: "Pulsa Pendiente y localiza los 65 € de Álex. Vuelve a Todas las cuotas para ver también las que ya se han pagado.",
      howTo: "Cómo revisar las cuotas del mes",
      steps: [
        ["Filtra lo que falta por cobrar", "El importe de la cuota y la cantidad pendiente pueden ser distintos. Revisa el saldo de cada alumno antes de contactar con él."],
        ["Registra lo que has recibido", "Al recibir efectivo o una transferencia, registra el pago en la academia. Marcar un pago recibido no carga dinero en la cuenta del alumno."],
        ["Comprueba las renovaciones", "Si cambias de sistema, importa las fichas por CSV e indica hasta qué fecha han pagado. Cancela por separado la renovación anterior."],
      ],
    },
    en: {
      slug: "academy-fee-tracking",
      label: "Membership fees",
      title: "Membership fee tracking for gyms and academies",
      heading: "See which fees are still due",
      summary: "Check student payments, outstanding balances and renewal dates in one place.",
      invitation: "Try the unpaid fees filter in the interactive demo without signing up.",
      exercise: "Choose Pending to find the €65 due from Álex. Switch back to All fees to see paid items too.",
      howTo: "How to review monthly fees",
      steps: [
        ["Filter outstanding balances", "The fee amount and the amount left to pay can differ. Check the balance against the student record before following up."],
        ["Record money received", "Record a cash payment or bank transfer once you receive it. Logging a payment does not charge the student."],
        ["Check renewal dates", "When switching systems, import student records by CSV and set the paid-through date. Cancel any previous recurring payments separately."],
      ],
    },
    pt: {
      slug: "controle-mensalidades-academia",
      label: "Mensalidades",
      title: "Controle de mensalidades e pagamentos de alunos",
      heading: "Acompanhe as mensalidades em aberto",
      summary: "Confira os pagamentos dos alunos, os valores em aberto e as datas de renovação.",
      invitation: "Experimente o filtro de pendências sem criar uma conta.",
      exercise: "Use o filtro de pendências para encontrar os 65 € de Álex. Volte à lista completa para ver as mensalidades pagas.",
      howTo: "Como conferir as mensalidades do mês",
      steps: [
        ["Filtre o que falta receber", "O valor da mensalidade pode ser diferente do saldo em aberto. Confira a diferença antes de entrar em contato com o aluno."],
        ["Registre os pagamentos", "Após receber em dinheiro ou por transferência, registre o pagamento. Esse registro não faz um débito na conta do aluno."],
        ["Confira as renovações", "Ao mudar de sistema, importe as fichas por CSV e indique até quando cada aluno já pagou. Cancele a renovação anterior separadamente."],
      ],
    },
  },
  {
    key: "team",
    es: {
      slug: "gestion-gimnasios-varias-sedes",
      label: "Academias con varias sedes",
      title: "Gestión de gimnasios y academias con varias sedes",
      heading: "Coordina las sedes de tu academia",
      summary: "Consulta los horarios, el equipo y las listas de alumnos de cada sede.",
      invitation: "Cambia de centro en la demo y calcula el precio para tus gimnasios.",
      exercise: "Selecciona Cork y abre Resumen. Allí la clase de BJJ empieza a las 18:00. En Mislata empieza a las 17:30.",
      howTo: "Cómo organizar dos sedes sin mezclar las clases",
      steps: [
        ["Elige la sede antes de abrir la lista", "Dos grupos pueden tener el mismo nombre. Revisa la sede y la hora local para elegir la clase correcta."],
        ["Consulta quién dirige el grupo", "En Mislata puedes ver a Marta en el equipo. Si cambias a Cork, verás a Sean. Comprueba qué profesores trabajan en cada centro."],
        ["Calcula el coste de ampliar", "En la calculadora de precios selecciona dos sedes. Compara los importes mensual y anual y revisa el límite de alumnos activos por sede."],
      ],
    },
    en: {
      slug: "multi-location-gym-management",
      label: "Multiple locations",
      title: "Multi-location gym and academy management software",
      heading: "Manage more than one gym",
      summary: "See each location’s timetable, coaching team and students.",
      invitation: "Switch between two gyms in the live demo and calculate the cost for your locations.",
      exercise: "Select Cork and open Overview. Its BJJ class starts at 18:00. In Mislata the same class starts at 17:30.",
      howTo: "How to keep two locations organised",
      steps: [
        ["Pick the location before taking attendance", "Classes at different gyms may share a name. Check the location and local start time before opening the register."],
        ["Check the coaching team", "Marta is on the team in Mislata. Switch to Cork to see Sean. Check which instructors work at each gym."],
        ["Estimate the cost of expanding", "Select two locations in the pricing calculator. Compare the monthly and annual totals and check the active student limit for each gym."],
      ],
    },
    pt: {
      slug: "gestao-academias-varias-unidades",
      label: "Várias unidades",
      title: "Sistema de gestão para academias com várias unidades",
      heading: "Gerencie as unidades da academia",
      summary: "Consulte horários, professores e alunos de cada unidade.",
      invitation: "Troque de academia na demonstração e calcule o preço para a sua rede.",
      exercise: "Selecione Cork e abra Resumo. A aula de jiu-jítsu começa às 18h. Em Mislata, a mesma aula começa às 17h30.",
      howTo: "Como organizar duas unidades",
      steps: [
        ["Escolha a unidade antes de fazer a chamada", "Turmas de academias diferentes podem ter o mesmo nome. Confira a unidade e a hora local antes de abrir a lista."],
        ["Consulte a equipe", "Marta aparece na equipe de Mislata. Ao escolher Cork, você encontra Sean. Veja quem trabalha em cada unidade."],
        ["Calcule o custo de expansão", "Selecione duas unidades na calculadora de preços. Compare os valores mensais e anuais e veja o limite de alunos ativos por unidade."],
      ],
    },
  },
  {
    key: "training",
    es: {
      slug: "portal-alumno-artes-marciales",
      label: "Portal del alumno",
      title: "Portal del alumno para academias de artes marciales",
      heading: "El progreso del alumno en su móvil",
      summary: "Tus alumnos pueden consultar su grado, las clases a las que han asistido y sus academias desde el móvil.",
      invitation: "Explora el portal con una ficha de ejemplo.",
      exercise: "Abre Mis asistencias para ver las fechas de Lucas. Después, consulta su sede en Mis academias.",
      howTo: "Qué puede consultar un alumno",
      steps: [
        ["Su disciplina y su grado", "Cuando un alumno pregunta qué cinturón figura en su ficha, puede consultar el grado que la academia ha registrado en BJJ."],
        ["Las clases a las que ha asistido", "El total de Lucas es de 46 clases. El historial le permite revisar fechas concretas y comentar una posible diferencia con el profesor."],
        ["La academia a la que pertenece", "La ficha pertenece a un centro. Para ver su propio historial, el alumno entra con la cuenta vinculada a su academia."],
      ],
    },
    en: {
      slug: "martial-arts-student-portal",
      label: "Student portal",
      title: "Student portal for martial arts academies",
      heading: "Let students check their progress",
      summary: "Students can look up their belt, attendance and academy on their phone.",
      invitation: "Explore a sample student account in the interactive demo.",
      exercise: "Open My attendance to see dates for Lucas. Then check his location under My academies.",
      howTo: "What students can check for themselves",
      steps: [
        ["Discipline and rank", "When a student asks which belt is on file, they can check the rank their academy recorded for BJJ."],
        ["Classes attended", "Lucas has attended 46 classes. The dated history lets him check a particular session and discuss any discrepancy with his coach."],
        ["Academy membership", "Each record belongs to an academy. Students use the account linked to their academy to see their own training history."],
      ],
    },
    pt: {
      slug: "portal-aluno-artes-marciais",
      label: "Portal do aluno",
      title: "Portal do aluno para academias de artes marciais",
      heading: "O progresso do aluno no celular",
      summary: "Seus alunos podem conferir a faixa, as aulas que frequentaram e as academias pelo celular.",
      invitation: "Explore o portal com uma ficha de demonstração.",
      exercise: "Abra o histórico de presenças de Lucas. Depois, consulte a unidade na lista de academias.",
      howTo: "O que o aluno pode consultar",
      steps: [
        ["Modalidade e graduação", "Quando quiser saber qual faixa consta na ficha, o aluno pode conferir a graduação registrada pela academia no jiu-jítsu."],
        ["Aulas frequentadas", "Lucas já fez 46 aulas. Com o histórico, ele pode consultar datas específicas e conversar com o professor se notar alguma diferença."],
        ["Vínculo com a academia", "Cada ficha pertence a uma academia. O aluno acessa a conta vinculada à academia para consultar o próprio histórico."],
      ],
    },
  },
  {
    key: "inventory",
    es: {
      slug: "control-stock-material-deportivo",
      label: "Material deportivo",
      title: "Control de stock y ventas de material en academias",
      heading: "Controla el stock de tu academia",
      summary: "Revisa existencias por talla y color, ventas de material y entregas pendientes.",
      invitation: "Prueba la consulta de kimonos y cinturones con dos sedes.",
      exercise: "Busca el kimono azul A2. Hay 8 en Mislata. Cambia la sede a Cork y comprueba cuántos quedan allí.",
      howTo: "Cómo responder a un pedido de material",
      steps: [
        ["Comprueba el modelo y la talla", "Que queden kimonos en la academia no garantiza que tengas la talla que te piden. Confirma la combinación de modelo, color y talla."],
        ["Consulta las unidades del centro", "En la demo quedan 5 kimonos azules A2 en Cork y 8 en Mislata. Revisa el centro de recogida antes de dar una respuesta."],
        ["Distingue pago y entrega", "Una venta puede estar pagada y seguir pendiente de entrega. Consulta ambos estados antes de cerrar el pedido."],
      ],
    },
    en: {
      slug: "gym-equipment-stock-control",
      label: "Gear and stock",
      title: "Gym stock control and martial arts gear sales",
      heading: "Track stock and gear sales",
      summary: "Check stock by size and colour, review gear sales and find outstanding deliveries.",
      invitation: "Try the demo with gis and belts at two academies.",
      exercise: "Find the blue A2 gi. There are 8 in Mislata. Switch the location to Cork and check how many are left.",
      howTo: "How to check a gear order",
      steps: [
        ["Confirm the model and size", "Having gis in stock does not guarantee the right fit. Check the model, colour and size requested by the student."],
        ["Check stock at the collection point", "In the demo there are 5 blue A2 gis in Cork and 8 in Mislata. Check the right location before promising a collection."],
        ["Separate payment from delivery", "A paid sale can still be awaiting collection. Review the delivery status before closing the order."],
      ],
    },
    pt: {
      slug: "controle-estoque-academia",
      label: "Estoque e material",
      title: "Controle de estoque e vendas para academias",
      heading: "Controle o estoque da academia",
      summary: "Consulte o estoque por tamanho e cor, confira as vendas e veja entregas pendentes.",
      invitation: "Teste a consulta de kimonos e faixas em duas unidades.",
      exercise: "Procure o kimono azul A2. Há 8 em Mislata. Troque a unidade para Cork e veja quantos restam.",
      howTo: "Como conferir um pedido de material",
      steps: [
        ["Confirme o modelo e o tamanho", "Ter kimonos disponíveis não garante o tamanho que o aluno pediu. Confira o modelo, a cor e o tamanho."],
        ["Veja a unidade de retirada", "Na demonstração há 5 kimonos azuis A2 em Cork e 8 em Mislata. Consulte a unidade certa antes de confirmar a retirada."],
        ["Confira o pagamento e a entrega", "Uma venda já paga pode continuar com a entrega pendente. Confira os dois registros antes de concluir o pedido."],
      ],
    },
  },
];

export function findSolution(locale: Locale, slug: string) {
  return solutions.find(item => item[locale].slug === slug);
}
