# Kiosk – Where the best deals meet

Site de classificados: vendedores e prestadores de serviço publicam anúncios e os clientes conversam com eles **pelo chat da plataforma**. O Kiosk não processa pagamentos nem entregas; quando o negócio fecha, as duas partes geram e confirmam um **recibo com código antifraude**, e é assim que a plataforma mede os negócios fechados.

## Tecnologias

- **Next.js 15** (React 19, App Router): páginas e API no mesmo projeto.
- **PostgreSQL + Prisma**: banco de dados (Supabase, Neon ou qualquer Postgres).
- **Auth.js (NextAuth v5)**: login com **Google**.
- Chat: mensagens salvas no banco, atualizadas a cada 3 segundos.

## Principais regras

| Regra | Onde está |
|---|---|
| Login só com Google | `src/lib/auth.ts`, `/entrar` |
| Para vender: verificação rígida (CPF/CNPJ válido, celular, maior de 18, endereço, documento com foto e selfie). Só vendedor aprovado anuncia. | `/vender/verificacao`, aprovação em `/admin/verificacoes` |
| Cada vendedor ganha uma loja personalizada (logo, 30 cores ou a cor exata do logo, redes sociais e site oficial) | `/loja/[slug]`, editar em `/painel/loja` |
| Anúncio de **serviço** leva o cliente direto para a loja do prestador | `src/components/AdCard.tsx` |
| Mínimo de **5 fotos** por anúncio (máx. 12) e descrição com 30+ caracteres | `createAd` em `src/lib/actions.ts` |
| Recibo: só pode ser gerado se comprador e vendedor conversaram no chat. Recebe código `KSK-XXXX-XXXX` e uma impressão digital (SHA-256) das mensagens. Os dois confirmam. | `/recibo/[código]`, conferir em `/verificar` |
| Avaliações estilo Amazon: só quem tem recibo confirmado pelos dois avalia (selo "Verified deal"). Título, texto, até 5 fotos, histograma 5→1, filtros, "Helpful", resposta pública do vendedor, denúncia moderada em `/admin/reviews`. Fair Trading Act: review negativa honesta nunca é removida | `src/lib/reviews.ts`, `src/lib/reviewActions.ts`, `src/components/ReviewList.tsx` |
| Página inicial: banner + **Mais bem avaliados** (nota ≥ 4,8, vendedor verificado), com filtro por segmento e métricas (negócios confirmados, avaliações, % que recomendam) | `src/app/page.tsx`, `src/lib/ranking.ts` |

## Páginas

`/` início · `/busca` · `/categoria/[slug]` · `/anuncio/[id]` · `/anunciar` · `/loja/[slug]` · `/painel/loja` · `/vender/verificacao` · `/admin/verificacoes` · `/entrar` · `/mensagens` · `/mensagens/[id]` · `/recibo/[código]` · `/verificar`

## Como rodar

```bash
npm install
cp .env.example .env      # preencha banco, AUTH_SECRET e as chaves do Google
npm run db:setup          # cria/atualiza as tabelas e as categorias (também roda sozinho no build)
npm run db:seed           # optional: demo store and deal
npm run dev               # http://localhost:3000
```

Para testar sem configurar o Google, use `DEV_LOGIN="true"` e `AUTO_APPROVE_SELLERS="true"` no `.env` (só funciona em desenvolvimento).

## Próximos passos sugeridos

1. Upload de fotos e documentos (Supabase Storage, documentos em bucket privado). Hoje os campos recebem links.
2. Checagem automática de documento/selfie (ex.: serviço de KYC) e código por SMS no celular.
3. Chat em tempo real e aviso por e-mail de mensagem nova.
4. Tempo médio de resposta do vendedor como métrica no ranking.
5. Publicar na Vercel com banco no Supabase.

## Cloudflare (cópia de teste)

O mesmo código roda na Vercel e na Cloudflare Workers, com o [OpenNext](https://opennext.js.org/cloudflare). A Vercel ignora `wrangler.jsonc` e `open-next.config.ts`.

- **Banco:** Hyperdrive, com o cache de consultas **desligado** e limite baixo de conexões (o banco é dividido com o site da Vercel). `src/lib/db.ts` cria um cliente Prisma por pedido.
- **Tabelas de teste:** schema `cloudflare_test`, acessado por um usuário do banco próprio, com `search_path = cloudflare_test`. As consultas SQL diretas de `src/lib/adminMetrics.ts` dependem desse `search_path`; `DB_SCHEMA` sozinho não basta.
- **Fotos e documentos:** bucket R2 privado `kiosk-uploads`. Na mudança definitiva, copiar os arquivos do Vercel Blob com os mesmos caminhos.
- **Segredos do Worker:** `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `ADMIN_EMAILS` (e, opcional, os `LEGAL_*`).
- **Build:** `npm run cf:build` **não** altera o banco (na Vercel, `npm run build` altera). Mudança em `schema.prisma` precisa ser aplicada à parte.
- Para testar no computador: `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE=... npm run cf:preview`, com os segredos em `.dev.vars`.
