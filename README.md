# 🔒 GhostFoldr

Cofre digital privado para Android. Protege fotos, vídeos e documentos do acesso de outros apps e pessoas.

## Stack

- **React Native** + Expo (bare workflow)
- **TypeScript** — tipagem estrita
- **Expo Router** — navegação file-based
- **Zustand** — estado global
- **expo-local-authentication** — PIN, biometria
- **expo-file-system / expo-secure-store** — armazenamento seguro
- **react-native-google-mobile-ads** — monetização

## Funcionalidades planejadas

- [x] Autenticação por PIN (setup + validação)
- [x] Suporte a biometria (digital / face)
- [x] Importação de fotos, vídeos e documentos
- [x] Armazenamento isolado (fora da galeria do sistema)
- [x] Exclusão segura de arquivos
- [x] PIN falso (cofre vazio por coerção)
- [ ] Criptografia AES-256 real dos bytes
- [ ] Ícone disfarçado ("Calculadora")
- [ ] AdMob (banner + intersticial + rewarded)
- [ ] Versão Pro (compra única)
- [ ] Backup criptografado

## Setup local

```bash
# 1. Clonar
git clone https://github.com/Roger-Santos/GhostFoldr.git
cd GhostFoldr

# 2. Instalar dependências
npm install

# 3. Rodar no Android
npm run android
```

> Necessário Android Studio + emulador ou dispositivo físico com USB debugging.

## Estrutura

```
GhostFoldr/
├── app/                  # Rotas (Expo Router)
│   ├── _layout.tsx       # Layout raiz
│   ├── index.tsx         # Roteamento inicial
│   ├── setup.tsx         # Configuração do PIN
│   ├── home.tsx          # Tela principal do cofre
│   └── settings.tsx      # Configurações
├── src/
│   ├── screens/          # Componentes de tela
│   ├── services/         # Crypto, Auth, Vault
│   ├── store/            # Zustand
│   ├── theme/            # Cores, tipografia
│   └── utils/            # Helpers
└── assets/
```

## Segurança

Os arquivos importados ficam em `FileSystem.documentDirectory`, que é privado ao app no Android — invisível à galeria e a outros aplicativos. A chave mestra é gerada com `expo-crypto` e armazenada no **Android Keystore** via `expo-secure-store`. O PIN nunca é salvo em texto puro — apenas seu hash SHA-256 com salt.
