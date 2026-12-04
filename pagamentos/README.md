# Pagamentos

Este site usa Pix manual por chave. A chave fica em `src/config.js` e, por estar num site estático público, qualquer visitante pode copiá-la. Confirme o recebedor e o valor no aplicativo do banco antes de pagar.

Não há confirmação automática de pagamento. A turma verifica o recebimento no próprio banco e confirma o pedido no WhatsApp. Para automação, será necessário um provedor de Pix Cobrança com API e credenciais guardadas em backend (nunca no navegador).

O site pode gerar um comprovante simples do pedido, mas não emite documento fiscal. Para nota fiscal, use o sistema fiscal apropriado da pessoa/empresa responsável.
