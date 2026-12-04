# Formatura 3MCN

Cardápio público da turma. Pastas e responsabilidades:

- `src/`: aplicação JavaScript do site.
- `src/components/`: cabeçalho, catálogo e carrinho.
- `src/data/`: catálogo de contingência para modo sem banco.
- `src/database/`: leitura do catálogo e gravação segura de pedidos via Supabase.
- `src/order/`: estado e cálculos do carrinho.
- `src/security/`: escape de conteúdo antes de inserir texto dinâmico no HTML.
- `admin/`: painel protegido para consultar pedidos e ajustar preços/disponibilidade.
- `styles/`: estilos separados por parte da interface.
- `public/images/`: fotos locais dos produtos.
- `database/`: esquema SQL e instruções do Supabase.
- `pagamentos/`: instruções e configuração Pix; a chave em `src/config.js` é pública.
- `icons/`, `manifest.webmanifest`, `service-worker.js`: instalação e cache PWA.
- `index.html`: entrada que o GitHub Pages serve.
- `README.md`: mapa das pastas e instruções principais.

## Pagamentos

O Pix é manual: o comprador copia a chave, paga no app do banco e combina/confirma pelo WhatsApp. O site não verifica transferências. O comprovante do pedido não substitui nota fiscal oficial.

## Segurança

Nunca inclua uma chave `service_role` do Supabase no código publicado. O catálogo pode ser lido anonimamente; pedidos são criados por função SQL que valida disponibilidade e preços. Chaves Pix e telefone em `src/config.js` são públicos.

## Painel administrativo

Acesse `/admin/`. Configure o Supabase, execute o SQL atualizado e crie um usuário em **Authentication → Users**. Depois insira o UUID desse usuário em `public.admin_users`. O login usa Supabase Auth; as políticas RLS limitam pedidos e alterações a esses administradores.
