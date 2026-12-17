/** Fonte única dos dados do Vibrato. Cada facto aponta para uma fonte em SOURCES. */
export type Stage = 'saida' | 'coracao' | 'fundo'
export interface Note {
  id: string
  name: string
  stage: Stage
  profile: string
  role: string
  text: string
  /** cor ambiente sugerida no explorador */
  tint: string
  /** interpretação visual abstrata, sem ingrediente físico retratável */
  abstract?: boolean
}

export const OFFICIAL_URL = 'https://sospirointernational.com/products/vibrato'
export const CONSULTED = '17 de dezembro de 2026'

export const STAGES: Record<Stage, { name: string; movement: string; title: string; intro: string }> = {
  saida: { name: 'Saída', movement: 'Primeiro movimento', title: 'O despertar', intro: 'A casca se rompe e a luz entra. Três cítricos abrem em uníssono, o gengibre aquece por baixo e o alecrim traça uma linha verde que os mantém em tensão.' },
  coracao: { name: 'Coração', movement: 'Segundo movimento', title: 'O coração', intro: 'O brilho recua meio passo. Pétalas claras ocupam o ar e a madeira, ainda pálida, começa a dar chão ao que antes era só impulso.' },
  fundo: { name: 'Fundo', movement: 'Terceiro movimento', title: 'A ressonância', intro: 'O que resta quando a nota principal já soou. Raiz, folha, resina e madeira vibram em baixa frequência, próximas da pele.' },
}

export const NOTES: Note[] = [
  { id: 'toranja', name: 'Toranja', stage: 'saida', tint: '#DE796A', profile: 'Cítrico, luminoso e levemente amargo.', role: 'Proporciona uma abertura fresca e energética.', text: 'É a primeira coisa que se percebe: suculenta, com um amargor fino que impede o conjunto de soar doce.' },
  { id: 'bergamota', name: 'Bergamota', stage: 'saida', tint: '#D6D77A', profile: 'Cítrico, aromático e delicadamente floral.', role: 'Dá polimento à abertura e faz a ponte para as flores.', text: 'Mais elegante que ácida. Arredonda a toranja e antecipa, em voz baixa, o que virá no coração.' },
  { id: 'mandarina', name: 'Mandarina', stage: 'saida', tint: '#E39A4E', profile: 'Cítrico, doce e solar.', role: 'Acrescenta doçura natural e suaviza as arestas amargas.', text: 'Traz a maciez do trio cítrico. Onde a toranja corta, a mandarina acolhe.' },
  { id: 'gengibre', name: 'Gengibre', stage: 'saida', tint: '#D8B56A', profile: 'Especiado, fresco e picante.', role: 'Cria vibração e prolonga a sensação de frescor.', text: 'Um calor que chega frio. É ele quem dá à abertura o tremor que o nome promete.' },
  { id: 'alecrim', name: 'Alecrim', stage: 'saida', tint: '#69805A', profile: 'Herbal, aromático e canforado.', role: 'Introduz o verde e dá verticalidade aos cítricos.', text: 'Seco e mediterrâneo, desenha o contorno que separa este frescor de uma colônia comum.' },
  { id: 'magnolia', name: 'Magnólia', stage: 'coracao', tint: '#EFE2CB', profile: 'Floral, cremoso, com um reflexo cítrico.', role: 'Faz a passagem do frescor para a textura.', text: 'Flor de pétala espessa e aroma limpo. Guarda algo de limão, e por isso a transição quase não se nota.' },
  { id: 'rosa', name: 'Rosa damascena', stage: 'coracao', tint: '#D98F93', profile: 'Floral, rica, levemente melada.', role: 'Dá corpo e profundidade ao coração.', text: 'Não ocupa o centro do palco. Sustenta a magnólia por dentro e acrescenta calor sem peso.' },
  { id: 'madeiras', name: 'Madeiras claras', stage: 'coracao', tint: '#D9CEB9', profile: 'Amadeirado, seco e macio.', role: 'Estrutura as flores e prepara a chegada do fundo.', text: 'Madeira lixada, quase sem cor. É a primeira indicação de que a composição vai descer de registro.' },
  { id: 'vetiver', name: 'Vetiver', stage: 'fundo', tint: '#8B7A4E', profile: 'Terroso, seco e levemente defumado.', role: 'Ancora o frescor e conserva um traço verde no fundo.', text: 'Raiz, e não folha. Mantém viva a memória do alecrim muito depois de ele ter partido.' },
  { id: 'patchouli', name: 'Patchouli', stage: 'fundo', tint: '#6C6B3C', profile: 'Terroso, amadeirado e úmido.', role: 'Acrescenta densidade e prolonga a presença.', text: 'Usado como sombra: escurece as bordas da composição para que o centro pareça mais claro.' },
  { id: 'sandalo', name: 'Sândalo indiano', stage: 'fundo', tint: '#B27B4C', profile: 'Amadeirado, cremoso e leitoso.', role: 'Une as madeiras e deixa o fundo aveludado.', text: 'A textura do frasco em forma de aroma. Liso, morno e contínuo.' },
  { id: 'almiscar', name: 'Almíscar', stage: 'fundo', tint: '#E6E0D2', abstract: true, profile: 'Limpo, macio e próximo da pele.', role: 'Difunde a composição e cria a sensação de segunda pele.', text: 'Mais sensação do que cheiro. Aqui aparece como um véu, porque não há um objeto que o represente com honestidade.' },
  { id: 'ambar', name: 'Âmbar cristalino', stage: 'fundo', tint: '#AD773D', abstract: true, profile: 'Quente, resinoso e translúcido.', role: 'Ilumina o fundo e transmite calor.', text: 'Um âmbar sem opacidade, que deixa a luz atravessar. A forma mostrada é uma interpretação artística do acorde.' },
  { id: 'tonka', name: 'Fava-tonka', stage: 'fundo', tint: '#9A5F34', profile: 'Doce, amendoado, com nuance de feno e baunilha.', role: 'Arredonda o final e suaviza as madeiras.', text: 'A última palavra. Uma doçura seca que aparece quando quase tudo já silenciou.' },
]
export const NOTE_BY_ID = Object.fromEntries(NOTES.map((n) => [n.id, n])) as Record<string, Note>
export const notesOf = (s: Stage) => NOTES.filter((n) => n.stage === s)

export const FACTS = {
  brand: 'Sospiro', name: 'Vibrato', concentration: 'Eau de Parfum', volume: '100 ml', collection: 'The Classica Collection',
  year: '2022', perfumer: 'Christian Provenzano', audience: 'Compartilhável',
}

/** Pirâmide alternativa encontrada em plataformas e revendedores. Nunca misturar com a oficial. */
export const ALT_PYRAMID = {
  sources: 'Fragrantica, La Maison du Parfum, Fragrapedia',
  top: 'Toranja, bergamota, jasmim, magnólia', heart: 'Gengibre, notas herbais, notas atalcadas', base: 'Almíscar, cedro, âmbar, patchouli, raiz de íris',
}

/** Linha do tempo ilustrativa. Nenhum valor numérico é medição. */
export interface Moment { id: string; name: string; text: string; notes: string[]; reach: string }
export const TIMELINE: Moment[] = [
  { id: 'aplicacao', name: 'Aplicação', reach: 'Onda ampla e intensa', text: 'O álcool evapora e libera tudo de uma vez. Dê alguns segundos antes de julgar.', notes: ['toranja', 'bergamota', 'mandarina'] },
  { id: 'minutos', name: 'Primeiros minutos', reach: 'Onda ampla', text: 'Os cítricos dominam. O gengibre e o alecrim aparecem por trás, dando direção.', notes: ['toranja', 'gengibre', 'alecrim'] },
  { id: 'horas', name: 'Primeiras horas', reach: 'Presença clara ao redor', text: 'A abertura se acomoda. Magnólia e rosa suavizam o contraste.', notes: ['magnolia', 'rosa', 'gengibre'] },
  { id: 'intermediaria', name: 'Evolução intermediária', reach: 'Onda mais próxima', text: 'As madeiras claras assumem a estrutura e o frescor vira textura.', notes: ['madeiras', 'magnolia', 'vetiver'] },
  { id: 'secagem', name: 'Secagem', reach: 'Perto do corpo', text: 'Sândalo, patchouli e âmbar formam um fundo quente e contínuo.', notes: ['sandalo', 'patchouli', 'ambar'] },
  { id: 'residual', name: 'Presença residual', reach: 'Rente à pele', text: 'Almíscar e tonka. Quem percebe é quem está perto, ou a roupa no dia seguinte.', notes: ['almiscar', 'tonka'] },
]

export const PERFORMANCE: { term: string; text: string; kind: 'relato' | 'editorial' | 'oficial' }[] = [
  { term: 'Fixação', kind: 'relato', text: 'A faixa mais citada por revendedores e usuários fica entre 8 e 10 horas. Há quem relate mais de 10 a 12 horas, e há quem diga que a pele “consome” a fragrância bem antes.' },
  { term: 'Projeção', kind: 'relato', text: 'Descrita como forte no início e mais contida depois. Os relatos divergem bastante, de moderada a muito expansiva nas primeiras horas.' },
  { term: 'Rastro', kind: 'relato', text: 'Perceptível no começo e progressivamente íntimo. Em tecido, várias pessoas dizem notar o perfume no dia seguinte.' },
  { term: 'Presença', kind: 'oficial', text: 'A Sospiro descreve uma presença vibrante e acolhedora, e a chama de “belamente duradoura”. A marca não publica duração em horas.' },
  { term: 'Versatilidade', kind: 'editorial', text: 'Fresca o bastante para o calor, estruturada o bastante para a noite. Intensa: no trabalho, vale dosar.' },
]

export const OCCASIONS = [
  { name: 'Primavera e verão', text: 'O território natural dos cítricos e do gengibre.' },
  { name: 'Dias quentes', text: 'O amargor da toranja continua nítido quando a temperatura sobe.' },
  { name: 'Ambientes profissionais', text: 'Uma ou duas borrifadas. A abertura é expressiva em salas fechadas.' },
  { name: 'Encontros', text: 'Aplique com antecedência e chegue já no coração da fragrância.' },
  { name: 'Eventos e ocasiões sofisticadas', text: 'O fundo amadeirado acompanha alfaiataria e luz baixa.' },
  { name: 'Dia e noite', text: 'Luminosa de dia, mais quente e próxima à noite.' },
]

export interface Hotspot { id: string; name: string; text: string; pos: [number, number, number]; view: { theta: number; phi: number; dist: number; y: number } }
export const HOTSPOTS: Hotspot[] = [
  { id: 'veludo', name: 'Revestimento aveludado', pos: [-0.62, 0.25, 0.42], view: { theta: -0.75, phi: 0.12, dist: 5.2, y: 0.25 }, text: 'A Sospiro compara o toque do frasco ao de uma asa de borboleta. O pelo curto absorve a luz de frente e a devolve nas bordas.' },
  { id: 'tampa', name: 'Tampa escultural', pos: [0.34, 1.62, 0.16], view: { theta: 0.5, phi: 0.2, dist: 4.6, y: 1.38 }, text: 'Duas pontas, um vale e uma dobra que cruza a frente, como uma gola. O nome da casa está gravado na base.' },
  { id: 'medalhao', name: 'Medalhão dourado', pos: [0.02, -0.18, 0.66], view: { theta: 0.06, phi: 0.04, dist: 3.5, y: -0.2 }, text: 'A placa oval acompanha a curva do corpo. No centro, a borboleta, emblema de amor da casa.' },
  { id: 'nome', name: 'Identidade Vibrato', pos: [0.02, -0.56, 0.62], view: { theta: -0.1, phi: -0.02, dist: 2.7, y: -0.5 }, text: 'O nome vem em verde, vazado sobre o metal, e acompanha o arco inferior da elipse.' },
  { id: 'silhueta', name: 'Silhueta do frasco', pos: [0.8, -1.05, 0.05], view: { theta: 1.15, phi: 0.06, dist: 11, y: 0 }, text: 'Ombros largos que se estreitam até a base. O volume lateral deste modelo é uma interpretação, feita a partir de fotos frontais.' },
]

export const SOURCES = [
  { label: 'Sospiro, página oficial do Vibrato', url: OFFICIAL_URL, use: 'Coleção, concentração, volume, pirâmide olfativa e descrição.' },
  { label: 'Sospiro, About Sospiro', url: 'https://sospirointernational.com/pages/about-sospiro', use: 'História da casa, ópera e música, frasco de veludo e borboleta.' },
  { label: 'Sospiro, The Art of Sospiro', url: 'https://sospirointernational.com/pages/art-of-sospiro', use: 'Processo criativo e simbologia do frasco.' },
  { label: 'Sospiro, Perfumers', url: 'https://sospirointernational.com/pages/perfumers', use: 'Autoria do Vibrato e assinatura de Christian Provenzano.' },
  { label: 'CPL Aromas, Christian Provenzano', url: 'https://cplaromas.com/creative_talent/christian-provenzano/', use: 'Trajetória profissional.' },
  { label: 'Fragrantica, Vibrato', url: 'https://www.fragrantica.com/perfume/Sospiro-Perfumes/Vibrato-75930.html', use: 'Ano de lançamento e pirâmide alternativa.' },
  { label: 'Parfumo, avaliações do Vibrato', url: 'https://www.parfumo.com/Perfumes/Sospiro/vibrato', use: 'Relatos individuais de fixação e projeção.' },
  { label: 'La Maison du Parfum, Vibrato', url: 'https://www.lamaisonduparfum.com/products/vibrato', use: 'Pirâmide alternativa.' },
]
