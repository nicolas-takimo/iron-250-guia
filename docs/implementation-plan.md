# Iron Guia Implementation Plan

**Goal:** Publicar um guia comunitário útil e responsivo da Iron 250 no GitHub Pages.
**Architecture:** HTML estático, CSS responsivo, app.js para interações e data.js para conteúdo.
**Tech Stack:** HTML, CSS, JavaScript, GitHub Pages.
**Spec:** docs/design.md

## Constraints

- Conteúdo fiel às fontes, adaptação claramente identificada, fotos reais.
- URLs relativas para funcionar em subdiretórios do GitHub Pages.
- Busca, filtros, favoritos e detalhes utilizáveis por teclado e no celular.
- Publicar na conta nicolas-takimo, autorizada pelo usuário.

## Tasks

- [x] Organizar todas as peças e oficinas; recuperar links reais e fotografias.
- [x] Implementar a página com catálogo, detalhes, oficinas e contribuições por Issues.
- [x] Verificar dados e sintaxe, testar os fluxos no navegador e corrigir falhas observadas.
- [x] Criar repositório público, configurar Pages, publicar e confirmar a URL.

## Review focus

Busca com acentos e códigos; filtro vazio; armazenamento indisponível; fechar detalhes por teclado; endereços incompletos apresentados como relatos, sem precisão inventada.

## Verification completed

JavaScript syntax and source data validated; 30 references, 10 workshops and 6 states. Desktop1440 and mobile390 layouts checked in the browser, including search aliases, filters, saved references, focus after closing details, source photos and adaptation gallery. Public home and article returned HTTP200;14 published files matched local hashes. GitHub Pages build completed successfully.
