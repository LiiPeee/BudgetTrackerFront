# Antes de cada versão

## Automático
- [ ] CI da `main` verde no front (`test`, `e2e`, `android`, `emulator`) e na API (`test`)
- [ ] Workflow **Smoke production** da API verde (a produção roda o que está na `main`)

## Banco e API
- [ ] Backup do banco feito antes de um deploy com migração nova
- [ ] A API continua compatível com a versão do app que já está publicada

## Em um aparelho real (o emulador não cobre)
- [ ] Entrar com e-mail e com Google
- [ ] Fechar e reabrir: continua conectado
- [ ] Ligar o bloqueio por biometria, reabrir e desbloquear; testar "Entrar com a senha"
- [ ] Esconder valores e abrir a lista de aplicativos: o conteúdo não aparece
- [ ] Ligar os lembretes e ver a notificação chegar
- [ ] Exportar CSV e abrir o arquivo numa planilha
- [ ] Modo avião: aviso aparece; ao voltar, os dados carregam
- [ ] Instalar por cima da versão anterior: sessão e preferências continuam

## Publicação
- [ ] Gerar o pacote (Actions > Android release) com a versão nova
- [ ] Enviar primeiro para o teste interno ou fechado
- [ ] Publicar gradualmente e acompanhar avaliações e falhas no Play Console

## Se algo der errado
- App: não dá para "desinstalar" uma versão; publique uma correção. Para bloquear a versão ruim,
  defina `App__MinimumVersion` na API.
- API: volte para o deploy anterior no Render; as migrações só acrescentam, então ele continua
  funcionando com o banco novo.

## Conta nova no Google Play
Contas pessoais criadas recentemente precisam de um teste fechado antes de publicar para todos (em
11/2026, fontes indicavam 12 testadores por 14 dias — confirme no Play Console).
