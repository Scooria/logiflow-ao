/**
 * Carrega os conteúdos demonstrativos e cria o primeiro administrador.
 * Uso: npm run db:seed          (só carrega se a base de dados estiver vazia)
 *      SEED_RESET=1 npm run db:seed   (apaga conteúdos e volta a carregar; não toca em pedidos nem utilizadores)
 */
import "dotenv/config";
import { PrismaClient, type ProjectStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import path from "path";
import { promises as fs } from "fs";
import sharp from "sharp";
import { villaSvg, buildingSvg, interiorSvg, blueprintSvg, glassSvg, textureJpeg, svgToJpeg } from "./demo-images";

const db = new PrismaClient();
const ROOT = path.resolve(process.env.UPLOAD_DIR || "./storage");

async function storeDemo(jpeg: Buffer, name: string, alt: string) {
  const out = await sharp(jpeg).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
  const key = `demo/${crypto.randomBytes(8).toString("hex")}.webp`;
  if (process.env.STORAGE_DRIVER === "db") {
    await db.storedFile.create({ data: { key: `public/${key}`, area: "public", data: new Uint8Array(out.data) } });
  } else {
    const full = path.join(ROOT, "public", key);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, out.data);
  }
  return db.media.create({
    data: { key, filename: `${name}.webp`, mimeType: "image/webp", size: out.info.size, width: out.info.width, height: out.info.height, alt, isDemo: true },
  });
}
const svg = (s: string, name: string, alt: string) => svgToJpeg(s).then((b) => storeDemo(b, name, alt));

const ROOMS = {
  living: { wall: "#E6DED2", floor: "#8A6A4E", accent: "#CBBBA4", kind: "living" as const },
  livingDark: { wall: "#2E2B28", floor: "#5B4636", accent: "#8C7A66", kind: "living" as const },
  kitchen: { wall: "#E9E4DC", floor: "#B7AA98", accent: "#3A3633", kind: "kitchen" as const },
  kitchenWood: { wall: "#DCD3C6", floor: "#9C8169", accent: "#6B4A33", kind: "kitchen" as const },
  bath: { wall: "#D9D2C6", floor: "#CFC6B8", accent: "#2F2C2A", kind: "bath" as const },
  office: { wall: "#E4E0D9", floor: "#6F5A47", accent: "#2A2725", kind: "office" as const },
};

async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
  if (await db.user.findUnique({ where: { email } })) return;
  let password = process.env.ADMIN_PASSWORD || "";
  const generated = !password;
  if (generated) password = crypto.randomBytes(12).toString("base64url");
  await db.user.create({ data: { name: "Administrador", email, role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) } });
  console.log(`\nAdministrador criado: ${email}`);
  if (generated) console.log(`Palavra-passe gerada (guarde-a e altere-a no primeiro acesso): ${password}\n`);
}

async function main() {
  await ensureAdmin();
  const exists = await db.siteSettings.findUnique({ where: { id: 1 } });
  if (exists && !process.env.SEED_RESET) {
    console.log("Conteúdos já existem. Use SEED_RESET=1 para voltar a carregar os conteúdos demonstrativos.");
    return;
  }
  if (exists) {
    await db.$transaction([
      db.projectImage.deleteMany(), db.project.deleteMany(), db.category.deleteMany(), db.service.deleteMany(),
      db.material.deleteMany(), db.stat.deleteMany(), db.processStep.deleteMany(), db.testimonial.deleteMany(),
      db.siteSettings.deleteMany(), db.media.deleteMany({ where: { isDemo: true } }),
    ]);
    await fs.rm(path.join(ROOT, "public", "demo"), { recursive: true, force: true });
    await db.storedFile.deleteMany({ where: { key: { startsWith: "public/demo/" } } });
  }

  console.log("A gerar imagens demonstrativas…");
  const hero = await storeDemo(await svgToJpeg(villaSvg(3, 2400, 1400)), "hero-moradia", "Moradia contemporânea ao entardecer, com piscina");
  const about = await svg(interiorSvg(12, ROOMS.livingDark), "sobre-interior", "Sala de estar com iluminação indirecta e grandes vãos envidraçados");

  /* ---------- Empresa ---------- */
  await db.siteSettings.create({
    data: {
      id: 1, demoMode: true,
      companyName: "Aresta",
      legalName: "",
      tagline: "Construção & Interiores",
      phone: "+244 000 000 000",
      whatsapp: "+244 000 000 000",
      email: "geral@example.com",
      address: "Morada a definir",
      city: "Luanda", country: "Angola",
      mapsQuery: "Luanda, Angola",
      openingHours: "Segunda a sexta, 8h00 às 17h30",
      heroTitle: "Construímos espaços. Criamos experiências.",
      heroSubtitle: "Excelência em construção civil, reabilitação e acabamentos de interiores de alto padrão.",
      heroImageId: hero.id,
      aboutTitle: "Rigor técnico ao serviço de espaços excepcionais.",
      aboutIntro: "Somos uma empresa de construção civil e acabamentos de interiores dedicada a obras de alto padrão. Reunimos engenharia, arquitectura e equipas especializadas para entregar cada projecto com qualidade, no prazo acordado.",
      philosophy: "Acreditamos que uma obra bem feita se reconhece nos pormenores: no alinhamento de uma junta, no acabamento de uma aresta, na forma como a luz atravessa um espaço.\n\nPor isso acompanhamos cada projecto de perto, da preparação do terreno à entrega das chaves, com um responsável único e uma comunicação transparente com o cliente.",
      mission: "Construir e transformar espaços com excelência técnica, cumprindo prazos e superando as expectativas de quem confia em nós.",
      vision: "Ser a referência em Angola em construção e acabamentos de alto padrão, reconhecida pelo rigor, pela inovação e pela confiança dos clientes.",
      values: "Compromisso com a qualidade\nRigor na execução\nCumprimento de prazos\nExcelência nos materiais\nAtenção aos detalhes\nSoluções personalizadas",
      aboutImageId: about.id,
      seoTitle: "Construção civil e acabamentos de alto padrão em Angola",
      seoDescription: "Empresa de construção civil em Angola: moradias de luxo em Luanda, obras de raiz, remodelação de apartamentos, acabamentos de luxo e design de interiores.",
      seoKeywords: "empresa de construção civil em Angola, construção de moradias em Luanda, obras de alto padrão, remodelação de apartamentos, acabamentos de luxo, design de interiores em Angola, empresa de construção e reabilitação",
    },
  });

  /* ---------- Indicadores (demonstrativos) ---------- */
  await db.stat.createMany({
    data: [
      { label: "Anos de experiência", value: "15+", order: 0 },
      { label: "Projectos concluídos", value: "120+", order: 1 },
      { label: "Clientes satisfeitos", value: "98%", order: 2 },
      { label: "Metros quadrados construídos", value: "85 000", order: 3 },
    ].map((s) => ({ ...s, isDemo: true })),
  });

  /* ---------- Processo ---------- */
  await db.processStep.createMany({
    data: [
      ["Consulta inicial", "Reunião para conhecer o cliente, o terreno ou o imóvel e as primeiras ideias para o projecto."],
      ["Levantamento das necessidades", "Visita técnica, medições e definição do programa, do nível de acabamentos e do orçamento-alvo."],
      ["Planeamento e orçamento", "Mapa de quantidades, orçamento detalhado por capítulos e cronograma de execução."],
      ["Projecto e aprovação", "Desenvolvimento do projecto de arquitectura e especialidades, escolha de materiais e aprovação final."],
      ["Execução da obra", "Construção com um director de obra dedicado e relatórios regulares de progresso."],
      ["Controlo de qualidade", "Inspecções em cada fase, ensaios técnicos e verificação final dos acabamentos."],
      ["Entrega final", "Entrega das chaves, dossier técnico da obra, garantias e acompanhamento pós-venda."],
    ].map(([title, description], order) => ({ title, description, order })),
  });

  /* ---------- Serviços ---------- */
  const services: Array<{ slug: string; title: string; summary: string; description: string; highlights: string; img: () => Promise<{ id: string }> }> = [
    { slug: "construcao-civil", title: "Construção Civil", summary: "Construção de imóveis residenciais, comerciais e institucionais, com gestão integral da obra.",
      description: "Executamos edifícios residenciais, comerciais e institucionais com equipas próprias e parceiros certificados.\n\nCoordenamos todas as especialidades, da estrutura às instalações, com planeamento rigoroso e controlo permanente de custos e prazos.",
      highlights: "Estruturas em betão armado e metálicas\nCoordenação de todas as especialidades\nPlaneamento e controlo de custos\nCumprimento das normas técnicas em vigor", img: () => svg(buildingSvg(21), "servico-construcao", "Edifício em altura ao entardecer") },
    { slug: "obras-de-raiz", title: "Obras de Raiz", summary: "Desenvolvimento e execução de projectos desde a preparação do terreno até à entrega.",
      description: "Acompanhamos o cliente desde o terreno vazio: estudos geotécnicos, licenciamento, fundações, estrutura e acabamentos.\n\nUm único interlocutor responde por toda a obra, garantindo que o resultado final corresponde ao projecto aprovado.",
      highlights: "Preparação e movimentação de terras\nFundações e estrutura\nApoio ao licenciamento\nEntrega chave na mão", img: () => svg(villaSvg(31), "servico-raiz", "Moradia contemporânea de dois pisos") },
    { slug: "remodelacao-e-reabilitacao", title: "Remodelação e Reabilitação", summary: "Transformação e modernização de espaços existentes, com o mínimo de impacto para quem os habita.",
      description: "Renovamos moradias, apartamentos e espaços comerciais, preservando o que tem valor e modernizando redes, isolamentos e acabamentos.\n\nPlaneamos cada intervenção para reduzir ruído, poeira e tempo de obra, incluindo em edifícios habitados.",
      highlights: "Reabilitação estrutural\nRenovação de redes eléctricas e de águas\nIsolamento térmico e acústico\nObra em edifícios habitados", img: () => svg(interiorSvg(41, ROOMS.living), "servico-remodelacao", "Sala renovada com pavimento em madeira") },
    { slug: "acabamentos-de-alto-padrao", title: "Acabamentos de Alto Padrão", summary: "Execução de acabamentos premium, com materiais seleccionados e atenção ao detalhe.",
      description: "Aplicamos pedra natural, madeiras nobres, estuques decorativos e revestimentos especiais com tolerâncias apertadas e mão-de-obra especializada.\n\nCada material é aprovado em amostra antes da aplicação.",
      highlights: "Pedra natural e mármores\nEstuques e tectos falsos com iluminação integrada\nRevestimentos especiais\nAmostras aprovadas antes da aplicação", img: () => textureJpeg({ kind: "marble", base: [238, 234, 228], vein: [120, 110, 100], seed: 7, angle: 0.8, sharp: 12 }).then((b) => storeDemo(b, "servico-acabamentos", "Mármore branco com veios cinzentos")) },
    { slug: "design-de-interiores", title: "Design de Interiores", summary: "Criação de ambientes elegantes, funcionais e personalizados.",
      description: "Desenvolvemos o projecto de interiores em conjunto com o cliente: distribuição, iluminação, materiais, mobiliário e decoração.\n\nComo também executamos a obra, o desenho chega ao espaço sem perdas pelo caminho.",
      highlights: "Projecto de interiores e iluminação\nSelecção de materiais e mobiliário\nVisualizações 3D\nAcompanhamento até à decoração final", img: () => svg(interiorSvg(51, ROOMS.livingDark), "servico-interiores", "Sala de estar com tons escuros e iluminação quente") },
    { slug: "carpintaria-e-mobiliario", title: "Carpintaria e Mobiliário", summary: "Mobiliário por medida, roupeiros, cozinhas e painéis decorativos.",
      description: "Desenhamos e produzimos carpintaria por medida em madeiras maciças, folheados e lacados.\n\nCozinhas, roupeiros, portas, painéis e mobiliário são montados por equipas próprias, com ferragens de gama alta.",
      highlights: "Cozinhas por medida\nRoupeiros e closets\nPainéis decorativos e portas\nFerragens de gama alta", img: () => svg(interiorSvg(61, ROOMS.kitchenWood), "servico-carpintaria", "Cozinha com frentes em madeira") },
    { slug: "instalacoes-tecnicas", title: "Instalações Técnicas", summary: "Instalações eléctricas, canalização, climatização e sistemas complementares.",
      description: "Projectamos e executamos as redes técnicas de edifícios e habitações: electricidade, águas e esgotos, climatização, segurança e domótica.\n\nTodas as instalações são testadas e documentadas antes da entrega.",
      highlights: "Instalações eléctricas e iluminação\nCanalização e redes de esgotos\nClimatização e ventilação\nDomótica, segurança e redes de dados", img: () => svg(blueprintSvg(71), "servico-instalacoes", "Desenho técnico de instalações") },
    { slug: "pavimentos-e-revestimentos", title: "Pavimentos e Revestimentos", summary: "Aplicação de pavimentos e revestimentos em pedra, porcelanato, madeira e microcimento.",
      description: "Aplicamos pavimentos e revestimentos interiores e exteriores com preparação adequada das bases e juntas executadas ao milímetro.",
      highlights: "Porcelanato de grande formato\nSoalho em madeira maciça\nMicrocimento\nPedra natural em interiores e exteriores", img: () => textureJpeg({ kind: "wood", base: [150, 110, 76], dark: [86, 58, 38], seed: 9 }).then((b) => storeDemo(b, "servico-pavimentos", "Soalho em madeira de carvalho")) },
    { slug: "pintura-e-decoracao", title: "Pintura e Decoração", summary: "Pintura interior e exterior, papéis de parede e acabamentos decorativos.",
      description: "Pintura com tintas de qualidade superior, preparação cuidada das superfícies e acabamentos decorativos como estuque veneziano, papel de parede e efeitos especiais.",
      highlights: "Pintura interior e exterior\nEstuque veneziano\nPapel de parede\nTratamento de fachadas", img: () => svg(interiorSvg(81, ROOMS.bath), "servico-pintura", "Casa de banho com paredes em tons neutros") },
    { slug: "gestao-e-fiscalizacao-de-obras", title: "Gestão e Fiscalização de Obras", summary: "Gestão de projecto, fiscalização técnica e controlo de custos, prazos e qualidade.",
      description: "Representamos o dono de obra junto de projectistas e empreiteiros, verificando a conformidade técnica, os custos e os prazos em cada fase.",
      highlights: "Fiscalização técnica\nControlo de custos e prazos\nGestão de projectistas e empreiteiros\nRelatórios periódicos ao cliente", img: () => svg(blueprintSvg(91), "servico-fiscalizacao", "Planta técnica de um edifício") },
  ];
  for (const [order, s] of services.entries()) {
    const image = await s.img();
    await db.service.create({ data: { slug: s.slug, title: s.title, summary: s.summary, description: s.description, highlights: s.highlights, order, imageId: image.id } });
  }

  /* ---------- Materiais ---------- */
  const materials = [
    { title: "Mármore e pedras naturais", description: "Mármores, granitos, travertinos e quartzitos seleccionados chapa a chapa, para pavimentos, bancadas e paredes de destaque.",
      img: () => textureJpeg({ kind: "marble", base: [30, 30, 32], vein: [225, 222, 216], seed: 23, angle: -0.6, sharp: 22 }).then((b) => storeDemo(b, "material-marmore", "Mármore negro com veios brancos")) },
    { title: "Porcelanatos premium", description: "Porcelanatos de grande formato, com aspecto de pedra, cimento ou madeira, resistentes e de fácil manutenção.",
      img: () => textureJpeg({ kind: "porcelain", base: [214, 208, 199], dark: [160, 152, 140], seed: 33 }).then((b) => storeDemo(b, "material-porcelanato", "Porcelanato de grande formato")) },
    { title: "Madeiras nobres", description: "Carvalho, nogueira e madeiras tropicais certificadas, em soalhos, revestimentos e mobiliário por medida.",
      img: () => textureJpeg({ kind: "wood", base: [120, 80, 52], dark: [60, 38, 22], seed: 43 }).then((b) => storeDemo(b, "material-madeira", "Madeira de nogueira")) },
    { title: "Vidros e alumínios", description: "Caixilharias de alto desempenho térmico e acústico, vidros duplos e laminados, fachadas envidraçadas.",
      img: () => svg(glassSvg(53), "material-vidro", "Fachada em vidro e alumínio") },
    { title: "Iluminação arquitectónica", description: "Projecto de iluminação com luz indirecta, focos embutidos e controlo de cenários para valorizar cada espaço.",
      img: () => svg(glassSvg(63, true), "material-iluminacao", "Iluminação arquitectónica com focos embutidos") },
    { title: "Metais e acessórios de luxo", description: "Torneiras, ferragens e acessórios em latão, bronze e aço inox escovado, de marcas de referência.",
      img: () => textureJpeg({ kind: "brushed", base: [186, 152, 92], seed: 73 }).then((b) => storeDemo(b, "material-metais", "Latão escovado")) },
  ];
  for (const [order, m] of materials.entries()) {
    const image = await m.img();
    await db.material.create({ data: { title: m.title, description: m.description, order, imageId: image.id } });
  }

  /* ---------- Categorias ---------- */
  const catNames = ["Moradias de luxo", "Edifícios comerciais", "Construção residencial", "Remodelações", "Interiores", "Acabamentos"];
  const cats: Record<string, string> = {};
  for (const [order, name] of catNames.entries()) {
    const slug = name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    cats[name] = (await db.category.create({ data: { name, slug, order } })).id;
  }

  /* ---------- Projectos (demonstrativos) ---------- */
  type Demo = { title: string; slug: string; location: string; cat: string; status: ProjectStatus; year: number; area: string; scope: string; featured: boolean; summary: string; images: Array<() => Promise<{ id: string }>> };
  const projects: Demo[] = [
    { title: "Moradia Contemporânea T5", slug: "moradia-contemporanea-t5", location: "Talatona, Luanda", cat: "Moradias de luxo", status: "CONCLUIDO", year: 2025, area: "650 m²", scope: "Construção de raiz e acabamentos", featured: true,
      summary: "Moradia de dois pisos com piscina, grandes vãos envidraçados e acabamentos em pedra natural e madeira.",
      images: [() => svg(villaSvg(101), "moradia-t5-capa", "Fachada da moradia ao entardecer"), () => svg(interiorSvg(102, ROOMS.living), "moradia-t5-sala", "Sala de estar"), () => svg(interiorSvg(103, ROOMS.kitchen), "moradia-t5-cozinha", "Cozinha com ilha central"), () => svg(interiorSvg(104, ROOMS.bath), "moradia-t5-banho", "Casa de banho principal")] },
    { title: "Residência Miramar", slug: "residencia-miramar", location: "Miramar, Luanda", cat: "Moradias de luxo", status: "EM_EXECUCAO", year: 2026, area: "520 m²", scope: "Construção de raiz", featured: true,
      summary: "Residência unifamiliar com vista sobre a baía, estrutura em betão aparente e terraços em consola.",
      images: [() => svg(villaSvg(111), "miramar-capa", "Residência com terraços em consola"), () => svg(interiorSvg(112, ROOMS.livingDark), "miramar-sala", "Sala com vista para a baía"), () => svg(blueprintSvg(113), "miramar-planta", "Planta do piso térreo")] },
    { title: "Edifício Comercial Avenida", slug: "edificio-comercial-avenida", location: "Ingombota, Luanda", cat: "Edifícios comerciais", status: "CONCLUIDO", year: 2024, area: "8 400 m²", scope: "Construção e fit-out de escritórios", featured: true,
      summary: "Edifício de escritórios com fachada envidraçada, átrio de pé-direito duplo e pisos em open space.",
      images: [() => svg(buildingSvg(121), "avenida-capa", "Fachada do edifício comercial"), () => svg(interiorSvg(122, ROOMS.office), "avenida-escritorio", "Piso de escritórios"), () => svg(glassSvg(123), "avenida-fachada", "Pormenor da fachada envidraçada")] },
    { title: "Condomínio Residencial Camama", slug: "condominio-residencial-camama", location: "Camama, Luanda", cat: "Construção residencial", status: "EM_EXECUCAO", year: 2026, area: "12 000 m²", scope: "Construção de 48 apartamentos", featured: true,
      summary: "Conjunto residencial de 48 apartamentos com áreas verdes, piscina comum e estacionamento subterrâneo.",
      images: [() => svg(buildingSvg(131, true), "camama-capa", "Edifício residencial"), () => svg(interiorSvg(132, ROOMS.living), "camama-apartamento", "Sala de apartamento-modelo")] },
    { title: "Remodelação Apartamento Ilha", slug: "remodelacao-apartamento-ilha", location: "Ilha de Luanda", cat: "Remodelações", status: "CONCLUIDO", year: 2025, area: "240 m²", scope: "Remodelação integral", featured: true,
      summary: "Remodelação integral de um apartamento T4 virado ao mar, com novas redes, cozinha aberta e suite principal.",
      images: [() => svg(interiorSvg(141, ROOMS.living), "ilha-capa", "Sala remodelada com vista mar"), () => svg(interiorSvg(142, ROOMS.kitchen), "ilha-cozinha", "Cozinha aberta"), () => svg(interiorSvg(143, ROOMS.bath), "ilha-banho", "Casa de banho da suite")] },
    { title: "Penthouse Marginal", slug: "penthouse-marginal", location: "Marginal, Luanda", cat: "Interiores", status: "CONCLUIDO", year: 2025, area: "380 m²", scope: "Design de interiores e carpintaria", featured: false,
      summary: "Projecto de interiores para uma penthouse, com carpintaria por medida em nogueira e iluminação cénica.",
      images: [() => svg(interiorSvg(151, ROOMS.livingDark), "penthouse-capa", "Sala de estar da penthouse"), () => svg(interiorSvg(152, ROOMS.kitchenWood), "penthouse-cozinha", "Cozinha em nogueira"), () => svg(glassSvg(153, true), "penthouse-iluminacao", "Iluminação cénica")] },
    { title: "Escritórios Torre Atlântico", slug: "escritorios-torre-atlantico", location: "Luanda", cat: "Acabamentos", status: "CONCLUIDO", year: 2024, area: "1 900 m²", scope: "Acabamentos e instalações técnicas", featured: false,
      summary: "Acabamentos de três pisos de escritórios: pavimentos técnicos, tectos acústicos, divisórias em vidro e climatização.",
      images: [() => svg(interiorSvg(161, ROOMS.office), "torre-capa", "Recepção dos escritórios"), () => svg(glassSvg(162), "torre-divisorias", "Divisórias em vidro")] },
    { title: "Moradia Benfica", slug: "moradia-benfica", location: "Benfica, Luanda", cat: "Moradias de luxo", status: "EM_PROJECTO", year: 2026, area: "780 m²", scope: "Projecto e construção de raiz", featured: false,
      summary: "Moradia térrea com pátio central, em fase de projecto de execução e licenciamento.",
      images: [() => svg(blueprintSvg(171), "benfica-capa", "Planta da moradia com pátio central"), () => svg(villaSvg(172), "benfica-alcado", "Estudo de alçado")] },
  ];

  for (const [order, p] of projects.entries()) {
    const media = [];
    for (const make of p.images) media.push(await make());
    await db.project.create({
      data: {
        title: p.title, slug: p.slug, location: p.location, categoryId: cats[p.cat], status: p.status, year: p.year, area: p.area, scope: p.scope,
        featured: p.featured, published: true, isDemo: true, order, summary: p.summary,
        description: `${p.summary}\n\nEste é um projecto demonstrativo, criado para apresentar a estrutura do portfólio. Substitua-o no painel pelos projectos reais da empresa, com fotografias, localização e descrição oficiais.\n\nCada página de projecto apresenta a fotografia de capa, a ficha técnica, a descrição detalhada e uma galeria com visualização ampliada.`,
        coverId: media[0].id,
        images: { create: media.map((m, i) => ({ mediaId: m.id, order: i })) },
      },
    });
  }

  console.log("Conteúdos demonstrativos carregados.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
