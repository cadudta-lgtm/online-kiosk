// Agência de intercâmbio (tema "voyage"). Tudo aqui vem do site da própria agência; as regras de trabalho vêm da Immigration New Zealand.
// Os textos têm inglês e português, porque quem procura a agência costuma ser brasileiro.

export type Lang = "en" | "pt";
export type Text = { en: string; pt: string };
export type Shot = { img: string; alt: Text; pos?: string };
export type Course = {
  ad: string;       // título do anúncio com os detalhes
  name: Text; text: Text;
  level: number;    // nível mínimo de inglês: posição em `levels`
  age: number; weeks: number;
  hours?: Text;     // aulas por semana
  start?: "monday"; // sem isto, a data é combinada com a agência
  work?: boolean;   // curso do programa de estudo e trabalho
};
export type Exchange = {
  headline: Text; sub: Text;
  skies: string[];  // fotos fixas atrás da página: a viagem anda com a rolagem (voo, dia, pôr do sol, noite)
  levels: Text[];
  courses: Course[];
  shortestWork: number; // semanas do curso mais curto que dá direito a trabalho
  webinar: { nth: number; weekday: number; time: Text }; // orientação antes do embarque: enésimo dia da semana do mês
  welcome: { weekday: number; text: Text };
  tour: { weekday: number; text: Text };
  help: { title: Text; text: Text; shot?: Shot }[];
  work: { shot: Shot; title: Text; text: Text; facts: { big: string; label: Text }[]; note: Text; url: string };
  stay: { title: Text; text: Text; has: Text[]; shots: Shot[] };
  renew: Text[];
  phone: string; tel: string; whatsapp: string;
  hours: { from: number; to: number }; // segunda a sexta, hora de Auckland
  visit: Text;
};

const photo = (id: string, w = 1400) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&fit=crop&auto=format`;
const own = (id: string) => `https://d1d3plf1rcersv.cloudfront.net/files/accommodation_image/file/${id}`;

export const EGALI: Exchange = {
  headline: { en: "A Brazilian team is waiting for you in Auckland", pt: "Um time brasileiro te espera em Auckland" },
  sub: {
    en: "Egali arranges the course, the paperwork and the first bed. Then its Auckland team helps you settle in.",
    pt: "A Egali cuida do curso, da papelada e da primeira cama. Depois, o time de Auckland te ajuda a se instalar.",
  },
  skies: [photo("1436491865332-7a61a109cc05", 2200), photo("1613186656588-15bde9f1c493", 2200), photo("1604367078108-3ed095682132", 2200), photo("1595125990010-942f3e5dd3a3", 2200)],
  levels: [{ en: "Beginner", pt: "Iniciante" }, { en: "Intermediate", pt: "Intermediário" }, { en: "Upper intermediate", pt: "Pós-intermediário" }],
  courses: [
    { ad: "Study and work: General English", name: { en: "General English with work rights", pt: "Inglês geral com direito a trabalho" }, text: { en: "Speaking, writing, reading and listening, with a placement test on arrival.", pt: "Fala, escrita, leitura e escuta, com teste de nivelamento na chegada." }, level: 0, age: 18, weeks: 14, hours: { en: "20 lessons a week", pt: "20 aulas por semana" }, start: "monday", work: true },
    { ad: "Study and work: IELTS preparation", name: { en: "IELTS preparation with work rights", pt: "Preparatório IELTS com direito a trabalho" }, text: { en: "Practice tests in the format of the official exam.", pt: "Simulados no formato da prova oficial." }, level: 1, age: 18, weeks: 14, start: "monday", work: true },
    { ad: "Study and work: vocational course", name: { en: "Vocational course with work rights", pt: "Curso vocacional com direito a trabalho" }, text: { en: "Career training taught in English, similar to a Brazilian technical course.", pt: "Formação profissional em inglês, parecida com um curso técnico no Brasil." }, level: 2, age: 18, weeks: 24, hours: { en: "20 lessons a week", pt: "20 aulas por semana" }, work: true },
    { ad: "General English", name: { en: "General English", pt: "Inglês geral" }, text: { en: "For a shorter trip. All four skills, from your first words up.", pt: "Para uma viagem mais curta. As quatro habilidades, a partir do zero." }, level: 0, age: 15, weeks: 2, hours: { en: "from 15 lessons a week", pt: "a partir de 15 aulas por semana" }, start: "monday" },
    { ad: "General English 40+", name: { en: "General English 40+", pt: "Inglês geral 40+" }, text: { en: "The same skills, in a class for people over 40.", pt: "As mesmas habilidades, em turma para maiores de 40 anos." }, level: 0, age: 40, weeks: 2, hours: { en: "20 to 30 lessons a week", pt: "20 a 30 aulas por semana" }, start: "monday" },
    { ad: "Business English", name: { en: "Business English", pt: "Inglês para negócios" }, text: { en: "English for management, marketing and customer service.", pt: "Inglês para gestão, marketing e atendimento." }, level: 1, age: 16, weeks: 2, hours: { en: "20 to 30 lessons a week", pt: "20 a 30 aulas por semana" }, start: "monday" },
    { ad: "IELTS preparation", name: { en: "IELTS preparation", pt: "Preparatório IELTS" }, text: { en: "Practice tests in the format of the official exam.", pt: "Simulados no formato da prova oficial." }, level: 1, age: 16, weeks: 2, hours: { en: "15 to 35 lessons a week", pt: "15 a 35 aulas por semana" }, start: "monday" },
    { ad: "Cambridge exam preparation", name: { en: "Cambridge exam preparation", pt: "Preparatório Cambridge" }, text: { en: "Training for all four parts of the exam.", pt: "Treino para as quatro partes do exame." }, level: 1, age: 17, weeks: 4, hours: { en: "20 to 30 lessons a week", pt: "20 a 30 aulas por semana" } },
    { ad: "CELTA", name: { en: "CELTA", pt: "CELTA" }, text: { en: "The Cambridge certificate for people who want to teach English.", pt: "O certificado de Cambridge para quem quer dar aulas de inglês." }, level: 2, age: 18, weeks: 4, hours: { en: "30 lessons a week", pt: "30 aulas por semana" } },
  ],
  shortestWork: 14,
  webinar: { nth: 3, weekday: 3, time: { en: "8:30 pm, Brasília time, online", pt: "20h30, horário de Brasília, online" } },
  welcome: { weekday: 1, text: { en: "Welcome orientation with the Auckland team, in the afternoon.", pt: "Orientação de chegada com o time de Auckland, à tarde." } },
  tour: { weekday: 2, text: { en: "Walking tour of the city, at 2 pm.", pt: "Walking tour pela cidade, às 14h." } },
  help: [
    { title: { en: "See the city on foot", pt: "Conheça a cidade a pé" }, text: { en: "The walking tour leaves every Tuesday at 2 pm.", pt: "O walking tour sai toda terça-feira, às 14h." }, shot: { img: photo("1507097634215-e82e6b518529"), alt: { en: "The pink cycleway above the motorway in central Auckland", pt: "A ciclovia rosa sobre a rodovia, no centro de Auckland" } } },
    { title: { en: "Open a bank account and get your IRD number", pt: "Abra a conta no banco e peça o IRD" }, text: { en: "The team starts the bank account with you and guides the application for the tax number you need to be paid.", pt: "O time inicia a conta com você e orienta o pedido do IRD, o número de imposto que você precisa para receber salário." } },
    { title: { en: "Get your CV ready", pt: "Prepare seu currículo" }, text: { en: "Tips for a New Zealand CV and for the job search. You find the job; they help you look.", pt: "Dicas de currículo para a Nova Zelândia e de busca de emprego. Quem consegue a vaga é você; eles ajudam a procurar." } },
    { title: { en: "Get out of town", pt: "Saia da cidade" }, text: { en: "Networking events and trips through the year. Ask the team for the next date.", pt: "Eventos de networking e passeios ao longo do ano. Pergunte ao time a próxima data." }, shot: { img: photo("1577940855479-63ea3d0cfa6a"), alt: { en: "Piha beach and Lion Rock, west of Auckland", pt: "Praia de Piha e a Lion Rock, a oeste de Auckland" } } },
  ],
  work: {
    shot: { img: photo("1507914372368-b2b085b925a1", 2000), alt: { en: "A woman laughing behind the coffee machine in a café", pt: "Uma mulher rindo atrás da máquina de café" }, pos: "50% 40%" },
    title: { en: "Study and work on the same trip", pt: "Estude e trabalhe na mesma viagem" },
    text: { en: "New Zealand lets students work part-time when the course and the school meet its rules. Egali says most of its students find a job 4 to 8 weeks after they start looking.", pt: "A Nova Zelândia deixa o estudante trabalhar meio período quando o curso e a escola cumprem as regras. Segundo a Egali, a maioria consegue emprego de 4 a 8 semanas depois de começar a procurar." },
    facts: [
      { big: "25 h", label: { en: "of work a week, at most, while you study", pt: "de trabalho por semana, no máximo, durante as aulas" } },
      { big: "14", label: { en: "weeks in a row is the shortest English course that can include work", pt: "semanas seguidas é o menor curso de inglês que pode incluir trabalho" } },
      { big: "18+", label: { en: "is the age for Egali's study and work courses", pt: "é a idade para os cursos de estudo e trabalho da Egali" } },
    ],
    note: { en: "Your visa letter has the final word.", pt: "Quem decide é a carta do seu visto." },
    url: "https://www.immigration.govt.nz/study/once-you-have-a-student-visa/working-on-a-student-visa",
  },
  stay: {
    title: { en: "A bed for your first weeks", pt: "Uma cama para as primeiras semanas" },
    text: { en: "Shared Lodge by Egali is in central Auckland and takes only Egali students. Rooms are shared by three, and the kitchen and living room are for everyone.", pt: "O Shared Lodge by Egali fica no centro de Auckland e recebe só alunos da Egali. Os quartos são para três pessoas, e a cozinha e a sala são de todos." },
    has: [{ en: "Wi-Fi", pt: "Wi-Fi" }, { en: "Equipped kitchen", pt: "Cozinha equipada" }, { en: "Living room", pt: "Sala de estar" }, { en: "Blanket and pillow", pt: "Cobertor e travesseiro" }, { en: "Paid laundry", pt: "Lavanderia paga" }, { en: "Bathrooms in the corridor", pt: "Banheiros no corredor" }],
    shots: [
      { img: own("648/600_20190311-144813.jpg"), alt: { en: "Shared Lodge by Egali, Auckland", pt: "Shared Lodge by Egali, Auckland" } },
      { img: own("637/600_20190217-154204.jpg"), alt: { en: "Inside the lodge", pt: "Por dentro do lodge" } },
      { img: own("638/600_20190304-140446.jpg"), alt: { en: "Inside the lodge", pt: "Por dentro do lodge" } },
    ],
  },
  renew: [{ en: "Course", pt: "Curso" }, { en: "Student visa", pt: "Visto de estudante" }, { en: "Insurance", pt: "Seguro" }, { en: "Accommodation", pt: "Acomodação" }],
  phone: "+64 210 810 9478", tel: "+642108109478", whatsapp: "https://wa.egali.com.br/message",
  hours: { from: 10, to: 17 },
  visit: { en: "Visits are by appointment. The team gives you the address when you book.", pt: "As visitas são com hora marcada. O time passa o endereço no agendamento." },
};

/* Datas sem fuso: cada dia é o meio-dia em UTC, para nunca mudar de dia no navegador. */
const DAY = 86_400_000;
export const toDay = (iso: string) => new Date(`${iso}T12:00:00Z`);
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
/** Primeiro dia da semana `weekday` depois de `d` (nunca o próprio dia). */
export const nextWeekday = (d: Date, weekday: number) => addDays(d, ((weekday - d.getUTCDay() + 6) % 7) + 1);
const nthOfMonth = (y: number, m: number, nth: number, weekday: number) => {
  const first = new Date(Date.UTC(y, m, 1, 12));
  return addDays(first, ((weekday - first.getUTCDay() + 7) % 7) + (nth - 1) * 7);
};
/** Última orientação online entre hoje e dois dias antes da chegada (o voo leva mais de um dia). */
export function lastWebinar(today: Date, landing: Date, w: Exchange["webinar"]): Date | null {
  for (let back = 0; back <= 1; back++) {
    const d = nthOfMonth(landing.getUTCFullYear(), landing.getUTCMonth() - back, w.nth, w.weekday);
    if (d <= addDays(landing, -2)) return d >= today ? d : null;
  }
  return null;
}
