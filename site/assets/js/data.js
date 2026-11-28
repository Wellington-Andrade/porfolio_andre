// Conteúdo do portfólio. Por enquanto as imagens são as páginas do PDF
// (assets/pages = alta resolução, assets/thumbs = miniaturas).
// Quando os assets separados chegarem, troque "pages" por caminhos de imagem
// (ex.: { src: "assets/img/piet/poster-01.webp" }) — o render aceita os dois.
//
// Textos bilíngues: use { pt: "...", en: "..." }. Texto simples (string) vale pros dois idiomas.

const PROFILE = {
  name: "André Alves",
  instagram: "alvesrm_",
  email: "Andre032003@gmail.com",
  about: {
    pt: "Atuo como Designer Gráfico e de Produto, Estilista e Desenvolvedor de Produto para marcas de moda, com foco na viabilização das peças. Tenho experiência tanto na área criativa, como criação de coleções, estampas, assets, desenvolvimento de identidade visual, quanto nas etapas técnicas do processo, incluindo fichas técnicas, desenhos técnicos, conhecimento em processos têxteis, ajustes de modelagem, entre outros, sempre buscando consistência visual.",
    en: "I work as a Graphic and Product Designer, Stylist and Product Developer for fashion brands, focused on making garments production-ready. My experience spans the creative side — collections, prints, assets and visual identity — and the technical stages of the process, including tech packs, technical drawings, textile processes and pattern adjustments, always aiming for visual consistency.",
  },
};

// Cada marca tem um "layout": uma sequência de blocos que imita a diagramação
// das páginas do PDF (hero de tela cheia, grade de pôsteres sobre o estádio etc.).
// Tipos de bloco: hero, grid, full, text. Ver renderBlock() em main.js.
const P = (n) => `assets/pages/p${String(n).padStart(2, "0")}.webp`;
const I = (path) => `assets/img/${path}`;

// Logos de clientes (recortados da página 2 do PDF, brancos com fundo transparente)
const CLIENT_LOGOS = [
  { name: "Piet", src: "assets/img/clients/logo-01.webp" },
  { name: "Heineken", src: "assets/img/clients/logo-02.webp" },
  { name: "Swarovski", src: "assets/img/clients/logo-03.webp" },
  { name: "Asics", src: "assets/img/clients/logo-04.webp" },
  { name: "Oakley", src: "assets/img/clients/logo-05.webp" },
  { name: "P_Andrade", src: "assets/img/clients/logo-06.webp" },
  { name: "Puma", src: "assets/img/clients/logo-07.webp" },
  { name: "KidSuper Studios", src: "assets/img/clients/logo-08.webp" },
  { name: "Peugeot", src: "assets/img/clients/logo-09.webp" },
  { name: "Levi's", src: "assets/img/clients/logo-10.webp" },
  { name: "Petrobras", src: "assets/img/clients/logo-11.webp" },
  { name: "0.0.0.0", src: "assets/img/clients/logo-12.webp" },
  { name: "Reborn Studios", src: "assets/img/clients/logo-13.webp" },
  { name: "Sight Studios", src: "assets/img/clients/logo-14.webp" },
  { name: "Halt Fever", src: "assets/img/clients/logo-15.webp" },
  { name: "Soleil Passionnés", src: "assets/img/clients/logo-16.webp" },
  { name: "Amen", src: "assets/img/clients/logo-17.webp" },
];

const BRANDS = [
  {
    id: "piet",
    name: "Piet",
    tagline: { pt: "Farmers League SS/FW25 · assets gráficos e manual de marca", en: "Farmers League SS/FW25 · graphic assets and brand manual" },
    cover: 3,
    layout: [
      {
        type: "hero",
        bg: I("piet/stadium.webp"),
        logo: I("piet/wordmark.webp"),
        eyebrow: "Farmers League · SS/FW25",
        text: {
          pt: "Criação de materiais visuais e assets gráficos para a marca Piet. Aplicação de identidade visual em peças digitais e físicas, em colaboração com a equipe de criação para garantir unidade estética e consistência visual.",
          en: "Visual materials and graphic assets for Piet. Visual identity applied across digital and physical pieces, in collaboration with the creative team to ensure aesthetic unity and visual consistency.",
        },
      },
      {
        type: "grid",
        bg: I("piet/stadium.webp"),
        cols: 3,
        ratio: "4 / 5",
        title: "Logos / Assets",
        items: Array.from({ length: 12 }, (_, i) => I(`piet/poster-${String(i + 1).padStart(2, "0")}.webp`)),
      },
      { type: "full", src: P(9), caption: "Beanies" },
      { type: "full", src: P(10), caption: { pt: "Cachecóis", en: "Scarves" } },
      { type: "full", src: P(11), caption: { pt: "Aplicações de identidade", en: "Identity applications" } },
      {
        type: "text",
        eyebrow: { pt: "Manual de marca", en: "Brand manual" },
        title: { pt: "Manual Ilustrado de Etiquetagem e Padrões", en: "Illustrated Labeling and Standards Manual" },
        text: {
          pt: "Manual desenvolvido para padronizar a comunicação visual e técnica aplicada às peças da marca: diretrizes de etiquetagem, acabamentos, posicionamentos e proporções gráficas. Construído sobre a linguagem estética da Piet, une precisão técnica e expressão criativa, com ilustrações que facilitam a aplicação dos padrões pelos setores de desenvolvimento, produção e design.",
          en: "A manual created to standardize the visual and technical communication applied to the brand's garments: labeling guidelines, finishes, placements and graphic proportions. Built on Piet's aesthetic language, it combines technical precision and creative expression, with illustrations that make the standards easy to apply across development, production and design.",
        },
      },
      { type: "full", src: P(27) },
      { type: "full", src: P(28) },
    ],
  },
  {
    id: "kidsuper-piet",
    name: "KidSuper × Piet",
    tagline: { pt: "Paris Fashion Week · janeiro 2025", en: "Paris Fashion Week · January 2025" },
    cover: 12,
    layout: [
      { type: "hero", bg: P(12), plain: true },
      {
        type: "text",
        eyebrow: { pt: "Paris Fashion Week · 25 jan 2025", en: "Paris Fashion Week · Jan 25, 2025" },
        title: "KidSuper Studios × Piet",
        text: {
          pt: "Peças da colaboração KidSuper × Piet apresentadas na Paris Fashion Week e no desfile da Piet na São Paulo Fashion Week (11 de abril de 2025).",
          en: "Pieces from the KidSuper × Piet collaboration, shown at Paris Fashion Week and at Piet's São Paulo Fashion Week show (April 11, 2025).",
        },
      },
      { type: "full", src: P(13) },
      { type: "full", src: P(14) },
      { type: "full", src: P(15) },
    ],
  },
  {
    id: "amen",
    name: "Welcome to Amen",
    tagline: { pt: "Logos e assets · @welcometoamen", en: "Logos and assets · @welcometoamen" },
    cover: 33,
    layout: [
      {
        type: "hero",
        logo: I("amen/logos.webp"),
        logoBlend: "normal",
        eyebrow: "@welcometoamen",
        text: { pt: "Logos e assets gráficos para a Welcome to Amen.", en: "Logos and graphic assets for Welcome to Amen." },
      },
      {
        type: "grid",
        cols: 4,
        ratio: "1 / 2.75",
        title: "Lookbook",
        items: [1, 2, 3, 4].map((i) => I(`amen/look-${i}.webp`)),
      },
    ],
  },
  {
    id: "exclusivist",
    name: "Exclusivist",
    tagline: { pt: "Logos e assets", en: "Logos and assets" },
    cover: 35,
    layout: [
      {
        type: "hero",
        title: "Exclusivist",
        eyebrow: "Logos / Assets",
        text: { pt: "Variações de logo e assets gráficos para a Exclusivist.", en: "Logo variations and graphic assets for Exclusivist." },
      },
      {
        type: "grid",
        cols: 3,
        ratio: "16 / 10",
        light: true,
        items: [1, 2, 3, 4, 5, 6].map((i) => I(`exclusivist/logo-${i}.webp`)),
      },
    ],
  },
  {
    id: "fance",
    name: "Fance", // TODO: confirmar nome/grafia com o André
    tagline: { pt: "Estampas e campanha", en: "Prints and campaign" },
    cover: 36,
    layout: [
      { type: "hero", bg: P(36), plain: true },
      {
        type: "text",
        eyebrow: { pt: "Estampas e campanha", en: "Prints and campaign" },
        title: "Fance",
        text: { pt: "Lettering, estampas e direção visual da campanha.", en: "Lettering, prints and visual direction for the campaign." },
      },
      { type: "full", src: P(37) },
    ],
  },
];

// Tags: o rótulo traduzido é o que aparece; a comparação do filtro usa o rótulo do idioma atual.
const TAG = {
  ilustracao: { pt: "Ilustração", en: "Illustration" },
  editorial: "Editorial",
  design: { pt: "Design gráfico", en: "Graphic design" },
};

const COLLAB = { pt: "Desenvolvimento de produto da collab.", en: "Product development for the collaboration." };

const PRODUCT = {
  intro: {
    title: { pt: "Desenvolvimento de Produto — Piet e P_Andrade", en: "Product Development — Piet and P_Andrade" },
    years: "2024 · 2025 · 2026",
    text: {
      pt: "O desenvolvimento de produto é a etapa que transforma conceito e ideias da peça em realidade, com soluções técnicas, garante viabilidade de produção e assegura que cada peça exista exatamente como foi imaginada. As fichas técnicas são o manual completo de cada produto: descrevem medidas, costuras, tecidos, acabamentos e processos, garantindo que qualquer fabricante produza a peça com precisão. São elas que tornam a criação executável.",
      en: "Product development is the stage that turns a garment's concept and ideas into reality: it brings technical solutions, ensures production feasibility and makes sure each piece exists exactly as it was imagined. Tech packs are the complete manual for each product — they describe measurements, seams, fabrics, finishes and processes, so any manufacturer can produce the piece with precision. They are what make the creation executable.",
    },
    stats: [
      { n: "20+", label: { pt: "coleções e cápsulas", en: "collections and capsules" } },
      { n: "600+", label: { pt: "peças desenvolvidas e lançadas", en: "pieces developed and released" } },
      { n: "350+", label: { pt: "fichas técnicas", en: "tech packs" } },
    ],
  },
  projects: [
    {
      title: { pt: "Desfile Piet — SPFW, Estádio do Pacaembu", en: "Piet show — SPFW, Pacaembu Stadium" },
      desc: {
        pt: "Responsável pelo desenvolvimento de produto e fichas técnicas do desfile da Piet na São Paulo Fashion Week, realizado no Estádio do Pacaembu, com as coleções Piet Farmers League 1 e 2.",
        en: "Responsible for product development and tech packs for Piet's São Paulo Fashion Week show at Pacaembu Stadium, featuring the Piet Farmers League 1 and 2 collections.",
      },
      tags: ["Piet"],
      pages: [18],
    },
    {
      title: { pt: "Piet — coleções", en: "Piet — collections" },
      desc: { pt: "Elaboração de mais de 350 fichas técnicas.", en: "Over 350 tech packs produced." },
      tags: ["Piet"],
      pages: [19, 20],
    },
    { title: "Piet × Swarovski", desc: COLLAB, tags: ["Piet", "Swarovski"], pages: [21] },
    { title: "P_Andrade × Asics", desc: COLLAB, tags: ["P_Andrade", "Asics"], pages: [22] },
    { title: "Piet × Oakley", desc: COLLAB, tags: ["Piet", "Oakley"], pages: [23, 24] },
    { title: "Piet × KidSuper Studios", desc: COLLAB, tags: ["Piet", "KidSuper"], pages: [25] },
    {
      title: { pt: "Desenhos técnicos", en: "Technical drawings" },
      desc: { pt: "Desenhos técnicos de peças.", en: "Technical drawings of garments." },
      tags: ["P_Andrade"],
      pages: [16],
    },
  ],
};

const DESIGN = {
  projects: [
    {
      title: { pt: "Cânhamo — impresso de conscientização", en: "Hemp — awareness print" },
      desc: {
        pt: "Ilustrações vetoriais (Adobe Illustrator) para um impresso sobre o cânhamo como matéria-prima sustentável. Projeto acadêmico do 4º semestre do Bacharelado em Design — Centro Universitário Senac Santo Amaro (2023).",
        en: "Vector illustrations (Adobe Illustrator) for a printed piece about hemp as a sustainable raw material. Academic project from the 4th semester of the Bachelor's in Design — Centro Universitário Senac Santo Amaro (2023).",
      },
      tags: [TAG.ilustracao, TAG.editorial],
      pages: [29, 30, 31, 32],
    },
    {
      title: { pt: "Exposição Universo em Desencontro", en: "“Universo em Desencontro” exhibition" },
      desc: {
        pt: "Design gráfico da exposição idealizada pela Galeria Maloka na Casa de Angola, que dá visibilidade a artistas visuais das margens e periferias das grandes metrópoles do Brasil.",
        en: "Graphic design for the exhibition conceived by Galeria Maloka at Casa de Angola, giving visibility to visual artists from the margins and outskirts of Brazil's major cities.",
      },
      tags: [TAG.design],
      pages: [39],
    },
    {
      title: { pt: "Pintura digital", en: "Digital painting" },
      desc: { pt: "Série de pinturas digitais.", en: "A series of digital paintings." },
      tags: [TAG.ilustracao],
      pages: [38],
    },
  ],
};

// Fotos que se alternam em cada bloco da home (a primeira é a que já está no HTML)
const HOME_SLIDES = {
  marcas: ["marcas", "marcas-2", "marcas-3", "marcas-4", "marcas-5"],
  produto: ["produto", "produto-2", "produto-3", "produto-4", "produto-5"],
  design: ["design", "design-2", "design-3", "design-4", "design-5"],
};

// Textos fixos da interface e das páginas
const UI = {
  nav: { marcas: { pt: "Marcas", en: "Brands" }, produto: { pt: "Produto", en: "Product" }, design: "Design" },
  workedWith: { pt: "Já trabalhei com", en: "Worked with" },
  back: { pt: "← Marcas", en: "← Brands" },
  prev: { pt: "Anterior", en: "Previous" },
  next: { pt: "Próxima", en: "Next" },
  all: { pt: "Todos", en: "All" },
  notFound: { pt: "Marca não encontrada", en: "Brand not found" },
  backToBrands: { pt: "← Voltar para marcas", en: "← Back to brands" },
  copy: { pt: "Copiar e-mail", en: "Copy email" },
  copied: { pt: "Copiado", en: "Copied" },
  copyFail: { pt: "Não deu pra copiar", en: "Couldn't copy" },
  zoomIn: { pt: "Ampliar", en: "Zoom in" },
  zoomOut: { pt: "Reduzir", en: "Zoom out" },
  close: { pt: "Fechar", en: "Close" },
  lbHint: { pt: "Clique na foto pra dar zoom · arraste pra mover", en: "Click the photo to zoom · drag to move" },
  modeMarquee: { pt: "Passando", en: "Scrolling" },
  modeStatic: { pt: "Estático", en: "Static" },
  enlarge: { pt: "Ampliar imagem", en: "Enlarge image" },
  pageAlt: { pt: "Página {n} do portfólio", en: "Portfolio page {n}" },
  langLabel: { pt: "Read in English", en: "Ler em português" },
  // textos estáticos das páginas (marcados com data-i18n no HTML)
  pages: {
    "home.marcas.title": { pt: "Marcas", en: "Brands" },
    "home.marcas.text": { pt: "Identidade, assets gráficos e manuais para marcas de moda.", en: "Identity, graphic assets and manuals for fashion brands." },
    "home.produto.title": { pt: "Produto", en: "Product" },
    "home.produto.text": { pt: "Desenvolvimento de produto e fichas técnicas: 600+ peças lançadas.", en: "Product development and tech packs: 600+ pieces released." },
    "home.design.title": "Design",
    "home.design.text": { pt: "Ilustração, editorial e design gráfico autoral.", en: "Illustration, editorial and original graphic design." },
    "home.about": { pt: "Sobre", en: "About" },
    "home.scroll": { pt: "Role", en: "Scroll" },
    "marcas.title": { pt: "Marcas", en: "Brands" },
    "marcas.lead": { pt: "Identidade visual, assets gráficos e materiais de marca. Escolha uma marca para ver os trabalhos.", en: "Visual identity, graphic assets and brand materials. Pick a brand to see the work." },
    "design.lead": { pt: "Ilustração, editorial e design gráfico.", en: "Illustration, editorial and graphic design." },
    "title.home": { pt: "André Alves — Portfólio", en: "André Alves — Portfolio" },
    "title.marcas": { pt: "Marcas — André Alves", en: "Brands — André Alves" },
    "title.produto": { pt: "Desenvolvimento de Produto — André Alves", en: "Product Development — André Alves" },
    "title.design": { pt: "Design — André Alves", en: "Design — André Alves" },
  },
};
