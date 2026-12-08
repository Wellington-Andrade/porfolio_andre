# Portfólio André Alves — versão Astro + Sanity (em preparação)

Nova versão do site, feita em paralelo ao site atual (`../site`, que continua sendo o publicado).
Visualmente igual ao atual, mas com o conteúdo vindo do **Sanity** e um **admin** em `/admin/`,
onde o André sobe imagens, monta páginas de marca com templates e vê a prévia antes de publicar.

## Como funciona

```
admin (/admin/, Sanity Studio)  ──publica──►  Sanity (textos + imagens)
        │ aba "Prévia"                              │ webhook
        ▼                                           ▼
deploy de prévia (mostra rascunhos)          Vercel reconstrói o site (~1 min)
                                                    ▼
                                             site público (HTML estático)
```

- **Sem `PUBLIC_SANITY_PROJECT_ID`** o site roda em *modo local*: lê `content/seed.json`
  (o conteúdo do site atual, convertido) e não tem `/admin/`. Bom pra desenvolver sem internet.
- **Com o projeto configurado** lê do Sanity e o `/admin/` aparece.

## Estrutura

```
astro.config.mjs        estático em produção; "server" no deploy de prévia
sanity.config.ts        admin: menu, prévia (Presentation), regras
sanity/schema/
  objects.ts            texto PT/EN, imagem com ponto de interesse, projeto, logo...
  blocks.ts             os templates de seção das páginas de marca
  documents.ts          Geral e Home, Página Design, Página Produto, Marca, Desfile/Projeto
src/lib/content.ts      busca o conteúdo (Sanity ou seed) e entrega pronto pras páginas
src/lib/i18n.ts         rótulos fixos da interface (PT/EN) e rotas /en/
src/views/              Home, Design, Produto, Item (página de marca/desfile/projeto)
src/components/         Section (templates), Cards, BrandLinks, Logos, Pic, Shot
src/scripts/site.js     interações (visualizador com zoom, filtros, faixa de logos...)
src/pages/modelos.astro catálogo dos templates (/modelos/, fora do menu, noindex)
scripts/build-seed.mjs  ../site/assets/js/data.js -> content/seed.json
scripts/migrate.mjs     content/seed.json -> .migration/import.ndjson (com as imagens)
scripts/reorg-design-produto.mjs  reorganização de dez/2026 (sai Marcas; Design e Produto com cards)
vercel.json             redireciona os links antigos (marca.html?m=piet e /marcas/piet/ -> /design/piet/)
```

## Design e Produto

Desde dez/2026 não existe mais a aba Marcas. Cada aba tem: faixa de logos (Passando/Estático),
atalhos com o nome das marcas e cards. Cada card abre uma página montada com os templates:

- **Marca** (`brand`): um documento só, com uma página em Design (`/design/piet/`) e outra em
  Produto (`/produto/piet/`). Ela aparece na aba se estiver na lista de marcas da Página Design /
  Página Produto. "Tem card e página" desligado = só logo na faixa (ex.: Havaianas).
- **Desfile / Projeto** (`work`): desfiles na Página Produto, projetos autorais na Página Design.
- Card sem capa mostra o logo da marca; página sem seções mostra o logo (ou o nome) e "Em breve".
- A faixa da home junta as marcas de Produto e depois as que só estão em Design.

Pra rodar com o `content/seed.json` (sem Sanity): `npm run dev -- --mode seed` (usa `.env.seed.local`
com `PUBLIC_SANITY_PROJECT_ID=` vazio).

## Templates de seção (página de marca)

| Template | Uso |
|---|---|
| Abertura com logo | logo PNG transparente como título, sobre foto (Piet) ou no preto (Amen) |
| Abertura com título | título em texto; sem foto fica centralizado (Exclusivist) |
| Abertura só com imagem | página já diagramada no topo (KidSuper × Piet, Fance) |
| Texto | título + parágrafo, à esquerda ou centralizado |
| Imagem inteira | ponta a ponta, legenda opcional |
| Grade de imagens | 2/3/4 colunas, 4 formatos, foto de fundo ou fundo claro |
| Dupla de imagens | duas lado a lado |
| Imagem + texto | imagem de um lado, texto do outro |
| Créditos | função e nome |

Todos aparecem renderizados em `/modelos/`.

## Rodar localmente

```
npm install
npm run dev        # http://localhost:4321  (admin: /admin/ quando o .env tiver o projeto)
```

## Ligar no Sanity (uma vez)

1. Criar o projeto em sanity.io/manage (na conta de quem desenvolve; depois transfere pro André).
2. `cp .env.example .env` e preencher `PUBLIC_SANITY_PROJECT_ID`.
3. `npx sanity login`
4. Subir o conteúdo atual (textos + 90 imagens):
   ```
   npm run migrate
   npx sanity dataset import .migration/import.ndjson --dataset production --replace
   ```
5. Em sanity.io/manage → API → CORS: liberar `http://localhost:4321` (com credenciais) e, depois, o domínio do site.
6. `npm run dev` e abrir `/admin/`.

## Prévia (aba "Prévia" do admin)

A prévia precisa de um deploy que renderize a cada acesso e leia rascunhos:
um segundo projeto na Vercel apontando pra esta pasta, com
`PUBLIC_SANITY_VISUAL_EDITING_ENABLED=true` e `SANITY_API_READ_TOKEN` (token *Viewer*).
Proteja esse deploy (Vercel → Deployment Protection), porque ele mostra rascunhos.
O endereço dele vai em `PUBLIC_SANITY_PREVIEW_URL` no projeto de produção.

## Publicar sozinho ao clicar em "Publish"

Vercel (projeto de produção) → Settings → Git → Deploy Hooks: criar um hook.
Sanity → API → Webhooks: novo webhook com essa URL, disparando em create/update/delete.

## Passagem pro André

Transferir o projeto do Sanity (sanity.io/manage → Settings → transferir pra organização dele),
o projeto da Vercel e o domínio. Convidar ele como *Administrator* no Sanity.
