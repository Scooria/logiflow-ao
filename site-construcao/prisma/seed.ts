/**
 * Conteúdos iniciais da Mais Conforto (a partir do portfólio da empresa) e primeiro administrador.
 *
 * Uso: npm run db:seed
 *  - carrega os conteúdos se a base de dados estiver vazia ou tiver uma versão anterior dos conteúdos;
 *  - depois disso não volta a mexer nos conteúdos editados no painel.
 * SEED_RESET=1 npm run db:seed  força o recarregamento (não apaga pedidos, utilizadores nem testemunhos).
 */
import "dotenv/config";
import { PrismaClient, type ProjectStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import path from "path";
import { promises as fs } from "fs";
import sharp from "sharp";

const CONTENT_VERSION = 2;

/** Pessoas de contacto da empresa: Função | Nome | Telefone. */
const CONTACT_PEOPLE = [
  "Director Técnico | Leandro Marcolino | +244 927 473 824",
  "Director Comercial | Victor Costa | +244 924 617 950",
  "Director de Marketing | Frederico Carvalho | +244 923 320 992",
];
const db = new PrismaClient();
const ROOT = path.resolve(process.env.UPLOAD_DIR || "./storage");
const ASSETS = path.join(__dirname, "assets");
const useDb = process.env.STORAGE_DRIVER === "db";

async function putFile(key: string, data: Buffer) {
  if (useDb) {
    await db.storedFile.upsert({ where: { key: `public/${key}` }, create: { key: `public/${key}`, area: "public", data: new Uint8Array(data) }, update: { data: new Uint8Array(data) } });
  } else {
    const full = path.join(ROOT, "public", key);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, data);
  }
}

const cache = new Map<string, { id: string }>();
/** Regista uma fotografia da pasta assets (convertida para WebP, sem metadados). */
async function photo(name: string, alt: string) {
  if (cache.has(name)) return cache.get(name)!;
  const src = await fs.readFile(path.join(ASSETS, `${name}.jpg`));
  const out = await sharp(src).rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toBuffer({ resolveWithObject: true });
  const key = `seed/${name}-${crypto.randomBytes(4).toString("hex")}.webp`;
  await putFile(key, out.data);
  const m = await db.media.create({ data: { key, filename: `${name}.webp`, mimeType: "image/webp", size: out.info.size, width: out.info.width, height: out.info.height, alt } });
  cache.set(name, m);
  return m;
}

async function video(name: string, alt: string) {
  const file = path.join(ASSETS, `${name}.mp4`);
  if (!(await fs.access(file).then(() => true, () => false))) {
    console.warn(`Vídeo ${name}.mp4 em falta: a página inicial usa a fotografia.`);
    return null;
  }
  const data = await fs.readFile(file);
  const key = `seed/${name}-${crypto.randomBytes(4).toString("hex")}.mp4`;
  await putFile(key, data);
  return db.media.create({ data: { key, filename: `${name}.mp4`, mimeType: "video/mp4", size: data.length, alt } });
}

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

/** Acrescenta pessoas de contacto novas sem apagar nem alterar as que foram editadas no painel. */
async function addMissingContacts(current: string) {
  const lines = current.split("\n").map((l) => l.trim()).filter(Boolean);
  const names = lines.map((l) => (l.split("|")[1] ?? "").trim().toLowerCase());
  const missing = CONTACT_PEOPLE.filter((c) => !names.includes(c.split("|")[1].trim().toLowerCase()));
  if (!missing.length) return;
  await db.siteSettings.update({ where: { id: 1 }, data: { contactPeople: [...lines, ...missing].join("\n") } });
  console.log(`Contactos acrescentados: ${missing.map((m) => m.split("|")[1].trim()).join(", ")}`);
}

async function wipeContent() {
  const old = await db.media.findMany({ where: { OR: [{ isDemo: true }, { key: { startsWith: "seed/" } }, { key: { startsWith: "demo/" } }] } });
  await db.$transaction([
    db.siteSettings.updateMany({ data: { heroImageId: null, heroVideoId: null, aboutImageId: null } }),
    db.projectImage.deleteMany(), db.project.deleteMany(), db.category.deleteMany(), db.service.deleteMany(),
    db.material.deleteMany(), db.stat.deleteMany(), db.processStep.deleteMany(),
    db.media.deleteMany({ where: { id: { in: old.map((m) => m.id) } } }),
  ]);
  if (useDb) await db.storedFile.deleteMany({ where: { OR: old.map((m) => ({ key: `public/${m.key}` })) } });
  else for (const m of old) await fs.rm(path.join(ROOT, "public", m.key), { force: true });
}

async function main() {
  await ensureAdmin();
  const existing = await db.siteSettings.findUnique({ where: { id: 1 } });
  if (existing && existing.seedVersion >= CONTENT_VERSION && !process.env.SEED_RESET) {
    await addMissingContacts(existing.contactPeople);
    console.log("Conteúdos já carregados. Use SEED_RESET=1 para os voltar a carregar.");
    return;
  }
  // Confirma que todas as fotografias existem antes de substituir os conteúdos actuais.
  const source = await fs.readFile(__filename, "utf8");
  const names = [...new Set([...source.matchAll(/(?:photo\(|\[\[?)"([a-z0-9-]+)"/g)].map((m) => m[1]))];
  const missing = [];
  for (const n of names) if (!(await fs.access(path.join(ASSETS, `${n}.jpg`)).then(() => true, () => false))) missing.push(n);
  if (missing.length) throw new Error(`Fotografias em falta em prisma/assets: ${missing.join(", ")}`);
  if (existing) await wipeContent();
  console.log("A carregar os conteúdos da Mais Conforto…");

  const hero = await photo("cozinha-azul-alto-brilho", "Cozinha por medida em lacado azul alto-brilho, com bancada em pedra e iluminação embutida");
  const heroVideo = await video("parede-tv-ripado", "Parede de TV em ripado e lacado branco, executada pela Mais Conforto");
  const about = await photo("hall-espelho-retroiluminado", "Hall de entrada com espelho em meia-lua retroiluminado e consola suspensa");

  const settings = {
    demoMode: false,
    seedVersion: CONTENT_VERSION,
    companyName: "Mais Conforto",
    legalName: "Mais Conforto Eng. e Construção, Lda.",
    tagline: "Eng. e Construção",
    phone: "+244 927 473 824",
    whatsapp: "+244 927 473 824",
    email: "",
    address: "Kilamba, Quadra 14",
    city: "Luanda",
    country: "Angola",
    mapsQuery: "Kilamba, Luanda, Angola",
    openingHours: "Segunda a sábado, por marcação",
    contactPeople: CONTACT_PEOPLE.join("\n"),
    heroTitle: "Transformamos espaços. Criamos ambientes.",
    heroSubtitle: "Interiores e construção de alto padrão em Luanda: cozinhas, closets, casas de banho, mobiliário por medida, cortinados e remodelações.",
    heroImageId: hero.id,
    heroVideoId: heroVideo?.id ?? null,
    aboutTitle: "Interiores e construção com rigor técnico e prazos cumpridos.",
    aboutIntro: "A Mais Conforto Eng. e Construção, Lda. é uma empresa angolana especializada em soluções de interiores e construção, com sede em Luanda. Atuamos em projetos residenciais e corporativos em toda a capital, aliando qualidade de materiais, rigor técnico e prazos cumpridos.",
    philosophy: "Cada espaço começa com uma visita ao local e uma medição rigorosa. A partir daí, desenhamos e produzimos por medida: cozinhas, closets, roupeiros, móveis de TV, cortinados e casas de banho completas.\n\nAntes da execução, apresentamos renders 3D para validar o conceito e aprovar os acabamentos. A mesma equipa técnica instala, ajusta e acompanha a obra até à verificação final de qualidade.",
    mission: "Oferecer soluções integradas de interiores e construção que superem as expectativas dos clientes.",
    vision: "Ser a referência de excelência em interiores e construção em Angola.",
    values: "Qualidade\nRigor\nPontualidade\nTransparência\nInovação\nAcompanhamento após a entrega",
    aboutImageId: about.id,
    seoTitle: "Mais Conforto · Interiores e construção em Luanda",
    seoDescription: "Cozinhas, closets, casas de banho, móveis por medida, cortinados e remodelações em Luanda. Mais Conforto Eng. e Construção, Lda., Kilamba.",
    seoKeywords: "empresa de construção civil em Angola, construção e remodelação em Luanda, cozinhas por medida Luanda, closets Luanda, casas de banho, cortinados Luanda, acabamentos de luxo, design de interiores em Angola, Kilamba",
  };
  if (existing) await db.siteSettings.update({ where: { id: 1 }, data: settings });
  else await db.siteSettings.create({ data: { id: 1, ...settings } });

  await db.stat.createMany({
    data: [
      { label: "Projetos concluídos", value: "+50", order: 0 },
      { label: "Anos de experiência", value: "+5", order: 1 },
      { label: "Compromisso", value: "100%", order: 2 },
      { label: "Área de atuação", value: "Luanda", order: 3 },
    ].map((s) => ({ ...s, isDemo: false })),
  });

  await db.processStep.createMany({
    data: [
      ["Visita e levantamento", "Deslocamo-nos ao local para uma medição rigorosa e avaliação do espaço."],
      ["Proposta personalizada", "Proposta detalhada com especificações, valores e prazo definido, com render 3D sempre que necessário."],
      ["Aprovação e adjudicação", "O cliente confirma com o sinal (60 a 75%) e damos início à produção."],
      ["Produção e fornecimento", "Materiais seleccionados e confeccionados por medida."],
      ["Montagem e instalação", "A equipa técnica instala com todos os ajustes e acabamentos."],
      ["Entrega e acompanhamento", "Obra entregue com verificação final de qualidade."],
    ].map(([title, description], order) => ({ title, description, order })),
  });

  /* ---------- Serviços (portfólio, página 3) ---------- */
  const services = [
    { slug: "cortinas-e-texteis", title: "Cortinas & Têxteis", img: ["cortinas-sala-linho", "Cortinados em linho e voil numa sala com tecto iluminado"],
      summary: "Confecção sob medida e montagem de cortinas em linho, blackout, voil e double face, com calha de puxar, varão ou motorização.",
      description: "Confeccionamos cortinados sob medida para salas, quartos, salas de jantar com pé-direito duplo e escritórios.\n\nTrabalhamos tecidos em linho 75%, blackout, voil e double face, com sistemas de calha de puxar, varão e motorização, para ambientes residenciais e corporativos.",
      highlights: "Linho 75%, blackout, voil e double face\nCalha de puxar, varão e motorização\nEstores verticais para escritórios\nMedição, confecção e montagem" },
    { slug: "moveis-e-tv-racks", title: "Móveis & TV Racks", img: ["tv-rack-led", "Móvel de TV suspenso com painel iluminado por LED"],
      summary: "Closets, roupeiros, estantes, TV racks e unidades iluminadas por medida, em alto-brilho, lacagem mate e folha de madeira.",
      description: "Desenhamos e produzimos mobiliário por medida que integra arrumação, iluminação e equipamentos.\n\nParedes de TV com ripado, estantes com LED, secretárias, mesas de cabeceira e mobiliário comercial, com acabamentos em alto-brilho, lacagem mate e folha de madeira.",
      highlights: "Paredes de TV com ripado e LED\nEstantes e escritórios por medida\nAcabamentos alto-brilho, lacado mate e folha de madeira\nMobiliário comercial e expositores" },
    { slug: "cozinhas", title: "Cozinhas", img: ["cozinha-azul-alto-brilho", "Cozinha em lacado azul alto-brilho com bancada em pedra"],
      summary: "Projeto e instalação de cozinhas completas: armários em MDF, planos em quartzo ou granito, eletrodomésticos integrados e iluminação.",
      description: "Do levantamento ao último puxador, projetamos e instalamos cozinhas completas à medida de cada espaço.\n\nArmários em MDF com acabamentos lacados ou alto-brilho, bancadas em quartzo ou granito, ilhas, eletrodomésticos integrados e iluminação embutida.",
      highlights: "Armários em MDF lacado e alto-brilho\nPlanos em quartzo ou granito\nEletrodomésticos integrados\nIluminação de bancada e tecto" },
    { slug: "closets-e-walk-in-closets", title: "Closets & Walk-in", img: ["roupeiro-iluminado-2", "Roupeiro por medida em folha de madeira com iluminação LED"],
      summary: "Walk-in closets, roupeiros embutidos e módulos de arrumação personalizados com iluminação LED integrada.",
      description: "Criamos closets e roupeiros que aproveitam cada centímetro: walk-in closets em corredor, roupeiros embutidos com portas de correr em espelho ou vidro, sapateiras e gavetões.\n\nA iluminação LED integrada valoriza o interior e facilita o dia-a-dia.",
      highlights: "Walk-in closets\nRoupeiros embutidos e portas de correr\nSapateiras, gavetões e módulos personalizados\nIluminação LED integrada" },
    { slug: "wc-e-casas-de-banho", title: "WC & Casas de Banho", img: ["wc-marmore-duche", "Casa de banho em porcelânico efeito mármore com resguardo em vidro"],
      summary: "Revestimento completo em pedra natural ou porcelânico, instalação sanitária, boxes de vidro, tectos falsos e iluminação de design.",
      description: "Executamos casas de banho completas, da canalização ao último acabamento.\n\nRevestimentos em pedra natural ou porcelânico de grande formato, louças suspensas, resguardos em vidro, nichos iluminados, tectos falsos e iluminação de design.",
      highlights: "Pedra natural e porcelânico de grande formato\nInstalação sanitária e louças suspensas\nBoxes e resguardos em vidro\nNichos iluminados e tectos falsos" },
    { slug: "construcao-e-remodelacao", title: "Construção & Remodelação", img: ["corredor-iluminacao-linear", "Corredor com tecto falso e iluminação linear embutida"],
      summary: "Obras civis e de acabamento: pladur, tectos falsos, pavimentos, escadas em vidro e granito, portas e pintura geral.",
      description: "Realizamos obras de construção e remodelação em habitações, escritórios e espaços comerciais.\n\nPladur e tectos falsos com iluminação linear, pavimentos, escadas em vidro e granito, divisórias em ripado, portas, montras em vidro e pintura geral, com fiscalização permanente.",
      highlights: "Pladur e tectos falsos com iluminação\nPavimentos e revestimentos\nEscadas em vidro e granito\nPortas, divisórias e pintura geral" },
  ];
  for (const [order, s] of services.entries()) {
    const m = await photo(s.img[0], s.img[1]);
    await db.service.create({ data: { slug: s.slug, title: s.title, summary: s.summary, description: s.description, highlights: s.highlights, order, imageId: m.id } });
  }

  /* ---------- Materiais e acabamentos ---------- */
  const materials = [
    ["Pedra e porcelânico", "Porcelânico de grande formato com efeito mármore e pedra natural em pavimentos, paredes e bancadas.", "wc-pedra-natural", "Casa de banho com parede em pedra natural"],
    ["Lacados alto-brilho", "Frentes lacadas em alto-brilho e mate, em cores à escolha, para cozinhas, roupeiros e móveis.", "tv-rack-lacado-branco-1", "Móvel de TV em lacado branco alto-brilho"],
    ["Madeiras e folheados", "Folha de madeira natural e ripados que dão calor a estantes, roupeiros e divisórias.", "divisoria-ripado-1", "Divisória em ripado de madeira"],
    ["Vidro e espelhos", "Resguardos, escadas, montras e espelhos retroiluminados por medida.", "escada-vidro-granito", "Escada com guarda em vidro e degraus em granito"],
    ["Iluminação LED", "Perfis lineares, sancas e iluminação integrada em móveis, nichos e tectos falsos.", "tecto-falso-iluminacao", "Tecto falso com perfis de iluminação linear"],
    ["Têxteis", "Linho 75%, blackout, voil e double face, com calhas, varões e motorização.", "cortinas-voil-janelas", "Cortinados em voil com iluminação embutida no tecto"],
  ];
  for (const [order, [title, description, img, alt]] of materials.entries()) {
    const m = await photo(img, alt);
    await db.material.create({ data: { title, description, order, imageId: m.id } });
  }

  /* ---------- Categorias (os serviços da empresa) ---------- */
  const catList = ["Cozinhas", "Casas de Banho", "Móveis & TV Racks", "Closets", "Cortinas & Têxteis", "Construção & Remodelação", "Corporativo"];
  const cats: Record<string, string> = {};
  for (const [order, name] of catList.entries()) {
    const slug = name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, "e").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    cats[name] = (await db.category.create({ data: { name, slug, order } })).id;
  }

  /* ---------- Trabalhos realizados (portfólio, páginas 4 a 14) ---------- */
  type P = { title: string; slug: string; cat: string; summary: string; scope: string; featured?: boolean; status?: ProjectStatus; images: Array<[string, string]> };
  const projects: P[] = [
    { title: "Cozinha em lacado azul alto-brilho", slug: "cozinha-lacado-azul-alto-brilho", cat: "Cozinhas", featured: true, scope: "Cozinha completa e revestimentos",
      summary: "Cozinha linear com armários superiores e inferiores em lacado azul alto-brilho, frente de parede em pedra com veio escuro e pavimento em porcelânico efeito mármore.",
      images: [["cozinha-azul-alto-brilho", "Cozinha em lacado azul alto-brilho com coluna de frigorífico embutida"]] },
    { title: "Casa de banho em porcelânico efeito mármore", slug: "casa-de-banho-porcelanico-marmore", cat: "Casas de Banho", featured: true, scope: "Casa de banho completa",
      summary: "Revestimento integral em porcelânico efeito mármore, resguardo fixo em vidro, torneiras pretas encastradas, nicho iluminado e sanca com luz indirecta.",
      images: [["wc-marmore-duche", "Duche com resguardo em vidro e nicho iluminado"], ["wc-marmore-duche-2", "Vista geral da casa de banho em mármore"], ["wc-nicho-iluminado", "Casa de banho com móvel suspenso e nicho iluminado"], ["wc-suspenso", "Lavatório suspenso com espelho e iluminação"]] },
    { title: "Parede de TV em ripado e lacado branco", slug: "parede-tv-ripado-lacado-branco", cat: "Móveis & TV Racks", featured: true, scope: "Mobiliário por medida",
      summary: "Parede de TV com ripado vertical, painel em lacado branco alto-brilho, prateleira suspensa e móvel inferior com gavetas.",
      images: [["tv-rack-lacado-branco-1", "Parede de TV em ripado e lacado branco"], ["tv-rack-lacado-branco-2", "Vista lateral da parede de TV junto à janela"], ["parede-tv-ripado-capa", "Pormenor do ripado e do painel alto-brilho"]] },
    { title: "Hall de entrada com espelho retroiluminado", slug: "hall-espelho-retroiluminado", cat: "Móveis & TV Racks", featured: true, scope: "Mobiliário e iluminação",
      summary: "Espelho em meia-lua com iluminação LED perimetral e consola suspensa em lacado branco com duas gavetas.",
      images: [["hall-espelho-retroiluminado", "Espelho em meia-lua retroiluminado com consola suspensa"], ["hall-espelho-meia-lua", "Hall de entrada com o espelho iluminado"]] },
    { title: "Casa de banho com revestimento efeito madeira", slug: "casa-de-banho-efeito-madeira", cat: "Casas de Banho", scope: "Remodelação de casa de banho",
      summary: "Paredes em porcelânico efeito madeira, sanita suspensa, móvel de lavatório lacado com nicho em madeira e espelho de corpo inteiro.",
      images: [["wc-efeito-madeira", "Casa de banho com paredes em porcelânico efeito madeira"], ["wc-pedra-natural", "Casa de banho com parede em pedra natural"]] },
    { title: "Corredor com iluminação linear", slug: "corredor-iluminacao-linear", cat: "Construção & Remodelação", featured: true, scope: "Tectos falsos e iluminação",
      summary: "Tecto falso em pladur com perfis de iluminação linear embutidos e projectores duplos orientáveis.",
      images: [["corredor-iluminacao-linear", "Corredor com perfis de luz linear no tecto"], ["tecto-falso-iluminacao", "Tecto falso com iluminação linear e focos quadrados"]] },
    { title: "Cozinhas brancas com ilha", slug: "cozinhas-brancas-com-ilha", cat: "Cozinhas", scope: "Cozinhas por medida",
      summary: "Cozinhas em lacado branco com bancadas em granito e quartzo, ilhas centrais, colunas de fornos e iluminação embutida.",
      images: [["cozinha-ilha-marmore", "Cozinha branca com ilha em pedra efeito mármore"], ["cozinha-ilha-branca", "Cozinha branca em L com ilha"], ["cozinha-branca-granito", "Cozinha branca com bancada em granito preto e coluna de fornos"]] },
    { title: "Walk-in closets e roupeiros iluminados", slug: "walk-in-closets-e-roupeiros", cat: "Closets", featured: true, scope: "Closets por medida",
      summary: "Walk-in closet em corredor, roupeiros embutidos em folha de madeira com portas de correr em vidro e espelho, sapateiras e iluminação LED.",
      images: [["roupeiro-iluminado-2", "Roupeiro em folha de madeira com iluminação LED"], ["roupeiro-iluminado-1", "Roupeiro com portas de correr em vidro"], ["roupeiro-espelho", "Roupeiro com porta de correr em espelho"], ["walk-in-closet", "Walk-in closet em corredor"], ["closet-led", "Closet com prateleiras iluminadas e espelho oval"], ["closet-sapateira", "Closet com sapateira"], ["roupeiro-portas-correr", "Roupeiro de portas de correr em lacado branco"]] },
    { title: "Estantes e escritórios com iluminação", slug: "estantes-e-escritorios", cat: "Móveis & TV Racks", scope: "Mobiliário por medida",
      summary: "Estantes em lacado e folha de madeira com LED, escritório executivo e secretária com módulos suspensos.",
      images: [["estante-folha-madeira-1", "Estante em lacado branco e folha de madeira com LED"], ["estante-folha-madeira-2", "Estante iluminada em folha de madeira"], ["escritorio-estante-iluminada", "Escritório executivo com estante iluminada"], ["secretaria-por-medida", "Secretária por medida com módulos suspensos"]] },
    { title: "Móveis de TV com LED", slug: "moveis-tv-led", cat: "Móveis & TV Racks", scope: "Mobiliário por medida",
      summary: "Painéis de TV com iluminação LED perimetral, ripados e estantes laterais em diferentes acabamentos.",
      images: [["tv-rack-led", "Painel de TV com iluminação LED"], ["tv-rack-ripado-led", "Parede de TV com ripado iluminado"], ["tv-rack-estante", "Móvel de TV com estante lateral"], ["tv-rack-cinza", "Parede de TV em cinza com iluminação"]] },
    { title: "Quarto em lacado creme", slug: "quarto-lacado-creme", cat: "Móveis & TV Racks", scope: "Mobiliário de quarto",
      summary: "Mesas de cabeceira suspensas, cómoda e toucador em lacado creme, com tecto falso e iluminação embutida.",
      images: [["quarto-mobiliario-creme", "Quarto com mobiliário em lacado creme"], ["quarto-mesa-cabeceira", "Mesa de cabeceira suspensa em lacado creme"]] },
    { title: "Cortinados para salas e quartos", slug: "cortinados-salas-e-quartos", cat: "Cortinas & Têxteis", featured: true, scope: "Confecção e montagem",
      summary: "Cortinados em linho e voil, blackout para quartos e cortinas de grande altura em salas de pé-direito duplo.",
      images: [["cortinas-sala-linho", "Cortinados em linho e voil numa sala"], ["cortinas-voil-janelas", "Cortinas em voil com luz embutida"], ["cortinas-pe-direito-duplo", "Cortinados em sala de pé-direito duplo"], ["cortinas-sala-jantar", "Cortinados na sala de jantar"], ["cortinas-sala-mesa", "Cortinados numa sala de refeições"], ["cortinas-quarto", "Cortinas blackout num quarto"], ["cortinas-sala-bordeaux", "Cortinados com sanefa numa sala"], ["cortinas-quarto-papel", "Cortinas num quarto com papel de parede"], ["cortinas-montagem", "Montagem de cortinados"]] },
    { title: "Estores verticais para escritório", slug: "estores-verticais-escritorio", cat: "Cortinas & Têxteis", scope: "Estores para escritório",
      summary: "Estores verticais em lâminas brancas para uma sala de reuniões com fachada envidraçada.",
      images: [["estores-verticais-2", "Estores verticais numa sala de reuniões"], ["estores-verticais-1", "Pormenor dos estores verticais"]] },
    { title: "Escada em vidro e granito", slug: "escada-vidro-granito", cat: "Construção & Remodelação", scope: "Escada e arrumação",
      summary: "Escada com degraus em granito preto, guarda em vidro com fixações em inox e arrumação por baixo dos degraus.",
      images: [["escada-vidro-granito", "Escada em granito com guarda em vidro"]] },
    { title: "Divisórias em ripado de madeira", slug: "divisorias-ripado-madeira", cat: "Construção & Remodelação", scope: "Divisórias e pavimentos",
      summary: "Divisória em ripado de madeira com prateleira integrada, sobre pavimento flutuante.",
      images: [["divisoria-ripado-1", "Divisória em ripado de madeira"], ["divisoria-ripado-2", "Montagem da divisória em ripado"], ["pavimento-flutuante", "Pavimento flutuante efeito madeira"]] },
    { title: "Portas, montras e acabamentos", slug: "portas-montras-acabamentos", cat: "Construção & Remodelação", scope: "Portas e caixilharia",
      summary: "Portas interiores lacadas e em madeira maciça e montras em vidro de grande formato.",
      images: [["porta-madeira", "Porta em madeira maciça"], ["porta-lacada-branca", "Porta interior lacada a branco"], ["porta-corredor", "Porta interior num corredor"], ["montra-vidro-1", "Montra em vidro de grande formato"], ["montra-vidro-2", "Montra em vidro num espaço comercial"]] },
    { title: "Loja com expositores em dourado", slug: "loja-expositores-dourados", cat: "Corporativo", scope: "Mobiliário comercial",
      summary: "Expositores em estrutura dourada, bancos estofados e espelho de corpo inteiro para um espaço comercial.",
      images: [["loja-expositores-dourados", "Loja com expositores em estrutura dourada"]] },
    { title: "Stand para feira", slug: "stand-para-feira", cat: "Corporativo", scope: "Stand e eventos",
      summary: "Projecto, produção e montagem de um stand para uma feira, com estrutura iluminada, balcões e ecrãs.",
      images: [["stand-feira-3", "Stand concluído"], ["stand-feira-1", "Pormenor do stand"], ["stand-feira-2", "Montagem do stand"]] },
    { title: "Sala de reuniões em visualização 3D", slug: "sala-reunioes-visualizacao-3d", cat: "Corporativo", status: "EM_PROJECTO", scope: "Projecto 3D",
      summary: "Renders 3D apresentados ao cliente antes da execução, para validar o conceito e aprovar os acabamentos.",
      images: [["render-sala-reunioes-1", "Render 3D da sala de reuniões"], ["render-sala-reunioes-2", "Render 3D com tecto curvo e candeeiros"], ["render-sala-reunioes-3", "Render 3D da mesa de reuniões"], ["projecto-planta", "Planta e maqueta do projecto"]] },
    { title: "Obras em curso", slug: "obras-em-curso", cat: "Construção & Remodelação", status: "EM_EXECUCAO", scope: "Construção e fiscalização",
      summary: "A nossa equipa em obra: montagem de portas, revestimentos, fachadas e fiscalização técnica.",
      images: [["obra-montagem-porta", "Equipa a montar uma porta"], ["obra-fachada", "Trabalhos de fachada"], ["obra-fiscalizacao", "Fiscalização em obra"], ["obra-equipa", "Equipa Mais Conforto em obra"], ["obra-wc-em-curso", "Casa de banho em execução"]] },
  ];

  for (const [order, p] of projects.entries()) {
    const media = [];
    for (const [name, alt] of p.images) media.push(await photo(name, alt));
    await db.project.create({
      data: {
        title: p.title, slug: p.slug, location: "Luanda", categoryId: cats[p.cat], status: p.status ?? "CONCLUIDO",
        scope: p.scope, featured: !!p.featured, published: true, isDemo: false, order, summary: p.summary,
        description: `${p.summary}\n\nTrabalho executado pela Mais Conforto Eng. e Construção, Lda., desde a visita e medição no local até à montagem e verificação final de qualidade.`,
        coverId: media[0].id,
        images: { create: media.map((m, i) => ({ mediaId: m.id, order: i, caption: p.images[i][1] })) },
      },
    });
  }
  console.log(`Conteúdos carregados: ${services.length} serviços, ${projects.length} trabalhos, ${cache.size} fotografias.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
