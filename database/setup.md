# Banco do site

O site publicado no GitHub Pages é estático. Este arquivo SQL cria o catálogo e os pedidos em um projeto Supabase (PostgreSQL).

## Criar o banco

1. Crie um projeto em [supabase.com](https://supabase.com/).
2. Abra **SQL Editor → New query**.
3. Cole e execute `database/schema.sql`.
4. Em **Project Settings → API**, copie a **Project URL** e a **publishable key** (ou a chave `anon` legada). Essa chave pode ficar no site; nunca use `service_role` no navegador.
5. Cole esses dois valores em `src/config.js`.
6. Crie uma conta administrativa em **Authentication → Users**. Copie seu UUID e execute: `insert into public.admin_users (user_id) values ('UUID_DO_USUARIO');`.
7. Acesse `/admin/` e entre com essa conta.

O catálogo continua usando os dados locais até que a URL e a chave sejam configuradas. Com a conexão ativa, produtos e variações vêm do banco e os pedidos são gravados antes de abrir o WhatsApp.

## Tabelas

- `products`: categorias, nomes, fotos e disponibilidade.
- `product_variants`: sabores/tamanhos, preço e disponibilidade.
- `orders`: total e estado do pedido.
- `order_items`: itens e cópias dos nomes/preços no momento da compra.

O navegador só pode ler o catálogo. O registro de pedido passa pela função `create_order`, que verifica disponibilidade e calcula os preços no banco. Não conceda escrita direta pública às tabelas.

Para editar o cardápio antes de criar o banco, altere `src/data/products.js`. Depois que o banco estiver conectado, edite os registros de `products` e `product_variants` no Table Editor do Supabase.
