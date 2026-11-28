# Portfólio — André Alves

Site de portfólio de André Alves (design gráfico, design e desenvolvimento de produto para marcas de moda).
Publicado em https://andre-alves-portfolio.vercel.app

## Estrutura

Site estático, sem build: HTML, CSS e JavaScript puros dentro de `site/`.

```
site/
  index.html      home (logo, faixa de marcas, blocos Marcas / Produto / Design, sobre)
  marcas.html     cards das marcas
  marca.html      página de cada marca (?m=piet, ?m=amen ...)
  produto.html    desenvolvimento de produto, com filtro por marca
  design.html     projetos de design
  assets/
    js/data.js    TODO o conteúdo (textos PT/EN, marcas, projetos, imagens)
    js/main.js    renderização, animações, visualizador com zoom, idioma
    css/style.css estilos
    pages/        páginas do PDF em alta (WebP)
    thumbs/       páginas do PDF em tamanho menor (WebP)
    img/          recortes (pôsteres, logos de clientes, imagens da home)
```

## Editar conteúdo

Quase tudo fica em `site/assets/js/data.js`. Textos bilíngues usam `{ pt: "...", en: "..." }`.
Por enquanto as imagens vêm do PDF do portfólio; quando chegarem os arquivos originais,
é só trocar os caminhos em `data.js`.

## Idioma

Português ou inglês conforme o navegador; o botão `EN`/`PT` no menu troca e lembra a escolha.
Link direto em inglês: `?lang=en`.

## Rodar localmente

```
python -m http.server 5173 --directory site
```

## Publicar

```
cd site
vercel deploy --prod
```
