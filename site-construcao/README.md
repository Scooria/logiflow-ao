# Mais Conforto · Website e CMS

Website institucional de alto padrão com painel de gestão (CMS) para uma empresa de construção civil, reabilitação e acabamentos de interiores em Angola.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Framer Motion · PostgreSQL · Prisma · autenticação própria (bcrypt + JWT em cookie httpOnly) · sharp para optimização de imagens.

> **Conteúdos reais.** O seed carrega os dados do portfólio da Mais Conforto Eng. e Construção, Lda. (serviços, números, processo, contactos) e as fotografias e o vídeo em `prisma/assets/`. As fotografias do portfólio em PDF têm baixa resolução; substitua-as no painel por originais sempre que possível. O email da empresa ainda não está definido.

**Design:** paleta bege com contrastes suaves, interface em *liquid glass* (vidro translúcido com reflexo que segue o cursor), tipografia Inter ao estilo de página de produto e interacções em scroll: título com desfoque, palco com fotografia e vídeo em 3D, texto que se acende palavra a palavra, galeria horizontal, mosaico de serviços com inclinação 3D, moradia em 3D, números animados e etapas em cartões empilhados.

## Páginas

| Página | Endereço |
| --- | --- |
| Início (hero, empresa, indicadores, serviços, projectos, processo, materiais, testemunhos) | `/` |
| Sobre Nós (filosofia, missão, visão, compromissos, indicadores) | `/sobre` |
| Serviços e página de cada serviço | `/servicos`, `/servicos/[slug]` |
| Portfólio com filtros por categoria e página de cada projecto (galeria ampliável) | `/projectos`, `/projectos?categoria=…`, `/projectos/[slug]` |
| Processo de trabalho (7 etapas) | `/processo` |
| Materiais e qualidade | `/materiais` |
| Testemunhos | `/testemunhos` |
| Contactos (formulário, WhatsApp, telefone, email, morada, Google Maps) | `/contactos` |
| Pedido de orçamento (com anexos e confirmação visual) | `/orcamento` |
| Política de privacidade (texto-base a rever por jurista) | `/privacidade` |
| Painel de gestão | `/admin` |

**Experiência 3D com scroll:** na página inicial, a secção “Veja a obra ganhar forma” mostra uma moradia em 3D (three.js) a ser construída à medida que se desce a página: terreno, fundações, estrutura, envolvente, acabamentos e entrega. O modelo só é carregado no navegador e quando necessário; sem WebGL, a secção mostra as seis etapas em texto.

Também incluídos: botão flutuante de WhatsApp, menu responsivo, transições entre páginas, `sitemap.xml`, `robots.txt`, imagem Open Graph, dados estruturados (GeneralContractor, Service, CreativeWork, HowTo, BreadcrumbList) e títulos/descrições por página.

## Painel de gestão (`/admin`)

| Área | O que permite |
| --- | --- |
| Resumo | Pedidos novos, totais e últimos pedidos |
| Pedidos de orçamento | Lista com filtros e pesquisa, detalhe, anexos privados, estado e notas internas |
| Projectos | Criar, editar, publicar, destacar, eliminar; galeria com carregamento múltiplo, legendas, ordem e capa |
| Categorias | Categorias usadas nos filtros do portfólio |
| Serviços | Criar, editar, ordenar, ocultar e eliminar serviços |
| Testemunhos | Só podem ser publicados depois de confirmar a autorização do cliente |
| Conteúdos do site | Hero (imagem ou vídeo), Sobre Nós, indicadores, processo e materiais |
| Imagens e vídeos | Biblioteca com texto alternativo e marcação de imagens demonstrativas |
| Empresa e contactos | Nome, contactos, WhatsApp, morada, mapa, redes sociais, SEO, modo demonstrativo |
| Utilizadores | Criar contas, alterar nível de acesso, desactivar, redefinir palavra-passe |

**Níveis de acesso:** *Administrador* gere tudo. *Editor* gere conteúdos e consulta pedidos, mas não altera dados da empresa nem utilizadores e não elimina pedidos.

## Instalação local

Requisitos: Node.js 22 e PostgreSQL 16.

```bash
cp .env.example .env        # preencha DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL e ADMIN_PASSWORD
npm install
npx prisma migrate deploy
npm run db:seed             # conteúdos demonstrativos + primeiro administrador
npm run dev                 # http://localhost:3000
```

`AUTH_SECRET` deve ter pelo menos 32 caracteres aleatórios (`openssl rand -base64 48`). Se `ADMIN_PASSWORD` ficar vazio, o seed gera uma palavra-passe e mostra-a no terminal.

O seed só volta a carregar conteúdos quando a versão dos conteúdos muda (`CONTENT_VERSION` em `prisma/seed.ts`); as alterações feitas no painel ficam intactas. Para forçar (não apaga pedidos, utilizadores nem testemunhos): `SEED_RESET=1 npm run db:seed`.

## Produção

### Docker

```bash
cp .env.example .env        # defina também POSTGRES_PASSWORD
docker compose up -d --build
docker compose --profile seed run --rm seed   # só na primeira instalação
```

A imagem aplica as migrações no arranque. Imagens e anexos ficam no volume `storage`; faça cópias de segurança desse volume e da base de dados.

### Render (plano gratuito)

O ficheiro `render.yaml` desta pasta cria um serviço web e uma base de dados PostgreSQL em Frankfurt. Como o disco do plano gratuito é apagado a cada reinício, usa `STORAGE_DRIVER=db` (imagens e anexos na base de dados). Defina `ADMIN_PASSWORD` no painel do Render. A base de dados gratuita do Render expira ao fim de 30 dias; para produção, mude para planos pagos.

### Servidor próprio (VPS)

```bash
npm ci && npm run build
npx prisma migrate deploy
cp -r .next/static .next/standalone/.next/static
node .next/standalone/server.js
```

Coloque um proxy HTTPS (Nginx, Caddy) à frente. O cookie de sessão é `Secure` em produção, por isso o painel exige HTTPS.

## Segurança

- Palavras-passe com bcrypt (custo 12); sessão JWT assinada, httpOnly, 8 horas.
- O `middleware` bloqueia `/admin` sem sessão, e **cada página e acção do painel volta a validar a sessão e o utilizador na base de dados** (contas desactivadas perdem o acesso de imediato).
- Limite de tentativas no login (8 por 15 min) e nos formulários (5 pedidos por 10 min), campo-armadilha contra robots.
- Uploads verificados pelo conteúdo real do ficheiro (não pela extensão); imagens reconvertidas com remoção de metadados (incluindo localização GPS).
- Anexos dos clientes guardados fora da área pública e servidos apenas a utilizadores autenticados.
- Cabeçalhos de segurança (HSTS, nosniff, frame options, referrer policy); o painel não é indexado.

**Limites conhecidos:** o limitador de pedidos é em memória (adequado a um servidor; com vários, usar Redis). O armazenamento é em disco (`STORAGE_DRIVER=disk`) ou na base de dados (`STORAGE_DRIVER=db`); para S3 ou equivalente, substitua as funções de `src/lib/storage.ts`.

## Notificações por email

Defina `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` e `NOTIFY_EMAIL` para receber um email por cada pedido. Sem SMTP, os pedidos ficam apenas no painel.

## Antes de publicar

- [ ] Nome, logótipo, contactos, morada e localização no mapa reais (Empresa e contactos)
- [ ] Imagem ou vídeo do hero e imagem da empresa (Conteúdos do site)
- [ ] Indicadores verificáveis, com a marcação “demonstrativo” retirada
- [ ] Projectos reais com fotografias profissionais; eliminar os projectos demonstrativos
- [ ] Fotografias reais dos serviços e materiais
- [ ] Testemunhos reais, com autorização escrita
- [ ] Política de privacidade revista à luz da Lei n.º 22/11 de Protecção de Dados Pessoais
- [ ] `NEXT_PUBLIC_SITE_URL` com o domínio final, SMTP configurado, modo demonstrativo desactivado

## Estrutura

```
prisma/            schema, migrações, seed e gerador de imagens demonstrativas
src/app/(site)/    páginas públicas
src/app/admin/     painel de gestão
src/app/api/       recepção de pedidos e descarga privada de anexos
src/app/media/     entrega de imagens e vídeos
src/components/    componentes do site e do painel
src/lib/           base de dados, autenticação, armazenamento, uploads, SEO, acções do servidor
```
