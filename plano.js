// O plano de base: exercícios, refeições e compras.
// O que mudares na app (Plano > Editar) fica guardado no telemóvel e passa à frente deste ficheiro.
// Não mudes os "id": é por eles que os registos antigos se ligam ao plano.
const PLANO_BASE = {
  metas: { kcal: 3000, p: 150, h: 375, l: 100, pesoInicial: 63, pesoObjetivo: 65.5 },

  // descanso em segundos. par: true = faz-se em par com o exercício seguinte e só se descansa no fim do par.
  // carga: true = regista os quilos.
  exercicios: {
    1: [ // segunda, Treino A
      { id: 'supino', nome: 'Supino', series: 4, reps: '6', descanso: 90, par: true, carga: true, nota: '' },
      { id: 'remada', nome: 'Remada', series: 4, reps: '8', descanso: 90, par: false, carga: true, nota: '' },
      { id: 'ombros', nome: 'Press de ombros com halteres', series: 3, reps: '8-10', descanso: 90, par: true, carga: true, nota: '' },
      { id: 'puxada', nome: 'Puxada', series: 3, reps: '8-10', descanso: 90, par: false, carga: true, nota: '' },
      { id: 'legcurl', nome: 'Leg curl leve', series: 2, reps: '12', descanso: 60, par: true, carga: true, nota: '' },
      { id: 'prancha', nome: 'Prancha lateral', series: 2, reps: '30 s por lado', descanso: 60, par: false, carga: false, nota: '' }
    ],
    3: [ // quarta, Treino B
      { id: 'saltos', nome: 'Saltos para a caixa', series: 3, reps: '4', descanso: 60, par: false, carga: false, nota: 'sempre explosivos' },
      { id: 'agach', nome: 'Agachamento', series: 4, reps: '5', descanso: 120, par: false, carga: true, nota: '' },
      { id: 'romeno', nome: 'Peso morto romeno', series: 3, reps: '6-8', descanso: 120, par: false, carga: true, nota: '' },
      { id: 'inclinado', nome: 'Supino inclinado', series: 3, reps: '8', descanso: 90, par: true, carga: true, nota: '' },
      { id: 'elev', nome: 'Elevações', series: 3, reps: '8', descanso: 90, par: false, carga: false, nota: '' },
      { id: 'copen', nome: 'Prancha Copenhagen', series: 2, reps: '6-8 por lado', descanso: 45, par: false, carga: false, nota: '' },
      { id: 'gemeos', nome: 'Gémeos', series: 2, reps: '10', descanso: 45, par: false, carga: true, nota: '' }
    ]
  },

  // p proteína, h hidratos, l gordura, em gramas. São estimativas a partir dos alimentos de cada refeição.
  refeicoes: [
    { id: '0', hora: '08:00', nome: 'Pequeno-almoço', desc: '3 torradas de pão de chia, 100 g de queijo cottage, 300 ml de leite', kcal: 540, p: 34, h: 65, l: 16 },
    { id: '1', hora: '10:30', nome: 'Lanche da manhã', desc: '1 iogurte, 1 banana, um punhado de nozes', kcal: 340, p: 9, h: 34, l: 19 },
    { id: '2', hora: '13:00', nome: 'Almoço', desc: '100 g de arroz ou massa em cru, 130 g de frango, peru ou peixe, legumes, 1 colher de sopa de azeite', kcal: 660, p: 40, h: 86, l: 16 },
    { id: '3', hora: '17:00', nome: 'Lanche da tarde', desc: 'Batido: 300 ml de leite, 60 g de aveia, 1 banana, 1 colher de sopa de manteiga de amendoim', kcal: 560, p: 23, h: 77, l: 17 },
    { id: '4', hora: '20:30', nome: 'Jantar', desc: '400 g de batata ou 100 g de massa, 130 g de carne ou peixe ou 2-3 ovos, legumes, 1 colher de sopa de azeite', kcal: 640, p: 39, h: 76, l: 20 },
    { id: '5', hora: '22:30', nome: 'Ceia', desc: '1 fatia de pão com 1 colher de sopa de manteiga de amendoim, 1 peça de fruta', kcal: 260, p: 8, h: 37, l: 10 }
  ],

  compras: [
    { id: '0', nome: 'Pão de chia', qtd: '28 fatias, cerca de 1,1 kg' },
    { id: '1', nome: 'Queijo cottage', qtd: '700 g' },
    { id: '2', nome: 'Leite', qtd: '4,2 L' },
    { id: '3', nome: 'Iogurtes', qtd: '7' },
    { id: '4', nome: 'Ovos', qtd: '6, para 2 jantares' },
    { id: '5', nome: 'Frango, peru, carne ou peixe', qtd: '1,6 kg' },
    { id: '6', nome: 'Arroz e massa', qtd: '1 kg' },
    { id: '7', nome: 'Batata', qtd: '1,6 kg, para 4 jantares' },
    { id: '8', nome: 'Aveia', qtd: '420 g' },
    { id: '9', nome: 'Legumes', qtd: 'cerca de 2,8 kg' },
    { id: '10', nome: 'Bananas', qtd: '14' },
    { id: '11', nome: 'Outra fruta', qtd: '7 peças' },
    { id: '12', nome: 'Nozes', qtd: '175 g' },
    { id: '13', nome: 'Manteiga de amendoim', qtd: 'cerca de 210 g' },
    { id: '14', nome: 'Azeite', qtd: 'cerca de 200 ml' }
  ],

  // Nomes de exercícios apagados na app, para o histórico continuar legível.
  antigos: {}
};

// Título, conselho e etiqueta de cada dia, de domingo (0) a sábado (6).
const DIAS = [
  ['Jogo', 'Arroz ou massa 3 horas antes, com pouca gordura', 'Jogo'],
  ['Treino A', 'Tronco e pernas leves, 45 minutos', 'Gym A'],
  ['Futebol', 'Batido 1h30 a 2h antes, jantar logo depois', 'Fut.'],
  ['Treino B', 'Pernas, potência e agilidade, 45 minutos', 'Gym B'],
  ['Futebol', 'Batido 1h30 a 2h antes, jantar logo depois', 'Fut.'],
  ['Futebol', 'Batido 1h30 a 2h antes, jantar logo depois', 'Fut.'],
  ['Descanso', 'Recupera e come bem para o jogo de amanhã', 'Desc.']
];

const REGRAS = [
  ['Ginásio', ['Aquece 5 minutos e acaba cada série com 2 repetições de reserva.', 'Completaste todas as séries? Sobe 2,5 kg na vez seguinte.', 'Nas semanas 6 e 12 faz metade das séries, para recuperar.', 'Se sentires as pernas pesadas à quinta, tira uma série ao agachamento e outra ao peso morto.']],
  ['Comida', ['Meta: cerca de {kcal} kcal por dia. Para manter 63 kg seriam cerca de 2700 a 2750.', 'Proteína: cerca de {p} g por dia, repartida pelas refeições. Hidratos: {h} g. Gordura: {l} g.', 'Falhaste uma refeição? Junta o que faltou à seguinte ou bebe um batido.', 'Dia corrido: junta o lanche da manhã ao pequeno-almoço.', 'Futebol: batido 1h30 a 2h antes, jantar logo depois.', 'Domingo: arroz ou massa 3 horas antes do jogo, com pouca gordura.']],
  ['Suplementos', ['Creatina: 3 a 5 g por dia, a qualquer hora. Pode dar até 1 kg de água nas primeiras semanas. Com problemas de rins, fala antes com um médico.', 'Proteína em pó: só quando falhares uma refeição.']],
  ['Peso', ['Pesa-te 3 manhãs por semana e olha para a média, não para um dia só.', 'Sem subir em 2 semanas: mais 200 kcal, por exemplo 50 g de arroz ou massa.', 'A subir mais de 0,4 kg por semana: menos 150 a 200 kcal.']]
];
