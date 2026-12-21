# XD Linux — canal OTA

Servidor de atualizacao da XD Linux (sem Drive).

- `manifest.json`: versao atual do canal estavel. A distro le este arquivo ao clicar em Atualizar (`xd-atualizar`).
- Pacote: `xd-update-X.Y.Z.tar.gz` com os arquivos novos (caminhos relativos a raiz), SHA-256 conferido antes de aplicar, backup automatico e rollback na distro.
- Pra publicar update novo: subir o pacote novo nesta pasta e atualizar `manifest.json` (versao, pacote_url, sha256, notas). Quem tem a XD Linux so clica em Atualizar.
- Versao inicial: 2.0.0 (ISO final corrigida, 21/12/2026).
