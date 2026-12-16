# Iron Guia

Guia independente da comunidade Shineray Iron 250: referências de peças, relatos de adaptação e oficinas indicadas por proprietários.

Site: https://nicolas-takimo.github.io/iron-250-guia/

## Rodar localmente

Não precisa instalar dependências nem compilar:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Abra http://127.0.0.1:4173. Os dados ficam em `data.js`, os estilos em `styles.css` e as interações em `app.js`. O catálogo funciona com busca por nome, código e modelo sem diferenciar acentos. Referências salvas ficam apenas no navegador da pessoa. O site não coleta contribuições diretamente: o botão abre o aplicativo de e-mail com o destinatário informado pelo responsável.

`relacao.html` reúne o relato de adaptação de transmissão, as fotografias da fonte, comparação das relações e custos históricos. A página usa `relacao.css` além do estilo compartilhado.

## Atualizar o conteúdo

Edite `data.js`, preservando os IDs existentes para não perder referências salvas. Use `reference` para relato, `adaptation` para peças que exigem adaptação e `unconfirmed` quando faltam informações. Não apresente relatos como validação técnica. Preços relatados são históricos e anúncios podem mudar. Para oficinas, mantenha explícitos nomes e endereços incompletos.

Atualizações publicadas na branch `main` são disponibilizadas pelo GitHub Pages. Todos os caminhos são relativos, compatíveis com o subdiretório do projeto. Não há serviço de backend ou segredo no projeto.

## Fontes

- [Lista original no Notion](https://ultra-sink-e16.notion.site/IRON-250-3b4319bae2f58012b55dfe61901ef5bd), acessada em 26/11/2026, e texto fornecido pelo usuário.
- Atualização de 16/12/2026: relatos, anúncios e duas fotos do cabo de acelerador enviados pelo responsável pelo site. Inclui indicação de solda de quadro da Alinhamentos Jeff Motos. Os valores são os compartilhados nas mensagens.
- [Página oficial da Iron](https://www.shineray.com.br/produto/iron/) para fotografias; procedência em `assets/photo-source.json`. As fotos da fabricante e as fotos de referência da comunidade pertencem aos respectivos titulares; não há vínculo oficial com a marca.
- Fonte Barlow Condensed, distribuída sob SIL Open Font License; licença em `assets/Barlow-OFL.txt`.

Confira compatibilidade com profissional qualificado antes de comprar ou instalar. Indicações de atendimento e garantia são relatos da fonte, sujeitos a confirmação.
